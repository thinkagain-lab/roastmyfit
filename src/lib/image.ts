/** Compress / resize an image file to a JPEG data URL for the roast API. */
export async function fileToCompressedDataUrl(
  file: File,
  options?: { maxDim?: number; quality?: number }
): Promise<string> {
  const maxDim = options?.maxDim ?? 1280;
  const quality = options?.quality ?? 0.82;

  const decoded = await decodeImageFile(file);
  let { width, height } = decoded;

  if (!width || !height) {
    decoded.close?.();
    throw new Error("Could not read that photo. Try a JPG or PNG.");
  }

  if (width > maxDim || height > maxDim) {
    const scale = maxDim / Math.max(width, height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    decoded.close?.();
    throw new Error("Could not process image.");
  }
  ctx.drawImage(decoded.source, 0, 0, width, height);
  decoded.close?.();

  return canvas.toDataURL("image/jpeg", quality);
}

type DecodedImage = {
  source: CanvasImageSource;
  width: number;
  height: number;
  close?: () => void;
};

/** createImageBitmap fails on some phones (HEIC, older Safari). Fall back to <img>. */
async function decodeImageFile(file: File): Promise<DecodedImage> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        close: () => bitmap.close(),
      };
    } catch {
      // Continue to HTMLImageElement fallback
    }
  }

  return loadHtmlImage(file);
}

function loadHtmlImage(file: File): Promise<DecodedImage> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({
        source: img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(
        new Error("Could not read that photo. Try a JPG or PNG (not HEIC).")
      );
    };
    img.src = url;
  });
}

/** Convert a data URL to a Blob without fetch(data:), which fails in some browsers. */
export function dataUrlToBlob(dataUrl: string): Blob {
  const comma = dataUrl.indexOf(",");
  if (comma === -1) {
    throw new Error("Invalid image data URL");
  }
  const header = dataUrl.slice(0, comma);
  const payload = dataUrl.slice(comma + 1);
  const mime = header.match(/data:(.*?);/)?.[1] ?? "image/jpeg";
  const binary = atob(payload);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

const DATA_URL_RE = /^data:image\/(jpeg|jpg|png|webp|gif);base64,/i;

export function isValidImageDataUrl(value: string): boolean {
  return DATA_URL_RE.test(value) && value.length > 32;
}

/** Rough decoded byte size from a data URL (for server-side caps). */
export function approxDataUrlBytes(dataUrl: string): number {
  const comma = dataUrl.indexOf(",");
  if (comma < 0) return 0;
  const b64 = dataUrl.slice(comma + 1);
  return Math.floor((b64.length * 3) / 4);
}
