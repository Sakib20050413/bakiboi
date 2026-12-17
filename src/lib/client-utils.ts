import type { BillLineItem } from "./money";

export interface AccountRow {
  id: string;
  role: "retailer" | "consumer";
  display_name: string;
  shop_name: string | null;
  phone_masked: string;
}

export interface LedgerRow {
  id: string;
  retailer_id: string;
  consumer_id: string;
  head_hash: string;
  head_seq: number;
  confirmed_baki_paisa: number;
  settled_count: number;
  overdue_days: number;
  updated_at: string;
}

export interface TransactionRow {
  id: string;
  ledger_id: string;
  idempotency_key?: string;
  seq_no: number | null;
  created_by_account_id: string;
  confirmed_by_account_id: string | null;
  source_mode: "MRP_SCAN" | "VOICE" | "MANUAL" | "CORRECTION";
  items_canonical_json: string;
  total_paisa: number;
  paid_paisa: number;
  baki_paisa: number;
  status: "PENDING_CONFIRM" | "DUAL_VERIFIED" | "DISPUTED";
  dispute_reason: string | null;
  prev_hash: string | null;
  record_hmac: string | null;
  created_at_iso: string;
  confirmed_at_iso: string | null;
}

export interface ServerPaymentRow {
  id: string;
  ledger_id: string;
  amount_paisa: number;
  method: "bkash" | "nagad" | "rocket" | "bank" | "cash";
  trx_id: string;
  recorded_by: "retailer" | "consumer";
  gateway_status: "DEMO_VERIFIED" | "VERIFIED";
  record_hmac: string;
  created_at_iso: string;
}

export interface LedgerApiPayload {
  ok: boolean;
  accounts: AccountRow[];
  ledgers: LedgerRow[];
  transactions: TransactionRow[];
  /** null until migration 002 (payments table) is applied */
  payments?: ServerPaymentRow[] | null;
  paymentsEnabled?: boolean;
  chainSummary: {
    allValid: boolean;
    totalVerifiedBlocks: number;
    totalTransactions: number;
    byLedger: Record<
      string,
      {
        valid: boolean;
        totalBlocks: number;
        verifiedBlocks: number;
        brokenIndex: number | null;
        brokenTxId: string | null;
        reason: string;
      }
    >;
  };
  syncedAt: string;
}

export function parseItemsJson(canonicalJson: string): BillLineItem[] {
  try {
    const arr = JSON.parse(canonicalJson);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

/**
 * Compresses any phone camera photo to <=1024px JPEG (~120 KB) + 64x64 local thumbnail
 * so Vercel's 4.5MB limit is never hit and Gemini responds in <2s.
 */
export async function compressImageFile(
  file: File,
  maxDim = 1024
): Promise<{ base64: string; thumbDataUrl: string; mimeType: string }> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("ছবি পড়া যায়নি"));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("ছবি লোড হয়নি"));
    el.src = dataUrl;
  });

  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.drawImage(img, 0, 0, w, h);
  const compressed = canvas.toDataURL("image/jpeg", 0.78);

  // Tiny 64x64 local thumbnail for Per-Line Visual Proof
  const thumbCanvas = document.createElement("canvas");
  thumbCanvas.width = 64;
  thumbCanvas.height = 64;
  const tctx = thumbCanvas.getContext("2d");
  if (tctx) {
    const side = Math.min(img.width, img.height);
    const sx = (img.width - side) / 2;
    const sy = (img.height - side) / 2;
    tctx.drawImage(img, sx, sy, side, side, 0, 0, 64, 64);
  }

  return {
    base64: compressed,
    thumbDataUrl: thumbCanvas.toDataURL("image/jpeg", 0.7),
    mimeType: "image/jpeg",
  };
}

export function formatShortHash(hash: string | null): string {
  if (!hash) return "—";
  if (hash === "GENESIS") return "GENESIS";
  return `${hash.slice(0, 8)}...${hash.slice(-6)}`;
}

export function formatDateBn(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}
