"use client";

import { FormEvent, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createClient } from "../../lib/supabase/client";
import { useMemberAvatars } from "../components/AvatarProvider";
import MemberAvatar from "../components/MemberAvatar";

type FeatureRequest = { id: string; member_name: string; request_text: string; created_at: string };
const subscribeToClock = () => () => {};
const getToday = () => new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "Asia/Dhaka" }).format(new Date());
const getServerToday = () => "";

const quickIdeas = [
  "Monthly bazar shopping list",
  "Utility bill reminders",
  "Family photo captions",
  "Dark / light contrast option",
];

export default function RequestPage() {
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
        const { data, error: queryError } = await client
          .from("fp_online_feature_requests")
          .select("id,member_name,request_text,created_at")
          .order("created_at", { ascending: false })
          .limit(100);
        if (!active) return;
        if (queryError) setError(true);
        else {
          setRequests((data ?? []) as FeatureRequest[]);
          setError(false);
        }
        setReady(true);
      };
      void loadRequests();
      channel = client
        .channel("fp-online-feature-requests")
        .on("postgres_changes", { event: "*", schema: "public", table: "fp_online_feature_requests" }, () => {
          void loadRequests();
        })
        .subscribe();
    } catch {
      queueMicrotask(() => {
        if (active) {
          setError(true);
          setReady(true);
        }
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
    if (!text) {
      setMessage("Please enter a feature request before submitting.");
      return;
    }
    const client = clientRef.current;
    if (!client || saving) {
      setMessage("The request service is not ready. Try again in a moment.");
      return;
    }
    setSaving(true);
    setMessage("");
    const { data, error: insertError } = await client
      .from("fp_online_feature_requests")
      .insert({ member_name: currentMember ?? "Family member", request_text: text })
      .select("id,member_name,request_text,created_at")
      .single();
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
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-6 text-white sm:px-6 lg:px-8 lg:py-10">
      <header className="mb-6 flex flex-col justify-between gap-4 sm:mb-8 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-200">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
            Suggestions &amp; Ideas
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Feature Requests<span className="text-violet-400">.</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-400">
            Share an idea to make FamilyPort better. Submitted requests sync live for everyone.
          </p>
        </div>
        <div className="portal-card-subtle flex items-center gap-3 self-start rounded-2xl px-4 py-2.5 sm:self-auto">
          <span className="text-xs text-gray-400">Total requests</span>
          <span className="rounded-lg bg-violet-500/20 px-2.5 py-1 text-sm font-semibold tabular-nums text-violet-200">
            {ready ? requests.length : "—"}
          </span>
        </div>
      </header>

      {error && (
        <p role="alert" className="mb-5 rounded-2xl border border-amber-300/25 bg-amber-400/10 p-4 text-sm text-amber-100">
          Supabase could not load or save feature requests. Check the connection and run supabase/family-portal-online.sql.
        </p>
      )}

      <form onSubmit={submitRequest} className="portal-card rounded-3xl p-5 sm:p-7">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#070a13] px-4 py-3">
            <span className="block text-[11px] font-medium uppercase tracking-wider text-gray-500">Posting as</span>
            <div className="mt-2 flex items-center gap-2.5">
              <MemberAvatar name={currentMember ?? "Family member"} size="sm" />
              <span className="truncate text-sm font-medium text-gray-200">{currentMember ?? "Family member"}</span>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#070a13] px-4 py-3">
            <span className="block text-[11px] font-medium uppercase tracking-wider text-gray-500">Date (Dhaka)</span>
            <p className="mt-2 text-sm font-medium text-gray-200">{today || "—"}</p>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="feature-request" className="text-sm font-medium text-gray-200">
              Your feature request
            </label>
            <span className="text-xs tabular-nums text-gray-500">{request.length} / 2000</span>
          </div>
          <textarea
            id="feature-request"
            value={request}
            onChange={(event) => {
              setRequest(event.target.value);
              setMessage("");
            }}
            rows={5}
            maxLength={2000}
            placeholder="Describe an idea or improvement that would help our family..."
            className="mt-2 w-full resize-y rounded-2xl border border-white/12 bg-[#070a13] px-4 py-3.5 text-sm leading-6 text-white placeholder:text-gray-500 focus:border-violet-400/50 focus:outline-none focus:ring-2 focus:ring-violet-400/20"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-gray-500">Quick ideas:</span>
            {quickIdeas.map((idea) => (
              <button
                key={idea}
                type="button"
                onClick={() => {
                  setRequest((prev) => (prev ? `${prev}\n• ${idea}` : idea));
                  setMessage("");
                }}
                className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-gray-300 transition hover:border-violet-300/35 hover:bg-violet-500/10 hover:text-white active:scale-95"
              >
                + {idea}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p aria-live="polite" className={`text-sm ${error ? "text-amber-200" : "text-emerald-300"}`}>
            {message}
          </p>
          <button
            type="submit"
            disabled={!ready || saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:from-violet-400 hover:to-indigo-400 active:scale-[0.98] disabled:opacity-50"
          >
            {saving ? "Submitting..." : "Submit Request"}
          </button>
        </div>

        <p className="mt-3 text-xs leading-5 text-gray-500">
          This request is posted under your logged-in profile. Switch profiles requires logging in again.
        </p>
      </form>

      <section className="mt-8" aria-labelledby="requests-heading">
        <div className="flex items-center justify-between gap-3">
          <h2 id="requests-heading" className="text-xl font-semibold">
            Family Requests
          </h2>
          <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-gray-400">
            Newest first
          </span>
        </div>

        {!ready ? (
          <div className="portal-card mt-4 rounded-2xl p-5 text-sm text-gray-400">Loading requests...</div>
        ) : requests.length === 0 ? (
          <div className="portal-card mt-4 rounded-2xl p-6 text-center text-sm text-gray-400">
            No feature requests yet. Be the first to share an idea!
          </div>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {requests.map((item) => (
              <li key={item.id} className="portal-card flex flex-col justify-between rounded-2xl p-4 sm:p-5">
                <p className="whitespace-pre-wrap text-sm leading-6 text-gray-100">{item.request_text}</p>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <MemberAvatar name={item.member_name} size="sm" />
                    <span className="truncate text-xs font-medium text-gray-200">{item.member_name}</span>
                  </div>
                  <time className="shrink-0 text-[11px] tabular-nums text-gray-500">
                    {new Date(item.created_at).toLocaleString("en-GB", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: "Asia/Dhaka",
                    })}
                  </time>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
