export const houseRentTarget = 44_000;
export const backupFundTarget = 44_000;
export const financeStorageKey = "family-portal-financial-records-v1";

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

/** Hide deleted records and older deletion audits from every user-facing view. */
export function visibleRecords(records: FinanceRecord[]) {
  return records.filter((record) => {
    if (record.voided) return false;
    if (record.kind !== "admin-audit") return true;
    return !/\bdelet(?:e|ed|ion)\b/i.test(`${record.action ?? ""} ${record.note}`);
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
