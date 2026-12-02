import { requireVerifiedAdmin } from "../../lib/supabase/admin-auth";

export const instant = false;

export default async function AdminHomePage() {
  await requireVerifiedAdmin();

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-12">
      <section className="portal-card rounded-3xl p-5 sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-200">Verified Supabase Auth</p>
        <h1 className="mt-2 text-2xl font-bold text-white">Admin account</h1>
        <p className="mt-2 text-sm text-gray-400">Signed in as the database-assigned Admin identity.</p>
        <form action="/api/admin/logout" method="post" className="mt-5">
          <button className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-gray-200 hover:bg-white/5">Sign out</button>
        </form>
      </section>
    </main>
  );
}
