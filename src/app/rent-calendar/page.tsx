"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { useRentPayments } from "../components/RentPaymentProvider";
import { useFinanceRecords } from "../components/FinanceProvider";
import { formatFinanceTime, visibleRecords } from "../finance-data";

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
const serverYear = () => 0;

function taka(value: number) {
  return `৳${value.toLocaleString("en-BD")}`;
}

function eventValue(event: Record<string, unknown>, key: string) {
  return event[key] == null ? "" : String(event[key]);
}

export default function RentCalendarPage() {
  const year = useSyncExternalStore(subscribe, currentYear, serverYear);
  const [viewYear, setViewYear] = useState<number | null>(null);
  const displayedYear = viewYear ?? year;
  const { payments, events, ready, error, reload } = useRentPayments();
  const { records } = useFinanceRecords();
  const financeRecords = visibleRecords(records);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const detailsRef = useRef<HTMLElement>(null);

  const yearPayments = payments.filter((payment) => payment.payment_year === displayedYear);
  const paidCount = yearPayments.filter((payment) => payment.status === "paid").length;
  const latestDate =
    payments
      .filter((payment) => payment.status === "paid" && payment.payment_date)
      .map((payment) => payment.payment_date as string)
      .sort()
      .at(-1) ?? "—";
  const selectedPayment =
    selectedMonth === null
      ? undefined
      : yearPayments.find((payment) => payment.payment_month === selectedMonth + 1);
  const selectedEvents =
    selectedMonth === null
      ? []
      : events.filter((event) => event.payment_year === displayedYear && event.payment_month === selectedMonth + 1);
  const monthFinanceRecords = selectedMonth === null
    ? []
    : financeRecords.filter((record) =>
         record.monthKey === `${displayedYear}-${String(selectedMonth + 1).padStart(2, "0")}`
      ).sort((a, b) => b.createdAt - a.createdAt);

  function openMonth(monthIndex: number) {
    setSelectedMonth(monthIndex);
    window.setTimeout(() => {
      detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-2xl space-y-3 px-3 py-3 text-white">
      <header className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold">Calendar<span className="text-violet-400">.</span></h1>
          <p className="text-[11px] text-gray-400">Paid {paidCount}/12 · Last payment {latestDate}</p>
        </div>
        <button type="button" onClick={() => void reload()} disabled={!ready} className="portal-card-subtle rounded-full px-3 py-1 text-xs disabled:opacity-50">Refresh</button>
      </header>

      {error && (
        <p role="alert" className="rounded-2xl border border-amber-300/25 bg-amber-400/10 p-4 text-sm text-amber-100">
          Supabase calendar data is unavailable. Check the connection and run supabase/family-portal-online.sql.
        </p>
      )}
      {!ready && (
        <p className="portal-card rounded-2xl p-4 text-sm text-gray-400">Loading saved payments…</p>
      )}

      <section className="portal-card rounded-2xl p-2.5">
        <div className="mb-2 flex items-center justify-between">
          <button type="button" aria-label="Previous year" onClick={() => setViewYear(displayedYear - 1)} className="px-3 text-lg">‹</button>
          <h2 className="text-sm font-bold tabular-nums">{displayedYear || "—"}</h2>
          <button type="button" aria-label="Next year" onClick={() => setViewYear(displayedYear + 1)} className="px-3 text-lg">›</button>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {months.map((month, index) => {
            const paid = yearPayments.some((item) => item.payment_month === index + 1 && item.status === "paid");
            return (
              <button
                key={month}
                type="button"
                onClick={() => openMonth(index)}
                aria-pressed={selectedMonth === index}
                className={`rounded-lg border py-1.5 text-center ${selectedMonth === index ? "border-violet-400" : "border-white/10"} ${paid ? "bg-emerald-500/15" : "bg-white/[0.03]"}`}
              >
                <span className="block text-xs font-semibold">{month.slice(0, 3)}</span>
                <span className={`block text-[10px] ${paid ? "text-emerald-300" : "text-gray-500"}`}>{paid ? "Paid" : "Unpaid"}</span>
              </button>
            );
          })}
        </div>
      </section>

      {selectedMonth !== null && (
        <>
        <section ref={detailsRef} className="space-y-2" aria-label="Month history">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">{months[selectedMonth]} {displayedYear}</h2>
            <button type="button" onClick={() => setSelectedMonth(null)} className="rounded-full border border-white/10 px-3 py-1 text-xs text-gray-300">Close</button>
          </div>
          {([["House Rent", "Rent", "rent-contribution"], ["Bazar", "Expenses (Bazar)", "bazar-contribution"], ["Backup Fund", "Backup", "backup-deposit"]] as const).map(([category, title, kind]) => {
            const list = monthFinanceRecords.filter((record) => record.category === category);
            const total = list.filter((record) => record.kind === kind).reduce((sum, record) => sum + record.amount, 0);
            return (
              <div key={category} className="portal-card rounded-xl px-3 py-2">
                <div className="flex justify-between gap-2 text-sm font-semibold">
                  <h3 className="text-violet-200">{title}</h3>
                  <span className="tabular-nums">{taka(total)}</span>
                </div>
                {category === "House Rent" && (
                  <p className="text-[11px] text-gray-400">
                    Landlord: {selectedPayment ? `${selectedPayment.status === "paid" ? "Paid" : "Unpaid"} ${taka(Number(selectedPayment.amount))} · ${selectedPayment.payment_date ?? "no date"} · by ${selectedPayment.updated_by}` : "no payment record"}
                    {selectedPayment?.note ? ` · ${selectedPayment.note}` : ""}
                  </p>
                )}
                {list.length === 0 && <p className="py-1 text-xs text-gray-500">No entries.</p>}
                {list.map((record) => (
                  <article key={record.id} className="flex items-start justify-between gap-2 border-t border-white/10 py-1.5 text-[11px] text-gray-400">
                    <div className="min-w-0 break-words">
                      <p className="text-xs font-semibold text-white">{record.name}</p>
                      <p>{record.action ? `${record.action} · ` : ""}{record.date} · {formatFinanceTime(record.time)}</p>
                      {record.note && <p className="text-gray-300">{record.note}</p>}
                    </div>
                    <p className="shrink-0 text-xs font-semibold tabular-nums text-white">{taka(record.amount)}</p>
                  </article>
                ))}
                {category === "House Rent" && (
                  <details className="border-t border-white/10 pt-1.5 text-xs text-gray-400">
                    <summary className="cursor-pointer">Landlord payment changes</summary>
          {selectedEvents.length === 0 ? (
            <p className="mt-2 text-xs text-gray-500">No changes recorded yet.</p>
          ) : (
            <ol className="mt-2 space-y-1.5">
              {selectedEvents.map((event) => {
                const changed = event.new_record;
                return (
                  <li key={event.id} className="portal-card-subtle rounded-xl p-2 text-xs">
                    <p className="font-medium capitalize text-gray-200">
                      {eventValue(changed, "status")} · {taka(Number(eventValue(changed, "amount") || 0))}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {new Date(event.changed_at).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", hour12: true })} ·{" "}
                      {eventValue(changed, "updated_by")}
                    </p>
                  </li>
                );
              })}
            </ol>
          )}
                  </details>
                )}
              </div>
            );
          })}
        </section>
        </>
      )}
    </main>
  );
}

