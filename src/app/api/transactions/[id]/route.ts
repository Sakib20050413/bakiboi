import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const supabase = getSupabaseServer();

    const { data: tx, error: txErr } = await supabase
      .from("transactions")
      .select("*")
      .eq("id", id)
      .single();

    if (txErr || !tx) {
      return NextResponse.json(
        { ok: false, error: "বিল পাওয়া যায়নি" },
        { status: 404 }
      );
    }

    const { data: ledger } = await supabase
      .from("ledgers")
      .select("*")
      .eq("id", tx.ledger_id)
      .single();

    const { data: accounts } = await supabase
      .from("accounts")
      .select("id, role, display_name, shop_name, phone_masked")
      .in("id", [ledger?.retailer_id, ledger?.consumer_id].filter(Boolean));

    const retailer = accounts?.find((a) => a.id === ledger?.retailer_id) ?? null;
    const consumer = accounts?.find((a) => a.id === ledger?.consumer_id) ?? null;

    return NextResponse.json({
      ok: true,
      transaction: tx,
      ledger,
      retailer,
      consumer,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load bill";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
