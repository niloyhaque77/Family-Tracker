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
  type FinanceCategory,
  type FinanceKind,
  type FinanceRecord,
} from "../finance-data";

const rentMembers = ["Boro Mama", "Mishapu", "Isu"] as const;
const customNameOption = "__custom_name__";

type EditValues = { id: string; name: string; amount: string; note: string };
type HistoryEntry = FinanceRecord & { categoryLabel: string };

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
    time: now.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }),
    createdAt: now.getTime(),
    monthKey: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`,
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
    green: "bg-green-400",
    yellow: "bg-yellow-300",
    red: "bg-red-400",
  };
  const textColors = {
    green: "text-green-300",
    yellow: "text-yellow-200",
    red: "text-red-300",
  };

  return (
    <span className={`inline-flex items-center gap-2 text-sm font-medium ${textColors[color]}`}>
      <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${colors[color]}`} />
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
      <p className="mt-5 rounded-xl bg-white/5 p-4 text-sm text-gray-400">
        No entries yet.
      </p>
    );
  }

  return (
    <div className="mt-5">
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
          <MobileHistoryCard key={entry.id} entry={entry} isAdmin={isAdmin} editing={editing} onEdit={onEdit} onDelete={onDelete} onEditChange={onEditChange} onSave={onSave} onCancel={onCancel} />
        ))}
      </div>
    </div>
  );
}

function MobileHistoryCard({ entry, isAdmin, editing, onEdit, onDelete, onEditChange, onSave, onCancel }: {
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
    <article className="transaction-card min-w-0 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <MemberAvatar name={entry.name} />
          <span className="min-w-0 break-words font-medium">{entry.name}</span>
        </div>
        <span className="shrink-0 text-right font-semibold tabular-nums">{formatTaka(entry.amount)}</span>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
        <div><dt className="text-gray-500">Category</dt><dd className="mt-0.5 break-words text-gray-300">{entry.categoryLabel}</dd></div>
        <div><dt className="text-gray-500">Date and time</dt><dd className="mt-0.5 text-gray-300">{entry.date}<span className="block tabular-nums">{entry.time}</span></dd></div>
      </dl>
      {entry.note && <p className="mt-3 break-words border-t border-white/10 pt-3 text-sm text-gray-400"><span className="text-xs text-gray-500">Note · </span>{entry.note}</p>}
      {isAdmin && !isEditing && entry.kind !== "admin-audit" && (
        <div className="mt-3 flex gap-2 border-t border-white/10 pt-3">
          <button type="button" className="min-h-11 flex-1 rounded-full border border-violet-300/20 px-4 text-sm text-violet-200" onClick={() => onEdit(entry)}>Edit</button>
          <button type="button" className="min-h-11 flex-1 rounded-full border border-red-300/20 px-4 text-sm text-red-200" onClick={() => onDelete(entry)}>Delete</button>
        </div>
      )}
      {isEditing && editing && (
        <form className="mt-4 grid min-w-0 gap-3 border-t border-white/10 pt-4" onSubmit={(event) => onSave(event, entry)}>
          <label className="text-xs text-gray-400">Name<input required type="text" value={editing.name} onChange={(event) => onEditChange("name", event.target.value)} className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d1220] px-3 py-3 text-sm text-white" /></label>
          <label className="text-xs text-gray-400">Amount (BDT)<input required min="0.01" step="0.01" type="number" inputMode="decimal" value={editing.amount} onChange={(event) => onEditChange("amount", event.target.value)} className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d1220] px-3 py-3 text-sm text-white" /></label>
          <label className="text-xs text-gray-400">Note (optional)<input type="text" value={editing.note} onChange={(event) => onEditChange("note", event.target.value)} className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d1220] px-3 py-3 text-sm text-white" /></label>
          <div className="flex gap-2"><button className="min-h-11 flex-1 rounded-full bg-violet-500 px-4 text-sm font-medium">Save</button><button type="button" className="min-h-11 flex-1 rounded-full bg-white/10 px-4 text-sm" onClick={onCancel}>Cancel</button></div>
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
        <td className="px-3 py-4">{formatTaka(entry.amount)}</td>
        <td className="px-3 py-4 text-gray-300">{entry.categoryLabel}</td>
        <td className="px-3 py-4 text-gray-400">{entry.date}</td>
        <td className="px-3 py-4 text-gray-400">{entry.time}</td>
        <td className="max-w-56 whitespace-pre-wrap px-3 py-4 text-gray-400">
          {entry.note || "—"}
        </td>
        {isAdmin && (
          <td className="px-3 py-4">
            {canEdit ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  className="text-violet-300 hover:text-violet-200"
                  onClick={() => onEdit(entry)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="text-red-300 hover:text-red-200"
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
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0d1220] px-3 py-2 text-sm text-white"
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
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0d1220] px-3 py-2 text-sm text-white"
                />
              </label>
              <label className="text-xs text-gray-400">
                Note (optional)
                <input
                  type="text"
                  value={editing.note}
                  onChange={(event) => onEditChange("note", event.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0d1220] px-3 py-2 text-sm text-white"
                />
              </label>
              <div className="flex gap-3 sm:col-span-3">
                <button className="rounded-lg bg-violet-500 px-4 py-2 text-sm font-medium">
                  Save changes
                </button>
                <button
                  type="button"
                  className="rounded-lg bg-white/10 px-4 py-2 text-sm"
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
      setCurrentMonthKey(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`);
    };
    updateMonth();
    const intervalId = window.setInterval(updateMonth, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const isAdmin = currentMember === "Niloy";
  const rentContributions = activeRecords(records, "rent-contribution");
  const rentSummary = calculateHouseRent(records);
  const rentCollected = rentSummary.collected;
  const rentPaid = rentSummary.paidToLandlord;
  const rentUnpaid = rentSummary.remaining;
  const bazarContributions = activeRecords(records, "bazar-contribution");
  const backupSummary = calculateBackupFund(records);
  const backupBalance = backupSummary.balance;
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
    const entry = makeEntry("House Rent", "rent-contribution", rentName, amount, rentNote);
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
    const entry = makeEntry("Backup Fund", "backup-deposit", name, amount, backupNote, "Backup deposit");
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
        categoryLabel: entry.action ?? entry.category,
      }));
  }

  function onEditChange(field: "name" | "amount" | "note", value: string) {
    setEditing((current) => (current ? { ...current, [field]: value } : current));
  }

  return (
    <main className="min-h-screen bg-[#080b14] text-white">
      <div className="mx-auto max-w-6xl space-y-8 p-4 sm:p-6 lg:p-8">
        <header className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#111827] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Money Manager</h1>
            <p className="mt-2 text-gray-400">
              House Rent, Bazar contributions, and Backup Fund.
            </p>
          </div>
          <p className="text-xs text-gray-500 sm:text-right">
            Financial records sync through Supabase. Admin controls follow the selected profile only; this selector does not verify identity.
          </p>
        </header>

        {!ready && <p className="rounded-xl border border-white/10 bg-[#111827] p-4 text-sm text-gray-400">Loading saved financial records…</p>}
        {storageError && <p role="alert" className="rounded-xl border border-amber-300/20 bg-amber-400/10 p-4 text-sm text-amber-100">Could not sync with Supabase. Check the connection and run the provided database script. Unsent changes were kept in the form.</p>}

        <section
          aria-labelledby="house-rent-heading"
          className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6"
        >
          <div className="flex flex-col justify-between gap-3">
            <div>
              <h2 id="house-rent-heading" className="text-xl font-semibold">HOUSE RENT</h2>
              <p className="mt-1 text-sm text-gray-400">Monthly target: {formatTaka(houseRentTarget)}</p>
              <div className="mt-3"><StatusBadge {...rentStatus} /></div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Metric label="Total collected" value={formatTaka(rentCollected)} />
            <Metric label="Paid to landlord" value={formatTaka(rentPaid)} />
            <Metric label="Remaining to reach target" value={formatTaka(rentUnpaid)} />
          </div>

          <div className="mt-4 rounded-xl bg-white/5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-gray-300">Rent collection progress</span>
              <span className="text-gray-400">{formatTaka(rentCollected)} / {formatTaka(houseRentTarget)}</span>
            </div>
            <div
              className="mt-3 h-3 overflow-hidden rounded-full bg-white/10"
              role="progressbar"
              aria-label="House rent collection progress"
              aria-valuemin={0}
              aria-valuemax={houseRentTarget}
              aria-valuenow={Math.min(rentCollected, houseRentTarget)}
            >
              <div className="h-full rounded-full bg-violet-400 transition-[width] duration-500" style={{ width: `${rentSummary.progress}%` }} />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 px-4 py-3">
            <span className="text-sm text-gray-400">Landlord payment status</span>
            <span className={`text-sm font-semibold ${rentPaid >= houseRentTarget ? "text-green-300" : "text-yellow-200"}`}>
              {landlordPaymentStatus} - {formatTaka(rentPaid)} / {formatTaka(houseRentTarget)}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {rentMembers.map((member) => {
              const total = rentContributions
                .filter((entry) => entry.name === member)
                .reduce((sum, entry) => sum + entry.amount, 0);
              return (
                <div key={member} className="flex items-center gap-3 rounded-xl border border-white/10 p-3">
                  <MemberAvatar name={member} />
                  <div><p className="text-sm text-gray-400">{member}</p><p className="font-semibold">{formatTaka(total)}</p></div>
                </div>
              );
            })}
          </div>

          <div className="mt-5">
            <button
              type="button"
              aria-expanded={showRentForm}
              aria-controls="rent-contribution-form"
              className="rounded-xl bg-violet-500 px-5 py-3 font-medium hover:bg-violet-400"
              onClick={() => setShowRentForm((show) => !show)}
            >
              {showRentForm ? "Close Contribution Form" : "Add Rent Contribution"}
            </button>
            {showRentForm && (
              <form id="rent-contribution-form" className="rent-contribution-form mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2" onSubmit={addRentContribution}>
                <label className="text-sm text-gray-300">Contributor
                  <select className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d1220] px-3 py-3 text-white" value={rentName} onChange={(event) => setRentName(event.target.value)}>
                    {rentMembers.map((member) => <option key={member} value={member}>{member}</option>)}
                  </select>
                </label>
                <AmountInput label="Amount (BDT)" value={rentAmount} onChange={setRentAmount} />
                <TextInput label="Note (optional)" value={rentNote} onChange={setRentNote} />
                <button className="rounded-xl bg-violet-500 px-5 py-3 font-medium hover:bg-violet-400 sm:col-span-2 sm:justify-self-start">Add rent contribution</button>
              </form>
            )}
          </div>

          {isAdmin && (
            <div className="mt-6 rounded-xl border border-violet-400/20 bg-violet-500/5 p-4 sm:p-5">
              <h3 className="font-semibold text-violet-200">Admin controls - Niloy</h3>
              <p className="mt-1 text-xs text-gray-400">Admin controls are shown for the Niloy profile. This local selector is not secure authorization.</p>
              <form className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2" onSubmit={payLandlord}>
                <AmountInput label="Landlord payment amount (BDT)" value={landlordPaymentAmount} onChange={setLandlordPaymentAmount} max={Math.max(houseRentTarget - rentPaid, 0)} />
                <TextInput label="Note (optional)" value={landlordPaymentNote} onChange={setLandlordPaymentNote} />
                <button className="rounded-xl bg-violet-500 px-5 py-3 font-medium hover:bg-violet-400 sm:col-span-2 sm:justify-self-start">Record landlord payment</button>
              </form>
              <button type="button" disabled={!ready} className="mt-3 rounded-xl border border-red-400/30 px-4 py-2 text-sm text-red-300 hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50" onClick={resetRentRecords}>Reset Rent Records</button>
            </div>
          )}

          <div className="mt-7 border-t border-white/10 pt-5">
            <h3 className="font-semibold">House Rent History</h3>
            <HistoryTable entries={historyFor("House Rent")} isAdmin={isAdmin} editing={editing} onEdit={beginEdit} onDelete={deleteEntry} onEditChange={onEditChange} onSave={saveEdit} onCancel={() => setEditing(null)} />
          </div>
        </section>

        <section aria-labelledby="bazar-heading" className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <h2 id="bazar-heading" className="text-xl font-semibold">BAZAR</h2>
              <p className="mt-1 text-sm text-gray-400">Contributions from all seven members; no fixed target.</p>
            </div>
            <StatusBadge {...bazarStatus} />
          </div>
          <form className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2" onSubmit={addBazarContribution}>
            <label className="text-sm text-gray-300">Contributor
              <select className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d1220] px-3 py-3 text-white" value={bazarName} onChange={(event) => setBazarName(event.target.value)}>
                {familyMembers.map((member) => <option key={member} value={member}>{member}</option>)}
                <option value={customNameOption}>Custom Name</option>
              </select>
            </label>
            {bazarName === customNameOption && <TextInput label="Custom name" value={customBazarName} onChange={setCustomBazarName} required />}
            <AmountInput label="Amount (BDT)" value={bazarAmount} onChange={setBazarAmount} />
            <TextInput label="Note (optional)" value={bazarNote} onChange={setBazarNote} />
            <button className="rounded-xl bg-violet-500 px-5 py-3 font-medium hover:bg-violet-400 sm:col-span-2 sm:justify-self-start">Add bazar contribution</button>
          </form>
          <p className="mt-3 text-sm text-gray-300">This month&apos;s total: <span className="font-semibold text-white">{formatTaka(bazarThisMonthTotal)}</span></p>
          <div className="mt-7 border-t border-white/10 pt-5">
            <h3 className="font-semibold">Bazar History</h3>
            <HistoryTable entries={historyFor("Bazar")} isAdmin={isAdmin} editing={editing} onEdit={beginEdit} onDelete={deleteEntry} onEditChange={onEditChange} onSave={saveEdit} onCancel={() => setEditing(null)} />
          </div>
        </section>

        <section aria-labelledby="backup-heading" className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <h2 id="backup-heading" className="text-xl font-semibold">BACKUP FUND</h2>
              <p className="mt-1 text-sm text-gray-400">Savings target: {formatTaka(backupFundTarget)}</p>
            </div>
            <div className="rounded-xl bg-white/5 p-4 sm:min-w-56">
              <p className="text-sm text-gray-400">Available balance</p>
              <p className="mt-1 text-2xl font-semibold">{formatTaka(backupBalance)}</p>
              <div className="mt-2"><StatusBadge {...backupStatus} /></div>
            </div>
          </div>
          <form className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2" onSubmit={addBackupContribution}>
            <label className="text-sm text-gray-300">Contributor
              <select className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d1220] px-3 py-3 text-white" value={backupName} onChange={(event) => setBackupName(event.target.value)}>
                {familyMembers.map((member) => <option key={member} value={member}>{member}</option>)}
                <option value={customNameOption}>Custom Name</option>
              </select>
            </label>
            {backupName === customNameOption && <TextInput label="Custom name" value={customBackupName} onChange={setCustomBackupName} required />}
            <AmountInput label="Add amount (BDT)" value={backupAmount} onChange={setBackupAmount} />
            <TextInput label="Note (optional)" value={backupNote} onChange={setBackupNote} />
            <button className="rounded-xl bg-violet-500 px-5 py-3 font-medium hover:bg-violet-400 sm:col-span-2 sm:justify-self-start">Add to Backup Fund</button>
          </form>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Metric label="Total saved" value={formatTaka(backupBalance)} />
            <Metric label="Remaining target" value={formatTaka(backupSummary.remaining)} />
          </div>
          <div className="mt-4 rounded-xl bg-white/5 p-4">
            <div className="flex justify-between gap-2 text-sm"><span className="text-gray-300">Savings progress</span><span className="text-gray-400">{formatTaka(backupBalance)} / {formatTaka(backupFundTarget)}</span></div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label="Backup fund savings progress" aria-valuemin={0} aria-valuemax={backupFundTarget} aria-valuenow={Math.min(backupBalance, backupFundTarget)}><div className="h-full rounded-full bg-violet-400 transition-[width] duration-500" style={{ width: `${backupSummary.progress}%` }} /></div>
          </div>
          {isAdmin && (
            <div className="mt-5 rounded-xl border border-violet-400/20 bg-violet-500/5 p-4">
              <h3 className="font-semibold text-violet-200">Admin controls - Niloy</h3>
              <p className="mt-1 text-sm text-gray-400">This records the available balance as used and starts a new savings cycle at zero. Previous deposits remain in History.</p>
              <button type="button" disabled={!ready} className="mt-4 rounded-xl bg-violet-500 px-5 py-3 font-medium hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50" onClick={recordBackupUse}>Backup Used - {formatTaka(backupBalance)}</button>
            </div>
          )}
          <div className="mt-7 border-t border-white/10 pt-5">
            <h3 className="font-semibold">Backup History</h3>
            <HistoryTable entries={historyFor("Backup Fund")} isAdmin={isAdmin} editing={editing} onEdit={beginEdit} onDelete={deleteEntry} onEditChange={onEditChange} onSave={saveEdit} onCancel={() => setEditing(null)} />
          </div>
        </section>
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-white/5 p-4"><p className="text-sm text-gray-400">{label}</p><p className="mt-1 text-lg font-semibold">{value}</p></div>;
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
    <label className="text-sm text-gray-300">{label}
      <input required min="0.01" max={max} step="0.01" type="number" inputMode="decimal" placeholder="Enter amount" value={value} onChange={(event) => onChange(event.target.value)} className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d1220] px-3 py-3 text-white outline-none placeholder:text-gray-500 focus:border-violet-400" />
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
    <label className="text-sm text-gray-300">{label}
      <input required={required} type="text" placeholder={label.startsWith("Note") ? "Add a note" : "Enter name"} value={value} onChange={(event) => onChange(event.target.value)} className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d1220] px-3 py-3 text-white outline-none placeholder:text-gray-500 focus:border-violet-400" />
    </label>
  );
}
