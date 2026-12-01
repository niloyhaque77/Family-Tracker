"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { FinanceRecord } from "../finance-data";
import { financeStorageKey, isFinanceRecord } from "../finance-data";
import { createClient } from "../../lib/supabase/client";

type FinanceContextValue = {
  records: FinanceRecord[];
  ready: boolean;
  storageError: boolean;
  appendRecord: (record: FinanceRecord) => Promise<boolean>;
  consumeBackupFund: (name: string) => Promise<boolean>;
  updateRecords: (update: (records: FinanceRecord[]) => FinanceRecord[]) => Promise<boolean>;
  reload: () => Promise<void>;
};

type FinanceRow = {
  id: string;
  category: FinanceRecord["category"];
  kind: FinanceRecord["kind"];
  name: string;
  amount: number | string;
  note: string | null;
  date: string;
  time: string;
  created_at: number;
  month_key: string;
  action: string | null;
  voided: boolean;
};

const FinanceContext = createContext<FinanceContextValue | null>(null);
const migrationKey = `${financeStorageKey}-uploaded-to-supabase-v1`;

function parseRecords(value: string | null): FinanceRecord[] {
  if (!value) return [];
  const parsed: unknown = JSON.parse(value);
  return Array.isArray(parsed) ? parsed.filter(isFinanceRecord) : [];
}

function toRow(record: FinanceRecord) {
  return {
    id: record.id,
    category: record.category,
    kind: record.kind,
    name: record.name,
    amount: record.amount,
    note: record.note,
    date: record.date,
    time: record.time,
    created_at: record.createdAt,
    month_key: record.monthKey,
    action: record.action ?? null,
    voided: record.voided ?? false,
  };
}

function fromRow(row: FinanceRow): FinanceRecord {
  return {
    id: row.id,
    category: row.category,
    kind: row.kind,
    name: row.name,
    amount: Number(row.amount),
    note: row.note ?? "",
    date: row.date,
    time: row.time,
    createdAt: Number(row.created_at),
    monthKey: row.month_key,
    action: row.action ?? undefined,
    voided: row.voided,
  };
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<FinanceRecord[]>([]);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const recordsRef = useRef<FinanceRecord[]>([]);
  const clientRef = useRef<ReturnType<typeof createClient> | null>(null);
  const mutationQueue = useRef<Promise<unknown>>(Promise.resolve());
  const mounted = useRef(false);

  const reload = useCallback(async () => {
    const client = clientRef.current;
    if (!client) return;
    const { data, error } = await client
      .from("fp_online_finance_records")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) {
      if (mounted.current) setStorageError(true);
      return;
    }
    const next = ((data ?? []) as FinanceRow[]).map(fromRow);
    recordsRef.current = next;
    if (mounted.current) {
      setRecords(next);
      setStorageError(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null = null;
    let active = true;

    async function start() {
      try {
        const client = createClient();
        clientRef.current = client;
        const initialLoad = await client
          .from("fp_online_finance_records")
          .select("*")
          .order("created_at", { ascending: true });
        if (initialLoad.error) throw initialLoad.error;
        let data = initialLoad.data;

        // One-time, idempotent import from this device's existing records.
        // The original localStorage value is never removed or rewritten.
        let migrationFailed = false;
        try {
          if (window.localStorage.getItem(migrationKey) !== "true") {
            const legacy = parseRecords(window.localStorage.getItem(financeStorageKey));
            if (legacy.length > 0) {
              const { error: migrationError } = await client.rpc("fp_import_legacy_finance_records", {
                p_records: legacy.map(toRow),
              });
              if (migrationError) throw migrationError;
              const refreshed = await client
                .from("fp_online_finance_records")
                .select("*")
                .order("created_at", { ascending: true });
              if (refreshed.error) throw refreshed.error;
              data = refreshed.data;
            }
            window.localStorage.setItem(migrationKey, "true");
          }
        } catch {
          // Keep loaded online data usable if this browser cannot migrate its
          // old backup; report the issue without deleting that backup.
          migrationFailed = true;
        }
        if (!active) return;
        const loaded = ((data ?? []) as FinanceRow[]).map(fromRow);
        recordsRef.current = loaded;
        setRecords(loaded);
        setStorageError(migrationFailed);
        setReady(true);

        channel = client
          .channel("fp-online-finance-records")
          .on("postgres_changes", { event: "*", schema: "public", table: "fp_online_finance_records" }, () => {
            void reload();
          })
          .subscribe();
      } catch {
        if (active) {
          setStorageError(true);
          setReady(true);
        }
      }
    }

    void start();
    return () => {
      active = false;
      mounted.current = false;
      if (channel && clientRef.current) void clientRef.current.removeChannel(channel);
    };
  }, [reload]);

  const updateRecords = useCallback((update: (current: FinanceRecord[]) => FinanceRecord[]) => {
    const operation = mutationQueue.current.then(async () => {
      const client = clientRef.current;
      if (!client || !ready) {
        setStorageError(true);
        return false;
      }
      const previous = recordsRef.current;
      const next = update(previous);
      const oldById = new Map(previous.map((item) => [item.id, item]));
      const newById = new Map(next.map((item) => [item.id, item]));
      const upsert = next.filter((item) => JSON.stringify(item) !== JSON.stringify(oldById.get(item.id)));
      const removeIds = previous.filter((item) => !newById.has(item.id)).map((item) => item.id);
      const { error } = await client.rpc("fp_save_shared_finance_changes", {
        p_upsert: upsert.map(toRow),
        p_delete_ids: removeIds,
      });
      if (error) {
        setStorageError(true);
        return false;
      }
      recordsRef.current = next;
      setRecords(next);
      setStorageError(false);
      return true;
    });
    mutationQueue.current = operation.catch(() => undefined);
    return operation;
  }, [ready]);

  const appendRecord = useCallback(
    (record: FinanceRecord) => updateRecords((current) => [...current, record]),
    [updateRecords],
  );

  const consumeBackupFund = useCallback(async (name: string) => {
    const client = clientRef.current;
    if (!client || !ready) return false;
    const { error } = await client.rpc("fp_use_entire_shared_backup_fund", { p_name: name });
    if (error) {
      setStorageError(true);
      return false;
    }
    await reload();
    return true;
  }, [ready, reload]);

  return (
    <FinanceContext.Provider value={{ records, ready, storageError, appendRecord, consumeBackupFund, updateRecords, reload }}>
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinanceRecords() {
  const context = useContext(FinanceContext);
  if (!context) throw new Error("useFinanceRecords must be used inside FinanceProvider");
  return context;
}
