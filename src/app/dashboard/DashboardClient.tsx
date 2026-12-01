"use client";

import Link from "next/link";
import Image from "next/image";
import { useSyncExternalStore } from "react";
import MemberAvatar from "../components/MemberAvatar";
import { familyProfiles } from "../member-data";
import { useFinanceRecords } from "../components/FinanceProvider";
import { calculateBackupFund, calculateHouseRent, houseRentTarget, backupFundTarget } from "../finance-data";
import { useRentPayments } from "../components/RentPaymentProvider";
import SharedMemories from "./SharedMemories";
import FamilyTree from "./FamilyTree";

const subscribeToClock = (onChange: () => void) => {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
};

function currentDhakaMonthKey() {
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
  const { records, ready } = useFinanceRecords();
  const { payments } = useRentPayments();
  const monthKey = useSyncExternalStore(subscribeToClock, currentDhakaMonthKey, () => "");
  const rent = calculateHouseRent(records);
  const backup = calculateBackupFund(records);
  const bazarThisMonth = records
    .filter((record) => record.kind === "bazar-contribution" && !record.voided && record.monthKey === monthKey)
    .reduce((total, record) => total + record.amount, 0);
  const [currentMonthYear, currentMonthNumber] = monthKey.split("-").map(Number);
  const landlordStatus =
    payments.find(
      (payment) => payment.payment_year === currentMonthYear && payment.payment_month === currentMonthNumber,
    )?.status === "paid"
      ? "Paid"
      : "Unpaid";

  const activities = [
    { title: "FamilyPort", detail: "Your shared family space — synced across devices", time: "Live" },
    { title: "House rent target", detail: `Monthly target: ${formatTaka(houseRentTarget)}`, time: "Monthly" },
  ];

  return (
    <main className="min-h-screen text-white">
      <section className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 lg:space-y-9 lg:px-8 lg:py-10">
        {/* Hero Header */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-300">
              A Shared Place For Us
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Our Family Workshop<span className="text-violet-400">.</span>
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="portal-card-subtle inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs text-gray-200 sm:text-sm">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 text-cyan-300">
                <path d="M16 8.2c0 4.2-6 9.1-6 9.1S4 12.4 4 8.2a6 6 0 1 1 12 0Z" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="10" cy="8" r="2" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              <span>
                <span className="text-gray-400">Location:</span> Uttara Sector 12
              </span>
            </div>
          </div>
        </header>

        {/* Mishapu Badge */}
        <p className="mishapu-message inline-flex max-w-full items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-xs font-medium text-rose-100/90 sm:rounded-full sm:text-sm">
          <svg className="mishapu-heart h-4 w-4 shrink-0 text-rose-400" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 21s-8.2-5.1-9.7-10.1C1.1 6.9 3.6 3.5 7.2 3.5c2.1 0 3.8 1.2 4.8 2.8 1-1.6 2.7-2.8 4.8-2.8 3.6 0 6.1 3.4 4.9 7.4C20.2 15.9 12 21 12 21Z" />
          </svg>
          <span>This App Is Specially Made for Mishapu</span>
        </p>

        {/* Family Photo Showcase */}
        <section
          aria-label="Family photograph"
          className="portal-card relative aspect-video overflow-hidden rounded-3xl p-1.5 shadow-2xl shadow-black/30"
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

        {/* Mobile-first Bento Shortcuts */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4" aria-label="Family shortcuts">
          <Link
            href="/money"
            className="group col-span-2 flex flex-col justify-between rounded-2xl border border-amber-300/25 bg-gradient-to-br from-amber-500/18 via-[#14192b] to-[#0d1220] p-4 transition hover:-translate-y-0.5 hover:border-amber-200/45 active:scale-[0.98] sm:p-5 lg:col-span-1"
          >
            <div>
              <span className="inline-flex rounded-xl bg-amber-400/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-amber-200">
                Finances
              </span>
              <h2 className="mt-3 text-lg font-semibold sm:text-xl">House Tracker</h2>
              <p className="mt-1 text-xs text-gray-400 sm:text-sm">Rent, Bazar &amp; Backup records.</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200 sm:text-sm">
              Open tracker <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">&rarr;</span>
            </span>
          </Link>

          <ShortcutCard href="/rent-calendar" eyebrow="Landlord" title="Rent Calendar" detail="Monthly rent payment status." />
          <ShortcutCard href="/info" eyebrow="All-in-one" title="Portal Summary" detail="See all totals & activity." />
          <ShortcutCard href="/request" eyebrow="Ideas" title="Feature Request" detail="Suggest improvements." />
          <ShortcutCard href="/chat" eyebrow="Updates" title="Notice Board" detail="Shared family notices." />
          <ShortcutCard href="/members" eyebrow="Profiles" title="Members" detail="Customize member avatars." />
          <ShortcutCard href="#family-tree" eyebrow="Generations" title="Family Tree" detail="Explore our family hierarchy." />
          <ShortcutCard href="/developer" eyebrow="Developer" title="Developer" detail="Hasibul Haque Niloy · NSU." className="col-span-2 lg:col-span-1" />
        </section>

        {/* Financial Summaries */}
        <section aria-label="Financial summaries" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold sm:text-xl">Live Financial Snapshot</h2>
            <Link href="/info" className="text-xs font-medium text-violet-300 hover:text-violet-200 sm:text-sm">
              Full summary &rarr;
            </Link>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <FinanceSummary
              title="HOUSE RENT"
              target={houseRentTarget}
              amountLabel="Collected"
              amount={rent.collected}
              remaining={rent.remaining}
              progress={rent.progress}
              status={landlordStatus}
              ready={ready}
            />
            <FinanceSummary
              title="BACKUP FUND"
              target={backupFundTarget}
              amountLabel="Saved"
              amount={backup.balance}
              remaining={backup.remaining}
              progress={backup.progress}
              ready={ready}
            />
            <article className="portal-card flex flex-col justify-between rounded-2xl p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold tracking-wider text-cyan-200">BAZAR</h3>
                  <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-medium text-cyan-200">
                    {monthKey || "This month"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-gray-400">This month’s family contributions</p>
              </div>
              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs text-gray-400">Total contributed</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-white">{formatTaka(bazarThisMonth)}</p>
              </div>
              <Link href="/money#bazar-heading" className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200">
                Add Bazar entry &rarr;
              </Link>
            </article>
          </div>
        </section>

        <SharedMemories photos={memories} />

        <FamilyTree photos={familyTreePhotos} />

        <section className="grid gap-5 lg:grid-cols-2" aria-label="Family overview">
          <div className="portal-card rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Family members</h2>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-gray-300">
                {familyProfiles.length} MEMBERS
              </span>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3">
              {familyProfiles.map(({ name, role }) => (
                <div key={name} className="portal-card-subtle flex items-center gap-2.5 rounded-2xl p-3">
                  <MemberAvatar name={name} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{name}</p>
                    <p className={`mt-0.5 text-[11px] ${role === "Admin" ? "text-amber-300" : "text-gray-400"}`}>
                      {role}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="portal-card rounded-3xl p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Recent activity</h2>
            <p className="mt-1 text-xs text-gray-400">Your family workspace overview</p>
            <div className="mt-5 space-y-4">
              {activities.map((activity) => (
                <div key={activity.title} className="portal-card-subtle flex gap-3.5 rounded-2xl p-4">
                  <div className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.6)]" />
                  <div>
                    <p className="text-sm font-medium text-white">{activity.title}</p>
                    <p className="mt-1 text-xs text-gray-400">{activity.detail}</p>
                    <p className="mt-2 text-[11px] font-medium text-violet-300">{activity.time}</p>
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

function FinanceSummary({
  title,
  target,
  amountLabel,
  amount,
  remaining,
  progress,
  status,
  ready,
}: {
  title: string;
  target: number;
  amountLabel: string;
  amount: number;
  remaining: number;
  progress: number;
  status?: "Paid" | "Unpaid";
  ready: boolean;
}) {
  return (
    <article className="portal-card rounded-2xl p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-wider text-violet-200">{title}</h3>
          <p className="mt-1 text-xs text-gray-400">Target: {formatTaka(target)}</p>
        </div>
        {status && (
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
              status === "Paid" ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-400/15 text-amber-200"
            }`}
          >
            Month: {status}
          </span>
        )}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
          <p className="text-[11px] text-gray-400">{amountLabel}</p>
          <p className="mt-1 font-semibold tabular-nums">{formatTaka(amount)}</p>
        </div>
        <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
          <p className="text-[11px] text-gray-400">Remaining</p>
          <p className="mt-1 font-semibold tabular-nums">{formatTaka(remaining)}</p>
        </div>
      </div>
      <div
        className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-label={`${title} progress`}
        aria-valuemin={0}
        aria-valuemax={target}
        aria-valuenow={Math.min(amount, target)}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-400 to-cyan-400 transition-[width] duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      {!ready && <p className="mt-2 text-xs text-gray-500">Loading saved totals…</p>}
    </article>
  );
}

function ShortcutCard({
  href,
  eyebrow,
  title,
  detail,
  className = "",
}: {
  href: string;
  eyebrow: string;
  title: string;
  detail: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`portal-card group flex flex-col justify-between rounded-2xl p-4 transition hover:-translate-y-0.5 hover:border-violet-300/35 active:scale-[0.98] sm:p-5 ${className}`}
    >
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-widest text-violet-300">{eyebrow}</p>
        <h3 className="mt-2 text-base font-semibold sm:text-lg">{title}</h3>
        <p className="mt-1 line-clamp-2 text-xs text-gray-400 sm:text-sm">{detail}</p>
      </div>
      <span className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-medium text-gray-300 group-hover:text-white">
        Open <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">&rarr;</span>
      </span>
    </Link>
  );
}
