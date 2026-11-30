"use client";

import { useFinanceRecords } from "../components/FinanceProvider";
import MemberAvatar from "../components/MemberAvatar";
import { calculateHouseRent, houseRentTarget, type FinanceRecord } from "../finance-data";

function taka(amount: number) {
  return `৳${amount.toLocaleString("en-BD")}`;
}

function label(record: FinanceRecord) {
  if (record.kind === "rent-contribution") return "House Rent Contribution";
  if (record.kind === "landlord-payment") return "Landlord Payment";
  if (record.kind === "bazar-contribution") return "Bazar Contribution";
  if (record.kind === "backup-deposit") return "Backup Fund Deposit";
  if (record.kind === "backup-use") return "Backup Fund Used";
  return record.action ?? "Admin change";
}

export default function HistoryPage() {
  const { records, ready, storageError } = useFinanceRecords();
  const ordered = [...records].sort((a, b) => b.createdAt - a.createdAt);
  const rent = calculateHouseRent(records);
  const landlordPaid = rent.paidToLandlord >= houseRentTarget;

  return (
    <main className="min-h-screen bg-[#080b14] text-white">
      <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
        <header>
          <h1 className="text-3xl font-bold">Family History</h1>
          <p className="mt-3 text-gray-400">House Rent and Backup Fund have separate records and balances.</p>
        </header>
        {!ready && <p className="rounded-xl bg-[#111827] p-4 text-sm text-gray-400">Loading saved financial records…</p>}
        {storageError && <p role="alert" className="rounded-xl border border-amber-300/20 bg-amber-400/10 p-4 text-sm text-amber-100">Browser storage could not be read or written.</p>}
        <section className="rounded-2xl border border-white/10 bg-[#111827] p-5" aria-label="Landlord payment status">
          <h2 className="font-semibold">Landlord rent payment</h2>
          <p className={`mt-2 text-sm ${landlordPaid ? "text-green-300" : "text-yellow-200"}`}>{landlordPaid ? "Paid" : "Pending"} · recorded payments {taka(rent.paidToLandlord)} of {taka(houseRentTarget)}</p>
        </section>
        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827]">
          {ordered.length === 0 ? (
            <p className="p-6 text-gray-400">No financial history recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-white/5 text-xs uppercase tracking-wide text-gray-500"><tr>
                  <th className="px-4 py-3">Member / actor</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Time</th><th className="px-4 py-3">Notes</th>
                </tr></thead>
                <tbody>{ordered.map((record) => (
                  <tr key={record.id} className={`border-t border-white/5 ${record.voided ? "text-gray-500" : ""}`}>
                    <td className="px-4 py-4"><span className="inline-flex items-center gap-2"><MemberAvatar name={record.name} />{record.name}</span></td>
                    <td className="px-4 py-4">{taka(record.amount)}</td>
                    <td className="px-4 py-4"><span className="font-medium text-violet-200">{record.voided ? "Voided · " : ""}{label(record)}</span>{record.action && <span className="ml-2 text-xs text-gray-500">{record.action}</span>}</td>
                    <td className="px-4 py-4 text-gray-400">{record.date}</td><td className="px-4 py-4 text-gray-400">{record.time}</td><td className="px-4 py-4 text-gray-400">{record.note || "—"}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </section>
        <p className="text-xs text-gray-500">Records are stored in this browser on this device. This prototype does not sync financial data across family members.</p>
      </div>
    </main>
  );
}
