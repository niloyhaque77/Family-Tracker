"use client";

import { useEffect, useState, type FormEvent } from "react";
import { familyMembers } from "../member-data";
import MemberAvatar from "../components/MemberAvatar";
import { useMemberAvatars } from "../components/AvatarProvider";
import { useFinanceRecords } from "../components/FinanceProvider";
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
      <div className="grid gap-3 lg:hidden">
        {entries.map((entry) => (
          <MobileHistoryCard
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
    <article className="portal-card-subtle transaction-card min-w-0 rounded-xl p-3 sm:rounded-2xl sm:p-4">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <MemberAvatar name={entry.name} size="sm" />
          <div className="min-w-0">
            <span className="block break-words text-sm font-semibold text-white">{entry.name}</span>
            <span className="mt-0.5 block text-[11px] text-violet-200/80">{entry.categoryLabel}</span>
          </div>
        </div>
        <span className="shrink-0 rounded-xl bg-white/[0.05] px-2.5 py-1 text-right text-sm font-bold tabular-nums text-white">
          {formatTaka(entry.amount)}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
        <span>{entry.date}</span>
        <span className="tabular-nums">{formatFinanceTime(entry.time)}</span>
      </div>
      {entry.note && (
        <p className="mt-3 break-words border-t border-white/10 pt-3 text-xs leading-5 text-gray-300">
          <span className="text-gray-500">Note · </span>
          {entry.note}
        </p>
      )}
      {isAdmin && !isEditing && entry.kind !== "admin-audit" && (
        <div className="mt-3 flex gap-2 border-t border-white/10 pt-3">
          <button
            type="button"
            className="min-h-10 flex-1 rounded-xl border border-violet-300/25 bg-violet-500/10 px-4 text-xs font-medium text-violet-200 transition active:scale-95"
            onClick={() => onEdit(entry)}
          >
            Edit
          </button>
          <button
            type="button"
            className="min-h-10 flex-1 rounded-xl border border-rose-300/25 bg-rose-500/10 px-4 text-xs font-medium text-rose-200 transition active:scale-95"
            onClick={() => onDelete(entry)}
          >
            Delete
          </button>
        </div>
      )}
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
        <td className="px-3 py-4">
          <span className="inline-flex items-center gap-2 font-medium">
            <MemberAvatar name={entry.name} />
            {entry.name}
          </span>
        </td>
        <td className="px-3 py-4 tabular-nums font-medium">{formatTaka(entry.amount)}</td>
        <td className="px-3 py-4 text-gray-300">{entry.categoryLabel}</td>
        <td className="px-3 py-4 text-gray-400">{entry.date}</td>
        <td className="px-3 py-4 tabular-nums text-gray-400">{formatFinanceTime(entry.time)}</td>
        <td className="max-w-56 whitespace-pre-wrap px-3 py-4 text-gray-400">
          {entry.note || "—"}
        </td>
        {isAdmin && (
          <td className="px-3 py-4">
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
          <td colSpan={isAdmin ? 7 : 6} className="px-3 py-4">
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
  const [currentMonthKey, setCurrentMonthKey] = useState<string | null>(null);
  const [rentMonthKey, setRentMonthKey] = useState("");
  const [backupMonthKey, setBackupMonthKey] = useState("");
  const { currentMember } = useMemberAvatars();
  const [rentName, setRentName] = useState<string>(rentMembers[0]);
  const [rentAmount, setRentAmount] = useState("");
  const [rentNote, setRentNote] = useState("");
  const [showRentForm, setShowRentForm] = useState(false);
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
  const bazarContributions = activeRecords(records, "bazar-contribution");
  const backupSummary = calculateBackupFund(records);
  const backupBalance = backupSummary.balance;
  const backupMonthDeposits = activeRecords(records, "backup-deposit")
    .filter((entry) => entry.monthKey === backupMonthKey)
    .reduce((total, entry) => total + entry.amount, 0);
  const hasBazarThisMonth = bazarContributions.some((entry) => {
    return currentMonthKey !== null && entry.monthKey === currentMonthKey;
  });
  const bazarThisMonthTotal = bazarContributions
    .filter((entry) => currentMonthKey !== null && entry.monthKey === currentMonthKey)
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
      setShowRentForm(false);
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
      setLandlordPaymentAmount("");
      setLandlordPaymentNote("");
    }
  }

  async function addBazarContribution(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(bazarAmount);
    const name = bazarName === customNameOption ? customBazarName.trim() : bazarName;
    if (!ready || !name || !Number.isFinite(amount) || amount <= 0) return;
    const entry = makeEntry("Bazar", "bazar-contribution", name, amount, bazarNote);
    if (await appendRecord(entry)) {
      setBazarAmount("");
      setBazarNote("");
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

    if (original.kind === "landlord-payment" && amount > houseRentTarget - (rentPaid - original.amount)) {
      window.alert("The landlord payment cannot exceed the unpaid landlord amount.");
      return;
    }
    if (original.kind === "backup-use" && amount > backupBalance + original.amount) {
      window.alert("Backup money used cannot be more than the available balance.");
      return;
    }
    const updated = { ...original, name, amount, note: editing.note.trim() };
    if (await updateRecords((current) =>
      current.map((entry) => (entry.id === original.id ? updated : entry)),
    )) setEditing(null);
  }

  async function deleteEntry(entry: FinanceRecord) {
    if (!ready || !isAdmin || entry.kind === "admin-audit" || entry.voided) return;
    if (entry.kind === "landlord-payment" && !isAdmin) return;
    if (!window.confirm(`Permanently delete this ${entry.category} entry for ${entry.name} (${formatTaka(entry.amount)})? It will disappear from the shared History and totals.`)) {
      return;
    }
    if (await updateRecords((current) => removeFinanceRecord(current, entry.id))) {
      if (editing?.id === entry.id) setEditing(null);
    }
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
    <main className="money-tracker min-h-screen text-white">
      <div className="mx-auto max-w-6xl space-y-4 px-3 py-4 sm:space-y-8 sm:px-6 lg:px-8 lg:py-10">
        <header className="portal-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:rounded-3xl sm:p-6">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-200">
              House Finances
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:mt-2.5 sm:text-4xl">
              Money Manager<span className="text-violet-400">.</span>
            </h1>
            <p className="mt-1.5 text-sm text-gray-400">
              House Rent, Bazar contributions, and Backup Fund.
            </p>
          </div>
          <p className="hidden max-w-xs text-xs leading-5 text-gray-400 sm:block sm:text-right">
            Financial records sync through Supabase. Admin controls follow the selected profile only; this selector does not verify identity.
          </p>
        </header>

        {/* Quick Jump Pills for Mobile & Desktop */}
        <nav aria-label="Finance sections" className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:gap-3">
          <a href="#house-rent-heading" className="portal-card-subtle rounded-xl px-2 py-2 text-center text-[11px] font-semibold text-gray-200 transition hover:border-violet-400/40 hover:text-white active:scale-95 sm:rounded-2xl sm:px-4 sm:py-2.5 sm:text-xs">
            House Rent
          </a>
          <a href="#bazar-heading" className="portal-card-subtle rounded-xl px-2 py-2 text-center text-[11px] font-semibold text-gray-200 transition hover:border-cyan-400/40 hover:text-white active:scale-95 sm:rounded-2xl sm:px-4 sm:py-2.5 sm:text-xs">
            Bazar
          </a>
          <a href="#backup-heading" className="portal-card-subtle rounded-xl px-2 py-2 text-center text-[11px] font-semibold text-gray-200 transition hover:border-emerald-400/40 hover:text-white active:scale-95 sm:rounded-2xl sm:px-4 sm:py-2.5 sm:text-xs">
            Backup Fund
          </a>
        </nav>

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
          aria-labelledby="house-rent-heading"
          className="portal-card scroll-mt-24 rounded-2xl p-4 sm:scroll-mt-28 sm:rounded-3xl sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="house-rent-heading" className="text-lg font-bold tracking-tight sm:text-xl">HOUSE RENT</h2>
              <p className="mt-1 text-sm text-gray-400">Monthly target: {formatTaka(houseRentTarget)} · {rentMonthKey ? formatMonthKey(rentMonthKey) : "Loading month"}</p>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="rent-month" className="sr-only">Rent month</label>
              <input id="rent-month" type="month" value={rentMonthKey} max={currentMonthKey ?? undefined} onChange={(event) => setRentMonthKey(event.target.value)} className="rounded-xl border border-white/10 bg-[#070a13] px-3 py-2 text-sm text-white" />
              <StatusBadge {...rentStatus} />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 sm:mt-5 sm:gap-3">
            <Metric label={`${rentMonthKey ? formatMonthKey(rentMonthKey) : "Monthly"} collected`} value={formatTaka(rentCollected)} />
            <Metric label="Paid to landlord" value={formatTaka(rentPaid)} />
            <Metric label="Remaining to reach target" value={formatTaka(rentUnpaid)} />
          </div>

          <div className="portal-card-subtle mt-4 rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-gray-300">Rent collection progress</span>
              <span className="tabular-nums text-gray-300">
                {formatTaka(rentCollected)} / {formatTaka(houseRentTarget)}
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

          <div className="portal-card-subtle mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3">
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">Landlord payment status</span>
            <span className={`text-sm font-semibold tabular-nums ${rentPaid >= houseRentTarget ? "text-emerald-300" : "text-amber-200"}`}>
              {landlordPaymentStatus} · {formatTaka(rentPaid)} / {formatTaka(houseRentTarget)}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 sm:mt-5 sm:gap-3">
            {rentMembers.map((member) => {
              const total = rentContributions
                .filter((entry) => entry.name === member)
                .reduce((sum, entry) => sum + entry.amount, 0);
              return (
                <div key={member} className="portal-card-subtle flex min-w-0 items-center gap-2 rounded-xl p-2 sm:gap-3 sm:rounded-2xl sm:p-3.5">
                  <MemberAvatar name={member} size="sm" />
                  <div>
                    <p className="truncate text-[10px] text-gray-400 sm:text-xs">{member}</p>
                    <p className="text-xs font-semibold tabular-nums sm:text-sm">{formatTaka(total)}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5">
            <button
              type="button"
              aria-expanded={showRentForm}
              aria-controls="rent-contribution-form"
              className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:from-violet-400 hover:to-indigo-400 active:scale-[0.98] sm:w-auto sm:px-5 sm:py-3"
              onClick={() => setShowRentForm((show) => !show)}
            >
              {showRentForm ? "Close Contribution Form" : "Add Rent Contribution"}
            </button>
            {showRentForm && (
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
                  Which month is this rent for?
                  <input type="month" required value={rentMonthKey} max={currentMonthKey ?? undefined} onChange={(event) => setRentMonthKey(event.target.value)} className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#070a13] px-3 py-3 text-white" />
                </label>
                <AmountInput label="Amount (BDT)" value={rentAmount} onChange={setRentAmount} />
                <TextInput label="Note (optional)" value={rentNote} onChange={setRentNote} />
                <button className="col-span-2 rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-semibold hover:bg-violet-400 sm:justify-self-start sm:px-5 sm:py-3">
                  Add rent contribution
                </button>
              </form>
            )}
          </div>

          {isAdmin && (
            <details className="money-disclosure mt-4 rounded-xl border border-violet-400/25 bg-violet-500/[0.06] p-3 sm:mt-6 sm:rounded-2xl sm:p-5">
              <summary className="cursor-pointer text-sm font-semibold text-violet-200">Admin controls · Niloy</summary>
              <p className="mt-2 text-xs text-gray-400">Admin controls are shown for the Niloy profile. This local selector is not secure authorization.</p>
              <form className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3" onSubmit={payLandlord}>
                <AmountInput
                  label="Landlord payment amount (BDT)"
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
                entries={historyFor("House Rent")}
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
        <section aria-labelledby="bazar-heading" className="portal-card scroll-mt-24 rounded-2xl p-4 sm:scroll-mt-28 sm:rounded-3xl sm:p-6">
          <div className="flex flex-row items-start justify-between gap-2 sm:gap-4">
            <div>
              <h2 id="bazar-heading" className="text-lg font-bold tracking-tight sm:text-xl">BAZAR</h2>
              <p className="mt-1 max-w-xs text-xs text-gray-400 sm:text-sm">Contributions from family members, including Boro Mama; no fixed target.</p>
            </div>
            <div className="shrink-0"><StatusBadge {...bazarStatus} /></div>
          </div>
          <details className="money-disclosure mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-3 sm:mt-5 sm:rounded-2xl sm:p-4">
            <summary className="cursor-pointer text-sm font-semibold">Add Bazar contribution</summary>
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
            <TextInput label="Note (optional)" value={bazarNote} onChange={setBazarNote} />
            <button className="col-span-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 hover:from-violet-400 hover:to-indigo-400 sm:justify-self-start sm:px-5 sm:py-3">
              Add bazar contribution
            </button>
          </form>
          </details>
          <p className="portal-card-subtle mt-3 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-gray-300 sm:mt-4 sm:px-4 sm:py-2.5 sm:text-sm">
            This month&apos;s total: <span className="font-bold tabular-nums text-white">{formatTaka(bazarThisMonthTotal)}</span>
          </p>
          <details className="money-disclosure mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-3 sm:mt-7 sm:rounded-2xl sm:p-4">
            <summary className="cursor-pointer text-sm font-semibold">Bazar History</summary>
            <div className="mt-3">
              <HistoryTable
                entries={historyFor("Bazar")}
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
        <section aria-labelledby="backup-heading" className="portal-card scroll-mt-24 rounded-2xl p-4 sm:scroll-mt-28 sm:rounded-3xl sm:p-6">
          <div className="flex flex-row items-start justify-between gap-2 sm:gap-4">
            <div>
              <h2 id="backup-heading" className="text-lg font-bold tracking-tight sm:text-xl">BACKUP FUND</h2>
              <p className="mt-1 text-sm text-gray-400">Savings target: {formatTaka(backupFundTarget)}</p>
              <label htmlFor="backup-month" className="sr-only">Backup month</label>
              <input id="backup-month" type="month" value={backupMonthKey} max={currentMonthKey ?? undefined} onChange={(event) => setBackupMonthKey(event.target.value)} className="mt-3 rounded-xl border border-white/10 bg-[#070a13] px-3 py-2 text-sm text-white" />
            </div>
            <div className="portal-card-subtle min-w-0 rounded-xl p-2.5 sm:min-w-56 sm:rounded-2xl sm:p-4">
              <p className="text-xs uppercase tracking-wider text-gray-400">Available balance</p>
              <p className="mt-1 text-lg font-bold tabular-nums sm:text-2xl">{formatTaka(backupBalance)}</p>
              <div className="mt-1 sm:mt-2">
                <StatusBadge {...backupStatus} />
              </div>
            </div>
          </div>
          <details className="money-disclosure mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-3 sm:mt-5 sm:rounded-2xl sm:p-4">
            <summary className="cursor-pointer text-sm font-semibold">Add to Backup Fund</summary>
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
              Add to Backup Fund
            </button>
          </form>
          </details>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:mt-4 sm:gap-3">
            <Metric label="Total saved" value={formatTaka(backupBalance)} />
            <Metric label={`${backupMonthKey ? formatMonthKey(backupMonthKey) : "Monthly"} deposited`} value={formatTaka(backupMonthDeposits)} />
            <Metric label="Remaining target" value={formatTaka(backupSummary.remaining)} />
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
          </div>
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
                entries={historyFor("Backup Fund")}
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

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="portal-card-subtle min-w-0 rounded-xl p-2.5 sm:rounded-2xl sm:p-4">
      <p className="line-clamp-2 text-[10px] font-medium uppercase leading-tight tracking-wide text-gray-400 sm:text-xs sm:tracking-wider">{label}</p>
      <p className="mt-1 truncate text-sm font-bold tabular-nums sm:text-lg">{value}</p>
    </div>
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
