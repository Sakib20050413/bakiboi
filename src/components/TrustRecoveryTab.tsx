"use client";

import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  BellRing,
  MessageSquare,
  Copy,
  Check,
  QrCode,
  Link2,
  Wallet,
  CalendarClock,
  ChevronRight,
  Info,
  Users,
} from "lucide-react";
import { formatTaka, takaToPaisa } from "@/lib/money";
import { BAND_LABEL, OVERDUE_DAYS, toBnDigits } from "@/lib/credit";
import { CustomerProfileCard } from "@/components/CustomerProfileCard";
import { useCustomerProfiles, type CustomerEntry } from "@/lib/use-profiles";
import { useLimits, useReminders, type ReminderTone } from "@/lib/local-store";
import { usePaymentSource } from "@/lib/payment-source";
import type { LedgerApiPayload } from "@/lib/client-utils";

interface Props {
  data: LedgerApiPayload;
  shopName: string;
}

const DAY_MS = 86_400_000;
const TONES: { id: ReminderTone; label: string }[] = [
  { id: "soft", label: "নরম" },
  { id: "normal", label: "সোজা" },
  { id: "urgent", label: "জরুরি" },
];

function buildMessage(
  tone: ReminderTone,
  name: string,
  shop: string,
  duePaisa: number,
  days: number,
  link: string | null
): string {
  const amt = formatTaka(duePaisa);
  const first = name.split(" ")[0];
  const body =
    tone === "soft"
      ? `আসসালামু আলাইকুম ${first} ভাই। আপনার খাতায় ${amt} বাকি আছে। সময় করে দোকানে এসে কিছু জমা দিয়ে যাবেন। ধন্যবাদ।`
      : tone === "normal"
        ? `${first} ভাই, আপনার খাতায় ${amt} বাকি আছে। এই সপ্তাহের মধ্যে জমা দিলে উপকার হয়।`
        : `${first} ভাই, ${days > 0 ? `${toBnDigits(days)} দিন ধরে ` : ""}আপনার ${amt} বাকি আছে। মাল কিনতে টাকাটা দরকার। কবে দিতে পারবেন, আজই জানাবেন।`;
  return `${body}${link ? `\nহিসাব দেখুন, টাকা দিন: ${link}` : ""}\n— ${shop}`;
}

export function TrustRecoveryTab({ data, shopName }: Props) {
  const entries = useCustomerProfiles(data);
  const { setLimit } = useLimits();
  const { reminders, setReminder } = useReminders();
  const { payments, record: recordPayment, serverMode } = usePaymentSource(data);

  const withDue = entries.filter((e) => e.profile.outstandingPaisa > 0);
  const defaultId =
    [...withDue].sort((a, b) => a.profile.score - b.profile.score)[0]?.ledger.id ?? entries[0]?.ledger.id;
  // Keep the chosen customer selected even when scores change after a payment
  const [selectedId, setSelectedId] = useState<string | undefined>(defaultId);
  const sel: CustomerEntry | undefined = entries.find((e) => e.ledger.id === (selectedId ?? defaultId));

  const [tone, setTone] = useState<ReminderTone>("soft");
  const [withLink, setWithLink] = useState(true);
  const [copied, setCopied] = useState<"msg" | "link" | null>(null);
  const [cashInput, setCashInput] = useState("");
  const [cashMsg, setCashMsg] = useState<string | null>(null);
  const [repeatDays, setRepeatDays] = useState(7);

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const payLink = sel ? `${origin}/pay/${sel.ledger.id}` : "";
  const customerName = sel?.consumer?.display_name || "কাস্টমার";
  const message = sel
    ? buildMessage(tone, customerName, shopName, sel.profile.outstandingPaisa, sel.profile.daysOutstanding, withLink ? payLink : null)
    : "";

  // ---- Overdue Customer Detection + due reminders => "আজকের কাজ" ----
  const now = Date.now();
  const tasks = useMemo(() => {
    const list: { id: string; ledgerId: string; title: string; detail: string; kind: "overdue" | "limit" | "reminder" }[] = [];
    for (const e of entries) {
      const p = e.profile;
      const n = e.consumer?.display_name || "কাস্টমার";
      const r = reminders[e.ledger.id];
      if (r && new Date(r.nextIso).getTime() <= now && p.outstandingPaisa > 0) {
        list.push({ id: `r-${e.ledger.id}`, ledgerId: e.ledger.id, kind: "reminder", title: `${n}কে আজ রিমাইন্ডার পাঠান`, detail: `অটো-রিমাইন্ডারের দিন এসেছে • বাকি ${formatTaka(p.outstandingPaisa)}` });
      } else if (p.outstandingPaisa > 0 && p.daysOutstanding >= OVERDUE_DAYS) {
        list.push({ id: `o-${e.ledger.id}`, ledgerId: e.ledger.id, kind: "overdue", title: `${n}কে তাগাদা দিন`, detail: `${toBnDigits(p.daysOutstanding)} দিন জমা নেই, বাকি ${formatTaka(p.outstandingPaisa)}` });
      }
      if (p.outstandingPaisa > 0 && p.headroomPaisa < p.limitPaisa * 0.2) {
        list.push({ id: `l-${e.ledger.id}`, ledgerId: e.ledger.id, kind: "limit", title: p.headroomPaisa < 0 ? `${n} সীমা পার করেছেন` : `${n} সীমার কাছাকাছি`, detail: p.headroomPaisa < 0 ? `সীমার চেয়ে ${formatTaka(-p.headroomPaisa)} বেশি` : `আর ${formatTaka(p.headroomPaisa)} বাকি দেওয়া যায়` });
      }
    }
    return list;
  }, [entries, reminders, now]);

  const totalDue = entries.reduce((s, e) => s + e.profile.outstandingPaisa, 0);
  const todayPayments = payments.filter((p) => new Date(p.atIso).toDateString() === new Date().toDateString());
  const todayCollected = todayPayments.reduce((s, p) => s + p.amountPaisa, 0);

  async function copy(text: string, which: "msg" | "link") {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      /* clipboard blocked */
    }
  }

  function markSent() {
    if (!sel) return;
    setReminder({
      ledgerId: sel.ledger.id,
      nextIso: new Date(Date.now() + repeatDays * DAY_MS).toISOString(),
      channel: "sms",
      tone,
      repeatDays,
    });
  }

  async function recordCash() {
    if (!sel) return;
    setCashMsg(null);
    let paisa: number;
    try {
      paisa = takaToPaisa(cashInput);
      if (paisa <= 0) throw new Error();
    } catch {
      setCashMsg("সঠিক টাকার অঙ্ক লিখুন (যেমন 500)");
      return;
    }
    if (paisa > sel.profile.outstandingPaisa) {
      setCashMsg(`বাকির (${formatTaka(sel.profile.outstandingPaisa)}) চেয়ে বেশি জমা নেওয়া যাবে না`);
      return;
    }
    try {
      const rec = await recordPayment({
        ledgerId: sel.ledger.id,
        amountPaisa: paisa,
        method: "cash",
        recordedBy: "retailer",
      });
      setCashInput("");
      setCashMsg(`✅ ${formatTaka(paisa)} হাতে জমা লেখা হলো • রসিদ ${rec.trxId}`);
    } catch (err) {
      setCashMsg(err instanceof Error ? err.message : "জমা লেখা যায়নি");
    }
  }

  const reminder = sel ? reminders[sel.ledger.id] : undefined;

  return (
    <div className="space-y-6">
      {/* Summary strip */}
      <div className="bank-card-surface text-vault-ink rounded-2xl p-5 sm:p-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <p className="bn-text text-xs text-vault-muted">মোট পাওনা</p>
          <p className="taka text-2xl sm:text-3xl font-extrabold">{formatTaka(totalDue)}</p>
        </div>
        <div>
          <p className="bn-text text-xs text-vault-muted">আজ আদায়</p>
          <p className="taka text-2xl sm:text-3xl font-extrabold">{formatTaka(todayCollected)}</p>
        </div>
        <div>
          <p className="bn-text text-xs text-vault-muted">দেরি করছেন</p>
          <p className="taka text-2xl sm:text-3xl font-extrabold">
            {toBnDigits(entries.filter((e) => e.profile.outstandingPaisa > 0 && e.profile.daysOutstanding >= OVERDUE_DAYS).length)} জন
          </p>
        </div>
        <div>
          <p className="bn-text text-xs text-vault-muted">ঝুঁকিপূর্ণ কাস্টমার</p>
          <p className="taka text-2xl sm:text-3xl font-extrabold">
            {toBnDigits(entries.filter((e) => e.profile.band === "risk").length)} জন
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: today's tasks + customer list */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-surface-lowest border border-outline-variant rounded-xl p-5">
            <h2 className="bn-text text-xl font-extrabold text-on-surface">আজ আগে এই কাজগুলো</h2>
            <p className="bn-text text-xs text-on-surface-variant mt-0.5">
              Overdue Customer Detection • নিজে থেকে বের করা
            </p>
            <ul className="mt-3 border-t-2 border-khata">
              {tasks.length === 0 && (
                <li className="bn-text text-sm text-on-surface-variant py-4">আজ জরুরি কোনো কাজ নেই। 🎉</li>
              )}
              {tasks.map((task) => (
                <li key={task.id} className="border-b border-outline-variant">
                  <button
                    type="button"
                    onClick={() => setSelectedId(task.ledgerId)}
                    className="w-full min-h-[72px] flex items-center gap-3 text-left cursor-pointer hover:bg-surface-low px-1"
                  >
                    <span className="w-10 h-10 rounded-full bg-khata-soft text-khata grid place-items-center shrink-0">
                      {task.kind === "limit" ? <Wallet className="w-5 h-5" /> : <BellRing className="w-5 h-5" />}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="bn-text block text-base font-bold text-on-surface">{task.title}</span>
                      <span className="bn-text block text-sm text-on-surface-variant">{task.detail}</span>
                    </span>
                    <ChevronRight className="w-5 h-5 text-khata shrink-0" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-surface-lowest border border-outline-variant rounded-xl p-5">
            <h2 className="bn-text text-lg font-extrabold text-on-surface flex items-center gap-2">
              <Users className="w-5 h-5 text-khata" /> সব কাস্টমার
            </h2>
            <ul className="mt-2">
              {entries.map((e) => {
                const on = sel?.ledger.id === e.ledger.id;
                const color = e.profile.band === "good" ? "text-primary bg-primary-container" : e.profile.band === "watch" ? "text-on-warning-container bg-warning-container" : "text-khata bg-khata-soft";
                return (
                  <li key={e.ledger.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setSelectedId(e.ledger.id)}
                      className={`w-full min-h-[60px] flex items-center gap-3 px-2 rounded-lg text-left cursor-pointer ${on ? "bg-surface-container" : "hover:bg-surface-low"}`}
                    >
                      <span className={`w-11 h-11 rounded-full grid place-items-center text-base font-extrabold shrink-0 ${color}`}>
                        {toBnDigits(e.profile.score)}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="bn-text block font-bold text-on-surface truncate">
                          {e.consumer?.display_name || "কাস্টমার"}
                        </span>
                        <span className="bn-text block text-xs text-on-surface-variant">
                          {BAND_LABEL[e.profile.band]}
                          {e.profile.outstandingPaisa > 0 ? ` • ${toBnDigits(e.profile.daysOutstanding)} দিন` : ""}
                        </span>
                      </span>
                      <span className="taka font-extrabold text-on-surface">{formatTaka(e.profile.outstandingPaisa)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        {/* Right: selected customer */}
        <div className="lg:col-span-7 space-y-6">
          {sel && (
            <>
              <CustomerProfileCard
                profile={sel.profile}
                name={customerName}
                subtitle={`${sel.consumer?.phone_masked ?? ""} • ${toBnDigits(sel.profile.verifiedBillCount)}টি নিশ্চিত বিল`}
                onLimitChange={(paisa) => setLimit(sel.ledger.id, paisa)}
              />

              {/* Automatic Due Recovery */}
              <section className="bg-surface-lowest border border-outline-variant rounded-xl p-5 space-y-4">
                <div>
                  <h2 className="bn-text text-lg font-extrabold text-on-surface flex items-center gap-2">
                    <BellRing className="w-5 h-5 text-khata" /> তাগাদা ও রিমাইন্ডার
                  </h2>
                  <p className="bn-text text-xs text-on-surface-variant">Automatic Due Recovery • SMS / WhatsApp</p>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {TONES.map((tn) => (
                    <button
                      key={tn.id}
                      type="button"
                      aria-pressed={tone === tn.id}
                      onClick={() => setTone(tn.id)}
                      className={`min-h-[48px] rounded-lg border-2 font-bold bn-text cursor-pointer ${
                        tone === tn.id ? "bg-khata border-khata text-white" : "border-outline text-on-surface bg-surface-lowest"
                      }`}
                    >
                      {tn.label}
                    </button>
                  ))}
                </div>
                <div className="rounded-xl bg-khata-soft p-4">
                  <p className="bn-text text-xs text-on-surface-variant mb-2">{customerName} এই মেসেজ পাবেন</p>
                  <p
                    aria-live="polite"
                    className="bn-text bg-white rounded-[4px_16px_16px_16px] p-4 text-[15px] leading-relaxed whitespace-pre-line text-on-surface break-words"
                  >
                    {message}
                  </p>
                </div>
                <label className="flex items-center justify-between gap-3 min-h-[44px] bn-text text-sm font-medium cursor-pointer">
                  মেসেজে টাকা দেওয়ার লিংক দিন
                  <input
                    type="checkbox"
                    checked={withLink}
                    onChange={(e) => setWithLink(e.target.checked)}
                    className="w-6 h-6 accent-khata"
                  />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <a
                    href={`sms:?&body=${encodeURIComponent(message)}`}
                    onClick={markSent}
                    className="min-h-[52px] rounded-[10px] bg-accent hover:bg-accent-hover text-on-accent font-bold bn-text inline-flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-5 h-5" /> এসএমএস পাঠান
                  </a>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(message)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={markSent}
                    className="min-h-[52px] rounded-[10px] bg-[#1F8F4E] hover:bg-[#17773F] text-white font-bold bn-text inline-flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-5 h-5" /> WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => copy(message, "msg")}
                    className="min-h-[52px] rounded-[10px] border-2 border-khata text-khata font-bold bn-text inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {copied === "msg" ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                    {copied === "msg" ? "কপি হয়েছে" : "কপি"}
                  </button>
                </div>

                {/* Auto reminder schedule */}
                <div className="rounded-lg border border-outline-variant p-3 space-y-2">
                  <p className="bn-text text-sm font-bold text-on-surface flex items-center gap-2">
                    <CalendarClock className="w-4 h-4 text-khata" /> অটো-রিমাইন্ডার
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bn-text text-sm text-on-surface-variant">প্রতি</span>
                    {[3, 7, 15].map((d) => (
                      <button
                        key={d}
                        type="button"
                        aria-pressed={repeatDays === d}
                        onClick={() => setRepeatDays(d)}
                        className={`min-h-[40px] px-3 rounded-full text-sm font-bold bn-text cursor-pointer ${
                          repeatDays === d ? "bg-on-surface text-white" : "bg-surface-low text-on-surface"
                        }`}
                      >
                        {toBnDigits(d)} দিন
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        reminder
                          ? setReminder({ ledgerId: sel.ledger.id, remove: true })
                          : setReminder({
                              ledgerId: sel.ledger.id,
                              nextIso: new Date(Date.now() + repeatDays * DAY_MS).toISOString(),
                              channel: "sms",
                              tone,
                              repeatDays,
                            })
                      }
                      className={`min-h-[40px] px-4 rounded-full text-sm font-bold bn-text cursor-pointer ml-auto ${
                        reminder ? "border-2 border-khata text-khata" : "bg-primary text-white"
                      }`}
                    >
                      {reminder ? "বন্ধ করুন" : "চালু করুন"}
                    </button>
                  </div>
                  <p className="bn-text text-xs text-on-surface-variant">
                    {reminder
                      ? `পরবর্তী রিমাইন্ডার: ${new Date(reminder.nextIso).toLocaleDateString("bn-BD", { day: "numeric", month: "long" })} (প্রতি ${toBnDigits(reminder.repeatDays)} দিনে)। দিন এলে "আজকের কাজ"-এ উঠবে।`
                      : "চালু করলে নির্দিষ্ট দিনে \"আজকের কাজ\"-এ রিমাইন্ডার উঠবে।"}
                  </p>
                </div>
              </section>

              {/* Payment link + dynamic QR + cash */}
              <section className="bg-surface-lowest border border-outline-variant rounded-xl p-5 space-y-4">
                <div>
                  <h2 className="bn-text text-lg font-extrabold text-on-surface flex items-center gap-2">
                    <QrCode className="w-5 h-5 text-khata" /> টাকা নেওয়ার লিংক ও QR
                  </h2>
                  <p className="bn-text text-xs text-on-surface-variant">
                    Smart Payment • bKash / Nagad / Rocket / Bank • Instant Ledger Update
                  </p>
                </div>
                {sel.profile.outstandingPaisa > 0 ? (
                  <div className="flex flex-col sm:flex-row gap-4 items-center">
                    <div className="bg-white p-3 rounded-xl border border-outline-variant shrink-0">
                      <QRCodeSVG value={payLink} size={150} />
                    </div>
                    <div className="flex-1 min-w-0 space-y-2 w-full">
                      <p className="bn-text text-sm text-on-surface">
                        কাস্টমার QR স্ক্যান করে বা লিংক খুলে <strong>{formatTaka(sel.profile.outstandingPaisa)}</strong> পর্যন্ত পরিশোধ করতে পারবেন।
                      </p>
                      <div className="flex gap-2">
                        <code className="flex-1 min-w-0 truncate rounded-lg bg-surface-low px-3 py-2.5 text-xs">{payLink}</code>
                        <button
                          type="button"
                          onClick={() => copy(payLink, "link")}
                          aria-label="লিংক কপি করুন"
                          className="min-h-[44px] min-w-[44px] rounded-lg border border-outline grid place-items-center cursor-pointer"
                        >
                          {copied === "link" ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
                        </button>
                      </div>
                      <a
                        href={payLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bn-text text-sm font-bold text-khata underline underline-offset-4 inline-flex items-center gap-1 min-h-[44px]"
                      >
                        লিংক খুলে কাস্টমার যা দেখবেন <ChevronRight className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                ) : (
                  <p className="bn-text text-sm text-primary font-semibold">এই কাস্টমারের কোনো বাকি নেই।</p>
                )}

                {sel.profile.outstandingPaisa > 0 && (
                  <div className="rounded-lg border border-outline-variant p-3 space-y-2">
                    <label htmlFor="cash-input" className="bn-text text-sm font-bold text-on-surface">
                      হাতে জমা নিলেন? (নগদ)
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="cash-input"
                        inputMode="decimal"
                        placeholder="যেমন 500"
                        value={cashInput}
                        onChange={(e) => setCashInput(e.target.value)}
                        className="flex-1 min-w-0 min-h-[48px] px-3 rounded-lg border border-outline bg-surface-lowest text-base"
                      />
                      <button
                        type="button"
                        onClick={recordCash}
                        className="min-h-[48px] px-5 rounded-lg bg-primary hover:bg-primary-hover text-white font-bold bn-text cursor-pointer"
                      >
                        জমা লিখুন
                      </button>
                    </div>
                    {cashMsg && (
                      <p role="status" className="bn-text text-sm font-semibold text-on-surface">
                        {cashMsg}
                      </p>
                    )}
                  </div>
                )}
                <p className="bn-text text-[11px] text-on-surface-variant flex items-start gap-1">
                  <Info className="w-3 h-3 mt-0.5 shrink-0" />
                  {serverMode ? "জমা সার্ভারে HMAC-স্বাক্ষরসহ লেখা হয়, দোকান ও ক্রেতার সব ডিভাইসে সাথে সাথে খাতা ও স্কোর আপডেট হয়। গেটওয়ে ডেমো: আসল টাকা কাটা হয় না।" : "ডেমো মোড: জমা এই ডিভাইসে রেকর্ড হয় এবং সাথে সাথে খাতা ও স্কোর আপডেট হয়। সব ডিভাইসে সিঙ্কের জন্য Supabase-এ 002_payments.sql চালান।"}
                </p>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
