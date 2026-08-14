import { toBlob } from "html-to-image";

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
  pixelRatio: Math.min(
    typeof window !== "undefined" ? window.devicePixelRatio || 2 : 2,
    2
  ),
  backgroundColor: "#f4ffe8",
  style: {
    animation: "none",
    transition: "none",
    transform: "none",
  },
  imagePlaceholder:
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  onImageErrorHandler: () => undefined,
} as const;

/** Shared PNG capture for Download + Instagram share (same pipeline). */
export async function captureCardFile(
  element: HTMLElement,
  filename: string
): Promise<File> {
  await inlineBlobImages(element);

  const blob = await toBlob(element, {
    ...CAPTURE_OPTIONS,
    pixelRatio: Math.min(
      typeof window !== "undefined" ? window.devicePixelRatio || 2 : 2,
      2
    ),
    style: { ...CAPTURE_OPTIONS.style },
  });

  if (!blob || blob.size < 32) {
    throw new Error("Card capture returned an empty image");
  }

  return new File([blob], filename, { type: blob.type || "image/png" });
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
