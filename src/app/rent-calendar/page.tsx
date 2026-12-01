"use client";

import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { useRentPayments } from "../components/RentPaymentProvider";
import { useMemberAvatars } from "../components/AvatarProvider";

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
  const { payments, events, ready, error, savePayment, reload } = useRentPayments();
  const { currentMember } = useMemberAvatars();
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [status, setStatus] = useState<"paid" | "unpaid">("unpaid");
  const [amount, setAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const editorRef = useRef<HTMLElement>(null);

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

  function openMonth(monthIndex: number) {
    const saved = yearPayments.find((payment) => payment.payment_month === monthIndex + 1);
    setSelectedMonth(monthIndex);
    setStatus(saved?.status ?? "unpaid");
    setAmount(saved && saved.amount > 0 ? String(saved.amount) : "");
    setPaymentDate(saved?.payment_date ?? "");
    setNote(saved?.note ?? "");
    setMessage("");
    window.setTimeout(() => {
      editorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selectedMonth === null || displayedYear < 2000 || displayedYear > 2200) return;
    const current = yearPayments.find((payment) => payment.payment_month === selectedMonth + 1);
    if (
      current?.status !== status &&
      !window.confirm(`Change ${months[selectedMonth]} ${displayedYear} to ${status === "paid" ? "Paid" : "Unpaid"}?`)
    ) {
      return;
    }
    const parsedAmount = amount.trim() ? Number(amount) : 0;
    if (status === "paid" && (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || !paymentDate)) {
      setMessage("For a Paid month, enter a payment amount and date.");
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount < 0) {
      setMessage("Enter a valid, non-negative amount.");
      return;
    }
    setSaving(true);
    setMessage("");
    const saved = await savePayment({
      payment_year: displayedYear,
      payment_month: selectedMonth + 1,
      status,
      amount: parsedAmount,
      payment_date: paymentDate || null,
      note: note.trim(),
      updated_by: currentMember ?? "Family member",
    });
    setSaving(false);
    if (saved) setMessage("Payment details saved and synced.");
    else setMessage("Could not save to Supabase. Run the provided SQL script, then try again.");
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl space-y-6 px-4 py-6 text-white sm:space-y-7 sm:px-6 lg:px-8 lg:py-10">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-200">
            Landlord Payments
          </span>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight sm:text-4xl">
            Rent Payment Calendar<span className="text-violet-400">.</span>
          </h1>
          <p className="mt-1.5 text-sm text-gray-400">
            Track rent paid to the landlord separately from rent collected from family.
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
              </button>
            );
          })}
        </div>
      </section>

      {selectedMonth !== null && (
        <section
          ref={editorRef}
          className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]"
          aria-labelledby="payment-details-heading"
        >
          <form onSubmit={save} className="portal-card rounded-3xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">{displayedYear}</p>
                <h2 id="payment-details-heading" className="mt-1 text-2xl font-bold">
                  {months[selectedMonth]} payment
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close payment details"
                onClick={() => {
                  setSelectedMonth(null);
                  setMessage("");
                }}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white"
              >
                Close
              </button>
            </div>
            {selectedPayment && (
              <p className="mt-3 text-xs text-gray-400">
                Last saved {new Date(selectedPayment.updated_at).toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })} by{" "}
                <span className="font-medium text-gray-200">{selectedPayment.updated_by}</span>.
              </p>
            )}
            <div className="mt-5">
              <p className="text-sm text-gray-300">Payment status</p>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {(["paid", "unpaid"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={status === value}
                    onClick={() => setStatus(value)}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold capitalize transition active:scale-[0.98] ${
                      status === value
                        ? value === "paid"
                          ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                          : "border-slate-300/35 bg-slate-300/15 text-gray-100"
                        : "border-white/10 bg-white/[0.025] text-gray-400 hover:bg-white/5"
                    }`}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="text-sm text-gray-300">
                Amount (BDT)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  required={status === "paid"}
                  className="mt-2 w-full rounded-xl border border-white/12 bg-[#070a13] px-3 py-3 text-white"
                />
              </label>
              <label className="text-sm text-gray-300">
                Payment date
                <input
                  type="date"
                  value={paymentDate}
                  onChange={(event) => setPaymentDate(event.target.value)}
                  required={status === "paid"}
                  className="mt-2 w-full rounded-xl border border-white/12 bg-[#070a13] px-3 py-3 text-white"
                />
              </label>
            </div>
            <label className="mt-4 block text-sm text-gray-300">
              Note (optional)
              <textarea
                rows={3}
                maxLength={1000}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                className="mt-2 w-full resize-y rounded-xl border border-white/12 bg-[#070a13] px-3 py-3 text-white"
              />
            </label>
            <p aria-live="polite" className="mt-4 text-sm text-amber-200">
              {message}
            </p>
            <button
              type="submit"
              disabled={!ready || saving}
              className="mt-2 w-full rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:from-violet-400 hover:to-indigo-400 disabled:opacity-50 sm:w-auto"
            >
              {saving ? "Saving…" : "Save payment details"}
            </button>
          </form>

          <section className="portal-card rounded-3xl p-5 sm:p-6" aria-label="Payment change history">
            <h2 className="text-lg font-semibold">Saved payment details</h2>
            {!selectedPayment ? (
              <p className="mt-3 text-sm text-gray-400">No payment record is saved for this month yet.</p>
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
              </div>
            )}
            <h3 className="mt-6 border-t border-white/10 pt-5 text-sm font-semibold text-gray-200">Change history</h3>
            {selectedEvents.length === 0 ? (
              <p className="mt-3 text-sm text-gray-500">No changes recorded yet.</p>
            ) : (
              <ol className="mt-3 space-y-2.5">
                {selectedEvents.map((event) => {
                  const changed = event.new_record;
                  return (
                    <li key={event.id} className="portal-card-subtle rounded-xl p-3 text-sm">
                      <p className="font-medium capitalize text-gray-200">
                        {eventValue(changed, "status")} · {taka(Number(eventValue(changed, "amount") || 0))}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {new Date(event.changed_at).toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })} ·{" "}
                        {eventValue(changed, "updated_by")}
                      </p>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </section>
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
