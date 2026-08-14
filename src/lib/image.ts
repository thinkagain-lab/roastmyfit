/** Compress / resize an image file to a JPEG data URL for the roast API. */
export async function fileToCompressedDataUrl(
  file: File,
  options?: { maxDim?: number; quality?: number }
): Promise<string> {
  const maxDim = options?.maxDim ?? 1280;
  const quality = options?.quality ?? 0.82;

  const bitmap = await createImageBitmap(file);
  let { width, height } = bitmap;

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
    bitmap.close();
    throw new Error("Could not process image.");
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return canvas.toDataURL("image/jpeg", quality);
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
