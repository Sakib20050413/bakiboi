"use client";

/**
 * Demo-mode local store (this browser only) for things the hackathon database
 * schema cannot hold yet: customer payments (জমা), reminder schedules and credit limits.
 *
 * Why local: the Postgres `transactions` table enforces paid <= total (baki can never go
 * negative), so a repayment needs a new table + migration. Until then, payments made in
 * the demo are recorded here and update the ledger view instantly on this device.
 * Every UI that shows this data labels it "ডেমো".
 */

import { useCallback, useSyncExternalStore } from "react";
import type { PaymentMethod, PaymentRecord } from "@/lib/credit";

const KEYS = {
  payments: "bakiboi-payments-v1",
  reminders: "bakiboi-reminders-v1",
  limits: "bakiboi-limits-v1",
} as const;

const EVENT = "bakiboi-local-store";

export type ReminderChannel = "sms" | "whatsapp";
export type ReminderTone = "soft" | "normal" | "urgent";

export interface ReminderSchedule {
  ledgerId: string;
  nextIso: string;
  channel: ReminderChannel;
  tone: ReminderTone;
  repeatDays: number;
}

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked */
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

// useSyncExternalStore needs a stable snapshot: cache by raw string
const cache = new Map<string, { raw: string | null; value: unknown }>();
function snapshot<T>(key: string, fallback: T): T {
  const raw = typeof window === "undefined" ? null : window.localStorage.getItem(key);
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value: T = fallback;
  try {
    value = raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    value = fallback;
  }
  cache.set(key, { raw, value });
  return value;
}

const EMPTY_PAYMENTS: PaymentRecord[] = [];
const EMPTY_REMINDERS: Record<string, ReminderSchedule> = {};
const EMPTY_LIMITS: Record<string, number> = {};

function useKey<T>(key: string, fallback: T): T {
  return useSyncExternalStore(
    subscribe,
    () => snapshot(key, fallback),
    () => fallback
  );
}

export function makeDemoTrxId(method: PaymentMethod): string {
  const prefix = { bkash: "BK", nagad: "NG", rocket: "RK", bank: "BN", cash: "CS" }[method];
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(5)))
    .map((b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32])
    .join("");
  return `DEMO-${prefix}${rand}`;
}

export function usePayments() {
  const payments = useKey(KEYS.payments, EMPTY_PAYMENTS);
  const addPayment = useCallback(
    (p: Omit<PaymentRecord, "id" | "trxId" | "atIso"> & { trxId?: string }): PaymentRecord => {
      const rec: PaymentRecord = {
        id: crypto.randomUUID(),
        trxId: p.trxId || makeDemoTrxId(p.method),
        atIso: new Date().toISOString(),
        ledgerId: p.ledgerId,
        amountPaisa: p.amountPaisa,
        method: p.method,
      };
      write(KEYS.payments, [...read<PaymentRecord[]>(KEYS.payments, []), rec]);
      return rec;
    },
    []
  );
  return { payments, addPayment };
}

export function useReminders() {
  const reminders = useKey(KEYS.reminders, EMPTY_REMINDERS);
  const setReminder = useCallback((r: ReminderSchedule | { ledgerId: string; remove: true }) => {
    const all = { ...read<Record<string, ReminderSchedule>>(KEYS.reminders, {}) };
    if ("remove" in r) delete all[r.ledgerId];
    else all[r.ledgerId] = r;
    write(KEYS.reminders, all);
  }, []);
  return { reminders, setReminder };
}

export function useLimits() {
  const limits = useKey(KEYS.limits, EMPTY_LIMITS);
  const setLimit = useCallback((ledgerId: string, paisa: number) => {
    write(KEYS.limits, { ...read<Record<string, number>>(KEYS.limits, {}), [ledgerId]: paisa });
  }, []);
  return { limits, setLimit };
}

export const METHOD_LABEL: Record<PaymentMethod, string> = {
  bkash: "bKash",
  nagad: "Nagad",
  rocket: "Rocket",
  bank: "ব্যাংক",
  cash: "নগদ (হাতে)",
};
