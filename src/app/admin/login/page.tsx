"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not sign in.");
      router.replace("/admin");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[65vh] w-full max-w-md items-center px-4 py-10">
      <section className="portal-card w-full rounded-3xl p-5 sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-200">Private sign-in</p>
        <h1 className="mt-2 text-2xl font-bold text-white">Niloy · Admin</h1>
        <p className="mt-2 text-sm text-gray-400">Sign in with the private Admin username and password.</p>
        {message && <p role="alert" className="mt-4 rounded-xl border border-rose-300/20 bg-rose-300/10 p-3 text-sm text-rose-100">{message}</p>}
        <form onSubmit={submit} className="mt-5 space-y-3.5">
          <label className="block text-sm text-gray-300">
            Username
            <input autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} className="mt-1.5 w-full rounded-xl border border-white/10 bg-black/20 px-3.5 py-3 text-white outline-none focus:border-violet-400" />
          </label>
          <label className="block text-sm text-gray-300">
            Password
            <input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 w-full rounded-xl border border-white/10 bg-black/20 px-3.5 py-3 text-white outline-none focus:border-violet-400" />
          </label>
          <button disabled={busy} className="w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60">
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
