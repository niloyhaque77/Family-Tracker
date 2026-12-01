"use client";

import { useSyncExternalStore } from "react";
import { useFinanceRecords } from "../components/FinanceProvider";
import { useRentPayments } from "../components/RentPaymentProvider";
import MemberAvatar from "../components/MemberAvatar";
import { type FinanceRecord, visibleRecords } from "../finance-data";

const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const subscribeToClock = (onChange: () => void) => {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
};
function dhakaNow() {
  const parts = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", timeZone: "Asia/Dhaka" }).formatToParts(new Date());
  return { year: Number(parts.find((part) => part.type === "year")?.value), month: Number(parts.find((part) => part.type === "month")?.value) };
}

function taka(amount: number) {
  return `৳${amount.toLocaleString("en-BD")}`;
}

function label(record: FinanceRecord) {
  if (record.kind === "rent-contribution") return "House Rent Contribution";
  if (record.kind === "landlord-payment") return "Landlord Payment Entry";
  if (record.kind === "bazar-contribution") return "Bazar Contribution";
  if (record.kind === "backup-deposit") return "Backup Fund Deposit";
  if (record.kind === "backup-use") return "Backup Fund Used";
  return record.action ?? "Admin change";
}

export default function HistoryPage() {
  const { records, ready, storageError } = useFinanceRecords();
  const { payments, events, ready: calendarReady, error: calendarError } = useRentPayments();
  const current = useSyncExternalStore(subscribeToClock, dhakaNow, () => ({ year: 0, month: 0 }));
  const ordered = visibleRecords(records).sort((a, b) => b.createdAt - a.createdAt);
  const paymentThisMonth = payments.find((payment) => payment.payment_year === current.year && payment.payment_month === current.month);

  return (
    <main className="min-h-screen bg-[#080b14] text-white">
      <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">Family records</p>
          <h1 className="mt-2 text-3xl font-bold">History</h1>
          <p className="mt-3 text-gray-400">Financial entries and landlord calendar changes are shown separately.</p>
        </header>

        {!ready && <p className="rounded-xl bg-[#111827] p-4 text-sm text-gray-400">Loading saved financial records...</p>}
        {storageError && <p role="alert" className="rounded-xl border border-amber-300/20 bg-amber-400/10 p-4 text-sm text-amber-100">Could not sync financial records with Supabase. Check the connection and run the provided SQL script.</p>}
        {calendarError && <p role="alert" className="rounded-xl border border-amber-300/20 bg-amber-400/10 p-4 text-sm text-amber-100">Could not load landlord payment calendar history from Supabase.</p>}

        <section className="rounded-2xl border border-white/10 bg-[#111827] p-5" aria-label="Current landlord payment status">
          <h2 className="font-semibold">Current month landlord payment</h2>
          <p className={`mt-2 text-sm ${paymentThisMonth?.status === "paid" ? "text-green-300" : "text-yellow-200"}`}>
            {paymentThisMonth?.status === "paid" ? "Paid" : "Unpaid"} · {current.month ? monthNames[current.month - 1] : "Current month"} {current.year || ""}
          </p>
          {paymentThisMonth && <p className="mt-2 text-sm text-gray-400">{taka(Number(paymentThisMonth.amount))} · payment date {paymentThisMonth.payment_date ?? "not entered"}{paymentThisMonth.note ? ` · ${paymentThisMonth.note}` : ""}</p>}
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#111827] p-5" aria-label="Rent payment calendar history">
          <h2 className="font-semibold">Rent Payment Calendar History</h2>
          {!calendarReady ? <p className="mt-3 text-sm text-gray-400">Loading calendar history...</p> : events.length === 0 ? <p className="mt-3 text-sm text-gray-400">No calendar changes recorded yet.</p> : <ol className="mt-4 space-y-3">{events.map((event) => { const row = event.new_record; return <li key={event.id} className="rounded-xl bg-white/[0.04] p-4"><p className="font-medium text-gray-100">{monthNames[event.payment_month - 1]} {event.payment_year} · {String(row.status ?? "unpaid").toUpperCase()} · {taka(Number(row.amount ?? 0))}</p><p className="mt-1 text-sm text-gray-400">Payment date: {String(row.payment_date ?? "not entered")}{row.note ? ` · ${String(row.note)}` : ""}</p><p className="mt-2 text-xs text-gray-500">Updated by {String(row.updated_by ?? "Family member")} · {new Date(event.changed_at).toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })}</p></li>; })}</ol>}
        </section>

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827]" aria-label="Financial history">
          {ordered.length === 0 ? <p className="p-6 text-gray-400">No financial history recorded yet.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-white/5 text-xs uppercase tracking-wide text-gray-400"><tr><th className="px-4 py-3">Member / actor</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Time</th><th className="px-4 py-3">Notes</th></tr></thead><tbody>{ordered.map((record) => <tr key={record.id} className="border-t border-white/5"><td className="px-4 py-4"><span className="inline-flex items-center gap-2"><MemberAvatar name={record.name} />{record.name}</span></td><td className="px-4 py-4">{taka(record.amount)}</td><td className="px-4 py-4"><span className="font-medium text-violet-200">{label(record)}</span>{record.action && <span className="ml-2 text-xs text-gray-500">{record.action}</span>}</td><td className="px-4 py-4 text-gray-400">{record.date}</td><td className="px-4 py-4 text-gray-400">{record.time}</td><td className="px-4 py-4 text-gray-400">{record.note || "—"}</td></tr>)}</tbody></table></div>}
        </section>

        <p className="text-xs text-gray-500">Financial entries and landlord calendar records are stored in the shared Supabase project.</p>
      </div>
    </main>
  );
}
