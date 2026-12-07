"use client";

import { useEffect, useState } from "react";

export default function DhakaClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setNow(new Date()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const weekday = now
    ? new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "Asia/Dhaka" }).format(now)
    : "—";
  const day = now
    ? new Intl.DateTimeFormat("en", { day: "2-digit", timeZone: "Asia/Dhaka" }).format(now)
    : "—";
  const monthYear = now
    ? new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "Asia/Dhaka" }).format(now)
    : "Loading date";

  return (
    <time
      className="group inline-flex items-center gap-3 rounded-2xl border border-violet-300/15 bg-gradient-to-br from-violet-400/[0.12] via-white/[0.04] to-cyan-300/[0.08] px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
      dateTime={now?.toISOString()}
      aria-label={now ? `Today is ${new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" }).format(now)}` : "Today's date"}
    >
      <span className="grid h-10 w-10 shrink-0 content-center justify-items-center rounded-xl border border-violet-200/15 bg-[#111426]/80 leading-none">
        <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-cyan-200">{weekday}</span>
        <span className="mt-1 text-lg font-semibold tabular-nums text-white">{day}</span>
      </span>
      <span className="pr-1">
        <span className="block text-[9px] font-semibold uppercase tracking-[0.18em] text-violet-200/70">Today</span>
        <span className="mt-0.5 block text-xs font-medium text-gray-100">{monthYear}</span>
      </span>
      <span aria-hidden="true" className="ml-0.5 text-violet-200/60 transition-transform group-hover:translate-x-0.5">✦</span>
    </time>
  );
}
