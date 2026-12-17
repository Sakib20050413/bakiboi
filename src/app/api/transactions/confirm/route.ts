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
        { ok: false, error: "অবৈধ কনফার্ম অনুরোধ" },
        { status: 400 }
      );
    }

    const { tx_id, confirm_token, demo_consumer_pin, confirmed_by_account_id } =
      parsed.data;
    const supabase = getSupabaseServer();
    const secret = getHmacSecret();

    const { data: tx, error: txErr } = await supabase
      .from("transactions")
      .select("*")
      .eq("id", tx_id)
      .single();

    if (txErr || !tx) {
      return NextResponse.json({ ok: false, error: "বিল পাওয়া যায়নি" }, { status: 404 });
    }

    if (tx.status === "DUAL_VERIFIED") {
      const { confirm_token: _tok, ...safeTx } = tx;
      return NextResponse.json({ ok: true, transaction: safeTx, alreadyConfirmed: true });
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
      return NextResponse.json({ ok: false, error: "খাতা পাওয়া যায়নি" }, { status: 404 });
    }

    if (confirmed_by_account_id !== ledger.consumer_id) {
      return NextResponse.json(
        { ok: false, error: "শুধুমাত্র নির্দিষ্ট ক্রেতাই এই বিল কনফার্ম করতে পারবেন" },
        { status: 403 }
      );
    }

    // Authorize EITHER via secret QR confirm_token OR verified consumer account demo PIN
    let resolvedToken: string | null = null;
    if (confirm_token) {
      if (confirm_token !== tx.confirm_token) {
        return NextResponse.json(
          { ok: false, error: "অবৈধ QR টোকেন — আবার QR স্ক্যান করুন" },
          { status: 403 }
        );
      }
      resolvedToken = confirm_token;
    } else if (demo_consumer_pin) {
      const { data: acc } = await supabase
        .from("accounts")
        .select("pin_demo")
        .eq("id", confirmed_by_account_id)
        .single();
      if (!acc || acc.pin_demo !== demo_consumer_pin) {
        return NextResponse.json(
          { ok: false, error: "ভুল ক্রেতা PIN" },
          { status: 403 }
        );
      }
      resolvedToken = tx.confirm_token;
    }

    if (!resolvedToken) {
      return NextResponse.json({ ok: false, error: "অনুমতি পাওয়া যায়নি" }, { status: 403 });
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

    const { data: sealed, error: rpcErr } = await supabase.rpc("rpc_confirm_tx", {
      p_secret: secret,
      p_tx_id: tx_id,
      p_confirm_token: resolvedToken,
      p_confirmed_by: confirmed_by_account_id,
      p_expected_prev_hash: ledger.head_hash,
      p_record_hmac: recordHmac,
      p_confirmed_at_iso: confirmedAtIso,
    });

    if (rpcErr) {
      const status = rpcErr.message.includes("CHAIN_HEAD_MISMATCH") ? 409 : 400;
      return NextResponse.json({ ok: false, error: rpcErr.message }, { status });
    }

    const { confirm_token: _tok, ...safeSealed } = sealed;
    return NextResponse.json({ ok: true, transaction: safeSealed });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Confirmation failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
