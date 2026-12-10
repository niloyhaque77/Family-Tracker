export const houseRentTarget = 44_000;
export const backupFundTarget = 44_000;
export const financeStorageKey = "family-portal-financial-records-v1";

export function formatFinanceTime(value: string) {
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(value.trim());
  if (!match) return value;
  const hour = Number(match[1]);
  if (hour > 23) return value;
  const suffix = hour < 12 ? "AM" : "PM";
  return `${hour % 12 || 12}:${match[2]} ${suffix}`;
}

export type FinanceCategory = "House Rent" | "Landlord Payment" | "Bazar" | "Backup Fund" | "Admin";
export type FinanceKind =
  | "rent-contribution"
  | "landlord-payment"
  | "bazar-contribution"
  | "backup-deposit"
  | "backup-use"
  | "admin-audit";

export type FinanceRecord = {
  id: string;
  category: FinanceCategory;
  kind: FinanceKind;
  name: string;
  amount: number;
  note: string;
  date: string;
  time: string;
  createdAt: number;
  monthKey: string;
  action?: string;
  voided?: boolean;
};

export function isFinanceRecord(value: unknown): value is FinanceRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<FinanceRecord>;
  return (
    typeof record.id === "string" &&
    typeof record.category === "string" &&
    typeof record.kind === "string" &&
    typeof record.name === "string" &&
    typeof record.amount === "number" &&
    Number.isFinite(record.amount) &&
    typeof record.note === "string" &&
    typeof record.date === "string" &&
    typeof record.time === "string" &&
    typeof record.createdAt === "number" &&
    typeof record.monthKey === "string"
  );
}

export function activeRecords(records: FinanceRecord[], kind: FinanceKind) {
  return visibleRecords(records).filter((record) => record.kind === kind);
}

/** Hide deleted records and internal audit entries from every user-facing view. */
export function visibleRecords(records: FinanceRecord[]) {
  return records.filter((record) => {
    if (record.voided) return false;
    return record.kind !== "admin-audit";
  });
}

export function removeFinanceRecord(records: FinanceRecord[], id: string) {
  return records.filter((record) => record.id !== id);
}

export function sumAmounts(records: FinanceRecord[]) {
  return records.reduce((total, record) => total + record.amount, 0);
}

export function calculateHouseRent(records: FinanceRecord[]) {
  const contributions = activeRecords(records, "rent-contribution");
  const landlordPayments = activeRecords(records, "landlord-payment");
  const collected = sumAmounts(contributions);
  const paidToLandlord = sumAmounts(landlordPayments);
  return {
    collected,
    remaining: Math.max(houseRentTarget - collected, 0),
    paidToLandlord,
    landlordPending: paidToLandlord < houseRentTarget,
    progress: Math.min((collected / houseRentTarget) * 100, 100),
  };
}

export function calculateBackupFund(records: FinanceRecord[]) {
  const deposits = activeRecords(records, "backup-deposit");
  const uses = activeRecords(records, "backup-use");
  const totalDeposited = sumAmounts(deposits);
  const totalUsed = sumAmounts(uses);
  const balance = Math.max(totalDeposited - totalUsed, 0);
  return {
    totalDeposited,
    totalUsed,
    balance,
    remaining: Math.max(backupFundTarget - balance, 0),
    progress: Math.min((balance / backupFundTarget) * 100, 100),
  };
}

export function byPerson(records: FinanceRecord[]) {
  const totals = new Map<string, number>();
  records.forEach((record) => totals.set(record.name, (totals.get(record.name) ?? 0) + record.amount));
  return [...totals].map(([name, total]) => `${name} ৳${total.toLocaleString("en-BD")}`).join(" · ") || "No one yet";
}

export function monthName(key: string) {
  return key ? new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }) : "";
}
