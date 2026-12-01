"use client";

import Link from "next/link";
import Image from "next/image";
import { useSyncExternalStore } from "react";
import MemberAvatar from "../components/MemberAvatar";
import { familyMembers } from "../member-data";
import { useFinanceRecords } from "../components/FinanceProvider";
import { calculateBackupFund, calculateHouseRent, houseRentTarget, backupFundTarget } from "../finance-data";
import { useRentPayments } from "../components/RentPaymentProvider";
import SharedMemories from "./SharedMemories";

const activities = [
  { title: "Family Portal", detail: "Your shared family space", time: "Welcome" },
  { title: "House rent target", detail: `Monthly target: ${formatTaka(houseRentTarget)}`, time: "Monthly" },
];

const subscribeToClock = (onChange: () => void) => {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
};
function currentDhakaMonthKey() {
  const parts = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", timeZone: "Asia/Dhaka" }).formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")?.value ?? "";
  const month = parts.find((part) => part.type === "month")?.value ?? "";
  return year && month ? `${year}-${month}` : "";
}

function CameraIcon({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" className={className}>
      <path d="M8 15.5h7l3-4h12l3 4h7a2.5 2.5 0 0 1 2.5 2.5v18A2.5 2.5 0 0 1 40 38.5H8A2.5 2.5 0 0 1 5.5 36V18A2.5 2.5 0 0 1 8 15.5Z" stroke="currentColor" strokeWidth="2" />
      <circle cx="24" cy="26" r="7" stroke="currentColor" strokeWidth="2" />
      <circle cx="37" cy="20" r="1.5" fill="currentColor" />
    </svg>
  );
}

export default function DashboardClient({ familyPhotoAvailable, memories }: { familyPhotoAvailable: boolean; memories: { src: string; title: string }[] }) {
  const { records, ready } = useFinanceRecords();
  const { payments } = useRentPayments();
  const monthKey = useSyncExternalStore(subscribeToClock, currentDhakaMonthKey, () => "");
  const rent = calculateHouseRent(records);
  const backup = calculateBackupFund(records);
  const bazarThisMonth = records.filter((record) => record.kind === "bazar-contribution" && !record.voided && record.monthKey === monthKey).reduce((total, record) => total + record.amount, 0);
  const [currentMonthYear, currentMonthNumber] = monthKey.split("-").map(Number);
  const landlordStatus = payments.find((payment) => payment.payment_year === currentMonthYear && payment.payment_month === currentMonthNumber)?.status === "paid" ? "Paid" : "Unpaid";

  return (
    <main className="min-h-screen bg-[#080b14] text-white">
      <section className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6 lg:space-y-10 lg:p-10">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm tracking-wide text-gray-400">A SHARED PLACE FOR US</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Our Family Workshop<span className="text-violet-400">.</span>
            </h1>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-300">
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 text-cyan-200"><path d="M16 8.2c0 4.2-6 9.1-6 9.1S4 12.4 4 8.2a6 6 0 1 1 12 0Z" stroke="currentColor" strokeWidth="1.5"/><circle cx="10" cy="8" r="2" stroke="currentColor" strokeWidth="1.5"/></svg>
            <span><span className="text-gray-400">Our Location:</span> Uttara Sector 12</span>
          </div>
        </header>

        <p className="mishapu-message inline-flex max-w-full items-center gap-2 rounded-full border border-rose-200/15 bg-rose-200/[0.04] px-4 py-2 text-sm text-rose-100/85">
          <svg className="mishapu-heart h-4 w-4 shrink-0 text-rose-300" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-8.2-5.1-9.7-10.1C1.1 6.9 3.6 3.5 7.2 3.5c2.1 0 3.8 1.2 4.8 2.8 1-1.6 2.7-2.8 4.8-2.8 3.6 0 6.1 3.4 4.9 7.4C20.2 15.9 12 21 12 21Z" /></svg>
          <span>This App Is Specially Made for Mishapu</span>
        </p>

        <section
          aria-label="Family photograph"
          className="relative aspect-video overflow-hidden rounded-3xl border border-white/10 bg-[#111827] shadow-xl shadow-black/20"
        >
          {familyPhotoAvailable ? (
            <Image
              src="/family-inside.jpg"
              alt="Family gathered together"
              fill
              priority
              sizes="(max-width: 1280px) 100vw, 1200px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center px-5 text-center">
              <CameraIcon className="h-11 w-11 text-gray-500" />
              <h2 className="mt-4 text-lg font-medium text-gray-200">Our family photo</h2>
              <p className="mt-1 text-sm text-gray-500">Add family-inside.jpg to the public folder to display it here.</p>
            </div>
          )}
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4" aria-label="Family shortcuts">
          <Link
            href="/money"
            className="group rounded-2xl border border-amber-300/20 bg-gradient-to-br from-amber-500/15 to-[#111827] p-5 transition hover:-translate-y-0.5 hover:border-amber-200/40"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-200">Family finances</p>
            <h2 className="mt-3 text-xl font-semibold">House Tracker</h2>
            <p className="mt-2 text-sm text-gray-400">Open rent, Bazar, and Backup records.</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-amber-100">
              Open tracker <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">&rarr;</span>
            </span>
          </Link>
          <ShortcutCard href="/chat" eyebrow="Stay connected" title="Family Chat" detail="Visit your family conversation." />
          <ShortcutCard href="/rent-calendar" eyebrow="Landlord payments" title="Rent Calendar" detail="Review and update each month’s rent status." />
          <ShortcutCard href="/members" eyebrow="Your people" title="Members" detail="See the family member list." />
        </section>

        <section aria-label="Financial summaries" className="grid gap-5 lg:grid-cols-2">
          <FinanceSummary title="HOUSE RENT" target={houseRentTarget} amountLabel="Total collected" amount={rent.collected} remaining={rent.remaining} progress={rent.progress} status={landlordStatus} ready={ready} />
          <FinanceSummary title="BACKUP FUND" target={backupFundTarget} amountLabel="Total saved" amount={backup.balance} remaining={backup.remaining} progress={backup.progress} ready={ready} />
          <article className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">BAZAR</p><p className="mt-2 text-sm text-gray-400">This month’s contributions</p><p className="mt-2 text-2xl font-semibold">{formatTaka(bazarThisMonth)}</p><p className="mt-1 text-xs text-gray-500">{monthKey || "Loading month"}</p></article>
        </section>

        <SharedMemories photos={memories} />

        <section className="grid gap-6 lg:grid-cols-2" aria-label="Family overview">
          <div className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Family members</h2>
              <span className="text-xs text-gray-500">{familyMembers.length} MEMBERS</span>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {familyMembers.map((member) => (
                <div key={member} className="flex items-center gap-3">
                  <MemberAvatar name={member} />
                  <div>
                    <p className="text-sm font-medium">{member}</p>
                    <p className="mt-1 text-xs text-gray-500">{member === "Niloy" ? "Admin" : "Family member"}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Recent activity</h2>
            <p className="mt-1 text-xs text-gray-500">Your family workspace overview</p>
            <div className="mt-6 space-y-6">
              {activities.map((activity) => (
                <div key={activity.title} className="flex gap-4">
                  <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-violet-400" />
                  <div>
                    <p className="text-sm font-medium">{activity.title}</p>
                    <p className="mt-1 text-xs text-gray-400">{activity.detail}</p>
                    <p className="mt-2 text-xs text-gray-600">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

      </section>

    </main>
  );
}

function formatTaka(amount: number) {
  return `\u09F3${amount.toLocaleString("en-BD")}`;
}

function FinanceSummary({ title, target, amountLabel, amount, remaining, progress, status, ready }: { title: string; target: number; amountLabel: string; amount: number; remaining: number; progress: number; status?: "Paid" | "Unpaid"; ready: boolean }) {
  return (
    <article className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3"><div><h2 className="font-semibold">{title}</h2><p className="mt-1 text-sm text-gray-400">Target: {formatTaka(target)}</p></div>{status && <span className={`rounded-full px-3 py-1 text-xs ${status === "Paid" ? "bg-green-400/10 text-green-300" : "bg-yellow-300/10 text-yellow-200"}`}>Current month: {status}</span>}</div>
      <div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-xl bg-white/5 p-3"><p className="text-xs text-gray-400">{amountLabel}</p><p className="mt-1 font-semibold">{formatTaka(amount)}</p></div><div className="rounded-xl bg-white/5 p-3"><p className="text-xs text-gray-400">Remaining</p><p className="mt-1 font-semibold">{formatTaka(remaining)}</p></div></div>
      <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label={`${title} progress`} aria-valuemin={0} aria-valuemax={target} aria-valuenow={Math.min(amount, target)}><div className="h-full rounded-full bg-violet-400 transition-[width] duration-500" style={{ width: `${progress}%` }} /></div>
      {!ready && <p className="mt-2 text-xs text-gray-500">Loading saved totals…</p>}
    </article>
  );
}

function ShortcutCard({ href, eyebrow, title, detail }: { href: string; eyebrow: string; title: string; detail: string }) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-white/10 bg-[#111827] p-5 transition hover:-translate-y-0.5 hover:border-violet-300/30 hover:bg-[#151b2b]"
    >
      <p className="text-xs font-semibold uppercase tracking-widest text-violet-300">{eyebrow}</p>
      <h3 className="mt-3 text-xl font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-gray-400">{detail}</p>
      <span className="mt-5 inline-flex items-center gap-2 text-sm text-gray-300">
        Open <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">&rarr;</span>
      </span>
    </Link>
  );
}
