"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createClient } from "../../lib/supabase/client";
import { useFinanceRecords } from "../components/FinanceProvider";
import { useRentPayments } from "../components/RentPaymentProvider";
import { useMemberAvatars } from "../components/AvatarProvider";
import MemberAvatar from "../components/MemberAvatar";
import { portalNavItems } from "../components/portal-nav";
import { familyProfiles } from "../member-data";
import {
  activeRecords,
  backupFundTarget,
  calculateBackupFund,
  calculateHouseRent,
  houseRentTarget,
  visibleRecords,
} from "../finance-data";

type RequestPreview = {
  id: string;
  member_name: string;
  request_text: string;
  created_at: string;
};

const rentContributors = ["Boro Mama", "Mishapu", "Isu"] as const;
const subscribe = () => () => {};

function getDhakaSnapshot() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    timeZone: "Asia/Dhaka",
  }).formatToParts(now);
  const year = Number(parts.find((p) => p.type === "year")?.value ?? now.getFullYear());
  const month = Number(parts.find((p) => p.type === "month")?.value ?? now.getMonth() + 1);
  const monthKey = `${year}-${String(month).padStart(2, "0")}`;
  const formattedDate = new Intl.DateTimeFormat("en", {
    dateStyle: "long",
    timeZone: "Asia/Dhaka",
  }).format(now);
  return `${year}|${month}|${monthKey}|${formattedDate}`;
}

function formatTaka(amount: number) {
  return `\u09F3${amount.toLocaleString("en-BD")}`;
}

export default function InfoSummaryPage() {
  const { records, ready: financeReady, storageError } = useFinanceRecords();
  const { payments, ready: rentReady, error: rentError } = useRentPayments();
  const { currentMember } = useMemberAvatars();
  const snapshot = useSyncExternalStore(subscribe, getDhakaSnapshot, () => "0|0||");
  const [yearStr, monthStr, monthKey, formattedDate] = snapshot.split("|");
  const currentYear = Number(yearStr);
  const currentMonth = Number(monthStr);

  const [requests, setRequests] = useState<RequestPreview[]>([]);
  const [requestsReady, setRequestsReady] = useState(false);

  useEffect(() => {
    let active = true;
    try {
      const client = createClient();
      void client
        .from("fp_online_feature_requests")
        .select("id,member_name,request_text,created_at")
        .order("created_at", { ascending: false })
        .limit(5)
        .then(({ data }) => {
          if (!active) return;
          setRequests((data ?? []) as RequestPreview[]);
          setRequestsReady(true);
        });
    } catch {
      queueMicrotask(() => {
        if (active) setRequestsReady(true);
      });
    }
    return () => {
      active = false;
    };
  }, []);

  const rentSummary = calculateHouseRent(records);
  const backupSummary = calculateBackupFund(records);
  const rentRecords = activeRecords(records, "rent-contribution");
  const bazarRecords = activeRecords(records, "bazar-contribution");

  const bazarThisMonth = bazarRecords
    .filter((entry) => monthKey && entry.monthKey === monthKey)
    .reduce((sum, entry) => sum + entry.amount, 0);
  const bazarAllTime = bazarRecords.reduce((sum, entry) => sum + entry.amount, 0);

  const yearPayments = currentYear > 0 ? payments.filter((item) => item.payment_year === currentYear) : [];
  const paidMonthsThisYear = yearPayments.filter((item) => item.status === "paid").length;
  const currentMonthPayment = yearPayments.find((item) => item.payment_month === currentMonth);
  const currentMonthStatus = currentMonthPayment?.status === "paid" ? "Paid" : "Unpaid";
  const latestPaidDate =
    payments
      .filter((p) => p.status === "paid" && p.payment_date)
      .map((p) => p.payment_date as string)
      .sort()
      .at(-1) ?? "No record yet";

  const recentEntries = visibleRecords(records)
    .slice()
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 6);

  const bazarByMember = new Map<string, number>();
  for (const entry of bazarRecords) {
    if (!monthKey || entry.monthKey === monthKey) {
      bazarByMember.set(entry.name, (bazarByMember.get(entry.name) ?? 0) + entry.amount);
    }
  }
  const bazarLeaderboard = Array.from(bazarByMember.entries()).sort((a, b) => b[1] - a[1]);

  const isSynced = financeReady && rentReady && !storageError && !rentError;

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl space-y-6 px-4 py-6 text-white sm:space-y-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Header */}
      <header className="portal-card rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200">
                <span className={`h-1.5 w-1.5 rounded-full ${isSynced ? "bg-emerald-400" : "bg-amber-400"}`} />
                {isSynced ? "Live Portal Summary" : "Syncing Data"}
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-gray-300">
                Uttara Sector 12
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Portal Info &amp; Summary<span className="text-violet-400">.</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-400">
              Everything happening across our Family Portal in one place — rent targets, backup savings, monthly bazar, landlord calendar, members, and requests.
            </p>
          </div>
          <div className="portal-card-subtle flex flex-col gap-1 rounded-2xl px-4 py-3 text-left sm:text-right">
            <span className="text-[11px] uppercase tracking-wider text-gray-500">Active Profile · Today</span>
            <span className="text-sm font-semibold text-white">{currentMember ?? "Family Member"}</span>
            <span className="text-xs text-gray-400">{formattedDate || "Loading date..."}</span>
          </div>
        </div>
      </header>

      {/* Executive KPI Bento Grid */}
      <section aria-label="All-in-one financial summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="portal-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-200">House Rent</span>
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${currentMonthStatus === "Paid" ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-400/15 text-amber-200"}`}>
              Landlord: {currentMonthStatus}
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tabular-nums">{formatTaka(rentSummary.collected)}</p>
          <p className="mt-1 text-xs text-gray-400">
            Target {formatTaka(houseRentTarget)} · Remaining {formatTaka(rentSummary.remaining)}
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-violet-400 transition-[width] duration-500"
              style={{ width: `${rentSummary.progress}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-gray-400">Paid to landlord: <span className="font-medium text-gray-200 tabular-nums">{formatTaka(rentSummary.paidToLandlord)}</span></p>
        </article>

        <article className="portal-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">Backup Fund</span>
            <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-medium text-violet-200">
              {Math.round(backupSummary.progress)}%
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tabular-nums">{formatTaka(backupSummary.balance)}</p>
          <p className="mt-1 text-xs text-gray-400">
            Goal {formatTaka(backupFundTarget)} · Remaining {formatTaka(backupSummary.remaining)}
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-400 to-cyan-400 transition-[width] duration-500"
              style={{ width: `${backupSummary.progress}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-gray-400">
            Deposited {formatTaka(backupSummary.totalDeposited)} · Used {formatTaka(backupSummary.totalUsed)}
          </p>
        </article>

        <article className="portal-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-200">Bazar</span>
            <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-medium text-cyan-200">
              {monthKey || "This month"}
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tabular-nums">{formatTaka(bazarThisMonth)}</p>
          <p className="mt-1 text-xs text-gray-400">Contributed this month</p>
          <div className="mt-5 border-t border-white/10 pt-2.5 text-xs text-gray-400">
            All-time recorded: <span className="font-semibold text-gray-200 tabular-nums">{formatTaka(bazarAllTime)}</span>
          </div>
        </article>

        <article className="portal-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300">Rent Calendar</span>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200">
              {currentYear || "Year"}
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tabular-nums">{paidMonthsThisYear} / 12</p>
          <p className="mt-1 text-xs text-gray-400">Months marked paid in {currentYear || "this year"}</p>
          <div className="mt-5 border-t border-white/10 pt-2.5 text-xs text-gray-400">
            Latest payment: <span className="font-semibold text-gray-200">{latestPaidDate}</span>
          </div>
        </article>
      </section>

      {/* Contribution Breakdowns */}
      <section className="grid gap-5 lg:grid-cols-2" aria-label="Member breakdowns">
        <article className="portal-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">Rent Contributors</h2>
              <p className="mt-0.5 text-xs text-gray-400">Current house rent cycle breakdown</p>
            </div>
            <Link href="/money" className="text-xs font-medium text-violet-300 hover:text-violet-200">
              Manage &rarr;
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {rentContributors.map((member) => {
              const total = rentRecords
                .filter((entry) => entry.name === member)
                .reduce((sum, entry) => sum + entry.amount, 0);
              const share = rentSummary.collected > 0 ? Math.min((total / rentSummary.collected) * 100, 100) : 0;
              return (
                <div key={member} className="portal-card-subtle rounded-2xl p-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <MemberAvatar name={member} size="sm" />
                      <span className="text-sm font-medium text-white">{member}</span>
                    </div>
                    <span className="text-sm font-semibold tabular-nums text-violet-200">{formatTaka(total)}</span>
                  </div>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-violet-400" style={{ width: `${share}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="portal-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">Bazar This Month</h2>
              <p className="mt-0.5 text-xs text-gray-400">Contributions by member for {monthKey || "this month"}</p>
            </div>
            <Link href="/money#bazar-heading" className="text-xs font-medium text-cyan-300 hover:text-cyan-200">
              Add Bazar &rarr;
            </Link>
          </div>
          {bazarLeaderboard.length === 0 ? (
            <p className="portal-card-subtle mt-4 rounded-2xl p-5 text-sm text-gray-400">
              No bazar contributions recorded for this month yet.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {bazarLeaderboard.map(([member, total]) => (
                <div key={member} className="portal-card-subtle flex items-center justify-between gap-3 rounded-2xl p-3.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <MemberAvatar name={member} size="sm" />
                    <span className="truncate text-sm font-medium text-white">{member}</span>
                  </div>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-cyan-200">{formatTaka(total)}</span>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>

      {/* Recent Transactions & Latest Feature Requests */}
      <section className="grid gap-5 lg:grid-cols-2" aria-label="Recent activity and requests">
        <article className="portal-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">Latest House Records</h2>
              <p className="mt-0.5 text-xs text-gray-400">Most recent rent, bazar &amp; backup entries</p>
            </div>
            <Link href="/money" className="text-xs font-medium text-violet-300 hover:text-violet-200">
              Open tracker &rarr;
            </Link>
          </div>
          {recentEntries.length === 0 ? (
            <p className="portal-card-subtle mt-4 rounded-2xl p-5 text-sm text-gray-400">
              {financeReady ? "No financial records yet." : "Loading records..."}
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {recentEntries.map((entry) => (
                <li key={entry.id} className="portal-card-subtle flex items-center justify-between gap-3 rounded-2xl p-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <MemberAvatar name={entry.name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">{entry.name}</p>
                      <p className="truncate text-xs text-gray-400">
                        {entry.action ?? entry.category} · {entry.date}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-white">
                    {formatTaka(entry.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="portal-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">Recent Feature Requests</h2>
              <p className="mt-0.5 text-xs text-gray-400">Latest family ideas &amp; portal requests</p>
            </div>
            <Link href="/request" className="text-xs font-medium text-violet-300 hover:text-violet-200">
              Submit request &rarr;
            </Link>
          </div>
          {!requestsReady ? (
            <p className="portal-card-subtle mt-4 rounded-2xl p-5 text-sm text-gray-400">Loading requests...</p>
          ) : requests.length === 0 ? (
            <p className="portal-card-subtle mt-4 rounded-2xl p-5 text-sm text-gray-400">No requests submitted yet.</p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {requests.map((item) => (
                <li key={item.id} className="portal-card-subtle rounded-2xl p-3.5">
                  <p className="line-clamp-2 text-sm text-gray-200">{item.request_text}</p>
                  <p className="mt-2 text-xs text-gray-500">
                    {item.member_name} · {new Date(item.created_at).toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka" })}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      {/* Family Members & Portal Sections Directory */}
      <section className="grid gap-5 lg:grid-cols-2" aria-label="Family directory and portal guide">
        <article className="portal-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">Family Members ({familyProfiles.length})</h2>
              <p className="mt-0.5 text-xs text-gray-400">Profiles &amp; portal permissions</p>
            </div>
            <Link href="/members" className="text-xs font-medium text-violet-300 hover:text-violet-200">
              Customize avatars &rarr;
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {familyProfiles.map(({ name, role }) => (
              <div key={name} className="portal-card-subtle flex items-center gap-2.5 rounded-2xl p-3">
                <MemberAvatar name={name} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{name}</p>
                  <p className={`text-[10px] font-semibold uppercase tracking-wider ${role === "Admin" ? "text-amber-300" : "text-gray-400"}`}>
                    {role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="portal-card rounded-3xl p-5 sm:p-6">
          <h2 className="text-lg font-semibold">All Portal Sections</h2>
          <p className="mt-0.5 text-xs text-gray-400">Quick guide to every tab in our Family Portal</p>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {portalNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="portal-card-subtle flex items-center gap-3 rounded-2xl p-3 transition hover:border-violet-400/35 hover:bg-white/[0.06]"
              >
                <span className="rounded-xl bg-violet-500/15 p-2 text-violet-200">
                  {item.icon("h-4 w-4")}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{item.name}</p>
                  <p className="truncate text-xs text-gray-400">{item.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}
