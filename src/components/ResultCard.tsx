"use client";

import { useEffect, useRef, useState } from "react";
import {
  canShareFiles,
  captureCardFile,
  downloadPngFile,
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
        setToast("Card saved to your downloads");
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
            "Roasted my fit — pick Instagram for your Story"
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
      setToast("Card saved — Instagram opened so you can post to Story");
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
      <article
        ref={cardRef}
        id="share-card"
        className="scratch-border-magenta anim-reveal overflow-hidden rounded-2xl bg-paper"
      >
        <div className="atmosphere relative px-5 py-6 sm:px-7">
          <div className="absolute inset-0 halftone opacity-50" />
          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-xs font-extrabold tracking-[0.2em] text-muted">
                ROAST MY FIT
              </p>
              <h3 className="font-display mt-1 text-2xl font-extrabold leading-none sm:text-3xl">
                {roast.vibeTag}
              </h3>
            </div>
            <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-[3px] border-ink bg-lime text-center shadow-[3px_3px_0_#141414]">
              <span className="font-display text-3xl font-extrabold leading-none">
                {roast.dripScore}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wide">drip</span>
            </div>
          </div>

          <div className="relative mt-5 grid gap-4 sm:grid-cols-[120px_1fr]">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Fit preview"
                className="h-28 w-full rounded-xl border-2 border-ink object-cover sm:h-32"
              />
            ) : (
              <div className="flex h-28 items-center justify-center rounded-xl border-2 border-dashed border-ink/40 bg-sky/50 px-2 text-center text-xs font-semibold text-muted sm:h-32">
                Fit photo
              </div>
            )}
            <p className="text-sm leading-relaxed sm:text-base">{roast.fullRoast}</p>
          </div>

          <ul className="relative mt-5 space-y-2 border-t-2 border-ink/15 pt-4">
            {roast.styleTips.map((tip) => (
              <li key={tip} className="flex gap-2 text-sm">
                <span className="mt-0.5 font-extrabold text-magenta">→</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>

          <p className="relative mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
            roastmyfit.app · save this card
          </p>
        </div>
      </article>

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
            PNG · phone share sheet picks Instagram · desktop saves then open IG
          </p>
        )}
      </div>
    </div>
  );
}
