import { toPng } from "html-to-image";

export function slugifyFilename(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40);
}

/** Shared PNG capture for Download + Instagram share (same pipeline). */
export async function captureCard(element: HTMLElement): Promise<string> {
  return toPng(element, {
    cacheBust: true,
    pixelRatio: Math.min(
      typeof window !== "undefined" ? window.devicePixelRatio || 2 : 2,
      3
    ),
    backgroundColor: "#f4ffe8",
  });
}

/** Convert a data URL to a File without fetch() — fetch(data:) fails in some browsers. */
export async function dataUrlToPngFile(
  dataUrl: string,
  filename: string
): Promise<File> {
  const comma = dataUrl.indexOf(",");
  if (comma === -1) {
    throw new Error("Invalid image data URL");
  }
  const header = dataUrl.slice(0, comma);
  const payload = dataUrl.slice(comma + 1);
  const mime = header.match(/data:(.*?);/)?.[1] ?? "image/png";
  const binary = atob(payload);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new File([bytes], filename, { type: mime });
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

/** Prefer native share sheet when available (often includes Save Image on iOS). */
export async function savePngToDevice(dataUrl: string, filename: string) {
  const file = await dataUrlToPngFile(dataUrl, filename);

  if (canShareFiles(file)) {
    await navigator.share({
      files: [file],
      title: "Roast My Fit",
      text: "My Roast My Fit card",
    });
    return;
  }

  await downloadPngFile(file);
}

export function openInstagramHint() {
  // Story camera deep link when the app is installed; web home as soft fallback.
  const story = "instagram://story-camera";
  const web = "https://www.instagram.com/";

  try {
    const iframe = document.createElement("iframe");
    iframe.style.display = "none";
    iframe.src = story;
    document.body.appendChild(iframe);
    window.setTimeout(() => {
      iframe.remove();
      // If the deep link didn't take over, nudge toward Instagram web.
      if (!document.hidden) {
        window.open(web, "_blank", "noopener,noreferrer");
      }
    }, 800);
  } catch {
    window.open(web, "_blank", "noopener,noreferrer");
  }
}
