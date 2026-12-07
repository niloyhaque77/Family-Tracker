"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useFinanceRecords } from "../components/FinanceProvider";
import { activeRecords, calculateHouseRent } from "../finance-data";
import DhakaClock from "./DhakaClock";
import SharedMemories from "./SharedMemories";
import FamilyTree from "./FamilyTree";

function formatTaka(amount: number) {
  return `৳${amount.toLocaleString("en-BD")}`;
}

function monthKeyNow() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    timeZone: "Asia/Dhaka",
  }).formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")?.value ?? "";
  const month = parts.find((part) => part.type === "month")?.value ?? "";
  return year && month ? `${year}-${month}` : "";
}

function CameraIcon({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" className={className}>
      <path
        d="M8 15.5h7l3-4h12l3 4h7a2.5 2.5 0 0 1 2.5 2.5v18A2.5 2.5 0 0 1 40 38.5H8A2.5 2.5 0 0 1 5.5 36V18A2.5 2.5 0 0 1 8 15.5Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="24" cy="26" r="7" stroke="currentColor" strokeWidth="2" />
      <circle cx="37" cy="20" r="1.5" fill="currentColor" />
    </svg>
  );
}

export default function DashboardClient({
  familyPhotoAvailable,
  memories,
  familyTreePhotos,
}: {
  familyPhotoAvailable: boolean;
  memories: { src: string; title: string }[];
  familyTreePhotos: Record<string, string>;
}) {
  const { records } = useFinanceRecords();
  const [monthKey, setMonthKey] = useState("");

  useEffect(() => {
    const updateMonth = () => setMonthKey(monthKeyNow());
    updateMonth();
    const timer = window.setInterval(updateMonth, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const monthlyRecords = records.filter((record) => record.monthKey === monthKey);
  const rent = calculateHouseRent(monthlyRecords);
  const bazar = activeRecords(records, "bazar-contribution")
    .filter((record) => record.monthKey === monthKey)
    .reduce((total, record) => total + record.amount, 0);

  return (
    <main className="min-h-screen text-white">
      <section className="mx-auto max-w-6xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 lg:px-8 lg:py-7">
        {/* Hero Header */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-300">
              A Shared Place For Us
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
              Our Family Workshop<span className="text-violet-400">.</span>
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="portal-card-subtle inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-xs text-gray-200 sm:text-sm">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 text-cyan-300">
                <path d="M16 8.2c0 4.2-6 9.1-6 9.1S4 12.4 4 8.2a6 6 0 1 1 12 0Z" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="10" cy="8" r="2" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              <span>
                <span className="text-gray-400">Uttara Sector 12</span>
              </span>
            </div>
            <DhakaClock />
          </div>
        </header>

        {/* Mishapu Badge */}
        <p className="mishapu-message inline-flex max-w-full items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-medium text-rose-100/90 sm:rounded-full sm:text-sm">
          <svg className="mishapu-heart h-4 w-4 shrink-0 text-rose-400" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 21s-8.2-5.1-9.7-10.1C1.1 6.9 3.6 3.5 7.2 3.5c2.1 0 3.8 1.2 4.8 2.8 1-1.6 2.7-2.8 4.8-2.8 3.6 0 6.1 3.4 4.9 7.4C20.2 15.9 12 21 12 21Z" />
          </svg>
          <span>This App Is Specially Made for Mishapu</span>
        </p>

        {/* Family Photo Showcase */}
        <section
          aria-label="Family photograph"
          className="portal-card relative aspect-[2.2/1] max-h-[24rem] overflow-hidden rounded-3xl p-1 shadow-xl shadow-black/25"
        >
          <div className="relative h-full w-full overflow-hidden rounded-[1.2rem] bg-[#0a0f1c]">
            {familyPhotoAvailable ? (
              <>
                <Image
                  src="/family-inside.jpg"
                  alt="Family gathered together"
                  fill
                  priority
                  sizes="(max-width: 1280px) 100vw, 1200px"
                  className="object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent p-4 sm:p-6">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-3 py-1 text-[11px] font-medium text-gray-100 backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Our Family · Uttara Sector 12
                  </span>
                </div>
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center px-5 text-center">
                <CameraIcon className="h-11 w-11 text-gray-500" />
                <h2 className="mt-4 text-lg font-medium text-gray-200">Our family photo</h2>
                <p className="mt-1 text-sm text-gray-500">Add family-inside.jpg to the public folder to display it here.</p>
              </div>
            )}
          </div>
        </section>

        {/* Compact money summary */}
        <section className="portal-card rounded-2xl px-3.5 py-3 sm:px-4" aria-label="This month's money summary">
          <div className="mb-2 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">This month&apos;s summary</h2>
              <p className="mt-0.5 text-[10px] text-gray-400 sm:text-xs">House rent collected and Bazar contributions</p>
            </div>
            <Link
              href="/money"
              className="money-tracker-cta group inline-flex min-h-9 items-center gap-1.5 rounded-full border border-orange-300/60 bg-orange-400/20 px-3 text-xs font-semibold text-orange-100 transition duration-150 hover:border-orange-200 hover:bg-orange-300/25 active:scale-95 active:bg-orange-300/30"
            >
              Open Money Tracker
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[
              { label: "House rent this month", value: formatTaka(rent.collected) },
              { label: "Bazar this month", value: formatTaka(bazar) },
              { label: "Paid to landlord this month", value: formatTaka(rent.paidToLandlord) },
            ].map((item) => (
              <div key={item.label} className="portal-card-subtle min-w-0 rounded-xl px-2.5 py-2">
                <p className="truncate text-[10px] font-medium text-gray-400 sm:text-xs">{item.label}</p>
                <p className="mt-0.5 truncate text-xs font-semibold tabular-nums text-white sm:text-sm">{item.value}</p>
              </div>
            ))}
          </div>
        </section>

        <SharedMemories photos={memories} />

        <FamilyTree photos={familyTreePhotos} />
      </section>
    </main>
  );
}
