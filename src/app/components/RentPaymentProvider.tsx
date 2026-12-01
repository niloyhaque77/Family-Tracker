"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createClient } from "../../lib/supabase/client";

export type RentPayment = {
  id: string;
  payment_year: number;
  payment_month: number;
  status: "paid" | "unpaid";
  amount: number;
  payment_date: string | null;
  note: string;
  updated_by: string;
  updated_at: string;
};

export type RentPaymentEvent = {
  id: number;
  payment_year: number;
  payment_month: number;
  old_record: Record<string, unknown> | null;
  new_record: Record<string, unknown>;
  changed_at: string;
};

type SavePayment = Omit<RentPayment, "id" | "updated_at">;
type RentPaymentContextValue = {
  payments: RentPayment[];
  events: RentPaymentEvent[];
  ready: boolean;
  error: boolean;
  savePayment: (payment: SavePayment) => Promise<boolean>;
  reload: () => Promise<void>;
};

const RentPaymentContext = createContext<RentPaymentContextValue | null>(null);

export function RentPaymentProvider({ children }: { children: ReactNode }) {
  const [payments, setPayments] = useState<RentPayment[]>([]);
  const [events, setEvents] = useState<RentPaymentEvent[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const clientRef = useRef<ReturnType<typeof createClient> | null>(null);
  const mounted = useRef(false);

  const reload = useCallback(async () => {
    const client = clientRef.current;
    if (!client) return;
    const [paymentsResult, eventsResult] = await Promise.all([
      client.from("fp_online_rent_payments").select("*").order("payment_year", { ascending: false }).order("payment_month", { ascending: false }),
      client.from("fp_online_rent_payment_events").select("*").order("changed_at", { ascending: false }).limit(500),
    ]);
    if (paymentsResult.error || eventsResult.error) {
      if (mounted.current) setError(true);
      return;
    }
    if (!mounted.current) return;
    setPayments((paymentsResult.data ?? []) as RentPayment[]);
    setEvents((eventsResult.data ?? []) as RentPaymentEvent[]);
    setError(false);
  }, []);

  useEffect(() => {
    mounted.current = true;
    let active = true;
    let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null = null;
    try {
      const client = createClient();
      clientRef.current = client;
      void (async () => {
        await reload();
        if (!active) return;
        setReady(true);
        channel = client
          .channel("fp-online-rent-payments")
          .on("postgres_changes", { event: "*", schema: "public", table: "fp_online_rent_payments" }, () => { void reload(); })
          .on("postgres_changes", { event: "*", schema: "public", table: "fp_online_rent_payment_events" }, () => { void reload(); })
          .subscribe();
      })();
    } catch {
      queueMicrotask(() => {
        if (active) { setError(true); setReady(true); }
      });
    }
    return () => {
      active = false;
      mounted.current = false;
      if (channel && clientRef.current) void clientRef.current.removeChannel(channel);
    };
  }, [reload]);

  const savePayment = useCallback(async (payment: SavePayment) => {
    const client = clientRef.current;
    if (!client || !ready) return false;
    const { data, error: saveError } = await client
      .from("fp_online_rent_payments")
      .upsert(payment, { onConflict: "payment_year,payment_month" })
      .select("*")
      .single();
    if (saveError || !data) {
      setError(true);
      return false;
    }
    setPayments((current) => [
      ...current.filter((item) => item.id !== data.id && !(item.payment_year === payment.payment_year && item.payment_month === payment.payment_month)),
      data as RentPayment,
    ].sort((a, b) => b.payment_year - a.payment_year || b.payment_month - a.payment_month));
    setError(false);
    void reload();
    return true;
  }, [ready, reload]);

  return (
    <RentPaymentContext.Provider value={{ payments, events, ready, error, savePayment, reload }}>
      {children}
    </RentPaymentContext.Provider>
  );
}

export function useRentPayments() {
  const context = useContext(RentPaymentContext);
  if (!context) throw new Error("useRentPayments must be used inside RentPaymentProvider");
  return context;
}
