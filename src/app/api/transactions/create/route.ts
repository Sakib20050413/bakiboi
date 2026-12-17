import { NextResponse } from "next/server";
import crypto from "crypto";
import { CreateTxRequestSchema } from "@/lib/schemas";
import { computeBillTotals } from "@/lib/money";
import { canonicalizeItems } from "@/lib/chain";
import { getSupabaseServer, getHmacSecret } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CreateTxRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "অবৈধ বিল ডেটা", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { ledger_id, idempotency_key, created_by_account_id, source_mode, items, paid_paisa } =
      parsed.data;

    // Pure deterministic integer-paisa math
    const { totalPaisa, bakiPaisa } = computeBillTotals(items, paid_paisa);
    const canonicalJson = canonicalizeItems(items);
    const confirmToken = crypto.randomBytes(16).toString("hex");
    const createdAtIso = new Date().toISOString();

    const supabase = getSupabaseServer();
    const secret = getHmacSecret();

    const { data, error } = await supabase.rpc("rpc_create_pending_tx", {
      p_secret: secret,
      p_ledger_id: ledger_id,
      p_idempotency_key: idempotency_key,
      p_confirm_token: confirmToken,
      p_created_by: created_by_account_id,
      p_source_mode: source_mode,
      p_items_canonical_json: canonicalJson,
      p_total_paisa: totalPaisa,
      p_paid_paisa: paid_paisa,
      p_baki_paisa: bakiPaisa,
      p_created_at_iso: createdAtIso,
    });

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 400 }
      );
    }

    // An idempotent replay returns the existing row: never hand its confirm token
    // back, otherwise anyone holding an idempotency key could confirm as the customer.
    if (data.confirm_token !== confirmToken) {
      return NextResponse.json(
        { ok: false, error: "এই বিল আগেই তৈরি হয়েছে (duplicate request)" },
        { status: 409 }
      );
    }

    return NextResponse.json({
      ok: true,
      transaction: data,
      confirmPath: `/c/${data.id}?t=${data.confirm_token}`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Create transaction failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
