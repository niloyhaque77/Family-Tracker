"use client";

import { useEffect, useState } from "react";

export default function DhakaClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    const first = window.setTimeout(update, 0);
    const timer = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, []);

  const format = (options: Intl.DateTimeFormatOptions) =>
    now ? new Intl.DateTimeFormat("en-US", { ...options, timeZone: "Asia/Dhaka" }).format(now) : "—";

  return (
    <time className="shrink-0 text-right" dateTime={now?.toISOString()}>
      <span className="block text-sm font-semibold tabular-nums text-white">{format({ hour: "numeric", minute: "2-digit" })}</span>
      <span className="block text-[11px] text-gray-400">{format({ weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span>
    </time>
  );
}
