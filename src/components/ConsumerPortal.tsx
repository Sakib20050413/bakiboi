"use client";

import { useState } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  Store,
  AlertTriangle,
} from "lucide-react";
import { formatTaka, computeBalanceSummary } from "@/lib/money";
import {
  parseItemsJson,
  formatShortHash,
  formatDateBn,
  type LedgerApiPayload,
  type TransactionRow,
} from "@/lib/client-utils";
import { DEMO_ACCOUNTS } from "@/lib/demo-data";
import { useLang } from "@/lib/i18n";
import { useCustomerProfiles } from "@/lib/use-profiles";
import { usePaymentSource } from "@/lib/payment-source";
import { CustomerProfileCard } from "@/components/CustomerProfileCard";
import { PayDuePanel } from "@/components/PayDuePanel";

interface ConsumerPortalProps {
  data: LedgerApiPayload;
  onRefresh: () => Promise<void>;
}

const DISPUTE_REASONS = ["দাম বেশি লেখা হয়েছে", "আইটেম ভুল আছে", "আমি টাকা দিয়ে দিয়েছি"];

export function ConsumerPortal({ data, onRefresh }: ConsumerPortalProps) {
  const { t } = useLang();
  const [selectedConsumerId, setSelectedConsumerId] = useState<string>(
    DEMO_ACCOUNTS.KARIM_ID
  );
  const [busyTxId, setBusyTxId] = useState<string | null>(null);
  const [disputeTxId, setDisputeTxId] = useState<string | null>(null);
  const [expandedTxId, setExpandedTxId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const consumers = data.accounts.filter((a) => a.role === "consumer");
  const activeConsumer =
    consumers.find((c) => c.id === selectedConsumerId) ?? consumers[0];

  const myLedgers = data.ledgers.filter(
    (l) => l.consumer_id === activeConsumer?.id
  );
  const myLedgerIds = new Set(myLedgers.map((l) => l.id));
  const myTxs = data.transactions.filter((t) => myLedgerIds.has(t.ledger_id));

  const pendingTxs = myTxs.filter((t) => t.status === "PENDING_CONFIRM");
  const verifiedTxs = myTxs.filter((t) => t.status === "DUAL_VERIFIED");
  const disputedTxs = myTxs.filter((t) => t.status === "DISPUTED");

  const { confirmedBakiPaisa, pendingBakiPaisa } = computeBalanceSummary(myTxs);
  // Customer profile + ভরসা স্কোর per shop (verified bills + demo payments on this device)
  const allProfiles = useCustomerProfiles(data);
  const { record: recordPayment, serverMode } = usePaymentSource(data);
  const myEntries = allProfiles.filter((e) => e.ledger.consumer_id === activeConsumer?.id);
  const outstandingPaisa = myEntries.reduce((s, e) => s + e.profile.outstandingPaisa, 0);
  const paidSincePaisa = Math.max(0, confirmedBakiPaisa - outstandingPaisa);

  const retailerById = new Map(
    data.accounts.filter((a) => a.role === "retailer").map((a) => [a.id, a])
  );
  const ledgerById = new Map(data.ledgers.map((l) => [l.id, l]));

  async function handleConfirm(tx: TransactionRow) {
    if (!activeConsumer || busyTxId) return;
    setBusyTxId(tx.id);
    setFeedback(null);
    try {
      const res = await fetch("/api/transactions/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tx_id: tx.id,
          demo_consumer_pin: "1234",
          confirmed_by_account_id: activeConsumer.id,
        }),
      });
      const json = await res.json();
      if (!json.ok) {
        setFeedback({ type: "err", text: json.error || "কনফার্ম ব্যর্থ হয়েছে" });
      } else {
        setFeedback({
          type: "ok",
          text: `বিল কনফার্ম হয়েছে (Block #${json.transaction.seq_no} Dual-Verified)!`,
        });
        await onRefresh();
      }
    } catch {
      setFeedback({ type: "err", text: "নেটওয়ার্ক ত্রুটি — আবার চেষ্টা করুন" });
    } finally {
      setBusyTxId(null);
    }
  }

  async function handleDispute(tx: TransactionRow, reason: string) {
    if (!activeConsumer || busyTxId) return;
    setBusyTxId(tx.id);
    setFeedback(null);
    try {
      const res = await fetch("/api/transactions/dispute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tx_id: tx.id,
          demo_consumer_pin: "1234",
          dispute_by_account_id: activeConsumer.id,
          reason,
        }),
      });
      const json = await res.json();
      if (!json.ok) {
        setFeedback({ type: "err", text: json.error || "আপত্তি পাঠানো যায়নি" });
      } else {
        setDisputeTxId(null);
        setFeedback({ type: "ok", text: `আপত্তি জানানো হয়েছে: "${reason}"` });
        await onRefresh();
      }
    } catch {
      setFeedback({ type: "err", text: "নেটওয়ার্ক ত্রুটি — আবার চেষ্টা করুন" });
    } finally {
      setBusyTxId(null);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      {/* Consumer Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="bn-text text-xl font-extrabold text-on-surface">
            {activeConsumer?.display_name || "করিম মিয়া"} •{" "}
            {t("কাস্টমার পোর্টাল", "Customer Portal")}
          </h1>
          <p className="bn-text text-xs text-on-surface-variant">
            {activeConsumer?.phone_masked} •{" "}
            {t(
              "আপনার অনুমোদন ছাড়া কোনো বাকি নিশ্চিত হয় না",
              "No due becomes confirmed without your explicit consent"
            )}
          </p>
        </div>
        <select
          aria-label="Select demo customer"
          value={selectedConsumerId}
          onChange={(e) => setSelectedConsumerId(e.target.value)}
          className="min-h-[44px] px-3 rounded-lg border border-outline bg-surface-lowest text-sm font-semibold bn-text text-on-surface"
        >
          {consumers.map((c) => (
            <option key={c.id} value={c.id}>
              👤 {c.display_name}
            </option>
          ))}
        </select>
      </div>

      {/* Hero Metallic Emerald Wallet Card — Strictly separates Confirmed vs Pending */}
      <div className="bank-card-surface text-vault-ink border border-vault-border rounded-2xl p-6 space-y-4 fintech-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-widest uppercase text-gold-soft">
              BAKIBOI TWO-PARTY PASS
            </p>
            <p className="bn-text text-sm font-semibold text-vault-muted mt-0.5">
              {t("মোট নিশ্চিত বাকি (Confirmed Due)", "Total Confirmed Due")}
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-vault-mid border border-vault-border text-vault-ink text-xs font-bold bn-text">
            {verifiedTxs.length} {t("নিশ্চিত বিল", "Verified Bills")}
          </span>
        </div>

        <div className="flex flex-wrap items-baseline gap-3">
          <p className="taka text-3xl sm:text-4xl font-extrabold text-vault-ink tracking-tight">
            {formatTaka(outstandingPaisa)}
          </p>
          {paidSincePaisa > 0 && (
            <span className="px-3 py-1 rounded-full bg-primary-container text-on-primary-container text-xs sm:text-sm font-bold taka bn-text">
              {formatTaka(paidSincePaisa)} {t("জমা দিয়েছেন", "paid")}
            </span>
          )}
          {pendingBakiPaisa > 0 && (
            <span className="px-3 py-1 rounded-full bg-warning-container text-on-warning-container border border-warning/50 text-xs sm:text-sm font-bold taka">
              + {formatTaka(pendingBakiPaisa)} {t("অপেক্ষমাণ", "Pending")}
            </span>
          )}
        </div>

        <p className="bn-text text-xs text-vault-muted/90 pt-1 border-t border-vault-border/70">
          {t(
            "অপেক্ষমাণ (Pending) বিল আপনি ✅ ঠিক আছে না বলা পর্যন্ত নিশ্চিত বাকিতে যোগ হয় না।",
            "Pending bills are never added to Confirmed Due until you tap Confirm."
          )}
        </p>
      </div>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-xl border p-3.5 text-sm font-semibold bn-text ${
            feedback.type === "ok"
              ? "bg-success-container border-primary text-primary"
              : "bg-error-container border-error text-on-error-container"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Pending Consent Cards */}
      <section className="space-y-3">
        <h2 className="bn-text font-bold text-base text-on-surface flex items-center gap-2">
          <Clock className="w-5 h-5 text-warning" />
          {t(`অপেক্ষমাণ অনুমোদন (${pendingTxs.length})`, `Pending Approval (${pendingTxs.length})`)}
        </h2>

        {pendingTxs.length === 0 ? (
          <div className="bg-surface-lowest border border-outline-variant rounded-xl p-5 text-center">
            <p className="bn-text text-sm text-on-surface-variant">
              কোনো নতুন অপেক্ষমাণ বিল নেই। দোকানদার নতুন বিল পাঠালে এখানে দেখা যাবে।
            </p>
          </div>
        ) : (
          pendingTxs.map((tx) => {
            const items = parseItemsJson(tx.items_canonical_json);
            const ledger = ledgerById.get(tx.ledger_id);
            const shop = ledger ? retailerById.get(ledger.retailer_id) : null;
            const isBusy = busyTxId === tx.id;

            return (
              <div
                key={tx.id}
                className="bg-warning-container border border-warning/50 rounded-xl p-4 sm:p-5 space-y-4 fintech-card"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Store className="w-5 h-5 text-on-warning-container shrink-0" />
                    <div>
                      <p className="bn-text font-bold text-base text-on-warning-container">
                        নতুন বাকি অপেক্ষমাণ — {shop?.shop_name || "রহিম স্টোর, কুমিল্লা"}
                      </p>
                      <p className="text-xs text-on-warning-container">
                        {formatDateBn(tx.created_at_iso)}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-surface-lowest text-on-warning-container text-xs font-bold shrink-0">
                    ⏳ Pending
                  </span>
                </div>

                <div className="bg-surface-lowest rounded-lg border border-outline-variant divide-y divide-outline-variant">
                  {items.map((it, i) => (
                    <div key={i} className="p-3 flex items-start justify-between gap-2">
                      <div>
                        <p className="bn-text font-semibold text-sm text-on-surface">
                          {it.name} ({it.qty})
                        </p>
                        {it.proof_note && (
                          <p className="bn-text text-xs text-on-surface-variant">
                            {it.proof_note}
                          </p>
                        )}
                      </div>
                      <p className="taka font-bold text-sm text-on-surface shrink-0">
                        {formatTaka(it.line_paisa)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2 bg-surface-lowest rounded-lg p-3 text-center border border-outline-variant">
                  <div>
                    <p className="bn-text text-xs text-on-surface-variant">মোট</p>
                    <p className="taka font-bold text-sm">{formatTaka(Number(tx.total_paisa))}</p>
                  </div>
                  <div>
                    <p className="bn-text text-xs text-on-surface-variant">নগদ জমা</p>
                    <p className="taka font-bold text-sm text-primary">
                      {formatTaka(Number(tx.paid_paisa))}
                    </p>
                  </div>
                  <div>
                    <p className="bn-text text-xs text-on-surface-variant">নতুন বাকি</p>
                    <p className="taka font-extrabold text-sm text-on-warning-container">
                      {formatTaka(Number(tx.baki_paisa))}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleConfirm(tx)}
                    className="min-h-[48px] px-4 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-60 text-on-accent font-bold bn-text text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    <span>{isBusy ? "সেভ হচ্ছে..." : "✅ ঠিক আছে"}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      setDisputeTxId((cur) => (cur === tx.id ? null : tx.id))
                    }
                    className="min-h-[48px] px-4 rounded-lg border-2 border-error bg-surface-lowest hover:bg-error-container text-on-error-container disabled:opacity-60 font-bold bn-text text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <XCircle className="w-5 h-5" />
                    <span>❌ ভুল আছে</span>
                  </button>
                </div>

                {disputeTxId === tx.id && (
                  <div className="bg-surface-lowest border border-error/40 rounded-lg p-3 space-y-2">
                    <p className="bn-text text-xs font-semibold text-on-error-container">
                      আপত্তির কারণ বেছে নিন:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {DISPUTE_REASONS.map((reason) => (
                        <button
                          key={reason}
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDispute(tx, reason)}
                          className="min-h-[44px] px-3 rounded-lg bg-error-container text-on-error-container hover:bg-error hover:text-on-primary text-xs font-semibold bn-text cursor-pointer"
                        >
                          {reason}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>

      {/* Pay now (Smart Payment, demo gateway) + own trust profile */}
      {myEntries.map((e) => {
        const shop = e.retailer?.shop_name || e.retailer?.display_name || t("দোকান", "Shop");
        return (
          <div key={e.ledger.id} className="space-y-4">
            {e.profile.outstandingPaisa > 0 && (
              <div className="space-y-2">
                <h2 className="bn-text font-bold text-base text-on-surface">
                  {t(`${shop}-এ টাকা দিন`, `Pay ${shop}`)}
                </h2>
                <PayDuePanel
                  ledgerId={e.ledger.id}
                  shopName={shop}
                  customerName={activeConsumer?.display_name || ""}
                  duePaisa={e.profile.outstandingPaisa}
                  serverMode={serverMode}
                  onPay={async (amountPaisa, method) => {
                    const rec = await recordPayment({
                      ledgerId: e.ledger.id,
                      amountPaisa,
                      method,
                      recordedBy: "consumer",
                    });
                    void onRefresh();
                    return rec;
                  }}
                />
              </div>
            )}
            <CustomerProfileCard
              profile={e.profile}
              name={t(`আমার ভরসা স্কোর • ${shop}`, `My trust score • ${shop}`)}
              subtitle={t(
                "সময়মতো জমা দিলে স্কোর বাড়ে, আর দোকানদার বেশি বাকি দিতে পারেন",
                "Pay on time to raise your score and your credit limit"
              )}
              compact
            />
          </div>
        );
      })}

      {/* Disputed Transactions */}
      {disputedTxs.length > 0 && (
        <section className="space-y-2">
          <h2 className="bn-text font-bold text-sm text-on-error-container flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-error" />
            আপত্তি জানানো বিল ({disputedTxs.length})
          </h2>
          {disputedTxs.map((tx) => (
            <div
              key={tx.id}
              className="bg-error-container border border-error/40 rounded-xl p-4 flex items-center justify-between gap-3"
            >
              <div>
                <p className="bn-text text-sm font-bold text-on-error-container">
                  {tx.dispute_reason || "আপত্তি জানানো হয়েছে"}
                </p>
                <p className="text-xs text-on-surface-variant">{formatDateBn(tx.created_at_iso)}</p>
              </div>
              <p className="taka font-bold text-sm text-on-error-container">
                {formatTaka(Number(tx.baki_paisa))}
              </p>
            </div>
          ))}
        </section>
      )}

      {/* Verified Transaction History */}
      <section className="space-y-3">
        <h2 className="bn-text font-bold text-base text-on-surface flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-primary" />
          নিশ্চিত লেনদেন ইতিহাস ({verifiedTxs.length})
        </h2>

        <div className="space-y-2.5">
          {verifiedTxs.map((tx) => {
            const items = parseItemsJson(tx.items_canonical_json);
            const isOpen = expandedTxId === tx.id;

            return (
              <div
                key={tx.id}
                className="bg-surface-lowest border border-outline-variant rounded-xl p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="bn-text font-bold text-sm text-on-surface">
                      {items.map((i) => i.name).join(", ")}
                    </p>
                    <p className="text-xs text-on-surface-variant">
                      {retailerById.get(ledgerById.get(tx.ledger_id)?.retailer_id ?? "")?.shop_name || "দোকান"} • {formatDateBn(tx.confirmed_at_iso)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="taka font-extrabold text-base text-on-surface">
                      {formatTaka(Number(tx.baki_paisa))}
                    </p>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success-container text-primary text-[11px] font-bold">
                      🔒 Dual-Verified
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setExpandedTxId(isOpen ? null : tx.id)}
                  className="min-h-[44px] w-full flex items-center justify-between text-xs font-semibold text-on-surface-variant hover:text-primary border-t border-outline-variant pt-2 cursor-pointer"
                >
                  <span className="bn-text">বিস্তারিত (HMAC-SHA256 Proof)</span>
                  {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {isOpen && (
                  <div className="bg-surface-low rounded-lg p-3 space-y-1 text-xs font-mono text-on-surface-variant">
                    <p>Block: #{tx.seq_no}</p>
                    <p>prev_hash: {formatShortHash(tx.prev_hash)}</p>
                    <p>record_hmac: {formatShortHash(tx.record_hmac)}</p>
                    <p className="bn-text font-sans text-on-surface pt-1">
                      মোট {formatTaka(Number(tx.total_paisa))} • নগদ{" "}
                      {formatTaka(Number(tx.paid_paisa))} • বাকি{" "}
                      {formatTaka(Number(tx.baki_paisa))}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
