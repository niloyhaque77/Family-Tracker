"use client";

import Image from "next/image";

const familyQuote = "Through every storm and every sunshine, sticking together is what makes us a family.";

export default function FamilyPortalWelcome({ onEnter }: { onEnter: () => void }) {
  return (
    <main className="entry-welcome relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080b14] px-4 py-8 text-white sm:px-8">
      <section className="w-full max-w-5xl" aria-label="Family welcome">
        <h1 className="mb-4 text-center text-xl font-semibold tracking-tight text-slate-200 sm:mb-6 sm:text-2xl">Welcome to Our Home</h1>
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-[#111827] shadow-2xl shadow-black/30">
          <Image src="/family-photo.jpg" alt="Our family" fill priority sizes="(max-width: 1024px) 100vw, 960px" className="object-contain" />
        </div>
        <blockquote className="mt-4 text-center text-base font-medium leading-relaxed text-gray-100 sm:mt-6 sm:text-xl">&quot;{familyQuote}&quot;</blockquote>
      </section>

      <div className="entry-welcome-shade" aria-hidden="true" />
      <div className="entry-welcome-dialog-wrap">
        <section role="dialog" aria-modal="true" aria-labelledby="family-welcome-heading" aria-describedby="family-welcome-description" className="entry-welcome-dialog">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200/80">Welcome to our family portal</p>
          <h2 id="family-welcome-heading" className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">This Is Our Family Space.</h2>
          <p id="family-welcome-description" className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base sm:leading-8">This platform was created especially for our family to keep track of our money, expenses, contributions, and payments. Every activity is recorded with its exact date and time, helping us stay organized and keep everything transparent.</p>
          <p className="mt-6 text-sm font-bold tracking-[0.16em] text-rose-100 sm:text-base">SPECIALLY MADE FOR MISHAPAU</p>
          <button type="button" autoFocus onClick={onEnter} className="mt-8 inline-flex min-h-12 items-center justify-center rounded-xl border border-cyan-200/30 bg-cyan-300/10 px-6 py-3 text-sm font-semibold text-cyan-50 shadow-lg shadow-cyan-950/20 transition hover:-translate-y-0.5 hover:border-cyan-100/50 hover:bg-cyan-300/15 focus:outline-none focus:ring-2 focus:ring-cyan-200">Enter Family Portal</button>
        </section>
      </div>
    </main>
  );
}
