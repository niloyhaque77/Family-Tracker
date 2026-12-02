"use client";

import { useCallback, useEffect, useState } from "react";

type ActivitySession = {
  session_id: string;
  member_name: string;
  started_at: string;
  last_seen_at: string;
  ended_at: string | null;
};

const activeWindowMs = 45_000;

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function formatDuration(startedAt: string, finishedAt: string) {
  const seconds = Math.max(0, Math.floor((new Date(finishedAt).getTime() - new Date(startedAt).getTime()) / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours) return `${hours}h ${minutes}m`;
  if (minutes) return `${minutes}m`;
  return `${seconds}s`;
}

export default function ActivityDashboard() {
  const [sessions, setSessions] = useState<ActivitySession[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/activity", { cache: "no-store" });
      const data: unknown = await response.json();
      if (!response.ok) {
        const message = data && typeof data === "object" && "error" in data && typeof data.error === "string"
          ? data.error
          : "Activity data is unavailable.";
        setError(message);
        return;
      }
      setError(null);
      setSessions(Array.isArray(data) ? (data as ActivitySession[]) : []);
    } catch {
      setError("Activity data could not be reached. Check your connection and refresh.");
    }
  }, []);

  useEffect(() => {
    void load();
    const polling = window.setInterval(() => void load(), 5_000);
    const clock = window.setInterval(() => setNow(Date.now()), 10_000);

    return () => {
      window.clearInterval(polling);
      window.clearInterval(clock);
    };
  }, [load]);

  const activeSessions = sessions.filter((session) =>
    !session.ended_at && now - new Date(session.last_seen_at).getTime() < activeWindowMs,
  );

  return (
    <div className="mt-5 space-y-5">
      <section className="portal-card rounded-3xl p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">Live presence</p>
            <h2 className="mt-2 text-xl font-bold text-white">Currently active</h2>
            <p className="mt-1 text-sm text-gray-400">This list refreshes every 5 seconds. Active profiles check in every 10 seconds.</p>
          </div>
          <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-sm font-semibold text-emerald-200">
            {activeSessions.length} active
          </span>
        </div>
        {activeSessions.length ? (
          <ul className="mt-4 divide-y divide-white/10">
            {activeSessions.map((session) => (
              <li key={session.session_id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                <span className="font-medium text-white">{session.member_name}</span>
                <span className="text-gray-400">Online for {formatDuration(session.started_at, new Date(now).toISOString())}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-gray-500">No active profiles right now.</p>
        )}
      </section>

      <section className="portal-card rounded-3xl p-5 sm:p-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-200">Recent activity</p>
          <h2 className="mt-2 text-xl font-bold text-white">Last 3 days</h2>
        </div>
        {error ? (
          <p role="alert" className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-sm text-amber-100">{error}</p>
        ) : sessions.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="pb-3 pr-4 font-medium">Profile</th>
                  <th className="pb-3 pr-4 font-medium">Login time</th>
                  <th className="pb-3 pr-4 font-medium">Last active</th>
                  <th className="pb-3 font-medium">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-gray-300">
                {sessions.map((session) => {
                  const active = !session.ended_at && now - new Date(session.last_seen_at).getTime() < activeWindowMs;
                  const end = session.ended_at ?? session.last_seen_at;
                  return (
                    <tr key={session.session_id}>
                      <td className="py-3 pr-4 font-medium text-white">{session.member_name}{active && <span className="ml-2 inline-block h-2 w-2 rounded-full bg-emerald-400" aria-label="Active" />}</td>
                      <td className="py-3 pr-4">{formatDate(session.started_at)}</td>
                      <td className="py-3 pr-4">{formatDate(session.last_seen_at)}</td>
                      <td className="py-3">{formatDuration(session.started_at, end)}{active ? " (active)" : ""}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 text-sm text-gray-500">No activity recorded in the last 3 days.</p>
        )}
      </section>
    </div>
  );
}
