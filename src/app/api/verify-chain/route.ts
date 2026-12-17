import { NextResponse } from "next/server";
import { getSupabaseServer, getHmacSecret } from "@/lib/supabase";
import {
  signBlockHmac,
  verifyLedgerChain,
  type ChainBlockRecord,
} from "@/lib/chain";

export const dynamic = "force-dynamic";

/**
 * REAL Server-Side HMAC-SHA256 Chain Verification Endpoint.
 * Optionally accepts { ledgerId, tamperTxId, tamperedBakiPaisa } to run the genuine
 * server verifier on an in-memory altered block (NEVER mutates Supabase DB!) so
 * judges witness actual cryptographic HMAC mismatch vs clean GENESIS verification.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      ledgerId?: string;
      tamperTxId?: string | null;
      tamperedBakiPaisa?: number | null;
    };

    const supabase = getSupabaseServer();
    const secret = getHmacSecret();

    let query = supabase
      .from("transactions")
      .select("*")
      .eq("status", "DUAL_VERIFIED")
      .not("seq_no", "is", null)
      .order("seq_no", { ascending: true });

    if (body.ledgerId) {
      query = query.eq("ledger_id", body.ledgerId);
    }

    const { data, error } = await query;
    if (error) throw error;

    const blocks = (data ?? []) as ChainBlockRecord[];
    let expectedHmac: string | null = null;
    let recomputedHmac: string | null = null;
    let originalBakiPaisa: number | null = null;

    const evaluatedBlocks = blocks.map((b) => {
      if (body.tamperTxId && b.id === body.tamperTxId) {
        originalBakiPaisa = Number(b.baki_paisa);
        const altered: ChainBlockRecord = {
          ...b,
          baki_paisa:
            typeof body.tamperedBakiPaisa === "number"
              ? body.tamperedBakiPaisa
              : Math.max(200, Math.floor(Number(b.baki_paisa) / 10)),
        };
        expectedHmac = b.record_hmac;
        recomputedHmac = signBlockHmac(altered, secret);
        return altered;
      }
      return b;
    });

    const verification = verifyLedgerChain(evaluatedBlocks, secret);

    return NextResponse.json({
      ok: true,
      verification,
      tamperProof: body.tamperTxId
        ? {
            txId: body.tamperTxId,
            originalBakiPaisa,
            tamperedBakiPaisa:
              evaluatedBlocks.find((x) => x.id === body.tamperTxId)?.baki_paisa ?? null,
            storedServerHmac: expectedHmac,
            recomputedServerHmac: recomputedHmac,
          }
        : null,
      verifiedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Chain verify failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
