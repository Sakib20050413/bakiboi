import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { getSupabaseServer, getHmacSecret, isMissingPaymentsSchema } from "@/lib/supabase";

/**
 * Records a payment (জমা) against a ledger. Requires migration 002_payments.sql.
 * Gateway is a hackathon demo: the payment is marked DEMO_VERIFIED, no money moves.
 * The server signs every payment (HMAC-SHA256) and the RPC refuses overpayment.
 */
const PaymentRequestSchema = z.object({
  ledger_id: z.string().uuid(),
  idempotency_key: z.string().min(8).max(128),
  amount_paisa: z.number().int().positive().max(1_000_000_000),
  method: z.enum(["bkash", "nagad", "rocket", "bank", "cash"]),
  recorded_by: z.enum(["retailer", "consumer"]),
});

const PREFIX = { bkash: "BK", nagad: "NG", rocket: "RK", bank: "BN", cash: "CS" } as const;

const ERRORS: Record<string, string> = {
  AMOUNT_EXCEEDS_DUE: "বাকির চেয়ে বেশি জমা নেওয়া যাবে না",
  LEDGER_NOT_FOUND: "খাতা পাওয়া যায়নি",
  INVALID_AMOUNT: "সঠিক টাকার অঙ্ক দিন",
};

export async function POST(req: Request) {
  try {
    const parsed = PaymentRequestSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "অবৈধ পেমেন্ট তথ্য" }, { status: 400 });
    }
    const { ledger_id, idempotency_key, amount_paisa, method, recorded_by } = parsed.data;

    const secret = getHmacSecret();
    const createdAtIso = new Date().toISOString();
    const trxId = `${PREFIX[method]}-DEMO-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const canonical = JSON.stringify({
      amount_paisa,
      created_at_iso: createdAtIso,
      ledger_id,
      method,
      recorded_by,
      trx_id: trxId,
    });
    const recordHmac = crypto.createHmac("sha256", secret).update(canonical).digest("hex");

    const supabase = getSupabaseServer();
    const { data, error } = await supabase.rpc("rpc_record_payment", {
      p_secret: secret,
      p_ledger_id: ledger_id,
      p_idempotency_key: idempotency_key,
      p_amount_paisa: amount_paisa,
      p_method: method,
      p_trx_id: trxId,
      p_recorded_by: recorded_by,
      p_record_hmac: recordHmac,
      p_created_at_iso: createdAtIso,
    });

    if (error) {
      if (isMissingPaymentsSchema(error.message)) {
        return NextResponse.json(
          { ok: false, code: "PAYMENTS_NOT_MIGRATED", error: "পেমেন্ট টেবিল এখনো তৈরি হয়নি" },
          { status: 503 }
        );
      }
      const code = Object.keys(ERRORS).find((k) => error.message.includes(k));
      return NextResponse.json(
        { ok: false, code, error: code ? ERRORS[code] : "জমা লেখা যায়নি" },
        { status: 400 }
      );
    }

    const safe = { ...data };
    delete safe.idempotency_key;
    return NextResponse.json({ ok: true, payment: safe });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Payment failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
