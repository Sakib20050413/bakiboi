import { NextResponse } from "next/server";
import crypto from "crypto";
import { getSupabaseServer, getHmacSecret } from "@/lib/supabase";
import {
  GENESIS_HASH,
  canonicalizeItems,
  signBlockHmac,
  verifyLedgerChain,
  type ChainBlockRecord,
} from "@/lib/chain";
import { DEMO_ACCOUNTS, DEMO_LEDGERS } from "@/lib/demo-data";

export const dynamic = "force-dynamic";

async function seedInitialDemoBlocksIfEmpty() {
  const supabase = getSupabaseServer();
  const secret = getHmacSecret();

  const { count } = await supabase
    .from("transactions")
    .select("id", { count: "exact", head: true });

  if ((count ?? 0) > 0) return;

  // Seed 6 realistic Cumilla DUAL_VERIFIED blocks:
  // Karim Mia: 3 blocks totaling ৳1,200 Confirmed (300 + 400 + 500 = ৳1,200)
  // Salam Uddin (30+ days overdue): 2 blocks totaling ৳4,200 Confirmed
  // Rafiqul Islam (18 days overdue): 1 block totaling ৳850 Confirmed
  const seedPlans = [
    {
      ledger_id: DEMO_LEDGERS.KARIM_LEDGER,
      consumer_id: DEMO_ACCOUNTS.KARIM_ID,
      blocks: [
        {
          items: [
            {
              name: "মিনিকেট চাল (৫ কেজি)",
              qty: "৫ কেজি",
              unit_paisa: 7000,
              line_paisa: 35000,
              proof_type: "VOICE" as const,
              proof_note: "ভয়েস: মিনিকেট চাল ৫ কেজি ৩৫০, নগদ ৫০",
            },
          ],
          total_paisa: 35000,
          paid_paisa: 5000,
          baki_paisa: 30000,
          iso: "2026-12-08T05:15:00.000Z",
        },
        {
          items: [
            {
              name: "সয়াবিন তেল (২ লিটার)",
              qty: "২ লিটার",
              unit_paisa: 20000,
              line_paisa: 40000,
              proof_type: "MRP_SCAN" as const,
              proof_note: "MRP Scan • রূপচাঁদা ২ লিটার",
            },
          ],
          total_paisa: 40000,
          paid_paisa: 0,
          baki_paisa: 40000,
          iso: "2026-12-11T10:30:00.000Z",
        },
        {
          items: [
            {
              name: "মসুর ডাল ও পেঁয়াজ",
              qty: "৩ কেজি",
              unit_paisa: 20000,
              line_paisa: 60000,
              proof_type: "VOICE" as const,
              proof_note: "ভয়েস: ডাল ও পেঁয়াজ ৬০০, জমা ১০০",
            },
          ],
          total_paisa: 60000,
          paid_paisa: 10000,
          baki_paisa: 50000,
          iso: "2026-12-14T12:40:00.000Z",
        },
      ],
    },
    {
      ledger_id: DEMO_LEDGERS.SALAM_LEDGER,
      consumer_id: DEMO_ACCOUNTS.SALAM_ID,
      blocks: [
        {
          items: [
            {
              name: "মাসিক বাজার (চাল, আটা, তেল)",
              qty: "১ বান্ডেল",
              unit_paisa: 250000,
              line_paisa: 250000,
              proof_type: "VOICE" as const,
              proof_note: "ভয়েস: সালাম ভাইয়ের মাসিক বাজার ২৫০০",
            },
          ],
          total_paisa: 250000,
          paid_paisa: 30000,
          baki_paisa: 220000,
          iso: "2026-11-10T09:00:00.000Z",
        },
        {
          items: [
            {
              name: "দুধ, চা পাতা ও চিনি",
              qty: "১ লট",
              unit_paisa: 200000,
              line_paisa: 200000,
              proof_type: "MRP_SCAN" as const,
              proof_note: "MRP Scan • ডানো + ইস্পাহানি",
            },
          ],
          total_paisa: 200000,
          paid_paisa: 0,
          baki_paisa: 200000,
          iso: "2026-11-13T11:20:00.000Z",
        },
      ],
    },
    {
      ledger_id: DEMO_LEDGERS.RAFIQ_LEDGER,
      consumer_id: DEMO_ACCOUNTS.RAFIQ_ID,
      blocks: [
        {
          items: [
            {
              name: "সাবান, ডিটারজেন্ট ও বিস্কুট",
              qty: "১ সেট",
              unit_paisa: 100000,
              line_paisa: 100000,
              proof_type: "MRP_SCAN" as const,
              proof_note: "MRP Scan • লাক্স + রিন + অলিম্পিক",
            },
          ],
          total_paisa: 100000,
          paid_paisa: 15000,
          baki_paisa: 85000,
          iso: "2026-11-29T08:45:00.000Z",
        },
      ],
    },
  ];

  for (const plan of seedPlans) {
    let prevHash = GENESIS_HASH;
    let seq = 0;

    for (const blk of plan.blocks) {
      const nextSeq = seq + 1;
      const canonical = canonicalizeItems(blk.items);
      const token = crypto.randomBytes(12).toString("hex");
      const idem = `seed-${plan.ledger_id}-${nextSeq}`;

      const { data: created, error: createErr } = await supabase.rpc(
        "rpc_create_pending_tx",
        {
          p_secret: secret,
          p_ledger_id: plan.ledger_id,
          p_idempotency_key: idem,
          p_confirm_token: token,
          p_created_by: DEMO_ACCOUNTS.RETAILER_ID,
          p_source_mode: blk.items[0].proof_type,
          p_items_canonical_json: canonical,
          p_total_paisa: blk.total_paisa,
          p_paid_paisa: blk.paid_paisa,
          p_baki_paisa: blk.baki_paisa,
          p_created_at_iso: blk.iso,
        }
      );

      if (createErr || !created) continue;

      const hmac = signBlockHmac(
        {
          ledger_id: plan.ledger_id,
          seq_no: nextSeq,
          prev_hash: prevHash,
          created_by_account_id: DEMO_ACCOUNTS.RETAILER_ID,
          confirmed_by_account_id: plan.consumer_id,
          total_paisa: blk.total_paisa,
          paid_paisa: blk.paid_paisa,
          baki_paisa: blk.baki_paisa,
          items_canonical_json: canonical,
          confirmed_at_iso: blk.iso,
        },
        secret
      );

      const { error: confErr } = await supabase.rpc("rpc_confirm_tx", {
        p_secret: secret,
        p_tx_id: created.id,
        p_confirm_token: token,
        p_confirmed_by: plan.consumer_id,
        p_expected_prev_hash: prevHash,
        p_record_hmac: hmac,
        p_confirmed_at_iso: blk.iso,
      });

      if (!confErr) {
        seq = nextSeq;
        prevHash = hmac;
      }
    }
  }
}

export async function GET() {
  try {
    await seedInitialDemoBlocksIfEmpty();

    const supabase = getSupabaseServer();
    const secret = getHmacSecret();

    // Explicit safe column projection: NEVER expose pin_demo or confirm_token to clients!
    const [accountsRes, ledgersRes, txRes] = await Promise.all([
      supabase
        .from("accounts")
        .select("id, role, display_name, shop_name, phone_masked")
        .order("role", { ascending: false }),
      supabase
        .from("ledgers")
        .select("id, retailer_id, consumer_id, head_hash, head_seq, confirmed_baki_paisa, settled_count, overdue_days, updated_at")
        .order("overdue_days", { ascending: false }),
      supabase
        .from("transactions")
        .select("id, ledger_id, seq_no, created_by_account_id, confirmed_by_account_id, source_mode, items_canonical_json, total_paisa, paid_paisa, baki_paisa, status, dispute_reason, prev_hash, record_hmac, created_at_iso, confirmed_at_iso")
        .order("created_at_iso", { ascending: false }),
    ]);

    if (accountsRes.error) throw accountsRes.error;
    if (ledgersRes.error) throw ledgersRes.error;
    if (txRes.error) throw txRes.error;

    const accounts = accountsRes.data ?? [];
    const ledgers = ledgersRes.data ?? [];
    const transactions = txRes.data ?? [];

    // Payments (migration 002). Missing table => demo falls back to on-device payments.
    const paymentsRes = await supabase
      .from("payments")
      .select("id, ledger_id, amount_paisa, method, trx_id, recorded_by, gateway_status, record_hmac, created_at_iso")
      .order("created_at_iso", { ascending: true });
    const paymentsEnabled = !paymentsRes.error;
    const payments = paymentsEnabled ? (paymentsRes.data ?? []) : null;

    // Server-side HMAC-SHA256 verification per ledger
    const chainStatusByLedger: Record<
      string,
      ReturnType<typeof verifyLedgerChain>
    > = {};

    let totalVerifiedBlocks = 0;
    let allValid = true;

    for (const ledger of ledgers) {
      const verifiedTxs = transactions.filter(
        (t) =>
          t.ledger_id === ledger.id &&
          t.status === "DUAL_VERIFIED" &&
          t.seq_no !== null &&
          t.prev_hash !== null &&
          t.record_hmac !== null
      ) as ChainBlockRecord[];

      const check = verifyLedgerChain(verifiedTxs, secret);
      chainStatusByLedger[ledger.id] = check;
      totalVerifiedBlocks += check.verifiedBlocks;
      if (!check.valid) allValid = false;
    }

    return NextResponse.json({
      ok: true,
      accounts,
      ledgers,
      transactions,
      payments,
      paymentsEnabled,
      chainSummary: {
        allValid,
        totalVerifiedBlocks,
        totalTransactions: transactions.length,
        byLedger: chainStatusByLedger,
      },
      syncedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch ledger";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
