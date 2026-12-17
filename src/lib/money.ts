// Deterministic Integer Paisa Money Engine (ZERO floating-point money math!)
// 1 Taka = 100 paisa (stored as BIGINT in PostgreSQL)

export interface BillLineItem {
  name: string;
  qty: string;
  unit_paisa: number;
  line_paisa: number;
  proof_type: "MRP_SCAN" | "VOICE" | "MANUAL";
  proof_note?: string;
  ai_confidence?: number;
}

/**
 * Safely converts a Taka number or numeric string (e.g. "70", "70.50", "৳120")
 * into exact integer paisa. Rejects negatives and >2 decimal places.
 */
export function takaToPaisa(input: number | string): number {
  const cleaned =
    typeof input === "number"
      ? String(input)
      : input.replace(/[৳,\s]/g, "").trim();

  if (!cleaned || !/^\d+(\.\d{1,2})?$/.test(cleaned)) {
    throw new Error(`Invalid Taka amount: "${input}" (must be non-negative with <=2 decimals)`);
  }

  const [wholePart, fracPart = ""] = cleaned.split(".");
  const whole = Number.parseInt(wholePart, 10);
  const frac = Number.parseInt(fracPart.padEnd(2, "0"), 10);

  if (!Number.isSafeInteger(whole * 100 + frac)) {
    throw new Error(`Amount exceeds safe integer range: "${input}"`);
  }
  return whole * 100 + frac;
}

/**
 * Converts a Taka number returned by the AI (which may carry 3+ decimals, e.g. 33.333)
 * into integer paisa by rounding to the nearest paisa. Rejects NaN, Infinity and negatives.
 * Use this ONLY for AI-extracted numbers; user-typed amounts keep the strict takaToPaisa.
 */
export function aiTakaToPaisa(taka: number): number {
  if (typeof taka !== "number" || !Number.isFinite(taka) || taka < 0) {
    throw new Error(`Invalid AI Taka amount: ${taka}`);
  }
  const paisa = Math.round(taka * 100);
  if (!Number.isSafeInteger(paisa)) {
    throw new Error(`Amount exceeds safe integer range: ${taka}`);
  }
  return paisa;
}

/**
 * Formats integer paisa as clean Bangladeshi Taka string (e.g. 7000 -> "৳70", 7050 -> "৳70.50").
 */
export function formatTaka(paisa: number): string {
  if (!Number.isInteger(paisa)) {
    throw new Error(`Expected integer paisa, received ${paisa}`);
  }
  const sign = paisa < 0 ? "-" : "";
  const abs = Math.abs(paisa);
  const whole = Math.floor(abs / 100);
  const frac = abs % 100;
  const formattedWhole = whole.toLocaleString("en-IN");
  return frac === 0
    ? `${sign}৳${formattedWhole}`
    : `${sign}৳${formattedWhole}.${String(frac).padStart(2, "0")}`;
}

/**
 * Deterministically computes Total, Paid, and Baki in integer paisa.
 * Rejects Paid > Total (prevents negative baki).
 */
export function computeBillTotals(
  items: Pick<BillLineItem, "line_paisa">[],
  paidPaisa: number
): { totalPaisa: number; paidPaisa: number; bakiPaisa: number } {
  if (!Number.isInteger(paidPaisa) || paidPaisa < 0) {
    throw new Error("Paid amount must be a non-negative integer in paisa");
  }

  let totalPaisa = 0;
  for (const item of items) {
    if (!Number.isInteger(item.line_paisa) || item.line_paisa < 0) {
      throw new Error(`Invalid item line_paisa: ${item.line_paisa}`);
    }
    totalPaisa += item.line_paisa;
  }

  if (paidPaisa > totalPaisa) {
    throw new Error(
      `Paid (${formatTaka(paidPaisa)}) cannot exceed Total (${formatTaka(totalPaisa)})`
    );
  }

  return {
    totalPaisa,
    paidPaisa,
    bakiPaisa: totalPaisa - paidPaisa,
  };
}

/**
 * Strictly separates Confirmed Baki vs Pending Baki.
 * NEVER mixes PENDING_CONFIRM or DISPUTED rows into Confirmed Total Due!
 */
export function computeBalanceSummary(
  transactions: Array<{ status: string; baki_paisa: number }>
): { confirmedBakiPaisa: number; pendingBakiPaisa: number; disputedBakiPaisa: number } {
  let confirmedBakiPaisa = 0;
  let pendingBakiPaisa = 0;
  let disputedBakiPaisa = 0;

  for (const tx of transactions) {
    if (tx.status === "DUAL_VERIFIED") {
      confirmedBakiPaisa += tx.baki_paisa;
    } else if (tx.status === "PENDING_CONFIRM") {
      pendingBakiPaisa += tx.baki_paisa;
    } else if (tx.status === "DISPUTED") {
      disputedBakiPaisa += tx.baki_paisa;
    }
  }

  return { confirmedBakiPaisa, pendingBakiPaisa, disputedBakiPaisa };
}
