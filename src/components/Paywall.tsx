"use client";

import { UNLOCK_LABEL, createMockCheckout } from "@/lib/payment";
import type { RoastPayload, RoastTeaserResponse } from "@/lib/types";

type PaywallProps = {
  open: boolean;
  busy: boolean;
  onClose: () => void;
  onUnlock: () => void;
};

export function Paywall({ open, busy, onClose, onUnlock }: PaywallProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="paywall-title"
    >
      <div className="scratch-border w-full max-w-md rounded-2xl bg-paper p-6 anim-reveal">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-magenta">
              Paywall
            </p>
            <h2 id="paywall-title" className="font-display mt-1 text-2xl font-extrabold">
              Unlock the full roast
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border-2 border-ink px-2.5 py-1 text-sm font-bold"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <ul className="mt-4 space-y-2 text-sm text-muted">
          <li>✓ Unblurred drip score /100</li>
          <li>✓ Full savage roast</li>
          <li>✓ Style tips + shareable result card</li>
        </ul>

        <p className="mt-4 rounded-xl border-2 border-dashed border-ink/30 bg-sky/40 px-3 py-2 text-xs text-muted">
          Mock payment for now ({createMockCheckout().provider}). Hook up Razorpay or
          Stripe later via <code className="font-semibold">NEXT_PUBLIC_PAYMENT_PROVIDER</code>.
        </p>

        <button
          type="button"
          disabled={busy}
          onClick={onUnlock}
          className="cta-shimmer scratch-border mt-5 w-full rounded-full px-5 py-3.5 text-sm font-extrabold uppercase tracking-wide disabled:opacity-60"
        >
          {busy ? "Unlocking…" : UNLOCK_LABEL}
        </button>
      </div>
    </div>
  );
}

type TeaserProps = {
  teaser: RoastTeaserResponse;
  onUnlockClick: () => void;
};

export function TeaserPanel({ teaser, onUnlockClick }: TeaserProps) {
  return (
    <section className="anim-reveal scratch-border rounded-2xl bg-mustard/40 p-5 sm:p-6">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Free teaser</p>
      <p className="font-display mt-2 text-2xl font-extrabold leading-tight sm:text-3xl">
        “{teaser.teaser}”
      </p>
      <p className="mt-2 inline-block rounded-full border-2 border-ink bg-paper px-3 py-1 text-xs font-bold">
        {teaser.vibeTag}
      </p>

      <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-muted">Drip score</p>
          <p className="anim-locked font-display mt-1 select-none text-5xl font-extrabold text-locked">
            ??
          </p>
          <p className="text-xs text-muted">Blurred until unlock</p>
        </div>
        <button
          type="button"
          onClick={onUnlockClick}
          className="scratch-border-magenta rounded-full bg-lime px-6 py-3 text-sm font-extrabold uppercase tracking-wide"
        >
          {UNLOCK_LABEL}
        </button>
      </div>
      {teaser.mock ? (
        <p className="mt-4 text-xs font-medium text-muted">
          Witty offline mock — Groq key missing, invalid, or the vision call failed.
          Check the terminal for{" "}
          <code className="text-ink">[roast]</code> logs, then restart{" "}
          <code className="text-ink">npm run dev</code>.
        </p>
      ) : null}
    </section>
  );
}

export function UnlockedBanner({ roast }: { roast: RoastPayload }) {
  return (
    <div className="anim-reveal mb-4 flex flex-wrap items-center gap-3">
      <span className="rounded-full border-2 border-ink bg-lime px-3 py-1 text-xs font-extrabold uppercase">
        Unlocked
      </span>
      <span className="text-sm text-muted">
        Drip score <strong className="text-ink">{roast.dripScore}/100</strong>
      </span>
    </div>
  );
}
