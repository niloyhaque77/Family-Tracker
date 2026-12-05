"use client";

import { useCallback, useEffect, useState } from "react";
import { familyMembers } from "../member-data";

type ActivitySession = {
  session_id: string;
  member_name: string;
  started_at: string;
  last_seen_at: string;
  ended_at: string | null;
};

const historyWindowMs = 3 * 24 * 60 * 60 * 1000;
const chartColors = ["#a78bfa", "#22d3ee", "#34d399", "#fbbf24", "#fb7185", "#60a5fa", "#e879f9", "#a3e635"];
const chartWidth = 960;
const chartLeft = 142;
const chartRight = 24;
const chartTop = 28;
const rowHeight = 54;
const chartBottom = 42;

function formatDate(value: Date, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(undefined, options).format(value);
}

export default function ActivityDashboard() {
  const [sessions, setSessions] = useState<ActivitySession[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/activity", { cache: "no-store" });
      const data: unknown = await response.json();
      if (!response.ok) {
        const message = data && typeof data === "object" && "error" in data && typeof data.error === "string"
          ? data.error
          : "Login history is unavailable.";
        setError(message);
        return;
      }
      setError(null);
      setSessions(Array.isArray(data) ? (data as ActivitySession[]) : []);
    } catch {
      setError("Login history could not be reached. Check your connection and refresh.");
    }
  }, []);

  useEffect(() => {
    void load();
    const polling = window.setInterval(() => void load(), 60_000);
    return () => window.clearInterval(polling);
  }, [load]);

  const now = Date.now();
  const start = now - historyWindowMs;
  const plotWidth = chartWidth - chartLeft - chartRight;
  const chartHeight = chartTop + familyMembers.length * rowHeight + chartBottom;
  const visibleSessions = sessions.filter((session) => {
    const time = new Date(session.started_at).getTime();
    return Number.isFinite(time) && time >= start && time <= now;
  });
  const xFor = (time: number) => chartLeft + ((time - start) / historyWindowMs) * plotWidth;

  return (
    <section className="portal-card rounded-3xl p-4 sm:p-7" aria-label="Profile logins during the last three days">
      {error ? (
        <p role="alert" className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-sm text-amber-100">{error}</p>
      ) : visibleSessions.length ? (
        <div className="overflow-x-auto">
          <svg
            className="h-auto min-w-[44rem] w-full"
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            role="img"
            aria-label={`${visibleSessions.length} profile logins over the last three days. Rows show profiles; dots mark login times.`}
          >
            <text x={chartLeft} y="15" fill="#9ca3af" fontSize="11">Login time · last 3 days</text>
            {Array.from({ length: 7 }, (_, index) => {
              const time = start + (historyWindowMs * index) / 6;
              const x = xFor(time);
              return (
                <g key={index}>
                  <line x1={x} x2={x} y1={chartTop - 4} y2={chartHeight - chartBottom + 3} stroke="#ffffff18" strokeDasharray="3 5" />
                  <text x={x} y={chartHeight - 12} fill="#9ca3af" fontSize="10" textAnchor={index === 0 ? "start" : index === 6 ? "end" : "middle"}>
                    {formatDate(new Date(time), { weekday: "short", hour: "numeric" })}
                  </text>
                </g>
              );
            })}
            {familyMembers.map((member, index) => {
              const y = chartTop + index * rowHeight + rowHeight / 2;
              const color = chartColors[index % chartColors.length];
              return (
                <g key={member}>
                  <text x={chartLeft - 14} y={y + 4} fill="#e5e7eb" fontSize="12" textAnchor="end">{member}</text>
                  <line x1={chartLeft} x2={chartWidth - chartRight} y1={y} y2={y} stroke="#ffffff12" />
                  {visibleSessions.filter((session) => session.member_name === member).map((session) => {
                    const loginDate = new Date(session.started_at);
                    const x = xFor(loginDate.getTime());
                    return (
                      <circle key={session.session_id} cx={x} cy={y} r="6" fill={color} stroke="#080b14" strokeWidth="2">
                        <title>{`${member} logged in ${formatDate(loginDate, { dateStyle: "medium", timeStyle: "short" })}`}</title>
                      </circle>
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-gray-400">No profile logins recorded in the last 3 days.</p>
      )}
    </section>
  );
}
