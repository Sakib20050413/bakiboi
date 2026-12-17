"use client";

import { useCallback, useMemo } from "react";
import type { PaymentMethod, PaymentRecord } from "@/lib/credit";
import { usePayments } from "@/lib/local-store";
import type { LedgerApiPayload } from "@/lib/client-utils";

export interface RecordPaymentInput {
  ledgerId: string;
  amountPaisa: number;
  method: PaymentMethod;
  recordedBy: "retailer" | "consumer";
}

/**
 * Single source of truth for payments (জমা):
 * - Server mode (migration 002 applied): payments come from /api/ledger and are written via
 *   /api/payments, so every device (shop laptop, customer phone) sees the same balance.
 * - Fallback (table not created yet): payments are stored on this device only (demo).
 */
export function usePaymentSource(data: LedgerApiPayload | null) {
  const local = usePayments();
  const serverMode = Boolean(data?.paymentsEnabled);

  const payments: PaymentRecord[] = useMemo(() => {
    if (!serverMode) return local.payments;
    return (data?.payments ?? []).map((p) => ({
      id: p.id,
      ledgerId: p.ledger_id,
      amountPaisa: Number(p.amount_paisa),
      method: p.method,
      trxId: p.trx_id,
      atIso: p.created_at_iso,
    }));
  }, [serverMode, data?.payments, local.payments]);

  const record = useCallback(
    async (input: RecordPaymentInput): Promise<PaymentRecord> => {
      if (!serverMode) {
        return local.addPayment({
          ledgerId: input.ledgerId,
          amountPaisa: input.amountPaisa,
          method: input.method,
        });
      }
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ledger_id: input.ledgerId,
          idempotency_key: `pay-${crypto.randomUUID()}`,
          amount_paisa: input.amountPaisa,
          method: input.method,
          recorded_by: input.recordedBy,
        }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "জমা লেখা যায়নি");
      const p = json.payment;
      return {
        id: p.id,
        ledgerId: p.ledger_id,
        amountPaisa: Number(p.amount_paisa),
        method: p.method,
        trxId: p.trx_id,
        atIso: p.created_at_iso,
      };
    },
    [serverMode, local]
  );

  return { payments, record, serverMode };
}
