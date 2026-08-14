"use client";

type HeroProps = {
  onCta: () => void;
};

export function Hero({ onCta }: HeroProps) {
  return (
    <header className="relative min-h-[100svh] overflow-hidden atmosphere">
      <div className="pointer-events-none absolute inset-0 halftone opacity-70" />
      <div className="anim-float pointer-events-none absolute -left-16 top-24 h-56 w-56 rounded-full bg-lime/50 blur-2xl" />
      <div
        className="anim-float pointer-events-none absolute -right-10 bottom-28 h-64 w-64 rounded-full bg-magenta/35 blur-2xl"
        style={{ animationDelay: "-3s" }}
      />
      <div
        className="anim-float pointer-events-none absolute left-1/3 top-1/2 h-40 w-40 rounded-full bg-cyan/40 blur-xl"
        style={{ animationDelay: "-5s" }}
      />

      <nav className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <span className="font-display text-sm font-extrabold tracking-tight sm:text-base">
          ROAST MY FIT
        </span>
        <span className="rounded-full border-2 border-ink bg-mustard px-3 py-1 text-xs font-bold uppercase tracking-wide">
          Fit check or die
        </span>
      </nav>

      <div className="relative z-10 mx-auto flex min-h-[calc(100svh-72px)] w-full max-w-6xl flex-col justify-center px-5 pb-16 pt-6 sm:px-8">
        <p className="mb-4 max-w-xl text-sm font-semibold uppercase tracking-[0.18em] text-muted">
          GenZ fashion court is in session
        </p>

        <h1 className="anim-brand font-display max-w-4xl text-[clamp(3.2rem,12vw,7.5rem)] font-extrabold leading-[0.9] tracking-[-0.04em]">
          Roast
          <br />
          My Fit
        </h1>

        <p className="mt-6 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
          Drop a fit pic. We look at the photo, serve a savage roast and a drip
          score — no soft launches.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onCta}
            className="cta-shimmer scratch-border rounded-full px-7 py-3.5 text-sm font-extrabold uppercase tracking-wide transition-transform hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            Get roasted
          </button>
          <span className="text-sm font-medium text-muted">Free teaser · ₹49 full verdict</span>
        </div>
      </div>
    </header>
  );
}
