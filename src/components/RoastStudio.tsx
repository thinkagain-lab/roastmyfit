"use client";

import { useCallback, useRef, useState } from "react";
import { Paywall, TeaserPanel, UnlockedBanner } from "@/components/Paywall";
import { ResultCard } from "@/components/ResultCard";
import { dataUrlToBlob, fileToCompressedDataUrl } from "@/lib/image";
import type { RoastPayload, RoastTeaserResponse } from "@/lib/types";

type Phase = "idle" | "teaser" | "unlocked";

export function RoastStudio() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [teaser, setTeaser] = useState<RoastTeaserResponse | null>(null);
  const [fullRoast, setFullRoast] = useState<(RoastPayload & { id: string }) | null>(
    null
  );
  const [paywallOpen, setPaywallOpen] = useState(false);

  const onFileChange = useCallback(
    (next: File | null) => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (!next) {
        setFile(null);
        setPreviewUrl(null);
        setFileName(null);
        return;
      }
      if (!next.type.startsWith("image/") && next.type !== "") {
        setError("Please upload an image file.");
        return;
      }
      if (next.size > 8 * 1024 * 1024) {
        setError("Keep the image under 8MB.");
        return;
      }
      setError(null);
      setFile(next);
      setFileName(next.name);
      setPreviewUrl(URL.createObjectURL(next));
      setPhase("idle");
      setTeaser(null);
      setFullRoast(null);
    },
    [previewUrl]
  );

  async function handleRoast(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!file) {
      setError("Upload a fit photo first.");
      return;
    }

    setBusy(true);
    setPhase("idle");
    setTeaser(null);
    setFullRoast(null);

    try {
      const image = await fileToCompressedDataUrl(file);
      const jpeg = dataUrlToBlob(image);
      const form = new FormData();
      form.append("action", "tease");
      form.append("image", jpeg, "fit.jpg");

      const res = await fetch("/api/roast", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Roast failed");
      setTeaser(data as RoastTeaserResponse);
      setPhase("teaser");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  async function handleUnlock() {
    if (!teaser?.id) return;
    setBusy(true);
    setError(null);
    try {
      // Mock payment success — replace with Razorpay/Stripe confirm before unlock.
      const res = await fetch("/api/roast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "unlock",
          roastId: teaser.id,
          unlockToken: teaser.unlockToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unlock failed");
      setFullRoast(data as RoastPayload & { id: string });
      setPhase("unlocked");
      setPaywallOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unlock failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="studio" className="relative scroll-mt-8 py-16 sm:py-24">
      <div className="mx-auto w-full max-w-3xl px-5 sm:px-8">
        <div className="mb-8">
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Drop the fit
          </h2>
          <p className="mt-2 max-w-xl text-muted">
            Upload a photo. Hit roast. The AI actually looks at your fit — no essay
            required.
          </p>
        </div>

        <form onSubmit={handleRoast} className="space-y-5">
          <label
            className="scratch-border group block cursor-pointer rounded-2xl bg-sky/35 p-5 transition-colors hover:bg-sky/55"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const dropped = e.dataTransfer.files?.[0] ?? null;
              onFileChange(dropped);
            }}
          >
            <input
              ref={fileRef}
              type="file"
              name="fit"
              accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,image/*"
              className="sr-only"
              onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
            />
            {previewUrl ? (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Outfit preview"
                  className="h-40 w-full rounded-xl border-2 border-ink object-cover sm:h-36 sm:w-36"
                />
                <div>
                  <p className="font-semibold">{fileName}</p>
                  <p className="mt-1 text-sm text-muted">Tap to swap the photo</p>
                  <button
                    type="button"
                    className="mt-3 text-sm font-bold text-magenta underline"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onFileChange(null);
                      if (fileRef.current) fileRef.current.value = "";
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center">
                <p className="font-display text-xl font-extrabold">Upload fit photo</p>
                <p className="mt-1 text-sm text-muted">
                  Drag & drop or tap · PNG/JPG · required
                </p>
              </div>
            )}
          </label>

          {error ? (
            <p className="rounded-xl border-2 border-magenta bg-magenta/10 px-3 py-2 text-sm font-medium">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={busy || !file}
            className="cta-shimmer scratch-border w-full rounded-full px-6 py-3.5 text-sm font-extrabold uppercase tracking-wide disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {busy && phase !== "unlocked" ? "Roasting…" : "Roast me"}
          </button>
        </form>

        <div className="mt-10 space-y-6">
          {phase === "teaser" && teaser ? (
            <TeaserPanel teaser={teaser} onUnlockClick={() => setPaywallOpen(true)} />
          ) : null}

          {phase === "unlocked" && fullRoast ? (
            <>
              <UnlockedBanner roast={fullRoast} />
              <ResultCard roast={fullRoast} previewUrl={previewUrl} />
            </>
          ) : null}
        </div>
      </div>

      <Paywall
        open={paywallOpen}
        busy={busy}
        onClose={() => setPaywallOpen(false)}
        onUnlock={handleUnlock}
      />
    </section>
  );
}
