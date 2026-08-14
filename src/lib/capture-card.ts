import { toBlob } from "html-to-image";

/** Instagram feed portrait post — fills the frame with no crop. */
export const INSTAGRAM_POST_WIDTH = 1080;
export const INSTAGRAM_POST_HEIGHT = 1350;
const INSTAGRAM_POST_BG = "#f4ffe8";

export function slugifyFilename(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40);
}

function isAppleTouchDevice() {
  if (typeof navigator === "undefined") return false;
  return (
    /iPad|iPhone|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

/** html-to-image's cacheBust appends ?t= which breaks blob: URLs. Inline them first. */
async function inlineBlobImages(root: HTMLElement) {
  const images = Array.from(root.querySelectorAll("img"));
  await Promise.all(
    images.map(async (img) => {
      if (!img.src.startsWith("blob:")) return;
      try {
        const blob = await fetch(img.src).then((res) => {
          if (!res.ok) throw new Error("blob fetch failed");
          return res.blob();
        });
        img.src = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(String(reader.result));
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(blob);
        });
      } catch {
        // Leave the original src; capture can still proceed with a placeholder.
      }
    })
  );
}

const CAPTURE_OPTIONS = {
  // cacheBust: true turns blob:http://host/uuid into blob:http://host/uuid?t=… which 404s.
  skipFonts: true,
  backgroundColor: INSTAGRAM_POST_BG,
  style: {
    animation: "none",
    transition: "none",
    transform: "none",
    borderRadius: "0px",
  },
  imagePlaceholder:
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  onImageErrorHandler: () => undefined,
} as const;

async function decodeBlob(blob: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(blob);
    } catch {
      // Fall through to <img>
    }
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read captured card"));
    };
    img.src = url;
  });
}

function sourceSize(img: ImageBitmap | HTMLImageElement) {
  if (img instanceof HTMLImageElement) {
    return {
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
    };
  }
  return { width: img.width, height: img.height };
}

/** Letterbox/scale onto a 1080×1350 canvas so Instagram never crops. */
async function fitToInstagramPost(source: Blob): Promise<Blob> {
  const img = await decodeBlob(source);
  const { width: iw, height: ih } = sourceSize(img);
  if (!iw || !ih) {
    if ("close" in img) img.close();
    throw new Error("Card capture returned an empty image");
  }

  const canvas = document.createElement("canvas");
  canvas.width = INSTAGRAM_POST_WIDTH;
  canvas.height = INSTAGRAM_POST_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    if ("close" in img) img.close();
    throw new Error("Could not export Instagram-sized card");
  }

  ctx.fillStyle = INSTAGRAM_POST_BG;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const scale = Math.min(canvas.width / iw, canvas.height / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (canvas.width - dw) / 2;
  const dy = (canvas.height - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
  if ("close" in img) img.close();

  const out = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png")
  );
  if (!out || out.size < 32) {
    throw new Error("Could not export Instagram-sized card");
  }
  return out;
}

/** Shared PNG capture for Download + Instagram share (1080×1350, 4:5). */
export async function captureCardFile(
  element: HTMLElement,
  filename: string
): Promise<File> {
  await inlineBlobImages(element);

  const width = Math.max(element.offsetWidth, 1);
  const scale = INSTAGRAM_POST_WIDTH / width;

  const blob = await toBlob(element, {
    ...CAPTURE_OPTIONS,
    pixelRatio: Math.min(Math.max(scale, 1), 3),
    style: { ...CAPTURE_OPTIONS.style },
  });

  if (!blob || blob.size < 32) {
    throw new Error("Card capture returned an empty image");
  }

  const fitted = await fitToInstagramPost(blob);
  return new File([fitted], filename, { type: "image/png" });
}

export function canShareFiles(file: File): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [file] })
  );
}

export async function downloadPngFile(file: File) {
  const objectUrl = URL.createObjectURL(file);
  try {
    const link = document.createElement("a");
    link.download = file.name;
    link.href = objectUrl;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    // Delay revoke so Safari can finish the download kickoff
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  }
}

export async function sharePngFile(file: File, text: string) {
  await navigator.share({
    files: [file],
    title: "Roast My Fit",
    text,
  });
}

/** Download button: always save a file. iOS ignores <a download>, so use the share sheet there. */
export async function savePngToDevice(file: File) {
  if (isAppleTouchDevice() && canShareFiles(file)) {
    await sharePngFile(file, "Save this Roast My Fit card");
    return "shared" as const;
  }

  await downloadPngFile(file);
  return "downloaded" as const;
}

export function openInstagramWeb() {
  window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
}
