"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Printer, Info } from "lucide-react";
import { formatTaka } from "@/lib/money";
import { toBnDigits, type PaymentMethod, type PaymentRecord } from "@/lib/credit";
import { METHOD_LABEL } from "@/lib/local-store";

interface Props {
  ledgerId: string;
  shopName: string;
  customerName: string;
  /** current outstanding (verified baki minus recorded payments), integer paisa */
  duePaisa: number;
  /** records the payment (server when migration 002 is applied, else this device) */
  onPay: (amountPaisa: number, method: PaymentMethod) => Promise<PaymentRecord>;
  /** true when payments are stored on the server and sync to every device */
  serverMode: boolean;
}

const METHODS: { id: PaymentMethod; color: string }[] = [
  { id: "bkash", color: "#E2136E" },
  { id: "nagad", color: "#EC1C24" },
  { id: "rocket", color: "#8C3494" },
  { id: "bank", color: "#0B5F73" },
];

type Step = "choose" | "verifying" | "done";

export function PayDuePanel({ shopName, customerName, duePaisa, onPay, serverMode }: Props) {
  const half = Math.round(duePaisa / 200) * 100; // round to whole taka
  // ~6 weekly instalments, rounded up to the nearest ৳50 (min ৳100)
  const weekly = Math.min(duePaisa, Math.max(10_000, Math.ceil(duePaisa / 6 / 5_000) * 5_000));
  const plans = [
    { id: "full", name: "পুরোটা", info: "আজই হিসাব শেষ", amt: duePaisa },
    { id: "half", name: "অর্ধেক", info: "বাকিটা পরে দেবেন", amt: half },
    {
      id: "weekly",
      name: "সপ্তাহে সপ্তাহে",
      info: `প্রায় ${toBnDigits(Math.max(1, Math.ceil(duePaisa / Math.max(weekly, 1))))} সপ্তাহে শেষ`,
      amt: weekly,
    },
  ].filter((p) => p.amt > 0);

  const [planId, setPlanId] = useState(plans[0]?.id ?? "full");
  const [method, setMethod] = useState<PaymentMethod>("bkash");
  const [step, setStep] = useState<Step>("choose");
  const [receipt, setReceipt] = useState<PaymentRecord | null>(null);
  const [remainingAfter, setRemainingAfter] = useState(0);
  const [payError, setPayError] = useState<string | null>(null);

  const amount = plans.find((p) => p.id === planId)?.amt ?? 0;

  function pay() {
    if (amount <= 0 || step !== "choose") return;
    setStep("verifying");
    setPayError(null);
    const due = duePaisa;
    // Simulated gateway round-trip + automatic verification, then record the payment
    window.setTimeout(async () => {
      try {
        const rec = await onPay(amount, method);
        setRemainingAfter(Math.max(0, due - rec.amountPaisa));
        setReceipt(rec);
        setStep("done");
      } catch (err) {
        setPayError(err instanceof Error ? err.message : "জমা লেখা যায়নি");
        setStep("choose");
      }
    }, 1200);
  }

  if (duePaisa <= 0 && step !== "done") {
    return (
      <section className="bg-primary-container border border-primary/30 rounded-xl p-5 flex items-center gap-3">
        <CheckCircle2 className="w-6 h-6 text-primary shrink-0" />
        <p className="bn-text font-bold text-on-primary-container">
          {shopName}-এ আপনার কোনো নিশ্চিত বাকি নেই।
        </p>
      </section>
    );
  }

  if (step === "done" && receipt) {
    return (
      <section className="bg-surface-lowest border border-outline-variant rounded-xl p-5 space-y-5 print-card">
        <div className="text-primary">
          <span className="khata-stamp">
            <span className="bn-text text-3xl">জমা হলো</span>
          </span>
        </div>
        <div>
          <h3 className="bn-text text-2xl font-extrabold text-on-surface">
            {formatTaka(receipt.amountPaisa)} জমা হয়েছে
          </h3>
          <p className="bn-text text-base text-on-surface mt-1">
            দোকানের খাতায় লেখা হয়ে গেছে। এখন বাকি <strong className="taka">{formatTaka(remainingAfter)}</strong>।
          </p>
        </div>
        <dl className="rounded-lg border border-dashed border-outline p-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          <dt className="bn-text text-on-surface-variant">দোকান</dt>
          <dd className="bn-text font-semibold text-right">{shopName}</dd>
          <dt className="bn-text text-on-surface-variant">ক্রেতা</dt>
          <dd className="bn-text font-semibold text-right">{customerName}</dd>
          <dt className="bn-text text-on-surface-variant">মাধ্যম</dt>
          <dd className="bn-text font-semibold text-right">{METHOD_LABEL[receipt.method]}</dd>
          <dt className="bn-text text-on-surface-variant">TrxID</dt>
          <dd className="font-mono text-xs font-semibold text-right break-all">{receipt.trxId}</dd>
          <dt className="bn-text text-on-surface-variant">সময়</dt>
          <dd className="bn-text font-semibold text-right">
            {new Date(receipt.atIso).toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short" })}
          </dd>
          <dt className="bn-text text-on-surface-variant">পরিমাণ</dt>
          <dd className="taka font-extrabold text-right">{formatTaka(receipt.amountPaisa)}</dd>
        </dl>
        <p className="bn-text text-[11px] text-on-surface-variant flex items-start gap-1">
          <Info className="w-3 h-3 mt-0.5 shrink-0" />
          {serverMode
            ? "ডেমো গেটওয়ে: আসল টাকা কাটা হয়নি। জমা সার্ভারে HMAC-স্বাক্ষরসহ লেখা হয়েছে, দোকান ও ক্রেতা সব ডিভাইসে দেখবেন।"
            : "ডেমো পেমেন্ট: আসল টাকা কাটা হয়নি। জমা এই ডিভাইসে রেকর্ড হয়েছে। আসল bKash/Nagad merchant API যুক্ত করা পরের ধাপ।"}
        </p>
        <div className="grid grid-cols-2 gap-2 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[48px] rounded-[10px] border-2 border-khata text-khata font-bold bn-text inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> রসিদ প্রিন্ট
          </button>
          <button
            type="button"
            onClick={() => {
              setStep("choose");
              setReceipt(null);
            }}
            className="min-h-[48px] rounded-[10px] bg-accent hover:bg-accent-hover text-on-accent font-bold bn-text cursor-pointer"
          >
            হিসাবে ফিরুন
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-surface-lowest border border-outline-variant rounded-xl p-5 space-y-4">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="bn-text text-xl font-extrabold text-on-surface">আজ কত দিতে চান?</h3>
        <span className="bn-text text-xs text-on-surface-variant">বাকি {formatTaka(duePaisa)}</span>
      </div>

      <div className="space-y-2.5" role="radiogroup" aria-label="পরিমাণ">
        {plans.map((p) => {
          const on = p.id === planId;
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setPlanId(p.id)}
              className={`w-full min-h-[72px] px-4 rounded-xl border-2 flex items-center gap-3 text-left cursor-pointer transition-colors ${
                on ? "border-khata bg-surface-container" : "border-outline-variant bg-surface-lowest hover:bg-surface-low"
              }`}
            >
              <span className="flex-1">
                <span className="bn-text block text-base font-bold text-on-surface">{p.name}</span>
                <span className="bn-text block text-xs text-on-surface-variant">{p.info}</span>
              </span>
              <span className="taka text-xl font-extrabold text-on-surface">{formatTaka(p.amt)}</span>
            </button>
          );
        })}
      </div>

      <div>
        <p className="bn-text text-sm font-semibold text-on-surface mb-2">কীভাবে দেবেন?</p>
        <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="পেমেন্ট মাধ্যম">
          {METHODS.map((m) => {
            const on = m.id === method;
            return (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setMethod(m.id)}
                className={`min-h-[48px] rounded-lg border-2 text-sm font-extrabold bn-text cursor-pointer ${
                  on ? "text-white" : "bg-surface-lowest text-on-surface border-outline-variant"
                }`}
                style={on ? { background: m.color, borderColor: m.color } : undefined}
              >
                {METHOD_LABEL[m.id]}
              </button>
            );
          })}
        </div>
      </div>

      <p className="bn-text text-base text-on-surface">
        আজ দিলে বাকি থাকবে <strong className="taka">{formatTaka(Math.max(0, duePaisa - amount))}</strong>
      </p>

      <button
        type="button"
        onClick={pay}
        disabled={step !== "choose" || amount <= 0}
        className="min-h-[58px] w-full rounded-[10px] bg-accent hover:bg-accent-hover disabled:opacity-70 text-on-accent text-lg font-bold bn-text inline-flex items-center justify-center gap-2 cursor-pointer tactile-press"
      >
        {step === "verifying" ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" /> {METHOD_LABEL[method]} যাচাই হচ্ছে...
          </>
        ) : (
          <>
            {METHOD_LABEL[method]}-এ {formatTaka(amount)} দিন
          </>
        )}
      </button>
      {payError && (
        <p role="alert" className="bn-text text-sm font-semibold text-khata text-center">
          {payError}
        </p>
      )}
      <p className="bn-text text-[11px] text-on-surface-variant text-center">
        ডেমো গেটওয়ে • আসল টাকা কাটা হবে না{serverMode ? " • সব ডিভাইসে সিঙ্ক" : ""}
      </p>
    </section>
  );
}
