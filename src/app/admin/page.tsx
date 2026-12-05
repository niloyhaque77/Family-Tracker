import { Suspense } from "react";
import ActivityDashboard from "./ActivityDashboard";

export const instant = false;

export default function AdminHomePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-12">
      <header className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-200">Admin</p>
        <h1 className="mt-2 text-2xl font-bold text-white">Profile login history</h1>
        <p className="mt-2 text-sm text-gray-400">See which profile logged in and when during the last 3 days.</p>
      </header>
      <Suspense fallback={<section className="portal-card rounded-3xl p-7 text-sm text-gray-400">Loading login history…</section>}>
        <ActivityDashboard />
      </Suspense>
    </main>
  );
}
