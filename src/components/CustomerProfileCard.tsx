"use client";

import { useState } from "react";
import { Sparkles, ShieldCheck, AlertTriangle, Info } from "lucide-react";
import { formatTaka } from "@/lib/money";
import {
  BAND_LABEL,
  fallbackInsight,
  toBnDigits,
  type CustomerProfile,
} from "@/lib/credit";

interface Props {
  profile: CustomerProfile;
  name: string;
  subtitle?: string;
  /** retailer can change the credit limit; consumer only sees it */
  onLimitChange?: (paisa: number) => void;
  compact?: boolean;
}

const BAND_STYLE = {
  good: { ink: "#0B5F73", soft: "bg-primary-container", text: "text-primary" },
  watch: { ink: "#B45309", soft: "bg-warning-container", text: "text-on-warning-container" },
  risk: { ink: "#B5172B", soft: "bg-khata-soft", text: "text-khata" },
} as const;

/** Half-circle gauge like the design's ভরসা স্কোর screen */
function ScoreGauge({ score, color }: { score: number; color: string }) {
  const r = 70;
  const c = Math.PI * r;
  const dash = (Math.max(0, Math.min(100, score)) / 100) * c;
  return (
    <svg viewBox="0 0 180 100" className="w-44 h-24" aria-hidden="true">
      <path d="M20 90 A70 70 0 0 1 160 90" fill="none" stroke="#EADFE1" strokeWidth="14" strokeLinecap="round" />
      <path
        d="M20 90 A70 70 0 0 1 160 90"
        fill="none"
        stroke={color}
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${c}`}
        style={{ transition: "stroke-dasharray 600ms ease-out" }}
      />
    </svg>
  );
}

export function CustomerProfileCard({ profile: p, name, subtitle, onLimitChange, compact }: Props) {
  const style = BAND_STYLE[p.band];
  const [ai, setAi] = useState<{ summary: string; advice: string; fromAi: boolean } | null>(null);
  const [aiBusy, setAiBusy] = useState(false);

  async function explain() {
    if (aiBusy) return;
    setAiBusy(true);
    try {
      const res = await fetch("/api/credit-insight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          score: p.score,
          band: p.band,
          verifiedBillCount: p.verifiedBillCount,
          creditBillCount: p.creditBillCount,
          partialBillCount: p.partialBillCount,
          paymentCount: p.paymentCount,
          disputedCount: p.disputedCount,
          daysOutstanding: p.daysOutstanding,
          outstandingTaka: p.outstandingPaisa / 100,
          totalPurchaseTaka: p.totalPurchasePaisa / 100,
          totalPaidTaka: p.totalPaidPaisa / 100,
          limitTaka: p.limitPaisa / 100,
        }),
      });
      const json = await res.json();
      if (json.ok) setAi({ summary: json.summary_bn, advice: json.advice_bn, fromAi: true });
      else setAi({ summary: fallbackInsight(p), advice: "", fromAi: false });
    } catch {
      setAi({ summary: fallbackInsight(p), advice: "", fromAi: false });
    } finally {
      setAiBusy(false);
    }
  }

  const stats = [
    { label: "মোট কেনাকাটা", value: formatTaka(p.totalPurchasePaisa) },
    { label: "মোট পরিশোধ", value: formatTaka(p.totalPaidPaisa) },
    { label: "এখন বাকি", value: formatTaka(p.outstandingPaisa), strong: true },
    {
      label: "বাকিতে নিয়েছেন",
      value: `${toBnDigits(p.creditBillCount)} বার`,
    },
    {
      label: "আংশিক পরিশোধ",
      value: `${toBnDigits(p.partialBillCount + p.paymentCount)} বার`,
    },
    {
      label: "কত দিন বাকি",
      value: p.outstandingPaisa > 0 ? `${toBnDigits(p.daysOutstanding)} দিন` : "নেই",
    },
  ];

  return (
    <section className="bg-surface-lowest border border-outline-variant rounded-xl overflow-hidden">
      <div className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center border-b border-outline-variant">
        <div className="relative flex flex-col items-center shrink-0">
          <ScoreGauge score={p.score} color={style.ink} />
          <p
            className="absolute top-7 left-0 right-0 text-center text-4xl font-extrabold taka"
            style={{ color: style.ink }}
            aria-label={`ভরসা স্কোর ${p.score}`}
          >
            {toBnDigits(p.score)}
          </p>
          <span className={`mt-1 px-3 py-1 rounded-full text-xs font-bold bn-text ${style.soft} ${style.text}`}>
            {BAND_LABEL[p.band]}
          </span>
        </div>
        <div className="flex-1 min-w-0 space-y-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              ভরসা স্কোর • Credit Risk Indicator
            </p>
            <h3 className="bn-text text-lg font-extrabold text-on-surface truncate">{name}</h3>
            {subtitle && <p className="bn-text text-xs text-on-surface-variant">{subtitle}</p>}
          </div>
          <ul className="space-y-1.5">
            {p.factors.map((f) => (
              <li key={f.key} className="grid grid-cols-[1fr_96px_44px] items-center gap-2">
                <span className="bn-text text-sm text-on-surface">{f.label}</span>
                <span className="h-2.5 rounded bg-surface-high overflow-hidden">
                  <span
                    className="block h-full rounded"
                    style={{ width: `${(f.got / f.max) * 100}%`, background: style.ink }}
                  />
                </span>
                <span className="text-right text-xs font-bold taka bn-text">
                  {toBnDigits(f.got)}/{toBnDigits(f.max)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <dl className={`grid ${compact ? "grid-cols-3" : "grid-cols-3 sm:grid-cols-6"} gap-px bg-outline-variant`}>
        {stats.map((s) => (
          <div key={s.label} className="bg-surface-lowest px-3 py-2.5">
            <dt className="bn-text text-[11px] text-on-surface-variant">{s.label}</dt>
            <dd className={`bn-text taka text-sm ${s.strong ? "font-extrabold text-khata" : "font-bold text-on-surface"}`}>
              {s.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="p-4 sm:p-5 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor={`limit-${p.ledgerId}`} className="bn-text text-sm font-bold text-on-surface">
            বাকির সীমা
          </label>
          <output htmlFor={`limit-${p.ledgerId}`} className="taka text-lg font-extrabold text-on-surface">
            {formatTaka(p.limitPaisa)}
          </output>
        </div>
        {onLimitChange ? (
          <input
            id={`limit-${p.ledgerId}`}
            type="range"
            min={1000}
            max={20000}
            step={500}
            value={p.limitPaisa / 100}
            onChange={(e) => onLimitChange(Number(e.target.value) * 100)}
            className="w-full h-11 accent-khata cursor-pointer"
          />
        ) : null}
        <p
          aria-live="polite"
          className={`bn-text text-sm font-semibold flex items-center gap-1.5 ${
            p.headroomPaisa >= 0 ? "text-primary" : "text-khata"
          }`}
        >
          {p.headroomPaisa >= 0 ? <ShieldCheck className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          {p.headroomPaisa >= 0
            ? `আরও ${formatTaka(p.headroomPaisa)} বাকি দেওয়া যায়`
            : `সীমার চেয়ে ${formatTaka(-p.headroomPaisa)} বেশি বাকি হয়ে গেছে`}
        </p>

        {p.reasons.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {p.reasons.map((r) => (
              <li key={r} className="bn-text text-xs px-2.5 py-1 rounded-full bg-surface-low text-on-surface-variant">
                {r}
              </li>
            ))}
          </ul>
        )}

        <div className="rounded-lg border border-outline-variant bg-surface-low p-3 space-y-2">
          <button
            type="button"
            onClick={explain}
            disabled={aiBusy}
            className="min-h-[44px] w-full rounded-lg bg-on-surface hover:opacity-90 disabled:opacity-60 text-white text-sm font-bold bn-text inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-accent" />
            {aiBusy ? "Gemini বিশ্লেষণ করছে..." : "AI দিয়ে বুঝিয়ে বলুন (Gemini)"}
          </button>
          {ai && (
            <div aria-live="polite" className="bn-text text-sm text-on-surface space-y-1">
              <p>{ai.summary}</p>
              {ai.advice && <p className="font-semibold">{ai.advice}</p>}
              <p className="text-[11px] text-on-surface-variant flex items-center gap-1">
                <Info className="w-3 h-3" />
                {ai.fromAi
                  ? "স্কোর নিয়ম দিয়ে হিসাব করা; ব্যাখ্যা লিখেছে Gemini (নাম/নম্বর পাঠানো হয়নি)"
                  : "AI এখন পাওয়া যাচ্ছে না, নিয়মভিত্তিক ব্যাখ্যা দেখানো হলো"}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
