import { NextResponse } from "next/server";
import { ConfirmTxRequestSchema } from "@/lib/schemas";
import { signBlockHmac } from "@/lib/chain";
import { getSupabaseServer, getHmacSecret } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ConfirmTxRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "অবৈধ কনফার্ম অনুরোধ", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { tx_id, confirm_token, confirmed_by_account_id } = parsed.data;
    const supabase = getSupabaseServer();
    const secret = getHmacSecret();

    // Fetch pending tx and current ledger head
    const { data: tx, error: txErr } = await supabase
      .from("transactions")
      .select("*")
      .eq("id", tx_id)
      .single();

    if (txErr || !tx) {
      return NextResponse.json(
        { ok: false, error: "বিল পাওয়া যায়নি" },
        { status: 404 }
      );
    }

    if (tx.status === "DUAL_VERIFIED") {
      return NextResponse.json({ ok: true, transaction: tx, alreadyConfirmed: true });
    }

    if (tx.created_by_account_id === confirmed_by_account_id) {
      return NextResponse.json(
        { ok: false, error: "দোকানদার নিজেই নিজের বিল কনফার্ম করতে পারবেন না!" },
        { status: 403 }
      );
    }

    const { data: ledger, error: ledgerErr } = await supabase
      .from("ledgers")
      .select("*")
      .eq("id", tx.ledger_id)
      .single();

    if (ledgerErr || !ledger) {
      return NextResponse.json(
        { ok: false, error: "খাতা পাওয়া যায়নি" },
        { status: 404 }
      );
    }

    const confirmedAtIso = new Date().toISOString();
    const nextSeq = Number(ledger.head_seq) + 1;

    const recordHmac = signBlockHmac(
      {
        ledger_id: tx.ledger_id,
        seq_no: nextSeq,
        prev_hash: ledger.head_hash,
        created_by_account_id: tx.created_by_account_id,
        confirmed_by_account_id,
        total_paisa: Number(tx.total_paisa),
        paid_paisa: Number(tx.paid_paisa),
        baki_paisa: Number(tx.baki_paisa),
        items_canonical_json: tx.items_canonical_json,
        confirmed_at_iso: confirmedAtIso,
      },
      secret
    );

    // Atomic row-locked commit via Postgres RPC
    const { data: sealed, error: rpcErr } = await supabase.rpc("rpc_confirm_tx", {
      p_secret: secret,
      p_tx_id: tx_id,
      p_confirm_token: confirm_token,
      p_confirmed_by: confirmed_by_account_id,
      p_expected_prev_hash: ledger.head_hash,
      p_record_hmac: recordHmac,
      p_confirmed_at_iso: confirmedAtIso,
    });

    if (rpcErr) {
      const status = rpcErr.message.includes("CHAIN_HEAD_MISMATCH") ? 409 : 400;
      return NextResponse.json(
        { ok: false, error: rpcErr.message },
        { status }
      );
    }

    return NextResponse.json({ ok: true, transaction: sealed });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Confirmation failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
