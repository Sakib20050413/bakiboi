"use client";

import { useEffect, useState, use, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Store,
  AlertTriangle,
  ArrowLeft,
} from "lucide-react";
import { formatTaka } from "@/lib/money";
import {
  parseItemsJson,
  formatShortHash,
  type TransactionRow,
  type AccountRow,
} from "@/lib/client-utils";

const DISPUTE_REASONS = ["দাম বেশি লেখা হয়েছে", "আইটেম ভুল আছে", "আমি টাকা দিয়ে দিয়েছি"];

function CustomerQrConfirmInner({ txId }: { txId: string }) {
  const searchParams = useSearchParams();
  const token = searchParams.get("t") || "";

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tx, setTx] = useState<TransactionRow | null>(null);
  const [retailer, setRetailer] = useState<AccountRow | null>(null);
  const [consumer, setConsumer] = useState<AccountRow | null>(null);
  const [showDispute, setShowDispute] = useState(false);

  async function loadBill() {
    try {
      setError(null);
      const res = await fetch(`/api/transactions/${txId}`, { cache: "no-store" });
      const data = await res.json();
      if (!data.ok) {
        setError(data.error || "বিল লোড করা যায়নি");
      } else {
        setTx(data.transaction);
        setRetailer(data.retailer);
        setConsumer(data.consumer);
      }
    } catch {
      setError("নেটওয়ার্ক সমস্যা — আবার চেষ্টা করুন");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [txId]);

  async function handleConfirm() {
    if (!tx || !consumer || submitting) return;
    if (!token) {
      setError("QR টোকেন পাওয়া যায়নি — দোকানদারের QR কোড আবার স্ক্যান করুন");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/transactions/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tx_id: tx.id,
          confirm_token: token,
          confirmed_by_account_id: consumer.id,
        }),
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.error || "কনফার্ম করা যায়নি");
      } else {
        setTx(data.transaction);
      }
    } catch {
      setError("নেটওয়ার্ক ত্রুটি — আবার ট্যাপ করুন");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDispute(reason: string) {
    if (!tx || !consumer || submitting) return;
    if (!token) {
      setError("QR টোকেন পাওয়া যায়নি — দোকানদারের QR কোড আবার স্ক্যান করুন");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/transactions/dispute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tx_id: tx.id,
          confirm_token: token,
          dispute_by_account_id: consumer.id,
          reason,
        }),
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.error || "আপত্তি পাঠানো যায়নি");
      } else {
        setTx(data.transaction);
        setShowDispute(false);
      }
    } catch {
      setError("নেটওয়ার্ক ত্রুটি — আবার ট্যাপ করুন");
    } finally {
      setSubmitting(false);
    }
  }

  const items = tx ? parseItemsJson(tx.items_canonical_json) : [];

  return (
    <main className="min-h-screen bg-surface px-4 py-6 flex flex-col items-center justify-center">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-base text-on-surface leading-tight">
                BakiBoi <span className="bn-text font-semibold">(বাকিবই)</span>
              </p>
              <p className="text-xs text-on-surface-variant bn-text">
                ক্রেতা কনফার্মেশন পোর্টাল
              </p>
            </div>
          </div>
          <Link
            href="/"
            className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-lg border border-outline text-sm font-medium text-on-surface bg-surface-lowest hover:bg-surface-low"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>হোম</span>
          </Link>
        </div>

        {loading && (
          <div className="bg-surface-lowest border border-outline-variant rounded-xl p-6 text-center space-y-2">
            <Clock className="w-8 h-8 text-primary mx-auto animate-spin" />
            <p className="bn-text text-sm text-on-surface-variant">বিল লোড হচ্ছে...</p>
          </div>
        )}

        {error && (
          <div className="bg-error-container border border-error rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-error shrink-0 mt-0.5" />
            <p className="bn-text text-sm font-medium text-on-error-container">{error}</p>
          </div>
        )}

        {tx && (
          <div
            className={`rounded-xl border p-5 space-y-4 ${
              tx.status === "DUAL_VERIFIED"
                ? "bg-success-container border-primary"
                : tx.status === "DISPUTED"
                ? "bg-error-container border-error"
                : "bg-surface-lowest border-outline-variant shadow-sm"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Store className="w-5 h-5 text-primary shrink-0" />
                <div>
                  <h1 className="bn-text font-bold text-lg text-on-surface">
                    {retailer?.shop_name || "রহিম স্টোর, কুমিল্লা"}
                  </h1>
                  <p className="bn-text text-sm text-on-surface-variant">
                    ক্রেতা: <strong className="text-on-surface">{consumer?.display_name || "করিম মিয়া"}</strong>
                  </p>
                </div>
              </div>

              {tx.status === "DUAL_VERIFIED" ? (
                <span className="px-3 py-1 rounded-full bg-primary text-on-primary text-xs font-semibold inline-flex items-center gap-1 shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5" /> Dual-Verified
                </span>
              ) : tx.status === "DISPUTED" ? (
                <span className="px-3 py-1 rounded-full bg-error text-on-primary text-xs font-semibold shrink-0">
                  ⚠️ Disputed
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-warning-container text-on-warning-container border border-warning/40 text-xs font-semibold shrink-0">
                  ⏳ Pending
                </span>
              )}
            </div>

            {/* Itemized List */}
            <div className="bg-surface-lowest rounded-lg border border-outline-variant divide-y divide-outline-variant">
              {items.map((item, idx) => (
                <div key={idx} className="p-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="bn-text font-semibold text-sm text-on-surface">
                      {item.name}
                    </p>
                    <p className="bn-text text-xs text-on-surface-variant">
                      {item.qty} {item.proof_note ? `• ${item.proof_note}` : ""}
                    </p>
                  </div>
                  <p className="taka font-bold text-sm text-on-surface shrink-0">
                    {formatTaka(item.line_paisa)}
                  </p>
                </div>
              ))}
            </div>

            {/* 3-Column Summary Well */}
            <div className="grid grid-cols-3 gap-2 bg-surface-low rounded-lg p-3 text-center">
              <div>
                <p className="bn-text text-xs text-on-surface-variant">মোট বিল</p>
                <p className="taka font-bold text-base text-on-surface">
                  {formatTaka(Number(tx.total_paisa))}
                </p>
              </div>
              <div>
                <p className="bn-text text-xs text-on-surface-variant">নগদ জমা</p>
                <p className="taka font-bold text-base text-primary">
                  {formatTaka(Number(tx.paid_paisa))}
                </p>
              </div>
              <div>
                <p className="bn-text text-xs text-on-surface-variant">নতুন বাকি</p>
                <p className="taka font-extrabold text-base text-on-warning-container">
                  {formatTaka(Number(tx.baki_paisa))}
                </p>
              </div>
            </div>

            {tx.status === "PENDING_CONFIRM" && (
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleConfirm}
                    className="min-h-[48px] px-4 rounded-lg bg-primary hover:bg-primary-hover disabled:opacity-60 text-on-primary font-bold bn-text text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    <span>{submitting ? "সেভ হচ্ছে..." : "✅ ঠিক আছে"}</span>
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setShowDispute((v) => !v)}
                    className="min-h-[48px] px-4 rounded-lg border-2 border-error text-on-error-container bg-surface-lowest hover:bg-error-container disabled:opacity-60 font-bold bn-text text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <XCircle className="w-5 h-5" />
                    <span>❌ ভুল আছে</span>
                  </button>
                </div>

                {showDispute && (
                  <div className="bg-surface-lowest border border-error/40 rounded-lg p-3 space-y-2">
                    <p className="bn-text text-xs font-semibold text-on-error-container">
                      আপত্তির কারণ বেছে নিন:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {DISPUTE_REASONS.map((r) => (
                        <button
                          key={r}
                          type="button"
                          disabled={submitting}
                          onClick={() => handleDispute(r)}
                          className="min-h-[44px] px-3 rounded-lg bg-error-container text-on-error-container text-xs font-semibold bn-text hover:bg-error hover:text-on-primary cursor-pointer"
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {tx.status === "DUAL_VERIFIED" && (
              <div className="bg-surface-lowest rounded-lg p-3 border border-primary/30 space-y-1">
                <p className="bn-text text-sm font-bold text-primary flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  দুজনের সম্মতিতে সিল করা হয়েছে (Block #{tx.seq_no})
                </p>
                <p className="font-mono text-xs text-on-surface-variant break-all">
                  HMAC-SHA256: {formatShortHash(tx.record_hmac)}
                </p>
                <p className="bn-text text-xs text-on-surface-variant">
                  দোকানদারের স্ক্রিনে এখনই সবুজ Dual-Verified দেখা যাবে!
                </p>
              </div>
            )}

            {tx.status === "DISPUTED" && (
              <div className="bg-surface-lowest rounded-lg p-3 border border-error/40">
                <p className="bn-text text-sm font-bold text-on-error-container">
                  আপত্তি জানানো হয়েছে: {tx.dispute_reason}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

export default function CustomerQrConfirmPage({
  params,
}: {
  params: Promise<{ txId: string }>;
}) {
  const { txId } = use(params);
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-surface flex items-center justify-center p-6">
          <p className="bn-text text-sm text-on-surface-variant">বিল লোড হচ্ছে...</p>
        </main>
      }
    >
      <CustomerQrConfirmInner txId={txId} />
    </Suspense>
  );
}
