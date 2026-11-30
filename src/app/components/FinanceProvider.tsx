"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  financeStorageKey,
  isFinanceRecord,
  type FinanceRecord,
} from "../finance-data";

type FinanceContextValue = {
  records: FinanceRecord[];
  ready: boolean;
  storageError: boolean;
  appendRecord: (record: FinanceRecord) => void;
  updateRecords: (update: (records: FinanceRecord[]) => FinanceRecord[]) => void;
};

const FinanceContext = createContext<FinanceContextValue | null>(null);

function parseRecords(value: string | null): FinanceRecord[] {
  if (!value) return [];
  const parsed: unknown = JSON.parse(value);
  return Array.isArray(parsed) ? parsed.filter(isFinanceRecord) : [];
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<FinanceRecord[]>([]);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const recordsRef = useRef<FinanceRecord[]>([]);
  const readyRef = useRef(false);

  useEffect(() => {
    const loadTimer = window.setTimeout(() => {
      try {
        const loaded = parseRecords(window.localStorage.getItem(financeStorageKey));
        recordsRef.current = loaded;
        setRecords(loaded);
      } catch {
        setStorageError(true);
      }
      readyRef.current = true;
      setReady(true);
    }, 0);

    function handleStorage(event: StorageEvent) {
      if (event.key !== financeStorageKey && event.key !== null) return;
      try {
        const loaded = parseRecords(event.newValue);
        recordsRef.current = loaded;
        setRecords(loaded);
      } catch {
        setStorageError(true);
      }
    }

    window.addEventListener("storage", handleStorage);
    return () => {
      window.clearTimeout(loadTimer);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  function updateRecords(update: (current: FinanceRecord[]) => FinanceRecord[]) {
    if (!readyRef.current) return;
    const next = update(recordsRef.current);
    recordsRef.current = next;
    setRecords(next);
    try {
      window.localStorage.setItem(financeStorageKey, JSON.stringify(next));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  function appendRecord(record: FinanceRecord) {
    updateRecords((current) => [...current, record]);
  }

  return (
    <FinanceContext.Provider
      value={{ records, ready, storageError, appendRecord, updateRecords }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinanceRecords() {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error("useFinanceRecords must be used inside FinanceProvider");
  }
  return context;
}
