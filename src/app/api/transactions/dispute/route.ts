import { NextResponse } from "next/server";
import { DisputeTxRequestSchema } from "@/lib/schemas";
import { getSupabaseServer, getHmacSecret } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = DisputeTxRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "অবৈধ আপত্তি অনুরোধ", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { tx_id, confirm_token, dispute_by_account_id, reason } = parsed.data;
    const supabase = getSupabaseServer();
    const secret = getHmacSecret();

    const { data, error } = await supabase.rpc("rpc_dispute_tx", {
      p_secret: secret,
      p_tx_id: tx_id,
      p_confirm_token: confirm_token,
      p_dispute_by: dispute_by_account_id,
      p_reason: reason,
    });

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, transaction: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Dispute failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
