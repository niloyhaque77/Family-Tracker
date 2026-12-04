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
        (record.kind === "rent-contribution" || record.kind === "bazar-contribution") &&
        record.monthKey === `${displayedYear}-${String(selectedMonth + 1).padStart(2, "0")}`
      ).sort((a, b) => b.createdAt - a.createdAt);

  function openMonth(monthIndex: number) {
    setSelectedMonth(monthIndex);
    window.setTimeout(() => {
      detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl space-y-6 px-4 py-6 text-white sm:space-y-7 sm:px-6 lg:px-8 lg:py-10">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-200">
            Landlord Payments
          </span>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight sm:text-4xl">
            Family Finance Calendar<span className="text-violet-400">.</span>
          </h1>
          <p className="mt-1.5 text-sm text-gray-400">
            Select a month to see House Rent and Bazar history, along with landlord payment details.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void reload()}
          disabled={!ready}
          className="portal-card-subtle self-start rounded-xl px-4 py-2.5 text-sm font-medium text-gray-200 transition hover:bg-white/10 active:scale-95 disabled:opacity-50 sm:self-auto"
        >
          Refresh calendar
        </button>
      </header>

      <section className="grid grid-cols-3 gap-2.5 sm:gap-4" aria-label="Payment summary">
        <Summary label={`Paid (${displayedYear || "—"})`} value={`${paidCount} / 12`} accent="text-emerald-300" />
        <Summary label={`Unpaid (${displayedYear || "—"})`} value={`${12 - paidCount} / 12`} accent="text-amber-200" />
        <Summary label="Latest payment" value={latestDate} />
      </section>

      {error && (
        <p role="alert" className="rounded-2xl border border-amber-300/25 bg-amber-400/10 p-4 text-sm text-amber-100">
          Supabase calendar data is unavailable. Check the connection and run supabase/family-portal-online.sql.
        </p>
      )}
      {!ready && (
        <p className="portal-card rounded-2xl p-4 text-sm text-gray-400">Loading saved payments…</p>
      )}

      <section className="portal-card rounded-3xl p-4 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => setViewYear(displayedYear - 1)}
            className="portal-card-subtle rounded-xl px-3 py-2 text-xs font-medium text-gray-200 transition hover:bg-white/10 active:scale-95 sm:px-4 sm:text-sm"
          >
            ← Prev
          </button>
          <h2 className="text-xl font-bold tabular-nums sm:text-2xl">{displayedYear || "—"}</h2>
          <button
            type="button"
            onClick={() => setViewYear(displayedYear + 1)}
            className="portal-card-subtle rounded-xl px-3 py-2 text-xs font-medium text-gray-200 transition hover:bg-white/10 active:scale-95 sm:px-4 sm:text-sm"
          >
            Next →
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 xl:grid-cols-6">
          {months.map((month, index) => {
            const payment = yearPayments.find((item) => item.payment_month === index + 1);
            const paid = payment?.status === "paid";
            const selected = selectedMonth === index;
            const monthKey = `${displayedYear}-${String(index + 1).padStart(2, "0")}`;
            const rentCount = financeRecords.filter((record) => record.kind === "rent-contribution" && record.monthKey === monthKey).length;
            const bazarCount = financeRecords.filter((record) => record.kind === "bazar-contribution" && record.monthKey === monthKey).length;
            return (
              <button
                key={month}
                type="button"
                onClick={() => openMonth(index)}
                aria-pressed={selected}
                className={`min-h-24 rounded-2xl border p-3.5 text-left text-sm transition hover:-translate-y-0.5 active:scale-[0.98] sm:min-h-28 sm:p-4 ${
                  selected ? "border-violet-400/70 ring-2 ring-violet-400/25" : "border-white/10"
                } ${
                  paid
                    ? "bg-gradient-to-br from-emerald-500/18 to-emerald-500/[0.04] hover:from-emerald-500/25"
                    : "bg-white/[0.03] hover:bg-white/[0.07]"
                }`}
              >
                <span className="block font-semibold text-white">{month}</span>
                <span className={`mt-2 inline-flex items-center gap-1.5 text-xs font-medium ${paid ? "text-emerald-300" : "text-gray-400"}`}>
                  <span className={`h-2 w-2 rounded-full ${paid ? "bg-emerald-400" : "bg-slate-500"}`} />
                  {paid ? "Paid" : "Unpaid"}
                </span>
                {paid && <span className="mt-2 block text-xs font-semibold tabular-nums text-emerald-100">{taka(Number(payment.amount))}</span>}
                <span className="mt-2 block text-[11px] leading-5 text-gray-400">House Rent {rentCount} · Bazar {bazarCount}</span>
              </button>
            );
          })}
        </div>
      </section>

      {selectedMonth !== null && (
        <>
        <section
          ref={detailsRef}
          className="portal-card rounded-3xl p-5 sm:p-6"
          aria-labelledby="payment-details-heading"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">{displayedYear}</p>
              <h2 id="payment-details-heading" className="mt-1 text-2xl font-bold">
                {months[selectedMonth]} payment history
              </h2>
            </div>
            <button
              type="button"
              aria-label="Close payment details"
              onClick={() => setSelectedMonth(null)}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white"
            >
              Close
            </button>
          </div>
          {!selectedPayment ? (
            <p className="mt-4 text-sm text-gray-400">No landlord payment record is saved for this month.</p>
          ) : (
            <div className="portal-card-subtle mt-4 rounded-2xl p-4">
              <p className={`font-semibold ${selectedPayment.status === "paid" ? "text-emerald-300" : "text-gray-300"}`}>
                {selectedPayment.status === "paid" ? "Paid" : "Unpaid"}
              </p>
              <p className="mt-2 text-xl font-bold tabular-nums">{taka(Number(selectedPayment.amount))}</p>
              <p className="mt-1 text-xs text-gray-400">
                Payment date: {selectedPayment.payment_date ?? "Not entered"}
              </p>
              <p className="mt-3 whitespace-pre-wrap text-sm text-gray-300">{selectedPayment.note || "No note"}</p>
              <p className="mt-3 text-xs text-gray-400">
                Last saved {new Date(selectedPayment.updated_at).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", hour12: true })} by{" "}
                <span className="font-medium text-gray-200">{selectedPayment.updated_by}</span>.
              </p>
            </div>
          )}
          <h3 className="mt-6 border-t border-white/10 pt-5 text-sm font-semibold text-gray-200">Landlord payment change history</h3>
          {selectedEvents.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">No changes recorded yet.</p>
          ) : (
            <ol className="mt-3 space-y-2.5">
              {selectedEvents.map((event) => {
                const changed = event.new_record;
                return (
                  <li key={event.id} className="portal-card-subtle rounded-xl p-3 text-sm">
                    <p className="font-medium capitalize text-gray-200">
                      {eventValue(changed, "status")} ? {taka(Number(eventValue(changed, "amount") || 0))}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {new Date(event.changed_at).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", hour12: true })} ?{" "}
                      {eventValue(changed, "updated_by")}
                    </p>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
        <section className="portal-card rounded-3xl p-5 sm:p-6" aria-label="House Rent and Bazar history">
          <div>
            <h2 className="text-lg font-semibold">{months[selectedMonth]} {displayedYear} · House Rent &amp; Bazar</h2>
            <p className="mt-1 text-sm text-gray-400">Contribution history recorded for this month.</p>
          </div>
          {monthFinanceRecords.length === 0 ? (
            <p className="portal-card-subtle mt-4 rounded-2xl p-4 text-sm text-gray-400">No House Rent or Bazar entries for this month.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {monthFinanceRecords.map((record) => (
                <article key={record.id} className="portal-card-subtle rounded-2xl p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-violet-200">{record.category}</p>
                      <p className="mt-1 font-semibold text-white">{record.name}</p>
                    </div>
                    <p className="font-bold tabular-nums text-white">{taka(record.amount)}</p>
                  </div>
                  <p className="mt-2 text-xs text-gray-400">{record.date} · {formatFinanceTime(record.time)}</p>
                  {record.note && <p className="mt-2 whitespace-pre-wrap text-sm text-gray-300">{record.note}</p>}
                </article>
              ))}
            </div>
          )}
        </section>
        </>
      )}
    </main>
  );
}

function Summary({ label, value, accent = "text-white" }: { label: string; value: string; accent?: string }) {
  return (
    <article className="portal-card rounded-2xl p-3.5 sm:p-4">
      <p className="text-[11px] font-medium text-gray-400 sm:text-xs">{label}</p>
      <p className={`mt-1.5 text-base font-bold tabular-nums sm:text-xl ${accent}`}>{value}</p>
    </article>
  );
}
