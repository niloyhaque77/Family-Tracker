import { requireAdminSession } from "../../lib/admin-session";
import ActivityDashboard from "./ActivityDashboard";

export const instant = false;

export default async function AdminHomePage() {
  await requireAdminSession();

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:py-12">
      <section className="portal-card rounded-3xl p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-200">Admin</p>
            <h1 className="mt-2 text-2xl font-bold text-white">Family activity</h1>
            <p className="mt-2 text-sm text-gray-400">Live presence and recent family profile activity.</p>
          </div>
          <form action="/api/admin/logout" method="post">
            <button className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-gray-200 hover:bg-white/5">Sign out</button>
          </form>
        </div>
      </section>
      <ActivityDashboard />
    </main>
  );
}
