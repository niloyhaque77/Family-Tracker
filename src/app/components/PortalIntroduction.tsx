"use client";

export default function PortalIntroduction({ onContinue }: { onContinue: () => void }) {
  return (
    <main className="portal-intro relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080b14] px-5 py-12 text-white sm:px-8">
      <div className="portal-intro-light" aria-hidden="true" />
      <section className="portal-intro-panel relative z-10 w-full max-w-3xl rounded-[2rem] border border-white/10 bg-[#101725]/90 p-7 text-center shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-200/80">A shared space for our family</p>
        <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-5xl">
          This Is a <span className="text-cyan-200">Family Expenses Tracker</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-gray-300 sm:text-lg sm:leading-8">
          A place where our family can keep track of expenses, contributions, payments, and memories together. Everything is organized in one place, making it easier for us to stay connected and manage our family finances.
        </p>
        <div className="portal-intro-special mx-auto mt-9 inline-flex max-w-full items-center justify-center rounded-2xl border border-rose-200/20 bg-rose-300/[0.06] px-5 py-4 sm:px-8 sm:py-5">
          <p className="text-balance text-lg font-bold tracking-[0.06em] text-rose-100 sm:text-2xl">
            THIS SITE IS SPECIALLY FOR MISHAPU <span aria-label="love">❤️</span>
          </p>
        </div>
        <div className="mt-9">
          <button
            type="button"
            onClick={onContinue}
            className="rounded-xl border border-cyan-200/25 bg-cyan-100/[0.08] px-6 py-3 text-sm font-semibold text-cyan-50 transition hover:border-cyan-100/45 hover:bg-cyan-100/[0.13] focus:outline-none focus:ring-2 focus:ring-cyan-200"
          >
            Choose a family profile
          </button>
        </div>
      </section>
    </main>
  );
}
