"use client";

import Image from "next/image";
import Link from "next/link";
import { portalNavItems } from "../components/portal-nav";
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
      <section className="mx-auto max-w-6xl max-w-2xl space-y-3 px-3 py-3 lg:max-w-4xl">
        <header>
          <h1 className="text-lg font-bold">Our Family Workshop<span className="text-violet-400">.</span></h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-400">
            <span>Uttara Sector 12</span>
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

        <section className="portal-card grid grid-cols-3 gap-2 rounded-xl p-3 text-center" aria-label="This month's money summary">
          {[
            ["Rent collected", formatTaka(rent.collected)],
            ["Bazar", formatTaka(bazar)],
            ["Paid to landlord", formatTaka(rent.paidToLandlord)],
          ].map(([label, value]) => (
            <div key={label} className="min-w-0">
              <p className="text-[10px] text-gray-400">{label}</p>
              <p className="break-all text-sm font-bold tabular-nums">{value}</p>
            </div>
          ))}
        </section>

        <nav aria-label="Shortcuts" className="grid grid-cols-4 gap-2 text-center text-[11px] text-gray-300">
          {[
            ["Tracker", "/money", portalNavItems[1].icon("h-5 w-5")],
            ["Calendar", "/rent-calendar", portalNavItems[2].icon("h-5 w-5")],
            ["Memories", "#memories-heading", <CameraIcon key="c" className="h-5 w-5" />],
            ["Family tree", "#family-tree-heading", portalNavItems[0].icon("h-5 w-5")],
          ].map(([label, href, icon]) => (
            <Link key={String(label)} href={String(href)} className="flex flex-col items-center gap-1">
              <span className="portal-card-subtle grid h-11 w-11 place-items-center rounded-full text-violet-200">{icon}</span>
              {label}
            </Link>
          ))}
        </nav>

        <SharedMemories photos={memories} />

        <FamilyTree photos={familyTreePhotos} />
      </section>
    </main>
  );
}
