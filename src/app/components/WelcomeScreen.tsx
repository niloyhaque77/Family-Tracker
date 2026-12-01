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
      className={`welcome-screen flex min-h-screen items-center justify-center bg-[#080b14] px-5 py-8 text-white sm:px-8 ${leaving ? "welcome-screen--leaving" : ""}`}
      onClick={transition}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-label="Family welcome screen. Select or tap to continue."
    >
      <section className="w-full max-w-5xl">
        <h1 className="mb-5 text-center text-2xl font-semibold tracking-tight sm:mb-7 sm:text-3xl">
          Welcome to Our Home
        </h1>
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-[#111827] shadow-2xl shadow-black/30">
          <Image
            src="/family-photo.jpg"
            alt="Our family"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 960px"
            className="object-contain"
          />
        </div>
        <blockquote className="welcome-quote mt-5 text-center text-lg font-medium leading-relaxed text-gray-100 sm:mt-7 sm:text-2xl">
          &quot;{welcomeQuote}&quot;
        </blockquote>
      </section>
    </main>
  );
}
