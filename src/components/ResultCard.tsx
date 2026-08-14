"use client";

import { useEffect, useRef, useState } from "react";
import {
  canShareFiles,
  captureCardFile,
  downloadPngFile,
  INSTAGRAM_POST_HEIGHT,
  INSTAGRAM_POST_WIDTH,
  openInstagramWeb,
  savePngToDevice,
  sharePngFile,
  slugifyFilename,
} from "@/lib/capture-card";
import type { RoastPayload } from "@/lib/types";

type ResultCardProps = {
  roast: RoastPayload;
  previewUrl?: string | null;
};

type ActionBusy = "download" | "instagram" | null;

export function ResultCard({ roast, previewUrl }: ResultCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const [busy, setBusy] = useState<ActionBusy>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 5200);
    return () => window.clearTimeout(id);
  }, [toast]);

  function cardFilename() {
    return `roast-my-fit-${slugifyFilename(roast.vibeTag) || "card"}.png`;
  }

  async function handleDownload() {
    if (!cardRef.current || busy) return;

    setBusy("download");
    setActionError(null);
    setToast(null);

    try {
      const file = await captureCardFile(cardRef.current, cardFilename());
      const mode = await savePngToDevice(file);
      if (mode === "downloaded") {
        setToast(
          `Saved ${INSTAGRAM_POST_WIDTH}×${INSTAGRAM_POST_HEIGHT} — post as-is, no crop`
        );
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setActionError("Couldn't save the card — try again?");
    } finally {
      setBusy(null);
    }
  }

  async function handleShareInstagram() {
    if (!cardRef.current || busy) return;

    setBusy("instagram");
    setActionError(null);
    setToast(null);

    try {
      const file = await captureCardFile(cardRef.current, cardFilename());

      if (canShareFiles(file)) {
        try {
          await sharePngFile(
            file,
            "Roasted my fit — Instagram post, no crop needed"
          );
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") {
            return;
          }
          // Fall through to save + open Instagram
        }
      }

      await downloadPngFile(file);
      openInstagramWeb();
      setToast("Saved 1080×1350 post — Instagram opened, upload with no crop");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setActionError("Couldn't prep the card for Instagram — try again?");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="anim-reveal mx-auto w-full max-w-[360px] shadow-[6px_6px_0_#ff2e7e]">
        <article
          ref={cardRef}
          id="share-card"
          className="flex aspect-[4/5] w-full flex-col overflow-hidden border-[6px] border-ink bg-paper"
        >
          <div className="atmosphere relative flex min-h-0 flex-1 flex-col px-3.5 py-3.5">
            <div className="pointer-events-none absolute inset-0 halftone opacity-50" />

            <header className="relative flex shrink-0 items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-display text-[10px] font-extrabold tracking-[0.2em] text-muted">
                  ROAST MY FIT
                </p>
                <h3 className="font-display mt-1 line-clamp-2 text-[1.65rem] font-extrabold leading-[0.9] break-words">
                  {roast.vibeTag}
                </h3>
              </div>
              <div className="flex h-[4.25rem] w-[4.25rem] shrink-0 flex-col items-center justify-center rounded-full border-[3px] border-ink bg-lime text-center shadow-[3px_3px_0_#141414]">
                <span className="font-display text-[1.85rem] font-extrabold leading-none">
                  {roast.dripScore}
                </span>
                <span className="text-[9px] font-bold uppercase tracking-wide">
                  drip
                </span>
              </div>
            </header>

            <div className="relative mt-2 min-h-0 flex-[1.05] basis-0">
              {previewUrl ? (
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-xl border-2 border-ink bg-sky/35 p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Fit preview"
                    className="max-h-full max-w-full object-contain object-center"
                  />
                </div>
              ) : (
                <div className="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-ink/40 bg-sky/50 px-2 text-center text-xs font-semibold text-muted">
                  Fit photo
                </div>
              )}
            </div>

            <p className="relative mt-2 line-clamp-5 shrink-0 text-[11px] leading-snug">
              {roast.fullRoast}
            </p>

            <ul className="relative mt-1.5 shrink-0 space-y-0.5 border-t-2 border-ink/15 pt-1.5">
              {roast.styleTips.slice(0, 3).map((tip) => (
                <li key={tip} className="flex gap-1.5 text-[10px] leading-snug">
                  <span className="mt-0.5 shrink-0 font-extrabold text-magenta">
                    →
                  </span>
                  <span className="min-w-0">{tip}</span>
                </li>
              ))}
            </ul>

            <p className="relative mt-auto pt-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
              roastmyfit.app · {INSTAGRAM_POST_WIDTH}×{INSTAGRAM_POST_HEIGHT} post
            </p>
          </div>
        </article>
      </div>

      <div className="flex flex-col items-center gap-3">
        <div className="flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleDownload}
            disabled={busy !== null}
            className="scratch-border-magenta rounded-full bg-lime px-7 py-3.5 text-sm font-extrabold uppercase tracking-wide transition-transform hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy === "download" ? "Saving…" : "Download card"}
          </button>
          <button
            type="button"
            onClick={handleShareInstagram}
            disabled={busy !== null}
            className="rounded-full border-[3px] border-ink bg-cyan px-7 py-3.5 text-sm font-extrabold uppercase tracking-wide shadow-[6px_6px_0_#ff2e7e] transition-transform hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy === "instagram" ? "Prepping…" : "Share to Instagram"}
          </button>
        </div>

        {actionError ? (
          <p className="text-center text-sm font-medium text-magenta" role="alert">
            {actionError}
          </p>
        ) : toast ? (
          <p
            className="max-w-sm rounded-xl border-2 border-ink bg-mustard px-3 py-2 text-center text-sm font-semibold"
            role="status"
          >
            {toast}
          </p>
        ) : (
          <p className="text-center text-xs text-muted">
            PNG · {INSTAGRAM_POST_WIDTH}×{INSTAGRAM_POST_HEIGHT} (4:5) · posts to
            Instagram with no crop
          </p>
        )}
      </div>
    </div>
  );
}
