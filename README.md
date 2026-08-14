# Roast My Fit

Savage GenZ fit-check web app. Upload an outfit photo — get a free teaser roast, then unlock the full verdict, drip score, style tips, and a shareable result card. Photo-only: the model sees your fit via Groq vision.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Groq vision (`qwen/qwen3.6-27b`) with offline witty mock fallback
- Mock ₹49 paywall (structured for Razorpay / Stripe later)

## Setup

```bash
npm install
cp .env.example .env.local
# Optional: add GROQ_API_KEY=... to .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `GROQ_API_KEY` | No | Groq API key. If missing, the app uses built-in mock roasts. |
| `ROAST_TOKEN_SECRET` | No | HMAC secret for unlock tokens (falls back to Groq key / dev secret). |
| `NEXT_PUBLIC_PAYMENT_PROVIDER` | No | `mock` (default), or later `razorpay` / `stripe`. |

See `.env.example`.

## Scripts

```bash
npm run dev      # local development
npm run build    # production build
npm run start    # serve production build
npm run lint     # eslint
```

## How it works

1. **Hero** — brand-first landing; CTA scrolls to the studio.
2. **Upload** — drop a fit photo (required). Client compresses/resizes to a JPEG data URL.
3. **`POST /api/roast`** (`action: "tease"`, `image`) — Groq vision model sees the photo and returns a short teaser + vibe tag; drip score stays locked.
4. **Paywall** — mock “Unlock for ₹49” (no real charge).
5. **`POST /api/roast`** (`action: "unlock"`, `roastId` + `unlockToken`) — returns full roast, drip score `/100`, style tips.
6. **Result card** — screenshot-friendly share block with your photo.

Without `GROQ_API_KEY`, teaser/unlock still work using deterministic mock roasts seeded from the image.

## Monetization

- Free: teaser line + locked score.
- Paid (₹49 mock): full roast, score, tips, share card.
- Payment module: `src/lib/payment.ts` — swap `PAYMENT_PROVIDER` and replace the mock unlock path in `RoastStudio` / paywall with Razorpay Checkout or Stripe Payment Element when ready.

## Deploy on Vercel

1. Push the repo to GitHub.
2. Import the project in [Vercel](https://vercel.com).
3. Add env vars (`GROQ_API_KEY`, optional `NEXT_PUBLIC_PAYMENT_PROVIDER`).
4. Deploy. Framework preset: Next.js.

```bash
npx vercel
```

## Key files

- `src/app/page.tsx` — landing composition
- `src/components/Hero.tsx` — brand-first hero
- `src/components/RoastStudio.tsx` — upload → roast → unlock flow
- `src/components/ResultCard.tsx` — shareable card
- `src/components/Paywall.tsx` — mock paywall UI
- `src/app/api/roast/route.ts` — roast API
- `src/lib/groq.ts` — Groq vision + mock fallback
- `src/lib/image.ts` — client compress + server data-URL checks
- `src/lib/payment.ts` — pricing / provider hook

## License

Private / your project — use as you like.
