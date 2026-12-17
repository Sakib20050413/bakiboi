"use client";

import { useMemo } from "react";
import { computeCustomerProfile, type CustomerProfile } from "@/lib/credit";
import { useLimits } from "@/lib/local-store";
import { usePaymentSource } from "@/lib/payment-source";
import type { AccountRow, LedgerApiPayload, LedgerRow } from "@/lib/client-utils";

export interface CustomerEntry {
  ledger: LedgerRow;
  consumer: AccountRow | undefined;
  retailer: AccountRow | undefined;
  profile: CustomerProfile;
}

/** One profile per ledger, from live dual-verified data + demo payments/limits on this device. */
export function useCustomerProfiles(data: LedgerApiPayload | null): CustomerEntry[] {
  const { payments } = usePaymentSource(data);
  const { limits } = useLimits();
  return useMemo(() => {
    if (!data) return [];
    const accounts = new Map(data.accounts.map((a) => [a.id, a]));
    const txs = data.transactions.map((t) => ({
      ledger_id: t.ledger_id,
      status: t.status,
      total_paisa: Number(t.total_paisa),
      paid_paisa: Number(t.paid_paisa),
      baki_paisa: Number(t.baki_paisa),
      created_at_iso: t.created_at_iso,
      confirmed_at_iso: t.confirmed_at_iso,
    }));
    return data.ledgers.map((ledger) => ({
      ledger,
      consumer: accounts.get(ledger.consumer_id),
      retailer: accounts.get(ledger.retailer_id),
      profile: computeCustomerProfile({
        ledger: { id: ledger.id, overdue_days: Number(ledger.overdue_days) || 0 },
        transactions: txs,
        payments,
        limitPaisa: limits[ledger.id],
      }),
    }));
  }, [data, payments, limits]);
}
