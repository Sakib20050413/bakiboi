import crypto from "crypto";
import type { BillLineItem } from "./money";

export const GENESIS_HASH = "GENESIS";

export interface ChainBlockInput {
  ledger_id: string;
  seq_no: number;
  prev_hash: string;
  created_by_account_id: string;
  confirmed_by_account_id: string;
  total_paisa: number;
  paid_paisa: number;
  baki_paisa: number;
  items_canonical_json: string;
  confirmed_at_iso: string;
}

export interface ChainBlockRecord extends ChainBlockInput {
  id: string;
  record_hmac: string;
}

export interface ChainVerificationResult {
  valid: boolean;
  totalBlocks: number;
  verifiedBlocks: number;
  brokenIndex: number | null;
  brokenTxId: string | null;
  reason: string;
}

/**
 * Deterministic canonical JSON serialization with sorted keys.
 * Prevents PostgreSQL JSONB key-reordering from breaking HMAC verification.
 */
export function canonicalizeItems(items: BillLineItem[]): string {
  const normalized = items.map((item) => ({
    ai_confidence: item.ai_confidence ?? 1,
    line_paisa: item.line_paisa,
    name: item.name.trim(),
    proof_note: (item.proof_note ?? "").trim(),
    proof_type: item.proof_type,
    qty: item.qty.trim(),
    unit_paisa: item.unit_paisa,
  }));
  return JSON.stringify(normalized);
}

/**
 * Builds the exact fixed-order UTF-8 payload signed by HMAC-SHA256.
 */
export function buildCanonicalPayload(block: ChainBlockInput): string {
  return [
    "v1",
    block.ledger_id,
    String(block.seq_no),
    block.prev_hash,
    block.created_by_account_id,
    block.confirmed_by_account_id,
    String(block.total_paisa),
    String(block.paid_paisa),
    String(block.baki_paisa),
    block.items_canonical_json,
    block.confirmed_at_iso,
  ].join("|");
}

/**
 * Computes RFC 2104 server-authenticated HMAC-SHA256 hex digest.
 */
export function signBlockHmac(block: ChainBlockInput, secret: string): string {
  if (!secret || secret.length < 16) {
    throw new Error("LEDGER_HMAC_SECRET is missing or too short");
  }
  const payload = buildCanonicalPayload(block);
  return crypto.createHmac("sha256", secret).update(payload, "utf8").digest("hex");
}

/**
 * Walks an ordered list of DUAL_VERIFIED blocks from non-null "GENESIS"
 * and verifies both prev_hash linkage and server HMAC-SHA256 signature.
 */
export function verifyLedgerChain(
  blocks: ChainBlockRecord[],
  secret: string
): ChainVerificationResult {
  const sorted = [...blocks].sort((a, b) => a.seq_no - b.seq_no);
  let expectedPrev = GENESIS_HASH;
  let verifiedBlocks = 0;

  for (let i = 0; i < sorted.length; i++) {
    const b = sorted[i];
    const expectedSeq = i + 1;

    if (b.seq_no !== expectedSeq) {
      return {
        valid: false,
        totalBlocks: sorted.length,
        verifiedBlocks,
        brokenIndex: i,
        brokenTxId: b.id,
        reason: `Block sequence gap at #${expectedSeq} (found #${b.seq_no})`,
      };
    }

    if (b.prev_hash !== expectedPrev) {
      return {
        valid: false,
        totalBlocks: sorted.length,
        verifiedBlocks,
        brokenIndex: i,
        brokenTxId: b.id,
        reason: `Broken prev_hash link at Block #${b.seq_no}`,
      };
    }

    const recomputed = signBlockHmac(b, secret);
    if (recomputed !== b.record_hmac) {
      return {
        valid: false,
        totalBlocks: sorted.length,
        verifiedBlocks,
        brokenIndex: i,
        brokenTxId: b.id,
        reason: `HMAC-SHA256 mismatch at Block #${b.seq_no} (amount or items altered!)`,
      };
    }

    expectedPrev = b.record_hmac;
    verifiedBlocks++;
  }

  return {
    valid: true,
    totalBlocks: sorted.length,
    verifiedBlocks,
    brokenIndex: null,
    brokenTxId: null,
    reason:
      sorted.length === 0
        ? "Genesis ledger ready (0 blocks)"
        : `All ${sorted.length}/${sorted.length} blocks verified from GENESIS`,
  };
}
