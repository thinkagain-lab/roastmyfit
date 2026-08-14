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

function dripTier(score: number) {
  if (score >= 75) return { label: "ICONIC", tone: "bg-lime text-ink" };
  if (score >= 55) return { label: "MID", tone: "bg-mustard text-ink" };
  return { label: "COOKED", tone: "bg-magenta text-paper" };
}

export function ResultCard({ roast, previewUrl }: ResultCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const [busy, setBusy] = useState<ActionBusy>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const tier = dripTier(roast.dripScore);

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
      <div className="anim-reveal mx-auto w-full max-w-[360px] shadow-[8px_8px_0_#141414]">
        <article
          ref={cardRef}
          id="share-card"
          className="share-card-shell flex aspect-[4/5] w-full flex-col overflow-hidden border-[5px] border-ink"
        >
          {/* Top banner */}
          <div className="share-card-banner relative shrink-0 px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="rounded-sm bg-lime px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider text-ink">
                  ★
                </span>
                <p className="font-display text-[11px] font-extrabold uppercase tracking-[0.22em] text-paper">
                  Roast My Fit
                </p>
              </div>
              <span
                className={`rounded-full border-2 border-ink px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-wide ${tier.tone}`}
              >
                {tier.label}
              </span>
            </div>
            <p className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.18em] text-paper/70">
              fit court verdict · no cap edition
            </p>
          </div>

          <div className="share-card-grid relative flex min-h-0 flex-1 flex-col px-3 pb-3 pt-2.5">
            <div className="pointer-events-none absolute -right-3 top-8 h-14 w-14 rounded-full bg-cyan/50 blur-xl" />
            <div className="pointer-events-none absolute -left-2 bottom-16 h-12 w-12 rounded-full bg-lime/55 blur-lg" />

            {/* Polaroid photo */}
            <div className="share-card-polaroid relative z-[1] mx-auto w-[92%] shrink-0 border-[4px] border-ink bg-paper p-1.5">
              <div className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden border-2 border-ink bg-ink">
                {previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewUrl}
                    alt="Fit preview"
                    className="max-h-full max-w-full object-contain object-center"
                  />
                ) : (
                  <span className="text-[10px] font-bold uppercase tracking-wide text-paper/60">
                    Fit photo
                  </span>
                )}
              </div>
              <p className="mt-1 text-center font-display text-[9px] font-extrabold uppercase tracking-[0.2em] text-muted">
                Exhibit A · the fit
              </p>
            </div>

            {/* Vibe + drip stickers */}
            <div className="relative z-[2] -mt-3 flex items-end justify-between gap-2 px-0.5">
              <div className="share-card-vibe max-w-[68%] rounded-xl border-[3px] border-ink bg-lime px-2.5 py-1.5">
                <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-ink/70">
                  vibe check
                </p>
                <h3 className="font-display line-clamp-2 text-[1.35rem] font-extrabold leading-[0.88] text-ink">
                  {roast.vibeTag}
                </h3>
              </div>
              <div className="share-card-drip flex h-[4.5rem] w-[4.5rem] shrink-0 flex-col items-center justify-center rounded-full border-[3px] border-ink bg-magenta text-paper">
                <span className="font-display text-[1.75rem] font-extrabold leading-none">
                  {roast.dripScore}
                </span>
                <span className="text-[8px] font-extrabold uppercase tracking-wider">
                  drip
                </span>
              </div>
            </div>

            {/* Verdict */}
            <div className="share-card-verdict relative z-[1] mt-2 shrink-0 rounded-xl border-[3px] border-ink bg-paper/95 p-2">
              <div className="mb-1 flex items-center gap-1.5">
                <span className="rounded-sm bg-magenta px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-wide text-paper">
                  the roast
                </span>
                <span className="text-[8px] font-bold uppercase tracking-wide text-muted">
                  savage but legal
                </span>
              </div>
              <p className="line-clamp-4 text-[10.5px] font-semibold leading-snug text-ink">
                {roast.fullRoast}
              </p>
            </div>

            {/* Tips */}
            <div className="relative z-[1] mt-2 shrink-0">
              <p className="mb-1 font-display text-[9px] font-extrabold uppercase tracking-[0.18em] text-magenta">
                fix the fit ↓
              </p>
              <ul className="space-y-1">
                {roast.styleTips.slice(0, 3).map((tip, i) => (
                  <li
                    key={tip}
                    className={`share-card-tip flex items-start gap-1.5 rounded-lg border-2 border-ink px-2 py-1 text-[9.5px] font-semibold leading-snug ${
                      i === 0
                        ? "bg-cyan/80"
                        : i === 1
                          ? "bg-mustard/90"
                          : "bg-sky/90"
                    }`}
                  >
                    <span className="font-display shrink-0 text-[10px] font-extrabold text-magenta">
                      {i + 1}
                    </span>
                    <span className="min-w-0">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Footer */}
            <div className="relative z-[1] mt-auto flex items-end justify-between gap-2 pt-2">
              <p className="font-display text-[9px] font-extrabold uppercase leading-tight tracking-[0.12em] text-ink">
                roastmyfit.app
                <br />
                <span className="text-[8px] text-muted">post this · tag us</span>
              </p>
              <div className="rounded-md border-2 border-ink bg-ink px-2 py-1 text-right">
                <p className="text-[7px] font-bold uppercase tracking-widest text-lime">
                  ig ready
                </p>
                <p className="font-display text-[10px] font-extrabold text-paper">
                  1080×1350
                </p>
              </div>
            </div>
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
            GenZ share card · {INSTAGRAM_POST_WIDTH}×{INSTAGRAM_POST_HEIGHT} · posts
            with no crop
          </p>
        )}
      </div>
    </div>
  );
}
