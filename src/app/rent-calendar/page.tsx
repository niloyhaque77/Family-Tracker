"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import MemberAvatar from "../components/MemberAvatar";
import { useRentPayments } from "../components/RentPaymentProvider";
import { useFinanceRecords } from "../components/FinanceProvider";
import {
  activeRecords,
  calculateHouseRent,
  formatFinanceTime,
  houseRentTarget,
  visibleRecords,
} from "../finance-data";

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const subscribe = () => () => {};
const currentYear = () => new Date().getFullYear();
const currentMonth = () => new Date().getMonth();
const serverZero = () => 0;

function taka(value: number) {
  return `৳${value.toLocaleString("en-BD")}`;
}

function eventValue(event: Record<string, unknown>, key: string) {
  return event[key] == null ? "" : String(event[key]);
}

function monthKeyFor(year: number, monthIndex: number) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
}

export default function RentCalendarPage() {
  const year = useSyncExternalStore(subscribe, currentYear, serverZero);
  const nowMonth = useSyncExternalStore(subscribe, currentMonth, serverZero);
  const [viewYear, setViewYear] = useState<number | null>(null);
  const displayedYear = viewYear ?? year;
  const { payments, events, ready, error, reload } = useRentPayments();
  const { records, reload: reloadFinance } = useFinanceRecords();
  const financeRecords = visibleRecords(records);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const detailsRef = useRef<HTMLElement>(null);

  const yearPayments = payments.filter((payment) => payment.payment_year === displayedYear);

  const monthSummaries = months.map((name, index) => {
    const key = monthKeyFor(displayedYear, index);
    const monthFinance = financeRecords.filter((record) => record.monthKey === key);
    const rent = calculateHouseRent(monthFinance);
    const payment = yearPayments.find((item) => item.payment_month === index + 1);
    const landlordPaid = Math.max(
      rent.paidToLandlord,
      payment?.status === "paid" ? Number(payment.amount || houseRentTarget) : Number(payment?.amount || 0),
    );
    const paid = payment?.status === "paid" || rent.paidToLandlord >= houseRentTarget;
    const partial = !paid && landlordPaid > 0;
    const progress = Math.min((landlordPaid / houseRentTarget) * 100, 100);
    const latestLandlordRecord = activeRecords(monthFinance, "landlord-payment")
      .sort((a, b) => b.createdAt - a.createdAt)
      .at(0);
    return {
      name,
      index,
      key,
      monthFinance,
      rent,
      payment,
      landlordPaid,
      paid,
      partial,
      progress,
      latestLandlordRecord,
    };
  });

  const paidCount = monthSummaries.filter((item) => item.paid).length;
  const latestDate =
    [
      ...payments
        .filter((payment) => payment.status === "paid" && payment.payment_date)
        .map((payment) => payment.payment_date as string),
      ...activeRecords(financeRecords, "landlord-payment").map((record) => record.date),
    ]
      .sort()
      .at(-1) ?? "—";

  const selectedSummary = selectedMonth === null ? null : monthSummaries[selectedMonth] ?? null;
  const selectedEvents =
    selectedMonth === null
      ? []
      : events.filter((event) => event.payment_year === displayedYear && event.payment_month === selectedMonth + 1);

  function openMonth(monthIndex: number) {
    setSelectedMonth(monthIndex);
    window.setTimeout(() => {
      detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-2xl space-y-3.5 px-3 py-3 text-white lg:max-w-4xl">
      <header className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold tracking-tight">Calendar<span className="text-violet-400">.</span></h1>
          <p className="text-[11px] text-gray-400">Tap any month to inspect rent, expenses &amp; backup</p>
        </div>
        <button
          type="button"
          onClick={() => {
            void reload();
            void reloadFinance();
          }}
          disabled={!ready}
          className="portal-card-subtle rounded-full px-3.5 py-1.5 text-xs font-medium text-gray-200 transition hover:border-violet-400/50 hover:text-white active:scale-95 disabled:opacity-50"
        >
          Refresh
        </button>
      </header>

      {error && (
        <p role="alert" className="rounded-2xl border border-amber-300/25 bg-amber-400/10 p-4 text-sm text-amber-100">
          Supabase calendar data is unavailable. Check the connection and run supabase/family-portal-online.sql.
        </p>
      )}
      {!ready && (
        <p className="portal-card rounded-2xl p-4 text-sm text-gray-400">Loading saved payments…</p>
      )}

      <section className="portal-card rounded-2xl p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1">
            <button
              type="button"
              aria-label="Previous year"
              onClick={() => setViewYear(displayedYear - 1)}
              className="grid h-7 w-7 place-items-center rounded-full text-base text-gray-300 transition hover:bg-white/10 hover:text-white"
            >
              ‹
            </button>
            <h2 className="min-w-[3.75rem] text-center text-sm font-semibold tracking-tight tabular-nums">{displayedYear || "—"}</h2>
            <button
              type="button"
              aria-label="Next year"
              onClick={() => setViewYear(displayedYear + 1)}
              className="grid h-7 w-7 place-items-center rounded-full text-base text-gray-300 transition hover:bg-white/10 hover:text-white"
            >
              ›
            </button>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-gray-200 tabular-nums">{paidCount} / 12 paid</p>
            <p className="text-[11px] text-gray-500">Last paid {latestDate}</p>
          </div>
        </div>

        <div
          className="mt-3 h-1 overflow-hidden rounded-full bg-white/10"
          role="progressbar"
          aria-label="Yearly rent payment progress"
          aria-valuemin={0}
          aria-valuemax={12}
          aria-valuenow={paidCount}
        >
          <div
            className="h-full rounded-full bg-white/75 transition-[width] duration-500"
            style={{ width: `${Math.round((paidCount / 12) * 100)}%` }}
          />
        </div>

        <div className="mt-3.5 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {monthSummaries.map((item) => {
            const isSelected = selectedMonth === item.index;
            const isCurrent = displayedYear === year && item.index === nowMonth;

            return (
              <button
                key={item.name}
                type="button"
                onClick={() => openMonth(item.index)}
                aria-pressed={isSelected}
                className={`flex flex-col justify-between gap-2 rounded-xl border p-2.5 text-left transition duration-150 active:scale-[0.98] ${
                  isSelected
                    ? "border-white/40 bg-white/[0.09]"
                    : item.paid
                      ? "border-white/15 bg-white/[0.05] hover:border-white/25 hover:bg-white/[0.07]"
                      : "border-white/[0.08] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]"
                }`}
              >
                <span className={`text-xs font-semibold ${isCurrent ? "text-white" : "text-gray-200"}`}>
                  {item.name.slice(0, 3)}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium">
                  {item.paid ? (
                    <>
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-violet-300" />
                      <span className="text-gray-100">Paid</span>
                    </>
                  ) : item.partial ? (
                    <>
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-300/80" />
                      <span className="text-amber-200/90">Partial</span>
                    </>
                  ) : isCurrent ? (
                    <span className="text-gray-300">Now</span>
                  ) : (
                    <span className="text-gray-600">Unpaid</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {selectedSummary && (
        <section ref={detailsRef} className="portal-card space-y-3 rounded-2xl p-3.5 sm:p-4" aria-label="Month history">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold tracking-tight">{selectedSummary.name} {displayedYear}</h2>
              <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-[10px] font-medium text-gray-200">
                {selectedSummary.paid ? "Paid" : selectedSummary.partial ? "Partial" : "Unpaid"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedMonth(null)}
              className="rounded-full border border-white/10 px-3 py-1 text-xs text-gray-300 transition hover:bg-white/5"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              ["Rent", selectedSummary.rent.collected],
              ["Expenses", activeRecords(selectedSummary.monthFinance, "bazar-contribution").reduce((s, r) => s + r.amount, 0)],
              ["Backup", activeRecords(selectedSummary.monthFinance, "backup-deposit").reduce((s, r) => s + r.amount, 0)],
            ].map(([label, amount]) => (
              <div key={String(label)} className="portal-card-subtle rounded-xl px-2.5 py-2 text-center">
                <p className="text-[10px] text-gray-400">{label}</p>
                <p className="mt-0.5 text-xs font-semibold tabular-nums text-white">{taka(Number(amount))}</p>
              </div>
            ))}
          </div>

          <div className="portal-card-subtle rounded-xl p-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-gray-200">Landlord payment</span>
              <span className="font-semibold tabular-nums text-white">
                {taka(selectedSummary.landlordPaid)} / {taka(houseRentTarget)}
              </span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-white/75"
                style={{ width: `${selectedSummary.progress}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-gray-400">
              {selectedSummary.payment
                ? `${selectedSummary.payment.payment_date ?? "No date"} · recorded by ${selectedSummary.payment.updated_by}${selectedSummary.payment.note ? ` · ${selectedSummary.payment.note}` : ""}`
                : selectedSummary.latestLandlordRecord
                  ? `${selectedSummary.latestLandlordRecord.date} · recorded by ${selectedSummary.latestLandlordRecord.name}${selectedSummary.latestLandlordRecord.note ? ` · ${selectedSummary.latestLandlordRecord.note}` : ""}`
                  : "No landlord payment recorded for this month yet."}
            </p>
            {selectedEvents.length > 0 && (
              <details className="mt-2 border-t border-white/10 pt-2 text-xs text-gray-400">
                <summary className="cursor-pointer font-medium text-gray-300">Payment change log</summary>
                <ol className="mt-2 space-y-1.5">
                  {selectedEvents.map((event) => {
                    const changed = event.new_record;
                    return (
                      <li key={event.id} className="rounded-lg border border-white/10 bg-black/20 p-2 text-xs">
                        <p className="font-medium capitalize text-gray-200">
                          {eventValue(changed, "status")} · {taka(Number(eventValue(changed, "amount") || 0))}
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                          {new Date(event.changed_at).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", hour12: true })} ·{" "}
                          {eventValue(changed, "updated_by")}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              </details>
            )}
          </div>

          {([
            ["House Rent", "Rent Contributions", "rent-contribution"],
            ["Bazar", "Expenses (Bazar)", "bazar-contribution"],
            ["Backup Fund", "Backup Deposits", "backup-deposit"],
          ] as const).map(([category, title, kind]) => {
            const list = selectedSummary.monthFinance
              .filter((record) => record.category === category)
              .sort((a, b) => b.createdAt - a.createdAt);
            const total = list
              .filter((record) => record.kind === kind)
              .reduce((sum, record) => sum + record.amount, 0);
            return (
              <div key={category} className="portal-card-subtle rounded-xl px-3 py-2.5">
                <div className="flex justify-between gap-2 text-xs font-semibold">
                  <h3 className="text-violet-200">{title}</h3>
                  <span className="tabular-nums text-white">{taka(total)}</span>
                </div>
                {list.length === 0 ? (
                  <p className="pt-1.5 text-xs text-gray-500">No entries.</p>
                ) : (
                  <div className="mt-1.5 divide-y divide-white/10">
                    {list.map((record) => (
                      <article key={record.id} className="flex items-center justify-between gap-2.5 py-2 text-[11px] text-gray-400">
                        <div className="flex min-w-0 items-center gap-2">
                          <MemberAvatar name={record.name} size="sm" />
                          <div className="min-w-0 break-words">
                            <p className="truncate text-xs font-semibold text-white">{record.name}</p>
                            <p>
                              {record.action ? `${record.action} · ` : ""}
                              {record.date} · {formatFinanceTime(record.time)}
                            </p>
                            {record.note && <p className="text-gray-300">{record.note}</p>}
                          </div>
                        </div>
                        <p className="shrink-0 text-xs font-semibold tabular-nums text-white">{taka(record.amount)}</p>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}
    </main>
  );
}

