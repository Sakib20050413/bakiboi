import { NextResponse } from "next/server";
import { DisputeTxRequestSchema } from "@/lib/schemas";
import { getSupabaseServer, getHmacSecret } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = DisputeTxRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "অবৈধ আপত্তি অনুরোধ" }, { status: 400 });
    }

    const { tx_id, confirm_token, demo_consumer_pin, dispute_by_account_id, reason } =
      parsed.data;
    const supabase = getSupabaseServer();
    const secret = getHmacSecret();

    const { data: tx } = await supabase
      .from("transactions")
      .select("id, ledger_id, confirm_token, created_by_account_id")
      .eq("id", tx_id)
      .single();

    if (!tx) {
      return NextResponse.json({ ok: false, error: "বিল পাওয়া যায়নি" }, { status: 404 });
    }

    // Only the customer who owns this ledger may dispute its bills
    const { data: ledger } = await supabase
      .from("ledgers")
      .select("consumer_id")
      .eq("id", tx.ledger_id)
      .single();
    if (!ledger || ledger.consumer_id !== dispute_by_account_id) {
      return NextResponse.json(
        { ok: false, error: "শুধু এই খাতার ক্রেতা আপত্তি জানাতে পারেন" },
        { status: 403 }
      );
    }

    let resolvedToken: string | null = null;
    if (confirm_token) {
      if (confirm_token !== tx.confirm_token) {
        return NextResponse.json({ ok: false, error: "অবৈধ QR টোকেন" }, { status: 403 });
      }
      resolvedToken = confirm_token;
    } else if (demo_consumer_pin) {
      const { data: acc } = await supabase
        .from("accounts")
        .select("pin_demo")
        .eq("id", dispute_by_account_id)
        .single();
      if (!acc || acc.pin_demo !== demo_consumer_pin) {
        return NextResponse.json({ ok: false, error: "ভুল ক্রেতা PIN" }, { status: 403 });
      }
      resolvedToken = tx.confirm_token;
    }

    if (!resolvedToken) {
      return NextResponse.json({ ok: false, error: "অনুমতি পাওয়া যায়নি" }, { status: 403 });
    }

    const { data, error } = await supabase.rpc("rpc_dispute_tx", {
      p_secret: secret,
      p_tx_id: tx_id,
      p_confirm_token: resolvedToken,
      p_dispute_by: dispute_by_account_id,
      p_reason: reason,
    });

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    }

    const safeTx = { ...data };
    delete safeTx.confirm_token;
    return NextResponse.json({ ok: true, transaction: safeTx });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Dispute failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
