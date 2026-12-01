"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

const welcomeQuote =
  "Through every storm and every sunshine, sticking together is what makes us a family.";

export default function WelcomeScreen({ onComplete }: { onComplete: () => void }) {
  const started = useRef(false);
  const finishTimer = useRef<number | null>(null);
  const [leaving, setLeaving] = useState(false);

  const transition = useCallback(() => {
    if (started.current) return;
    started.current = true;
    setLeaving(true);
    finishTimer.current = window.setTimeout(onComplete, 700);
  }, [onComplete]);

  useEffect(() => {
    const timer = window.setTimeout(transition, 6000);
    return () => {
      window.clearTimeout(timer);
      if (finishTimer.current) window.clearTimeout(finishTimer.current);
    };
  }, [transition]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      transition();
    }
  }

  return (
    <main
      className={`welcome-screen relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8 text-white sm:px-8 ${leaving ? "welcome-screen--leaving" : ""}`}
      onClick={transition}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-label="Family welcome screen. Select or tap to continue."
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.2),transparent_60%)]"
      />
      <section className="relative z-10 w-full max-w-5xl">
        <div className="mb-5 text-center sm:mb-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-violet-200">
            Uttara Sector 12 · Home
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-4xl">
            Welcome to Our Home<span className="text-violet-400">.</span>
          </h1>
        </div>
        <div className="portal-card relative aspect-video w-full overflow-hidden rounded-3xl p-1.5 shadow-2xl shadow-black/40">
          <div className="relative h-full w-full overflow-hidden rounded-[1.2rem] bg-[#0a0e19]">
            <Image
              src="/family-photo.jpg"
              alt="Our family"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 960px"
              className="object-contain"
            />
          </div>
        </div>
        <blockquote className="welcome-quote mx-auto mt-6 max-w-3xl text-center text-base font-medium leading-relaxed text-gray-100 sm:mt-8 sm:text-2xl">
          &quot;{welcomeQuote}&quot;
        </blockquote>
        <p className="mt-6 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-4 py-1.5 text-xs text-gray-300">
            Tap anywhere to continue &rarr;
          </span>
        </p>
      </section>
    </main>
  );
}
