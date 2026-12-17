/**
 * Customer profile + "ভরসা স্কোর" (credit risk indicator).
 *
 * 100% deterministic and explainable: the score is computed by fixed rules from the
 * ledger's dual-verified bills and recorded payments. AI (Gemini) only writes a short
 * plain-Bangla explanation of these numbers; it never decides the score.
 * All money is integer paisa.
 */

export type PaymentMethod = "bkash" | "nagad" | "rocket" | "bank" | "cash";

export interface PaymentRecord {
  id: string;
  ledgerId: string;
  amountPaisa: number;
  method: PaymentMethod;
  trxId: string;
  atIso: string;
}

export interface ProfileTx {
  ledger_id: string;
  status: "PENDING_CONFIRM" | "DUAL_VERIFIED" | "DISPUTED";
  total_paisa: number;
  paid_paisa: number;
  baki_paisa: number;
  created_at_iso: string;
  confirmed_at_iso: string | null;
}

export interface ProfileLedger {
  id: string;
  overdue_days: number;
}

export type RiskBand = "good" | "watch" | "risk";

export interface ScoreFactor {
  key: "on_time" | "regular" | "within_limit";
  label: string;
  got: number;
  max: number;
}

export interface CustomerProfile {
  ledgerId: string;
  /** bills both parties confirmed */
  verifiedBillCount: number;
  /** verified bills that left some baki (taken on credit) */
  creditBillCount: number;
  /** verified bills paid in full at the counter */
  fullyPaidAtCounterCount: number;
  /** verified bills where part was paid at the counter */
  partialBillCount: number;
  pendingCount: number;
  disputedCount: number;
  totalPurchasePaisa: number;
  paidAtCounterPaisa: number;
  paymentsPaisa: number;
  paymentCount: number;
  totalPaidPaisa: number;
  outstandingPaisa: number;
  daysOutstanding: number;
  lastPaymentIso: string | null;
  limitPaisa: number;
  headroomPaisa: number;
  score: number;
  band: RiskBand;
  factors: ScoreFactor[];
  /** short plain-Bangla reasons (deterministic) */
  reasons: string[];
}

export const DEFAULT_LIMIT_PAISA = 500_000; // ৳5,000
export const OVERDUE_DAYS = 14;

const DAY_MS = 86_400_000;

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

function timeliness(days: number): number {
  if (days <= 0) return 1;
  if (days <= 7) return 0.85;
  if (days <= 14) return 0.7;
  if (days <= 30) return 0.45;
  return 0.2;
}

export function bandOf(score: number): RiskBand {
  if (score >= 70) return "good";
  if (score >= 45) return "watch";
  return "risk";
}

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
export function toBnDigits(n: number | string): string {
  return String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function computeCustomerProfile(args: {
  ledger: ProfileLedger;
  transactions: ProfileTx[];
  payments: PaymentRecord[];
  limitPaisa?: number;
  now?: Date;
}): CustomerProfile {
  const { ledger } = args;
  const now = args.now ?? new Date();
  const limitPaisa = args.limitPaisa && args.limitPaisa > 0 ? args.limitPaisa : DEFAULT_LIMIT_PAISA;
  const txs = args.transactions.filter((t) => t.ledger_id === ledger.id);
  const pays = args.payments
    .filter((p) => p.ledgerId === ledger.id && Number.isInteger(p.amountPaisa) && p.amountPaisa > 0)
    .sort((a, b) => a.atIso.localeCompare(b.atIso));

  let verifiedBillCount = 0;
  let creditBillCount = 0;
  let fullyPaidAtCounterCount = 0;
  let partialBillCount = 0;
  let pendingCount = 0;
  let disputedCount = 0;
  let totalPurchasePaisa = 0;
  let paidAtCounterPaisa = 0;
  let verifiedBakiPaisa = 0;

  for (const t of txs) {
    if (t.status === "PENDING_CONFIRM") {
      pendingCount++;
      continue;
    }
    if (t.status === "DISPUTED") {
      disputedCount++;
      continue;
    }
    verifiedBillCount++;
    totalPurchasePaisa += t.total_paisa;
    paidAtCounterPaisa += t.paid_paisa;
    verifiedBakiPaisa += t.baki_paisa;
    if (t.baki_paisa === 0) fullyPaidAtCounterCount++;
    else creditBillCount++;
    if (t.paid_paisa > 0 && t.baki_paisa > 0) partialBillCount++;
  }

  const paymentsPaisa = pays.reduce((s, p) => s + p.amountPaisa, 0);
  const outstandingPaisa = Math.max(0, verifiedBakiPaisa - paymentsPaisa);
  const totalPaidPaisa = paidAtCounterPaisa + Math.min(paymentsPaisa, verifiedBakiPaisa);
  const lastPaymentIso = pays.length ? pays[pays.length - 1].atIso : null;

  let daysOutstanding = 0;
  if (outstandingPaisa > 0) {
    daysOutstanding = Math.max(0, Math.round(ledger.overdue_days || 0));
    if (lastPaymentIso) {
      const since = Math.floor((now.getTime() - new Date(lastPaymentIso).getTime()) / DAY_MS);
      daysOutstanding = Math.min(daysOutstanding, Math.max(0, since));
    }
  }

  // ---- Score: 40 + 30 + 30 = 100 ----
  const paidRatio = totalPurchasePaisa > 0 ? clamp(totalPaidPaisa / totalPurchasePaisa, 0, 1) : 1;
  const onTime = Math.round(40 * (0.6 * timeliness(daysOutstanding) + 0.4 * paidRatio));
  const regular = clamp(Math.round(30 * Math.min(1, verifiedBillCount / 6)) - 6 * disputedCount, 0, 30);
  const withinLimit = Math.round(30 * clamp(1 - outstandingPaisa / limitPaisa, 0, 1));
  const score = clamp(onTime + regular + withinLimit, 0, 100);

  const factors: ScoreFactor[] = [
    { key: "on_time", label: "সময়মতো জমা", got: onTime, max: 40 },
    { key: "regular", label: "নিয়মিত কেনাকাটা", got: regular, max: 30 },
    { key: "within_limit", label: "সীমার মধ্যে থাকা", got: withinLimit, max: 30 },
  ];

  const reasons: string[] = [];
  if (outstandingPaisa === 0) reasons.push("এখন কোনো বাকি নেই");
  else if (daysOutstanding >= 30) reasons.push(`${toBnDigits(daysOutstanding)} দিন ধরে জমা নেই`);
  else if (daysOutstanding >= OVERDUE_DAYS) reasons.push(`${toBnDigits(daysOutstanding)} দিন ধরে বাকি পড়ে আছে`);
  if (outstandingPaisa > limitPaisa) reasons.push("বাকির সীমা পার হয়ে গেছে");
  if (partialBillCount > 0) reasons.push(`${toBnDigits(partialBillCount)}টি বিলে কিছু টাকা নগদে দিয়েছেন`);
  if (pays.length > 0) reasons.push(`${toBnDigits(pays.length)} বার আলাদা করে জমা দিয়েছেন`);
  if (disputedCount > 0) reasons.push(`${toBnDigits(disputedCount)}টি বিলে আপত্তি আছে`);
  if (verifiedBillCount === 0) reasons.push("এখনো কোনো নিশ্চিত বিল নেই");

  return {
    ledgerId: ledger.id,
    verifiedBillCount,
    creditBillCount,
    fullyPaidAtCounterCount,
    partialBillCount,
    pendingCount,
    disputedCount,
    totalPurchasePaisa,
    paidAtCounterPaisa,
    paymentsPaisa,
    paymentCount: pays.length,
    totalPaidPaisa,
    outstandingPaisa,
    daysOutstanding,
    lastPaymentIso,
    limitPaisa,
    headroomPaisa: limitPaisa - outstandingPaisa,
    score,
    band: bandOf(score),
    factors,
    reasons,
  };
}

export const BAND_LABEL: Record<RiskBand, string> = {
  good: "ভালো কাস্টমার",
  watch: "সাবধানে বাকি দিন",
  risk: "ঝুঁকিপূর্ণ",
};

/** Plain-Bangla explanation used when Gemini is unavailable (and as AI's grounding). */
export function fallbackInsight(p: CustomerProfile): string {
  const head =
    p.band === "good"
      ? "এই কাস্টমার নিয়মিত কেনেন এবং টাকা ফেরত দেন।"
      : p.band === "watch"
        ? "এই কাস্টমারকে বাকি দেওয়া যায়, তবে পরিমাণ কম রাখুন।"
        : "এই কাস্টমারকে নতুন বাকি দেওয়ার আগে আগের টাকা আদায় করুন।";
  const room =
    p.headroomPaisa > 0
      ? `সীমা অনুযায়ী আরও ৳${toBnDigits(Math.floor(p.headroomPaisa / 100))} পর্যন্ত বাকি দেওয়া যায়।`
      : "সীমা শেষ, এখন নতুন বাকি না দেওয়াই ভালো।";
  return `${head} ${room}`;
}
