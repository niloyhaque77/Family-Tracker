"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { familyMembers } from "../member-data";
import MemberAvatar from "../components/MemberAvatar";
import { useMemberAvatars } from "../components/AvatarProvider";
import { useFinanceRecords } from "../components/FinanceProvider";
import { useRentPayments } from "../components/RentPaymentProvider";
import {
  activeRecords,
  backupFundTarget,
  calculateBackupFund,
  calculateHouseRent,
  houseRentTarget,
  removeFinanceRecord,
  visibleRecords,
  formatFinanceTime,
  type FinanceCategory,
  type FinanceKind,
  type FinanceRecord,
} from "../finance-data";

const rentMembers = ["Boro Mama", "Mishapu", "Isu"] as const;
const bazarMembers = familyMembers;
const customNameOption = "__custom_name__";

type EditValues = { id: string; name: string; amount: string; note: string };
type HistoryEntry = FinanceRecord & { categoryLabel: string };

function formatMonthKey(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  return new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(year, month - 1, 1)));
}

function formatMonthOnly(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  if (!year || !month) return "";
  return new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" })
    .format(new Date(Date.UTC(year, month - 1, 1)));
}

function formatPaymentDate(dateStr?: string | null) {
  if (!dateStr) return null;
  const dmy = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dateStr.trim());
  const ymd = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  const date = dmy
    ? new Date(Date.UTC(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1])))
    : ymd
      ? new Date(Date.UTC(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3])))
      : null;
  if (!date || Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

function formatTaka(amount: number) {
  return `\u09F3${amount.toLocaleString("en-BD")}`;
}

function makeEntry(
  category: FinanceCategory,
  kind: FinanceKind,
  name: string,
  amount: number,
  note: string,
  action?: string,
  monthKey?: string,
): FinanceRecord {
  const now = new Date();
  return {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2)}`,
    category,
    kind,
    name,
    amount,
    note: note.trim(),
    date: now.toLocaleDateString("en-GB"),
    time: now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
    createdAt: now.getTime(),
    monthKey: monthKey ?? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`,
    action,
  };
}

function StatusBadge({
  label,
  color,
}: {
  label: string;
  color: "green" | "yellow" | "red";
}) {
  const colors = {
    green: "bg-emerald-400",
    yellow: "bg-amber-300",
    red: "bg-rose-400",
  };
  const pillStyles = {
    green: "border-emerald-400/25 bg-emerald-500/10 text-emerald-200",
    yellow: "border-amber-300/25 bg-amber-400/10 text-amber-200",
    red: "border-rose-400/25 bg-rose-500/10 text-rose-200",
  };

  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${pillStyles[color]}`}>
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${colors[color]}`} />
      {label}
    </span>
  );
}

function HistoryTable({
  entries,
  isAdmin,
  editing,
  onEdit,
  onDelete,
  onEditChange,
  onSave,
  onCancel,
}: {
  entries: HistoryEntry[];
  isAdmin: boolean;
  editing: EditValues | null;
  onEdit: (entry: FinanceRecord) => void;
  onDelete: (entry: FinanceRecord) => void;
  onEditChange: (field: "name" | "amount" | "note", value: string) => void;
  onSave: (event: FormEvent<HTMLFormElement>, entry: FinanceRecord) => void;
  onCancel: () => void;
}) {
  if (entries.length === 0) {
    return (
      <p className="portal-card-subtle mt-4 rounded-2xl p-4 text-sm text-gray-400">
        No entries yet.
      </p>
    );
  }

  return (
    <div className="mt-4">
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-gray-500">
            <tr className="border-b border-white/10">
              <th className="px-3 py-3 font-medium">Name</th>
              <th className="px-3 py-3 font-medium">Amount</th>
              <th className="px-3 py-3 font-medium">Category / Action</th>
              <th className="px-3 py-3 font-medium">Date</th>
              <th className="px-3 py-3 font-medium">Time</th>
              <th className="px-3 py-3 font-medium">Notes</th>
              {isAdmin && <th className="px-3 py-3 font-medium">Admin</th>}
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <FragmentRows
                key={entry.id}
                entry={entry}
                isAdmin={isAdmin}
                editing={editing}
                onEdit={onEdit}
                onDelete={onDelete}
                onEditChange={onEditChange}
                onSave={onSave}
                onCancel={onCancel}
              />
            ))}
          </tbody>
        </table>
      </div>
      <div className="lg:hidden">
        {[...entries].sort((a, b) => b.monthKey.localeCompare(a.monthKey) || b.createdAt - a.createdAt).map((entry, index, list) => (
          <div key={entry.id}>
            {entry.monthKey !== list[index - 1]?.monthKey && (
              <h3 className="mb-1.5 mt-3 text-xs font-semibold text-gray-400">{formatMonthKey(entry.monthKey)}</h3>
            )}
          <MobileHistoryCard
            entry={entry}
            isAdmin={isAdmin}
            editing={editing}
            onEdit={onEdit}
            onDelete={onDelete}
            onEditChange={onEditChange}
            onSave={onSave}
            onCancel={onCancel}
          />
          </div>
        ))}
      </div>
    </div>
  );
}

function MobileHistoryCard({
  entry,
  isAdmin,
  editing,
  onEdit,
  onDelete,
  onEditChange,
  onSave,
  onCancel,
}: {
  entry: HistoryEntry;
  isAdmin: boolean;
  editing: EditValues | null;
  onEdit: (entry: FinanceRecord) => void;
  onDelete: (entry: FinanceRecord) => void;
  onEditChange: (field: "name" | "amount" | "note", value: string) => void;
  onSave: (event: FormEvent<HTMLFormElement>, entry: FinanceRecord) => void;
  onCancel: () => void;
}) {
  const isEditing = editing?.id === entry.id;

  return (
    <article className="min-w-0 border-b border-white/10 py-2">
      <div className="flex min-w-0 items-start gap-2">
        <MemberAvatar name={entry.name} size="sm" />
        <div className="min-w-0 flex-1 break-words text-[11px] leading-4 text-gray-400">
          <p className="text-sm font-semibold text-white">{entry.name}</p>
          <p className="text-violet-200/80">{entry.categoryLabel}</p>
          <p className="tabular-nums">{entry.date} · {formatFinanceTime(entry.time)}</p>
          {entry.note && <p className="text-gray-300">{entry.note}</p>}
        </div>
        <div className="shrink-0 text-right">
          <p className="text-sm font-bold tabular-nums text-white">{formatTaka(entry.amount)}</p>
          {isAdmin && !isEditing && entry.kind !== "admin-audit" && (
            <details>
              <summary aria-label="Entry actions" className="cursor-pointer list-none px-2 py-1 text-lg text-gray-300">⋯</summary>
              <div className="flex gap-3 text-xs">
                <button type="button" className="py-2 text-violet-200" onClick={() => onEdit(entry)}>Edit</button>
                <button type="button" className="py-2 text-rose-200" onClick={() => onDelete(entry)}>Delete</button>
              </div>
            </details>
          )}
        </div>
      </div>
      {isEditing && editing && (
        <form className="mt-4 grid min-w-0 gap-3 border-t border-white/10 pt-4" onSubmit={(event) => onSave(event, entry)}>
          <label className="text-xs text-gray-400">
            Name
            <input
              required
              type="text"
              value={editing.name}
              onChange={(event) => onEditChange("name", event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#070a13] px-3 py-3 text-sm text-white"
            />
          </label>
          <label className="text-xs text-gray-400">
            Amount (BDT)
            <input
              required
              min="0.01"
              step="0.01"
              type="number"
              inputMode="decimal"
              value={editing.amount}
              onChange={(event) => onEditChange("amount", event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#070a13] px-3 py-3 text-sm text-white"
            />
          </label>
          <label className="text-xs text-gray-400">
            Note (optional)
            <input
              type="text"
              value={editing.note}
              onChange={(event) => onEditChange("note", event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#070a13] px-3 py-3 text-sm text-white"
            />
          </label>
          <div className="flex gap-2">
            <button className="min-h-11 flex-1 rounded-xl bg-violet-500 px-4 text-sm font-semibold text-white">Save</button>
            <button type="button" className="min-h-11 flex-1 rounded-xl bg-white/10 px-4 text-sm text-gray-200" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </article>
  );
}

function FragmentRows({
  entry,
  isAdmin,
  editing,
  onEdit,
  onDelete,
  onEditChange,
  onSave,
  onCancel,
}: {
  entry: HistoryEntry;
  isAdmin: boolean;
  editing: EditValues | null;
  onEdit: (entry: FinanceRecord) => void;
  onDelete: (entry: FinanceRecord) => void;
  onEditChange: (field: "name" | "amount" | "note", value: string) => void;
  onSave: (event: FormEvent<HTMLFormElement>, entry: FinanceRecord) => void;
  onCancel: () => void;
}) {
  const isEditing = editing?.id === entry.id;
  const canEdit = isAdmin;

  return (
    <>
      <tr className="border-b border-white/5 last:border-0">
        <td className="px-3 py-2">
          <span className="inline-flex items-center gap-2 font-medium">
            <MemberAvatar name={entry.name} />
            {entry.name}
          </span>
        </td>
        <td className="px-3 py-2 tabular-nums font-medium">{formatTaka(entry.amount)}</td>
        <td className="px-3 py-2 text-gray-300">{entry.categoryLabel}</td>
        <td className="px-3 py-2 text-gray-400">{entry.date}</td>
        <td className="px-3 py-2 tabular-nums text-gray-400">{formatFinanceTime(entry.time)}</td>
        <td className="max-w-56 whitespace-pre-wrap px-3 py-2 text-gray-400">
          {entry.note || "—"}
        </td>
        {isAdmin && (
          <td className="px-3 py-2">
            {canEdit ? (
              <div className="flex gap-3">
                <button
                  type="button"
                  className="text-violet-300 hover:text-violet-200"
                  onClick={() => onEdit(entry)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="text-rose-300 hover:text-rose-200"
                  onClick={() => onDelete(entry)}
                >
                  Delete
                </button>
              </div>
            ) : null}
          </td>
        )}
      </tr>
      {isEditing && editing && (
        <tr className="border-b border-white/10">
          <td colSpan={isAdmin ? 7 : 6} className="px-3 py-2">
            <form
              className="grid grid-cols-1 gap-3 sm:grid-cols-3"
              onSubmit={(event) => onSave(event, entry)}
            >
              <label className="text-xs text-gray-400">
                Name
                <input
                  required
                  type="text"
                  value={editing.name}
                  onChange={(event) => onEditChange("name", event.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#070a13] px-3 py-2 text-sm text-white"
                />
              </label>
              <label className="text-xs text-gray-400">
                Amount (BDT)
                <input
                  required
                  min="0.01"
                  step="0.01"
                  type="number"
                  inputMode="decimal"
                  value={editing.amount}
                  onChange={(event) => onEditChange("amount", event.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#070a13] px-3 py-2 text-sm text-white"
                />
              </label>
              <label className="text-xs text-gray-400">
                Note (optional)
                <input
                  type="text"
                  value={editing.note}
                  onChange={(event) => onEditChange("note", event.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#070a13] px-3 py-2 text-sm text-white"
                />
              </label>
              <div className="flex gap-3 sm:col-span-3">
                <button className="rounded-xl bg-violet-500 px-4 py-2 text-sm font-medium">
                  Save changes
                </button>
                <button
                  type="button"
                  className="rounded-xl bg-white/10 px-4 py-2 text-sm"
                  onClick={onCancel}
                >
                  Cancel
                </button>
              </div>
            </form>
          </td>
        </tr>
      )}
    </>
  );
}

export default function MoneyPage() {
  const { records, ready, storageError, appendRecord, consumeBackupFund, updateRecords } = useFinanceRecords();
  const { payments, savePayment } = useRentPayments();
  const [currentMonthKey, setCurrentMonthKey] = useState<string | null>(null);
  const [rentMonthKey, setRentMonthKey] = useState("");
  const [backupMonthKey, setBackupMonthKey] = useState("");
  const { currentMember } = useMemberAvatars();
  const [rentName, setRentName] = useState<string>(rentMembers[0]);
  const [rentAmount, setRentAmount] = useState("");
  const [rentNote, setRentNote] = useState("");
  const [sheet, setSheet] = useState<"rent" | "bazar" | "backup" | null>(null);
  const [landlordPaymentAmount, setLandlordPaymentAmount] = useState("");
  const [landlordPaymentNote, setLandlordPaymentNote] = useState("");
  const [bazarName, setBazarName] = useState<string>(familyMembers[0]);
  const [customBazarName, setCustomBazarName] = useState("");
  const [bazarAmount, setBazarAmount] = useState("");
  const [bazarNote, setBazarNote] = useState("");
  const [backupName, setBackupName] = useState<string>(familyMembers[0]);
  const [customBackupName, setCustomBackupName] = useState("");
  const [backupAmount, setBackupAmount] = useState("");
  const [backupNote, setBackupNote] = useState("");
  const [tab, setTab] = useState<"rent" | "bazar" | "backup">("rent");
  const [editing, setEditing] = useState<EditValues | null>(null);

  useEffect(() => {
    const updateMonth = () => {
      const now = new Date();
      const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      setCurrentMonthKey(monthKey);
      setRentMonthKey((current) => current || monthKey);
      setBackupMonthKey((current) => current || monthKey);
    };
    updateMonth();
    const intervalId = window.setInterval(updateMonth, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const isAdmin = currentMember === "Niloy";
  const rentContributions = activeRecords(records, "rent-contribution").filter((entry) => entry.monthKey === rentMonthKey);
  const rentMonthRecords = records.filter((entry) => entry.monthKey === rentMonthKey);
  const rentSummary = calculateHouseRent(rentMonthRecords);
  const rentCollected = rentSummary.collected;
  const rentPaid = rentSummary.paidToLandlord;
  const rentUnpaid = rentSummary.remaining;
  const latestLandlordPayment = activeRecords(rentMonthRecords, "landlord-payment")
    .sort((a, b) => b.createdAt - a.createdAt)
    .at(0);
  const [rentYearNum, rentMonthNum] = rentMonthKey.split("-").map(Number);
  const calendarRentPayment = payments.find(
    (item) => item.payment_year === rentYearNum && item.payment_month === rentMonthNum,
  );
  const isLandlordPaid = rentPaid >= houseRentTarget || calendarRentPayment?.status === "paid";
  const effectiveLandlordPaid = Math.max(
    rentPaid,
    calendarRentPayment?.status === "paid" ? Number(calendarRentPayment.amount || houseRentTarget) : 0,
  );
  const rentMonthName = rentMonthKey ? formatMonthOnly(rentMonthKey) : "";
  const paidDateLabel = formatPaymentDate(latestLandlordPayment?.date ?? calendarRentPayment?.payment_date);
  const paidByLabel = latestLandlordPayment?.name ?? calendarRentPayment?.updated_by;
  const bazarContributions = activeRecords(records, "bazar-contribution");
  const backupSummary = calculateBackupFund(records);
  const backupBalance = backupSummary.balance;
  const latestBackupUseAt = activeRecords(records, "backup-use")
    .reduce((latest, entry) => Math.max(latest, entry.createdAt), -Infinity);
  const backupCycleDeposits = activeRecords(records, "backup-deposit")
    .filter((entry) => entry.createdAt > latestBackupUseAt);
  const backupMonthDeposits = activeRecords(records, "backup-deposit")
    .filter((entry) => entry.monthKey === backupMonthKey)
    .reduce((total, entry) => total + entry.amount, 0);
  const backupContributors = Array.from(
    backupCycleDeposits.reduce((map, entry) => {
      map.set(entry.name, (map.get(entry.name) ?? 0) + entry.amount);
      return map;
    }, new Map<string, number>()),
    ([name, total]) => ({ name, total }),
  ).filter((entry) => entry.total > 0);
  const hasBazarThisMonth = bazarContributions.some((entry) => {
    return entry.monthKey === rentMonthKey;
  });
  const bazarThisMonthTotal = bazarContributions
    .filter((entry) => entry.monthKey === rentMonthKey)
    .reduce((total, entry) => total + entry.amount, 0);

  const rentStatus =
    rentCollected >= houseRentTarget
      ? { label: "Target reached", color: "green" as const }
      : rentCollected > 0
        ? { label: "In progress", color: "yellow" as const }
        : { label: "Not started", color: "red" as const };
  const bazarStatus = hasBazarThisMonth
    ? { label: "Contributions this month", color: "green" as const }
    : bazarContributions.length > 0
      ? { label: "No contributions this month", color: "yellow" as const }
      : { label: "No contribution records", color: "red" as const };
  const backupStatus =
    backupBalance === backupFundTarget
      ? { label: "Full", color: "green" as const }
      : backupBalance > backupFundTarget
        ? { label: "Above target", color: "green" as const }
        : backupBalance > 0
          ? { label: "Partial", color: "yellow" as const }
          : { label: "Empty", color: "red" as const };
  const landlordPaymentStatus =
    rentPaid >= houseRentTarget
      ? "Paid"
      : rentPaid > 0
        ? "Pending - partial payment recorded"
        : "Pending";

  async function addRentContribution(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(rentAmount);
    if (!ready || !rentMembers.includes(rentName as (typeof rentMembers)[number]) || !Number.isFinite(amount) || amount <= 0) return;
    const entry = makeEntry("House Rent", "rent-contribution", rentName, amount, rentNote, undefined, rentMonthKey);
    if (await appendRecord(entry)) {
      setRentAmount("");
      setRentNote("");
      setSheet(null);
    }
  }

  async function payLandlord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(landlordPaymentAmount);
    if (!ready || !isAdmin || !Number.isFinite(amount) || amount <= 0 || amount > Math.max(houseRentTarget - rentPaid, 0)) return;
    const payment = makeEntry(
      "Landlord Payment",
      "landlord-payment",
      currentMember,
      amount,
      landlordPaymentNote,
      "Paid to landlord",
      rentMonthKey,
    );
    if (await appendRecord(payment)) {
      const [yearStr, monthStr] = rentMonthKey.split("-");
      const paymentYear = Number(yearStr);
      const paymentMonth = Number(monthStr);
      const nextPaid = rentPaid + amount;
      if (Number.isFinite(paymentYear) && Number.isFinite(paymentMonth)) {
        const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
        void savePayment({
          payment_year: paymentYear,
          payment_month: paymentMonth,
          status: nextPaid >= houseRentTarget ? "paid" : "unpaid",
          amount: nextPaid,
          payment_date: today,
          note: landlordPaymentNote.trim(),
          updated_by: currentMember,
        });
      }
      setLandlordPaymentAmount("");
      setLandlordPaymentNote("");
    }
  }

  async function addBazarContribution(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(bazarAmount);
    const name = bazarName === customNameOption ? customBazarName.trim() : bazarName;
    if (!ready || !name || !Number.isFinite(amount) || amount <= 0) return;
    const entry = makeEntry("Bazar", "bazar-contribution", name, amount, bazarNote, undefined, rentMonthKey);
    if (await appendRecord(entry)) {
      setBazarAmount("");
      setBazarNote("");
      setSheet(null);
      if (bazarName === customNameOption) setCustomBazarName("");
    }
  }

  async function addBackupContribution(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(backupAmount);
    const name = backupName === customNameOption ? customBackupName.trim() : backupName;
    if (!ready || !name || !Number.isFinite(amount) || amount <= 0) return;
    const entry = makeEntry("Backup Fund", "backup-deposit", name, amount, backupNote, "Backup deposit", backupMonthKey);
    if (await appendRecord(entry)) {
      setBackupAmount("");
      setBackupNote("");
      setSheet(null);
      if (backupName === customNameOption) setCustomBackupName("");
    }
  }

  async function recordBackupUse() {
    if (!ready || !isAdmin) return;
    if (!window.confirm("Use the current available Backup Fund balance and start a new savings cycle from ৳0? Previous deposit records will remain in History.")) return;
    if (!(await consumeBackupFund(currentMember ?? "Family member"))) {
      window.alert("Could not use the Backup Fund. Refresh the records and try again.");
    }
  }

  async function resetRentRecords() {
    if (!ready || !isAdmin) return;
    if (!window.confirm("Are you sure you want to reset all rent records? This action cannot be undone.")) return;
    if (!window.confirm("Confirm again: reset House Rent contributions and landlord payment records only? Bazar, Backup Fund, Payment Calendar, and all other sections will stay unchanged.")) return;

    const succeeded = await updateRecords((current) =>
      current.map((entry) =>
        entry.kind === "rent-contribution" || entry.kind === "landlord-payment"
          ? { ...entry, voided: true }
          : entry,
      ),
    );
    if (succeeded) {
      setEditing(null);
      window.alert("Rent records have been reset successfully.");
    } else {
      window.alert("Could not reset rent records because the online save failed. Please try again.");
    }
  }

  function beginEdit(entry: FinanceRecord) {
    if (!isAdmin || entry.kind === "admin-audit" || entry.voided) return;
    setEditing({
      id: entry.id,
      name: entry.name,
      amount: String(entry.amount),
      note: entry.note,
    });
  }

  async function saveEdit(event: FormEvent<HTMLFormElement>, original: FinanceRecord) {
    event.preventDefault();
    if (!ready || !isAdmin || !editing || editing.id !== original.id || original.voided) return;
    const amount = Number(editing.amount);
    const name = editing.name.trim();
    if (!name || !Number.isFinite(amount) || amount <= 0) return;

    if (original.kind === "landlord-payment" && amount > houseRentTarget - (calculateHouseRent(records.filter((item) => item.monthKey === original.monthKey)).paidToLandlord - original.amount)) {
      window.alert("The landlord payment cannot exceed the unpaid landlord amount.");
      return;
    }
    if (original.kind === "backup-use" && amount > backupBalance + original.amount) {
      window.alert("Backup money used cannot be more than the available balance.");
      return;
    }
    const updated = { ...original, name, amount, note: editing.note.trim() };
    if (await updateRecords((current) =>
      [...current.map((entry) => (entry.id === original.id ? updated : entry)), auditEntry("Edited", original, updated)],
    )) setEditing(null);
  }

  async function deleteEntry(entry: FinanceRecord) {
    if (!ready || !isAdmin || entry.kind === "admin-audit" || entry.voided) return;
    if (entry.kind === "landlord-payment" && !isAdmin) return;
    if (!window.confirm(`Permanently delete this ${entry.category} entry for ${entry.name} (${formatTaka(entry.amount)})? It will disappear from the shared History and totals.`)) {
      return;
    }
    if (await updateRecords((current) => [...removeFinanceRecord(current, entry.id), auditEntry("Deleted", entry)])) {
      if (editing?.id === entry.id) setEditing(null);
    }
  }

  function setMonth(key: string) {
    if (!key) return;
    setRentMonthKey(key);
    setBackupMonthKey(key);
    setEditing(null);
  }

  function shiftMonth(step: number) {
    const [year, month] = rentMonthKey.split("-").map(Number);
    setMonth(new Date(Date.UTC(year, month - 1 + step, 1)).toISOString().slice(0, 7));
  }

  function auditEntry(verb: string, before: FinanceRecord, after?: FinanceRecord) {
    const text = (item: FinanceRecord) => `${item.name} ${formatTaka(item.amount)}${item.note ? ` (${item.note})` : ""}`;
    return makeEntry("Admin", "admin-audit", before.name, (after ?? before).amount, `${verb} ${before.category}: ${text(before)}${after ? ` → ${text(after)}` : ""}`, verb, before.monthKey);
  }

  function historyFor(category: FinanceCategory): HistoryEntry[] {
    return visibleRecords(records)
      .filter((entry) =>
        entry.category === category ||
        (category === "House Rent" && entry.category === "Landlord Payment"),
      )
      .sort((first, second) => second.createdAt - first.createdAt)
      .map((entry) => ({
        ...entry,
        categoryLabel: `${entry.action ?? entry.category} · ${formatMonthKey(entry.monthKey)}`,
      }));
  }

  function onEditChange(field: "name" | "amount" | "note", value: string) {
    setEditing((current) => (current ? { ...current, [field]: value } : current));
  }

  return (
    <main className="money-tracker compact min-h-screen text-white">
      <div className="mx-auto max-w-2xl space-y-3 px-3 py-3 lg:max-w-4xl">
        <h1 className="text-lg font-bold">Money Manager<span className="text-violet-400">.</span></h1>

        <section aria-label="Monthly summary" className="portal-card rounded-2xl p-3">
          <div className="flex items-center justify-between">
            <button type="button" aria-label="Previous month" onClick={() => shiftMonth(-1)} className="px-3 text-lg">‹</button>
            <h2 className="text-sm font-bold">{rentMonthKey ? formatMonthKey(rentMonthKey) : "…"} summary</h2>
            <button type="button" aria-label="Next month" disabled={rentMonthKey >= (currentMonthKey ?? "")} onClick={() => shiftMonth(1)} className="px-3 text-lg disabled:opacity-30">›</button>
          </div>
          <dl className="mt-2 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
            {[
              ["Rent collected", formatTaka(rentCollected)],
              [
                "Landlord payment status",
                rentPaid >= houseRentTarget ? "Paid" : rentPaid > 0 ? `Partial (${formatTaka(rentPaid)})` : "Pending",
              ],
              ["Backup in hand", formatTaka(backupBalance)],
              [
                "Expenses",
                formatTaka(
                  activeRecords(rentMonthRecords, "bazar-contribution").reduce((sum, item) => sum + item.amount, 0),
                ),
              ],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-[10px] text-gray-400">{label}</dt>
                <dd className="break-all text-sm font-bold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div role="group" aria-label="Finance sections" className="grid grid-cols-3 gap-1.5">
          {([["rent", "Rent"], ["bazar", "Expenses"], ["backup", "Backup"]] as const).map(([key, label]) => (
            <button key={key} type="button" aria-pressed={tab === key} onClick={() => { setTab(key); setEditing(null); }} className={`portal-card-subtle rounded-xl py-2 text-xs font-semibold ${tab === key ? "!border-violet-400 !bg-violet-500/20 text-white" : "text-gray-400"}`}>
              {label}
            </button>
          ))}
        </div>

        {!ready && (
          <p className="portal-card rounded-2xl p-4 text-sm text-gray-400">Loading saved financial records…</p>
        )}
        {storageError && (
          <p role="alert" className="rounded-2xl border border-amber-300/25 bg-amber-400/10 p-4 text-sm text-amber-100">
            Could not sync with Supabase. Check the connection and run the provided database script. Unsent changes were kept in the form.
          </p>
        )}

        {/* HOUSE RENT */}
        <section
          hidden={tab !== "rent"} aria-labelledby="house-rent-heading"
          className="portal-card rounded-2xl p-3"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="house-rent-heading" className="text-lg font-bold tracking-tight sm:text-xl">HOUSE RENT</h2>
              <p className="mt-1 text-sm text-gray-400">Monthly target: {formatTaka(houseRentTarget)} · {rentMonthKey ? formatMonthKey(rentMonthKey) : "Loading month"}</p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge {...rentStatus} />
            </div>
          </div>

          <div className="portal-card-subtle mt-4 rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-gray-300">Rent collection progress</span>
              <span className="tabular-nums text-gray-300">
                {formatTaka(rentCollected)} / {formatTaka(houseRentTarget)} · {formatTaka(rentUnpaid)} left
              </span>
            </div>
            <div
              className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10"
              role="progressbar"
              aria-label="House rent collection progress"
              aria-valuemin={0}
              aria-valuemax={houseRentTarget}
              aria-valuenow={Math.min(rentCollected, houseRentTarget)}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-violet-400 transition-[width] duration-500"
                style={{ width: `${rentSummary.progress}%` }}
              />
            </div>
          </div>

          {isLandlordPaid ? (
            <div className="mt-3 rounded-2xl border border-emerald-400/25 bg-gradient-to-br from-emerald-500/[0.12] via-[#11182c] to-white/[0.02] p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Rent Status</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-3 py-1 text-sm font-bold text-emerald-200">
                      <span aria-hidden="true">✓</span> Paid
                    </span>
                    {rentMonthName && <span className="text-sm font-semibold text-white">{rentMonthName}</span>}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-gray-400">To landlord</p>
                  <p className="text-base font-bold tabular-nums text-white">{formatTaka(effectiveLandlordPaid)}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs text-gray-300">
                <span>
                  Date: <strong className="font-medium text-white">{paidDateLabel ?? "Recorded"}</strong>
                  {latestLandlordPayment?.time ? ` · ${formatFinanceTime(latestLandlordPayment.time)}` : ""}
                </span>
                {paidByLabel && <span className="text-gray-400">By {paidByLabel}</span>}
              </div>
            </div>
          ) : (
            <div className="portal-card-subtle mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3">
              <span className="text-xs font-medium uppercase tracking-wider text-gray-400">Rent Status</span>
              <span className="text-sm font-semibold tabular-nums text-amber-200">
                {landlordPaymentStatus} · {formatTaka(rentPaid)} / {formatTaka(houseRentTarget)}
              </span>
            </div>
          )}

          <ContributorBar
            items={rentMembers.map((member) => ({
              name: member,
              total: rentContributions
                .filter((entry) => entry.name === member)
                .reduce((sum, entry) => sum + entry.amount, 0),
            }))}
          />

          <button type="button" className="mt-3 rounded-full bg-violet-500 px-4 py-1.5 text-xs font-semibold text-white" onClick={() => setSheet("rent")}>+ Add</button>
          {sheet === "rent" && (
            <Sheet title="Add rent" failed={Boolean(storageError)} onClose={() => setSheet(null)}>
<form id="rent-contribution-form" className="rent-contribution-form mt-4 grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3" onSubmit={addRentContribution}>
                <label className="text-sm text-gray-300">
                  Contributor
                  <select
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#070a13] px-3 py-3 text-white"
                    value={rentName}
                    onChange={(event) => setRentName(event.target.value)}
                  >
                    {rentMembers.map((member) => (
                      <option key={member} value={member}>
                        {member}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm text-gray-300">
                  Month
                  <input type="month" required value={rentMonthKey} max={currentMonthKey ?? undefined} onChange={(event) => setMonth(event.target.value)} className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#070a13] px-3 py-3 text-white" />
                </label>
                <AmountInput label="Amount (BDT)" value={rentAmount} onChange={setRentAmount} />
                <TextInput label="Note (optional)" value={rentNote} onChange={setRentNote} />
                <button className="col-span-2 rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-semibold hover:bg-violet-400 sm:justify-self-start sm:px-5 sm:py-3">
                  Save
                </button>
              </form>
            </Sheet>
          )}

          {isAdmin && (
            <details className="money-disclosure mt-4 rounded-xl border border-violet-400/25 bg-violet-500/[0.06] p-3 sm:mt-6 sm:rounded-2xl sm:p-5">
              <summary className="cursor-pointer text-sm font-semibold text-violet-200">Admin controls · Niloy</summary>
              <p className="mt-2 text-xs text-gray-400">Admin controls are shown for the Niloy profile. This local selector is not secure authorization.</p>
              <form className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3" onSubmit={payLandlord}>
                <AmountInput
                  label="Amount"
                  value={landlordPaymentAmount}
                  onChange={setLandlordPaymentAmount}
                  max={Math.max(houseRentTarget - rentPaid, 0)}
                />
                <TextInput label="Note (optional)" value={landlordPaymentNote} onChange={setLandlordPaymentNote} />
                <button className="col-span-2 rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-semibold hover:bg-violet-400 sm:justify-self-start sm:px-5 sm:py-3">
                  Record landlord payment
                </button>
              </form>
              <button
                type="button"
                disabled={!ready}
                className="mt-3 w-full rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-sm font-medium text-rose-200 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                onClick={resetRentRecords}
              >
                Reset Rent Records
              </button>
            </details>
          )}

          <details className="money-disclosure mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-3 sm:mt-7 sm:rounded-2xl sm:p-4">
            <summary className="cursor-pointer text-sm font-semibold">House Rent History</summary>
            <div className="mt-3">
              <HistoryTable
                entries={historyFor("House Rent").filter((entry) => entry.monthKey === rentMonthKey)}
                isAdmin={isAdmin}
                editing={editing}
                onEdit={beginEdit}
                onDelete={deleteEntry}
                onEditChange={onEditChange}
                onSave={saveEdit}
                onCancel={() => setEditing(null)}
              />
            </div>
          </details>
        </section>

        {/* BAZAR */}
        <section hidden={tab !== "bazar"} aria-labelledby="bazar-heading" className="portal-card rounded-2xl p-3">
          <div className="flex flex-row items-start justify-between gap-2 sm:gap-4">
            <div>
              <h2 id="bazar-heading" className="text-lg font-bold tracking-tight sm:text-xl">BAZAR</h2>
              <p className="mt-1 max-w-xs text-xs text-gray-400 sm:text-sm">Contributions from family members, including Boro Mama; no fixed target.</p>
            </div>
            <div className="shrink-0"><StatusBadge {...bazarStatus} /></div>
          </div>
          <p className="portal-card-subtle mt-3 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-gray-300 sm:mt-4 sm:px-4 sm:py-2.5 sm:text-sm">
            Month total: <span className="font-bold tabular-nums text-white">{formatTaka(bazarThisMonthTotal)}</span>
          </p>
          <button type="button" className="mt-3 rounded-full bg-violet-500 px-4 py-1.5 text-xs font-semibold text-white" onClick={() => setSheet("bazar")}>+ Add</button>
          {sheet === "bazar" && (
            <Sheet title="Add bazar" failed={Boolean(storageError)} onClose={() => setSheet(null)}>
<form className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3" onSubmit={addBazarContribution}>
            <div>
              <label htmlFor="bazar-contributor" className="text-sm text-gray-300">Contributor</label>
              <div className="mt-1.5 flex items-center gap-2">
                <MemberAvatar name={bazarName === customNameOption ? customBazarName || "Family member" : bazarName} size="sm" />
                <select
                  id="bazar-contributor"
                  className="min-w-0 flex-1 rounded-xl border border-white/12 bg-[#070a13] px-3 py-3 text-white"
                  value={bazarName}
                  onChange={(event) => setBazarName(event.target.value)}
                >
                  {bazarMembers.map((member) => (
                    <option key={member} value={member}>
                      {member}
                    </option>
                  ))}
                  <option value={customNameOption}>Custom Name</option>
                </select>
              </div>
            </div>
            {bazarName === customNameOption && (
              <TextInput label="Custom name" value={customBazarName} onChange={setCustomBazarName} required />
            )}
            <AmountInput label="Amount (BDT)" value={bazarAmount} onChange={setBazarAmount} />
            <TextInput label="What was it spent on?" value={bazarNote} onChange={setBazarNote} required />
            <button className="col-span-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 hover:from-violet-400 hover:to-indigo-400 sm:justify-self-start sm:px-5 sm:py-3">
              Save
            </button>
          </form>
            </Sheet>
          )}
          <details className="money-disclosure mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-3 sm:mt-7 sm:rounded-2xl sm:p-4">
            <summary className="cursor-pointer text-sm font-semibold">Expense History</summary>
            <div className="mt-3">
              <HistoryTable
                entries={historyFor("Bazar").filter((entry) => entry.monthKey === rentMonthKey)}
                isAdmin={isAdmin}
                editing={editing}
                onEdit={beginEdit}
                onDelete={deleteEntry}
                onEditChange={onEditChange}
                onSave={saveEdit}
                onCancel={() => setEditing(null)}
              />
            </div>
          </details>
        </section>

        {/* BACKUP FUND */}
        <section hidden={tab !== "backup"} aria-labelledby="backup-heading" className="portal-card rounded-2xl p-3">
          <div className="flex flex-row items-start justify-between gap-2 sm:gap-4">
            <div>
              <h2 id="backup-heading" className="text-lg font-bold tracking-tight sm:text-xl">BACKUP FUND</h2>
              <p className="mt-1 text-sm text-gray-400">Savings target: {formatTaka(backupFundTarget)}</p>
            </div>
            <StatusBadge {...backupStatus} />
          </div>
          <div className="portal-card-subtle mt-4 rounded-2xl p-4">
            <div className="flex justify-between gap-2 text-sm">
              <span className="text-gray-300">Savings progress</span>
              <span className="tabular-nums text-gray-300">
                {formatTaka(backupBalance)} / {formatTaka(backupFundTarget)}
              </span>
            </div>
            <div
              className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10"
              role="progressbar"
              aria-label="Backup fund savings progress"
              aria-valuemin={0}
              aria-valuemax={backupFundTarget}
              aria-valuenow={Math.min(backupBalance, backupFundTarget)}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-400 to-cyan-400 transition-[width] duration-500"
                style={{ width: `${backupSummary.progress}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-gray-400">{formatTaka(backupSummary.remaining)} left · {backupMonthKey ? formatMonthKey(backupMonthKey) : "Monthly"} deposited {formatTaka(backupMonthDeposits)}</p>
          </div>
          <ContributorBar items={backupContributors} />
          <button type="button" className="mt-3 rounded-full bg-violet-500 px-4 py-1.5 text-xs font-semibold text-white" onClick={() => setSheet("backup")}>+ Add</button>
          {sheet === "backup" && (
            <Sheet title="Add to backup" failed={Boolean(storageError)} onClose={() => setSheet(null)}>
<form className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3" onSubmit={addBackupContribution}>
            <label className="text-sm text-gray-300">
              Contributor
              <select
                className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#070a13] px-3 py-3 text-white"
                value={backupName}
                onChange={(event) => setBackupName(event.target.value)}
              >
                {familyMembers.map((member) => (
                  <option key={member} value={member}>
                    {member}
                  </option>
                ))}
                <option value={customNameOption}>Custom Name</option>
              </select>
            </label>
            {backupName === customNameOption && (
              <TextInput label="Custom name" value={customBackupName} onChange={setCustomBackupName} required />
            )}
            <AmountInput label="Add amount (BDT)" value={backupAmount} onChange={setBackupAmount} />
            <TextInput label="Note (optional)" value={backupNote} onChange={setBackupNote} />
            <button className="col-span-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 hover:from-violet-400 hover:to-indigo-400 sm:justify-self-start sm:px-5 sm:py-3">
              Save
            </button>
          </form>
            </Sheet>
          )}
          {isAdmin && (
            <details className="money-disclosure mt-4 rounded-xl border border-violet-400/25 bg-violet-500/[0.06] p-3 sm:mt-5 sm:rounded-2xl sm:p-5">
              <summary className="cursor-pointer text-sm font-semibold text-violet-200">Admin controls · Niloy</summary>
              <p className="mt-2 text-sm text-gray-400">
                This records the available balance as used and starts a new savings cycle at zero. Previous deposits remain in History.
              </p>
              <button
                type="button"
                disabled={!ready}
                className="mt-4 w-full rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                onClick={recordBackupUse}
              >
                Backup Used - {formatTaka(backupBalance)}
              </button>
            </details>
          )}
          <details className="money-disclosure mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-3 sm:mt-7 sm:rounded-2xl sm:p-4">
            <summary className="cursor-pointer text-sm font-semibold">Backup History</summary>
            <div className="mt-3">
              <HistoryTable
                entries={historyFor("Backup Fund").filter((entry) => entry.monthKey === rentMonthKey)}
                isAdmin={isAdmin}
                editing={editing}
                onEdit={beginEdit}
                onDelete={deleteEntry}
                onEditChange={onEditChange}
                onSave={saveEdit}
                onCancel={() => setEditing(null)}
              />
            </div>
          </details>
        </section>
      </div>
    </main>
  );
}

function ContributorBar({ items }: { items: Array<{ name: string; total: number }> }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-4 grid grid-cols-3 gap-2 sm:mt-5 sm:gap-3">
      {items.map(({ name, total }) => (
        <div key={name} className="portal-card-subtle flex min-w-0 flex-col items-center gap-1 rounded-xl p-1.5 text-center">
          <MemberAvatar name={name} size="sm" />
          <div className="w-full min-w-0">
            <p className="truncate text-[10px] text-gray-400 sm:text-xs">{name}</p>
            <p className="break-all text-xs font-semibold tabular-nums">{formatTaka(total)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function Sheet({ title, failed, onClose, children }: { title: string; failed: boolean; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);
  return (
    <dialog ref={ref} aria-label={title} data-swipe-ignore className="sheet" onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="p-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold">{title}</h3>
          <button type="button" aria-label="Close" onClick={onClose} className="px-2 text-xl text-gray-400">×</button>
        </div>
        {failed && <p role="alert" className="text-xs text-amber-200">Could not save. Check the connection.</p>}
        {children}
      </div>
    </dialog>
  );
}

function AmountInput({
  label,
  value,
  onChange,
  max,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  max?: number;
}) {
  return (
    <label className="text-sm text-gray-300">
      {label}
      <input
        required
        min="0.01"
        max={max}
        step="0.01"
        type="number"
        inputMode="decimal"
        placeholder="Enter amount"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#070a13] px-3 py-3 text-white outline-none placeholder:text-gray-500 focus:border-violet-400"
      />
    </label>
  );
}

function TextInput({
  label,
  value,
  onChange,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  return (
    <label className="text-sm text-gray-300">
      {label}
      <input
        required={required}
        type="text"
        placeholder={label.startsWith("Note") ? "Add a note" : "Enter name"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#070a13] px-3 py-3 text-white outline-none placeholder:text-gray-500 focus:border-violet-400"
      />
    </label>
  );
}
