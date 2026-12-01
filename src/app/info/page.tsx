"use client";

import { FormEvent, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createClient } from "../../lib/supabase/client";
import { useMemberAvatars } from "../components/AvatarProvider";

type FeatureRequest = { id: string; member_name: string; request_text: string; created_at: string };
const subscribeToClock = () => () => {};
const getToday = () => new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "Asia/Dhaka" }).format(new Date());
const getServerToday = () => "";

export default function InfoPage() {
  const { currentMember } = useMemberAvatars();
  const [request, setRequest] = useState("");
  const [requests, setRequests] = useState<FeatureRequest[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const clientRef = useRef<ReturnType<typeof createClient> | null>(null);
  const today = useSyncExternalStore(subscribeToClock, getToday, getServerToday);

  useEffect(() => {
    let active = true;
    let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null = null;
    try {
      const client = createClient();
      clientRef.current = client;
      const loadRequests = async () => {
        const { data, error: queryError } = await client.from("fp_online_feature_requests").select("id,member_name,request_text,created_at").order("created_at", { ascending: false }).limit(100);
        if (!active) return;
        if (queryError) setError(true);
        else { setRequests((data ?? []) as FeatureRequest[]); setError(false); }
        setReady(true);
      };
      void loadRequests();
      channel = client.channel("fp-online-feature-requests").on("postgres_changes", { event: "*", schema: "public", table: "fp_online_feature_requests" }, () => { void loadRequests(); }).subscribe();
    } catch {
      queueMicrotask(() => {
        if (active) { setError(true); setReady(true); }
      });
    }
    return () => {
      active = false;
      if (channel && clientRef.current) void clientRef.current.removeChannel(channel);
    };
  }, []);

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = request.trim();
    if (!text) { setMessage("Please enter a feature request before submitting."); return; }
    const client = clientRef.current;
    if (!client || saving) { setMessage("The request service is not ready. Try again in a moment."); return; }
    setSaving(true);
    setMessage("");
    const { data, error: insertError } = await client.from("fp_online_feature_requests").insert({ member_name: currentMember ?? "Family member", request_text: text }).select("id,member_name,request_text,created_at").single();
    setSaving(false);
    if (insertError || !data) {
      setError(true);
      setMessage("Could not save this request. Check the Supabase setup and try again.");
      return;
    }
    setRequests((current) => [data as FeatureRequest, ...current].slice(0, 100));
    setRequest("");
    setError(false);
    setMessage("Your request was saved and shared with the family.");
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-8 text-white sm:px-6 lg:px-8">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">Family Portal</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Info &amp; Feature Requests</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-400">Share an idea for improving the portal. Saved requests are visible to everyone using this shared family site.</p>
      </header>

      {error && <p role="alert" className="mb-5 rounded-xl border border-amber-300/20 bg-amber-400/10 p-4 text-sm text-amber-100">Supabase could not load or save feature requests. Check the connection and run supabase/family-portal-online.sql.</p>}
      <form onSubmit={submitRequest} className="rounded-3xl border border-white/10 bg-[#111827] p-5 sm:p-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm text-gray-300">Selected family profile<input readOnly value={currentMember ?? "No profile selected"} className="mt-2 w-full rounded-xl border border-white/10 bg-[#080b14] px-4 py-3 text-white" /></label>
          <label className="text-sm text-gray-300">Date<input readOnly value={today} className="mt-2 w-full rounded-xl border border-white/10 bg-[#080b14] px-4 py-3 text-white" /></label>
        </div>
        <label htmlFor="feature-request" className="mt-5 block text-sm text-gray-300">Your feature request</label>
        <textarea id="feature-request" value={request} onChange={(event) => { setRequest(event.target.value); setMessage(""); }} rows={6} maxLength={2000} placeholder="Describe an idea that would help your family..." className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-[#080b14] px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-violet-300/40 focus:outline-none focus:ring-2 focus:ring-violet-300/20" />
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p aria-live="polite" className={`text-sm ${error ? "text-amber-200" : "text-emerald-200"}`}>{message}</p>
          <button type="submit" disabled={!ready || saving} className="rounded-xl border border-violet-300/20 bg-violet-500/15 px-5 py-3 text-sm font-medium text-violet-100 transition hover:bg-violet-500/25 disabled:opacity-50">{saving ? "Submitting..." : "Submit request"}</button>
        </div>
        <p className="mt-4 text-xs leading-5 text-gray-500">The selected profile is a local convenience setting, not a verified identity.</p>
      </form>

      <section className="mt-8" aria-labelledby="requests-heading">
        <div className="flex items-center justify-between gap-3"><h2 id="requests-heading" className="text-xl font-semibold">Family requests</h2><span className="text-xs text-gray-500">Newest first</span></div>
        {!ready ? <p className="mt-4 rounded-2xl border border-white/10 bg-[#111827] p-5 text-sm text-gray-400">Loading requests...</p> : requests.length === 0 ? <p className="mt-4 rounded-2xl border border-white/10 bg-[#111827] p-5 text-sm text-gray-400">No feature requests yet.</p> : <ul className="mt-4 space-y-3">{requests.map((item) => <li key={item.id} className="rounded-2xl border border-white/10 bg-[#111827] p-5"><p className="whitespace-pre-wrap text-sm leading-6 text-gray-200">{item.request_text}</p><p className="mt-3 text-xs text-gray-500">{item.member_name} · {new Date(item.created_at).toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })}</p></li>)}</ul>}
      </section>
    </main>
  );
}
