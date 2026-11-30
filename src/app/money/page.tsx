"use client";

import { useState, type FormEvent } from "react";
import Navigation from "../components/Navigation";

const familyMembers = [
  { name: "Muku", avatar: "🌙", color: "bg-sky-500/20 text-sky-200" },
  { name: "Mishapu", avatar: "🌸", color: "bg-pink-500/20 text-pink-200" },
  { name: "Isu", avatar: "🦋", color: "bg-cyan-500/20 text-cyan-200" },
  { name: "Borapu", avatar: "🌻", color: "bg-amber-500/20 text-amber-200" },
  { name: "Niloy", avatar: "🦊", color: "bg-orange-500/20 text-orange-200" },
  { name: "Maiza", avatar: "🐼", color: "bg-violet-500/20 text-violet-200" },
  { name: "Ammu", avatar: "🌷", color: "bg-rose-500/20 text-rose-200" },
] as const;

const rentMembers = ["Boro Mama", "Mishapu", "Isu"] as const;
const rentAvatars: Record<string, string> = {
  "Boro Mama": "👨‍🦳",
  Mishapu: "🌸",
  Isu: "🦋",
};
const monthlyTarget = 44000;
const customNameOption = "__custom_name__";

type Category = "House Rent" | "Bazar" | "Backup";
type EntryKind =
  | "rent-contribution"
  | "landlord-payment"
  | "bazar-contribution"
  | "backup-add"
  | "backup-use"
  | "admin-audit";

type MoneyEntry = {
  id: string;
  category: Category;
  kind: EntryKind;
  name: string;
  amount: number;
  note: string;
  date: string;
  time: string;
  createdAt: number;
  action?: string;
};

type EditValues = { id: string; name: string; amount: string; note: string };
type HistoryEntry = MoneyEntry & { categoryLabel: string };

function formatTaka(amount: number) {
  return `\u09F3${amount.toLocaleString("en-BD")}`;
}

function makeEntry(
  category: Category,
  kind: EntryKind,
  name: string,
  amount: number,
  note: string,
  action?: string,
): MoneyEntry {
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

function Avatar({ name, className = "" }: { name: string; className?: string }) {
  const member = familyMembers.find((person) => person.name === name);
  const avatar = member?.avatar ?? rentAvatars[name] ?? "👤";
  const color = member?.color ?? "bg-white/10 text-white";

  return (
    <span
      aria-label={`${name} avatar`}
      role="img"
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl ${color} ${className}`}
    >
      {avatar}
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
  onEdit: (entry: MoneyEntry) => void;
  onDelete: (entry: MoneyEntry) => void;
  onEditChange: (field: "name" | "amount" | "note", value: string) => void;
  onSave: (event: FormEvent<HTMLFormElement>, entry: MoneyEntry) => void;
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
    <div className="mt-5 overflow-x-auto">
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
  onEdit: (entry: MoneyEntry) => void;
  onDelete: (entry: MoneyEntry) => void;
  onEditChange: (field: "name" | "amount" | "note", value: string) => void;
  onSave: (event: FormEvent<HTMLFormElement>, entry: MoneyEntry) => void;
  onCancel: () => void;
}) {
  const isEditing = editing?.id === entry.id;
  const canEdit = isAdmin && entry.kind !== "admin-audit";

  return (
    <>
      <tr className="border-b border-white/5 last:border-0">
        <td className="px-3 py-4">
          <span className="inline-flex items-center gap-2 font-medium">
            <Avatar name={entry.name} className="h-8 w-8 text-base" />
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
            ) : (
              <span className="text-xs text-gray-600">Audit log</span>
            )}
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
                Amount (৳)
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
  const [entries, setEntries] = useState<MoneyEntry[]>([]);
  const [activeMember, setActiveMember] = useState("Muku");
  const [rentName, setRentName] = useState<string>(rentMembers[0]);
  const [rentAmount, setRentAmount] = useState("");
  const [rentNote, setRentNote] = useState("");
  const [landlordPaymentAmount, setLandlordPaymentAmount] = useState("");
  const [landlordPaymentNote, setLandlordPaymentNote] = useState("");
  const [bazarName, setBazarName] = useState<string>(familyMembers[0].name);
  const [customBazarName, setCustomBazarName] = useState("");
  const [bazarAmount, setBazarAmount] = useState("");
  const [bazarNote, setBazarNote] = useState("");
  const [backupName, setBackupName] = useState<string>(familyMembers[0].name);
  const [customBackupName, setCustomBackupName] = useState("");
  const [backupAmount, setBackupAmount] = useState("");
  const [backupNote, setBackupNote] = useState("");
  const [backupUseName, setBackupUseName] = useState<string>(familyMembers[4].name);
  const [backupUseAmount, setBackupUseAmount] = useState("");
  const [backupUseNote, setBackupUseNote] = useState("");
  const [editing, setEditing] = useState<EditValues | null>(null);

  const isAdmin = activeMember === "Niloy";
  const rentContributions = entries.filter((entry) => entry.kind === "rent-contribution");
  const rentPayments = entries.filter((entry) => entry.kind === "landlord-payment");
  const rentCollected = rentContributions.reduce((sum, entry) => sum + entry.amount, 0);
  const rentPaid = rentPayments.reduce((sum, entry) => sum + entry.amount, 0);
  const rentUnpaid = Math.max(rentCollected - rentPaid, 0);
  const backupAdds = entries.filter((entry) => entry.kind === "backup-add");
  const backupUses = entries.filter((entry) => entry.kind === "backup-use");
  const backupBalance =
    backupAdds.reduce((sum, entry) => sum + entry.amount, 0) -
    backupUses.reduce((sum, entry) => sum + entry.amount, 0);
  const bazarContributions = entries.filter((entry) => entry.kind === "bazar-contribution");
  const thisMonth = new Date();
  const hasBazarThisMonth = bazarContributions.some((entry) => {
    const entryDate = new Date(entry.createdAt);
    return (
      entryDate.getMonth() === thisMonth.getMonth() &&
      entryDate.getFullYear() === thisMonth.getFullYear()
    );
  });

  const rentStatus =
    rentCollected >= monthlyTarget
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
    backupBalance === monthlyTarget
      ? { label: "Full", color: "green" as const }
      : backupBalance > monthlyTarget
        ? { label: "Above target", color: "green" as const }
        : backupBalance > 0
          ? { label: "Partial", color: "yellow" as const }
          : { label: "Empty", color: "red" as const };

  function addRentContribution(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(rentAmount);
    if (!Number.isFinite(amount) || amount <= 0) return;
    const entry = makeEntry("House Rent", "rent-contribution", rentName, amount, rentNote);
    setEntries((current) => [...current, entry]);
    setRentAmount("");
    setRentNote("");
  }

  function payLandlord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(landlordPaymentAmount);
    if (!isAdmin || !Number.isFinite(amount) || amount <= 0 || amount > rentUnpaid) return;
    const payment = makeEntry(
      "House Rent",
      "landlord-payment",
      activeMember,
      amount,
      landlordPaymentNote,
      "Paid to landlord",
    );
    setEntries((current) => [...current, payment]);
    setLandlordPaymentAmount("");
    setLandlordPaymentNote("");
  }

  function addBazarContribution(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(bazarAmount);
    const name = bazarName === customNameOption ? customBazarName.trim() : bazarName;
    if (!name || !Number.isFinite(amount) || amount <= 0) return;
    const entry = makeEntry("Bazar", "bazar-contribution", name, amount, bazarNote);
    setEntries((current) => [...current, entry]);
    setBazarAmount("");
    setBazarNote("");
    if (bazarName === customNameOption) setCustomBazarName("");
  }

  function addBackupContribution(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(backupAmount);
    const name = backupName === customNameOption ? customBackupName.trim() : backupName;
    if (!name || !Number.isFinite(amount) || amount <= 0) return;
    if (backupBalance + amount > monthlyTarget) return;
    const entry = makeEntry("Backup", "backup-add", name, amount, backupNote, "Added to Backup");
    setEntries((current) => [...current, entry]);
    setBackupAmount("");
    setBackupNote("");
    if (backupName === customNameOption) setCustomBackupName("");
  }

  function recordBackupUse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(backupUseAmount);
    if (!isAdmin || !Number.isFinite(amount) || amount <= 0 || amount > backupBalance) return;
    const entry = makeEntry(
      "Backup",
      "backup-use",
      backupUseName,
      amount,
      backupUseNote,
      "Used from Backup",
    );
    setEntries((current) => [...current, entry]);
    setBackupUseAmount("");
    setBackupUseNote("");
  }

  function resetRentRecords() {
    if (!isAdmin) return;
    const confirmed = window.confirm(
      "Reset all House Rent contributions and landlord payments in this prototype? The reset will be recorded in House Rent history.",
    );
    if (!confirmed) return;
    const audit = makeEntry(
      "House Rent",
      "admin-audit",
      activeMember,
      0,
      "Monthly House Rent records were reset.",
      "Monthly rent reset",
    );
    setEntries((current) => [
      ...current.filter((entry) => entry.category !== "House Rent"),
      audit,
    ]);
  }

  function beginEdit(entry: MoneyEntry) {
    if (!isAdmin || entry.kind === "admin-audit") return;
    setEditing({
      id: entry.id,
      name: entry.name,
      amount: String(entry.amount),
      note: entry.note,
    });
  }

  function saveEdit(event: FormEvent<HTMLFormElement>, original: MoneyEntry) {
    event.preventDefault();
    if (!isAdmin || !editing || editing.id !== original.id) return;
    const amount = Number(editing.amount);
    const name = editing.name.trim();
    if (!name || !Number.isFinite(amount) || amount <= 0) return;

    if (original.kind === "landlord-payment" && amount > rentCollected - (rentPaid - original.amount)) {
      window.alert("The landlord payment cannot be more than the unpaid rent.");
      return;
    }
    if (original.kind === "backup-use" && amount > backupBalance + original.amount) {
      window.alert("Backup money used cannot be more than the available balance.");
      return;
    }
    if (original.kind === "backup-add" && amount > monthlyTarget - (backupBalance - original.amount)) {
      window.alert("The Backup balance cannot exceed its target.");
      return;
    }

    const updated = { ...original, name, amount, note: editing.note.trim() };
    const audit = makeEntry(
      original.category,
      "admin-audit",
      activeMember,
      amount,
      `Edited ${original.name}'s ${original.category} entry from ${formatTaka(original.amount)} to ${formatTaka(amount)}.`,
      "Entry edited",
    );
    setEntries((current) =>
      current.map((entry) => (entry.id === original.id ? updated : entry)).concat(audit),
    );
    setEditing(null);
  }

  function deleteEntry(entry: MoneyEntry) {
    if (!isAdmin || entry.kind === "admin-audit") return;
    if (!window.confirm(`Delete ${entry.category} entry for ${entry.name} (${formatTaka(entry.amount)})?`)) {
      return;
    }
    const audit = makeEntry(
      entry.category,
      "admin-audit",
      activeMember,
      entry.amount,
      `Deleted ${entry.name}'s ${entry.category} entry. Original amount: ${formatTaka(entry.amount)}.`,
      "Entry deleted",
    );
    setEntries((current) => current.filter((item) => item.id !== entry.id).concat(audit));
    if (editing?.id === entry.id) setEditing(null);
  }

  function historyFor(category: Category): HistoryEntry[] {
    return entries
      .filter((entry) => entry.category === category)
      .sort((first, second) => second.createdAt - first.createdAt)
      .map((entry) => ({
        ...entry,
        categoryLabel: entry.action ?? category,
      }));
  }

  function onEditChange(field: "name" | "amount" | "note", value: string) {
    setEditing((current) => (current ? { ...current, [field]: value } : current));
  }

  return (
    <main className="min-h-screen bg-[#080b14] text-white">
      <Navigation />
      <div className="mx-auto max-w-6xl space-y-8 p-4 sm:p-6 lg:p-8">
        <header className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#111827] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Money Manager</h1>
            <p className="mt-2 text-gray-400">
              House Rent, Bazar contributions, and Backup Fund.
            </p>
          </div>
          <label className="text-sm text-gray-300 sm:min-w-56">
            Prototype profile
            <select
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d1220] px-3 py-3 text-white outline-none focus:border-violet-400"
              value={activeMember}
              onChange={(event) => setActiveMember(event.target.value)}
            >
              {familyMembers.map((member) => (
                <option key={member.name} value={member.name}>
                  {member.avatar} {member.name}{member.name === "Niloy" ? " · Admin" : " · Member"}
                </option>
              ))}
            </select>
          </label>
          <p className="text-xs text-yellow-200 sm:basis-full sm:text-right">
            Demo only: this profile selector is not authentication or real access control.
          </p>
        </header>

        <section
          aria-labelledby="house-rent-heading"
          className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6"
        >
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div>
              <h2 id="house-rent-heading" className="text-xl font-semibold">HOUSE RENT</h2>
              <p className="mt-1 text-sm text-gray-400">Monthly target: {formatTaka(monthlyTarget)}</p>
              <div className="mt-3"><StatusBadge {...rentStatus} /></div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:min-w-[620px]">
              <Metric label="Total collected" value={formatTaka(rentCollected)} />
              <Metric label="Paid to landlord" value={formatTaka(rentPaid)} />
              <Metric label="Remaining unpaid" value={formatTaka(rentUnpaid)} />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {rentMembers.map((member) => {
              const total = rentContributions
                .filter((entry) => entry.name === member)
                .reduce((sum, entry) => sum + entry.amount, 0);
              return (
                <div key={member} className="flex items-center gap-3 rounded-xl border border-white/10 p-3">
                  <Avatar name={member} />
                  <div><p className="text-sm text-gray-400">{member}</p><p className="font-semibold">{formatTaka(total)}</p></div>
                </div>
              );
            })}
          </div>

          <form className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2" onSubmit={addRentContribution}>
            <label className="text-sm text-gray-300">Contributor
              <select className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d1220] px-3 py-3 text-white" value={rentName} onChange={(event) => setRentName(event.target.value)}>
                {rentMembers.map((member) => <option key={member} value={member}>{rentAvatars[member]} {member}</option>)}
              </select>
            </label>
            <AmountInput label="Amount (৳)" value={rentAmount} onChange={setRentAmount} />
            <TextInput label="Note (optional)" value={rentNote} onChange={setRentNote} />
            <button className="rounded-xl bg-violet-500 px-5 py-3 font-medium hover:bg-violet-400 sm:col-span-2 sm:justify-self-start">Add rent contribution</button>
          </form>

          {isAdmin && (
            <div className="mt-6 rounded-xl border border-violet-400/20 bg-violet-500/5 p-4 sm:p-5">
              <h3 className="font-semibold text-violet-200">Admin controls · Niloy</h3>
              <p className="mt-1 text-xs text-gray-400">These prototype controls are visible only when the demo profile is Niloy.</p>
              <form className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2" onSubmit={payLandlord}>
                <AmountInput label="Pay landlord (৳)" value={landlordPaymentAmount} onChange={setLandlordPaymentAmount} max={rentUnpaid} />
                <TextInput label="Note (optional)" value={landlordPaymentNote} onChange={setLandlordPaymentNote} />
                <button className="rounded-xl bg-violet-500 px-5 py-3 font-medium hover:bg-violet-400 sm:col-span-2 sm:justify-self-start">Record landlord payment</button>
              </form>
              <button type="button" className="mt-3 rounded-xl border border-red-400/30 px-4 py-2 text-sm text-red-300 hover:bg-red-400/10" onClick={resetRentRecords}>Reset monthly rent records</button>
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
                {familyMembers.map((member) => <option key={member.name} value={member.name}>{member.avatar} {member.name}</option>)}
                <option value={customNameOption}>👤 Custom Name</option>
              </select>
            </label>
            {bazarName === customNameOption && <TextInput label="Custom name" value={customBazarName} onChange={setCustomBazarName} required />}
            <AmountInput label="Amount (৳)" value={bazarAmount} onChange={setBazarAmount} />
            <TextInput label="Note (optional)" value={bazarNote} onChange={setBazarNote} />
            <button className="rounded-xl bg-violet-500 px-5 py-3 font-medium hover:bg-violet-400 sm:col-span-2 sm:justify-self-start">Add bazar contribution</button>
          </form>
          <div className="mt-7 border-t border-white/10 pt-5">
            <h3 className="font-semibold">Bazar History</h3>
            <HistoryTable entries={historyFor("Bazar")} isAdmin={isAdmin} editing={editing} onEdit={beginEdit} onDelete={deleteEntry} onEditChange={onEditChange} onSave={saveEdit} onCancel={() => setEditing(null)} />
          </div>
        </section>

        <section aria-labelledby="backup-heading" className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <h2 id="backup-heading" className="text-xl font-semibold">BACKUP</h2>
              <p className="mt-1 text-sm text-gray-400">Target: {formatTaka(monthlyTarget)}</p>
            </div>
            <div className="rounded-xl bg-white/5 p-4 sm:min-w-56">
              <p className="text-sm text-gray-400">Available balance</p>
              <p className="mt-1 text-2xl font-semibold">{formatTaka(backupBalance)}</p>
              <div className="mt-2"><StatusBadge {...backupStatus} /></div>
            </div>
          </div>
          <form className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2" onSubmit={addBackupContribution}>
            <label className="text-sm text-gray-300">Contributor
              <select className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d1220] px-3 py-3 text-white" value={backupName} onChange={(event) => setBackupName(event.target.value)}>
                {familyMembers.map((member) => <option key={member.name} value={member.name}>{member.avatar} {member.name}</option>)}
                <option value={customNameOption}>👤 Custom Name</option>
              </select>
            </label>
            {backupName === customNameOption && <TextInput label="Custom name" value={customBackupName} onChange={setCustomBackupName} required />}
            <AmountInput label="Add amount (৳)" value={backupAmount} onChange={setBackupAmount} max={Math.max(monthlyTarget - backupBalance, 0)} />
            <TextInput label="Note (optional)" value={backupNote} onChange={setBackupNote} />
            <button className="rounded-xl bg-violet-500 px-5 py-3 font-medium hover:bg-violet-400 sm:col-span-2 sm:justify-self-start">Add to Backup Fund</button>
          </form>
          {isAdmin && (
            <div className="mt-5 rounded-xl border border-violet-400/20 bg-violet-500/5 p-4">
              <h3 className="font-semibold text-violet-200">Admin controls · Niloy</h3>
              <form className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2" onSubmit={recordBackupUse}>
                <label className="text-sm text-gray-300">Record money used by
                  <select className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d1220] px-3 py-3 text-white" value={backupUseName} onChange={(event) => setBackupUseName(event.target.value)}>
                    {familyMembers.map((member) => <option key={member.name} value={member.name}>{member.avatar} {member.name}</option>)}
                  </select>
                </label>
                <AmountInput label="Amount used (৳)" value={backupUseAmount} onChange={setBackupUseAmount} max={backupBalance} />
                <TextInput label="Note (optional)" value={backupUseNote} onChange={setBackupUseNote} />
                <button className="rounded-xl bg-violet-500 px-5 py-3 font-medium hover:bg-violet-400 sm:col-span-2 sm:justify-self-start">Record Backup use</button>
              </form>
            </div>
          )}
          <div className="mt-7 border-t border-white/10 pt-5">
            <h3 className="font-semibold">Backup History</h3>
            <HistoryTable entries={historyFor("Backup")} isAdmin={isAdmin} editing={editing} onEdit={beginEdit} onDelete={deleteEntry} onEditChange={onEditChange} onSave={saveEdit} onCancel={() => setEditing(null)} />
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
