"use client";

import { Hero } from "@/components/Hero";
import { RoastStudio } from "@/components/RoastStudio";

export default function HomePage() {
  return (
    <main>
      <Hero
        onCta={() => {
          document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      <div className="border-y-[3px] border-ink bg-lime">
        <p className="mx-auto max-w-6xl px-5 py-3 text-center text-sm font-extrabold uppercase tracking-[0.14em] sm:px-8">
          Upload · Get roasted · Unlock drip · Share the carnage
        </p>
      </div>

      <div className="atmosphere relative">
        <div className="pointer-events-none absolute inset-0 halftone opacity-40" />
        <RoastStudio />
      </div>

      <footer className="border-t-[3px] border-ink bg-ink px-5 py-10 text-paper sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-display text-2xl font-extrabold">Roast My Fit</p>
            <p className="mt-1 max-w-md text-sm text-paper/70">
              Built for chaotic fit checks. AI optional — witty mocks when Groq is offline.
            </p>
          </div>
          <p className="text-xs text-paper/50">₹49 unlock · mock checkout ready for Razorpay</p>
        </div>
      </footer>
    </main>
  );
}
