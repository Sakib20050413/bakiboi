"use client";

import { useState, useRef, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Camera,
  Mic,
  Square,
  Plus,
  Trash2,
  Send,
  ShieldCheck,
  ShieldAlert,
  BookOpen,
  Search,
  MessageCircle,
  Copy,
  Check,
  FileText,
  Printer,
  Smartphone,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sparkles,
  BarChart3,
  HeartHandshake,
} from "lucide-react";
import { blobToGeminiAudio } from "@/lib/audio-wav";
import {
  formatTaka,
  takaToPaisa,
  computeBillTotals,
  computeBalanceSummary,
  type BillLineItem,
} from "@/lib/money";
import {
  parseItemsJson,
  compressImageFile,
  formatShortHash,
  formatDateBn,
  type LedgerApiPayload,
  type TransactionRow,
} from "@/lib/client-utils";
import { DEMO_ACCOUNTS, DEMO_LEDGERS, DEMO_PRESETS } from "@/lib/demo-data";
import type { BkashScreenResult } from "@/lib/bkash";
import { useLang } from "@/lib/i18n";
import { TrustRecoveryTab } from "@/components/TrustRecoveryTab";

export type RetailerTab = "quick_bill" | "khata" | "trust" | "bkash" | "pdf";

interface RetailerDashboardProps {
  data: LedgerApiPayload;
  activeTab: RetailerTab;
  onTabChange: (tab: RetailerTab) => void;
  onRefresh: () => Promise<void>;
  tamperSimulatedTxId: string | null;
  onToggleTamper: (txId: string | null) => void;
}

interface DraftItem extends BillLineItem {
  id: string;
  thumbUrl?: string;
  needsReview?: boolean;
}

export function RetailerDashboard({
  data,
  activeTab,
  onTabChange,
  onRefresh,
  tamperSimulatedTxId,
  onToggleTamper,
}: RetailerDashboardProps) {
  const { t } = useLang();
  // Tab 1: Quick Bill state
  const [selectedLedgerId, setSelectedLedgerId] = useState<string>(
    DEMO_LEDGERS.KARIM_LEDGER
  );
  const [draftItems, setDraftItems] = useState<DraftItem[]>([]);
  const [paidTakaInput, setPaidTakaInput] = useState<string>("0");
  const [voiceTranscript, setVoiceTranscript] = useState<string>("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordSecs, setRecordSecs] = useState(0);
  const [aiLoading, setAiLoading] = useState<string | null>(null);
  const [billError, setBillError] = useState<string | null>(null);
  const [savingBill, setSavingBill] = useState(false);
  const [createdQr, setCreatedQr] = useState<{
    txId: string;
    confirmUrl: string;
    totalPaisa: number;
    paidPaisa: number;
    bakiPaisa: number;
    customerName: string;
  } | null>(null);

  // Manual quick-add fallback
  const [manualName, setManualName] = useState("");
  const [manualPrice, setManualPrice] = useState("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bkashImgRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Tab 2: Khata, Real Server Tamper Audit & Insights state
  const [searchQuery, setSearchQuery] = useState("");
  const [khataFilter, setKhataFilter] = useState<
    "all" | "14d" | "30d" | "pending" | "disputed"
  >("all");
  const [expandedTxId, setExpandedTxId] = useState<string | null>(null);
  const [tamperLoading, setTamperLoading] = useState(false);
  const [serverTamperProof, setServerTamperProof] = useState<{
    txId: string;
    originalBakiPaisa: number;
    tamperedBakiPaisa: number;
    storedServerHmac: string;
    recomputedServerHmac: string;
    reason: string;
  } | null>(null);
  const [activeInsight, setActiveInsight] = useState<string | null>(null);
  const [tagadaCustomer, setTagadaCustomer] = useState<{
    name: string;
    confirmedPaisa: number;
    overdueDays: number;
  } | null>(null);
  const [tagadaTone, setTagadaTone] = useState<"soft" | "normal" | "urgent">("soft");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Close open dialogs on Escape (WCAG 2.1.2)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (createdQr) setCreatedQr(null);
        if (tagadaCustomer) setTagadaCustomer(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [createdQr, tagadaCustomer]);

  // Tab 3: Simulated bKash Screener state
  const [bkashSender, setBkashSender] = useState("");
  const [bkashSms, setBkashSms] = useState("");
  const [bkashLoading, setBkashLoading] = useState(false);
  const [bkashResult, setBkashResult] = useState<BkashScreenResult | null>(null);
  const [bkashError, setBkashError] = useState<string | null>(null);

  // Tab 4: CMSME PDF state
  const [anonymizePdf, setAnonymizePdf] = useState(true);

  const accountById = new Map(data.accounts.map((a) => [a.id, a]));
  const ledgerById = new Map(data.ledgers.map((l) => [l.id, l]));
  // Signed-in shop's name comes from the ledger data (never hardcoded)
  const shopName =
    accountById.get(DEMO_ACCOUNTS.RETAILER_ID)?.shop_name ||
    data.accounts.find((a) => a.role === "retailer")?.shop_name ||
    "\u0986\u09ae\u09be\u09b0 \u09a6\u09cb\u0995\u09be\u09a8";

  // Aggregate KPIs (100% deterministic from DB — zero hardcoded counts!)
  const allSummary = computeBalanceSummary(data.transactions);
  const overdue30Paisa = data.ledgers
    .filter((l) => l.overdue_days >= 30)
    .reduce((sum, l) => sum + Number(l.confirmed_baki_paisa), 0);

  // Live check if created QR bill has been confirmed by customer on phone!
  const createdQrLiveTx = createdQr
    ? data.transactions.find((t) => t.id === createdQr.txId) ?? null
    : null;

  // Deterministic draft bill calculation
  let draftTotalPaisa = 0;
  let draftPaidPaisa = 0;
  let draftBakiPaisa = 0;
  let draftMathError: string | null = null;
  try {
    draftPaidPaisa = paidTakaInput.trim() ? takaToPaisa(paidTakaInput) : 0;
    const totals = computeBillTotals(draftItems, draftPaidPaisa);
    draftTotalPaisa = totals.totalPaisa;
    draftBakiPaisa = totals.bakiPaisa;
  } catch (e) {
    draftTotalPaisa = draftItems.reduce((s, i) => s + i.line_paisa, 0);
    draftMathError = e instanceof Error ? e.message : "হিসাব যাচাই করুন";
  }

  // --- Tab 1 Handlers ---
  async function handleMrpFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBillError(null);
    setAiLoading("পণ্যের MRP ছবি স্ক্যান হচ্ছে...");
    try {
      const { base64, thumbDataUrl, mimeType } = await compressImageFile(file);
      const res = await fetch("/api/scan-mrp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64, mimeType }),
      });
      const json = await res.json();
      if (!json.ok) {
        setBillError(json.error || "MRP স্ক্যান ব্যর্থ হয়েছে");
      } else {
        setDraftItems((prev) => [
          ...prev,
          {
            ...json.item,
            id: crypto.randomUUID(),
            thumbUrl: thumbDataUrl,
            needsReview: json.needsReview,
          },
        ]);
      }
    } catch {
      setBillError("ছবি প্রসেস করতে সমস্যা হয়েছে — আবার চেষ্টা করুন");
    } finally {
      setAiLoading(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function toggleVoiceRecording() {
    setBillError(null);
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        const { audioBase64, mimeType: finalMime } = await blobToGeminiAudio(
          blob,
          mimeType
        );
        await submitVoiceToApi({
          audioBase64,
          mimeType: finalMime,
        });
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSecs(0);
      recordTimerRef.current = setInterval(() => {
        setRecordSecs((s) => {
          if (s + 1 >= 45) {
            mediaRecorderRef.current?.stop();
            setIsRecording(false);
            if (recordTimerRef.current) clearInterval(recordTimerRef.current);
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      setBillError(
        "মাইক্রোফোন পারমিশন পাওয়া যায়নি — নিচের বাংলা টেক্সট বক্সে লিখে বা Demo Preset ব্যবহার করুন।"
      );
    }
  }

  async function submitVoiceToApi(payload: {
    audioBase64?: string;
    mimeType?: string;
    transcriptText?: string;
  }) {
    setBillError(null);
    setAiLoading("বাংলা ভয়েস থেকে বিল তৈরি হচ্ছে...");
    try {
      const res = await fetch("/api/voice-bill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!json.ok) {
        setBillError(json.error || "ভয়েস পার্স করা যায়নি");
      } else {
        setVoiceTranscript(json.transcript_bn || "");
        const mapped: DraftItem[] = (json.items || []).map((it: BillLineItem) => ({
          ...it,
          id: crypto.randomUUID(),
          needsReview: (it.ai_confidence ?? 1) < 0.85,
        }));
        setDraftItems((prev) => [...prev, ...mapped]);
        if (json.paid_paisa > 0) {
          setPaidTakaInput(String(json.paid_paisa / 100));
        }
        if (json.warning) setBillError(json.warning);
      }
    } catch {
      setBillError("ভয়েস সার্ভারে সমস্যা হয়েছে — টেক্সট লিখে চেষ্টা করুন");
    } finally {
      setAiLoading(null);
    }
  }

  function addPresetMrp() {
    setBillError(null);
    setDraftItems((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: DEMO_PRESETS.MRP_CHIPS.product_name,
        qty: DEMO_PRESETS.MRP_CHIPS.qty,
        unit_paisa: DEMO_PRESETS.MRP_CHIPS.unit_paisa,
        line_paisa: DEMO_PRESETS.MRP_CHIPS.line_paisa,
        proof_type: "MRP_SCAN",
        proof_note: DEMO_PRESETS.MRP_CHIPS.proof_note,
        ai_confidence: DEMO_PRESETS.MRP_CHIPS.ai_confidence,
      },
    ]);
  }

  function addPresetVoice() {
    setBillError(null);
    setVoiceTranscript(DEMO_PRESETS.VOICE_ALU.transcript_bn);
    setDraftItems((prev) => [
      ...prev,
      ...DEMO_PRESETS.VOICE_ALU.items.map((it) => ({
        ...it,
        id: crypto.randomUUID(),
      })),
    ]);
    setPaidTakaInput(String(DEMO_PRESETS.VOICE_ALU.paid_paisa / 100));
  }

  function addManualItem() {
    if (!manualName.trim() || !manualPrice.trim()) return;
    try {
      const p = takaToPaisa(manualPrice);
      setDraftItems((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          name: manualName.trim(),
          qty: "১টি",
          unit_paisa: p,
          line_paisa: p,
          proof_type: "MANUAL",
          proof_note: "দোকানদার এন্ট্রি",
          ai_confidence: 1,
        },
      ]);
      setManualName("");
      setManualPrice("");
      setBillError(null);
    } catch {
      setBillError("সঠিক টাকার অঙ্ক লিখুন (যেমন: 60 বা 60.50)");
    }
  }

  async function handleSaveAndSendBill() {
    if (draftItems.length === 0 || draftMathError || savingBill) return;
    setSavingBill(true);
    setBillError(null);
    try {
      const res = await fetch("/api/transactions/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ledger_id: selectedLedgerId,
          idempotency_key: `bill-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          created_by_account_id: DEMO_ACCOUNTS.RETAILER_ID,
          source_mode: draftItems.some((i) => i.proof_type === "VOICE")
            ? "VOICE"
            : draftItems.some((i) => i.proof_type === "MRP_SCAN")
            ? "MRP_SCAN"
            : "MANUAL",
          items: draftItems.map(({ id: _id, thumbUrl: _t, needsReview: _n, ...rest }) => rest),
          paid_paisa: draftPaidPaisa,
        }),
      });
      const json = await res.json();
      if (!json.ok) {
        setBillError(json.error || "বিল সেভ করা যায়নি");
      } else {
        const ledger = ledgerById.get(selectedLedgerId);
        const customer = ledger ? accountById.get(ledger.consumer_id) : null;
        const origin = typeof window !== "undefined" ? window.location.origin : "";
        setCreatedQr({
          txId: json.transaction.id,
          confirmUrl: `${origin}${json.confirmPath}`,
          totalPaisa: Number(json.transaction.total_paisa),
          paidPaisa: Number(json.transaction.paid_paisa),
          bakiPaisa: Number(json.transaction.baki_paisa),
          customerName: customer?.display_name || "করিম মিয়া",
        });
        setDraftItems([]);
        setPaidTakaInput("0");
        setVoiceTranscript("");
        await onRefresh();
      }
    } catch {
      setBillError("সার্ভার সংযোগে সমস্যা — আবার চেষ্টা করুন");
    } finally {
      setSavingBill(false);
    }
  }

  function updateDraftItemPrice(itemId: string, rawTaka: string) {
    if (!rawTaka.trim()) return;
    try {
      const paisa = takaToPaisa(rawTaka);
      setDraftItems((prev) =>
        prev.map((it) =>
          it.id === itemId
            ? {
                ...it,
                unit_paisa: paisa,
                line_paisa: paisa,
                needsReview: false,
                proof_note: it.proof_note?.includes("দোকানদার সংশোধিত")
                  ? it.proof_note
                  : `${it.proof_note || "AI"} • দোকানদার সংশোধিত`,
              }
            : it
        )
      );
      setBillError(null);
    } catch {
      // ignore partial decimal typing until valid
    }
  }

  async function handleRunServerTamperDemo(tx: TransactionRow) {
    setTamperLoading(true);
    try {
      const alteredBaki = Math.max(200, Math.floor(Number(tx.baki_paisa) / 10));
      const res = await fetch("/api/verify-chain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ledgerId: tx.ledger_id,
          tamperTxId: tx.id,
          tamperedBakiPaisa: alteredBaki,
        }),
      });
      const json = await res.json();
      if (json.ok && json.tamperProof) {
        setServerTamperProof({
          txId: tx.id,
          originalBakiPaisa: Number(json.tamperProof.originalBakiPaisa),
          tamperedBakiPaisa: Number(json.tamperProof.tamperedBakiPaisa),
          storedServerHmac: json.tamperProof.storedServerHmac,
          recomputedServerHmac: json.tamperProof.recomputedServerHmac,
          reason: json.verification?.reason || "HMAC-SHA256 mismatch detected",
        });
        onToggleTamper(tx.id);
      }
    } catch {
      /* network drop: keep the clean chain view */
    } finally {
      setTamperLoading(false);
    }
  }

  async function handleRestoreCleanChain() {
    setTamperLoading(true);
    try {
      await fetch("/api/verify-chain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      setServerTamperProof(null);
      onToggleTamper(null);
      await onRefresh();
    } finally {
      setTamperLoading(false);
    }
  }

  function runDeterministicInsight(kind: "top_due" | "summary") {
    if (kind === "top_due") {
      const sorted = [...data.ledgers].sort(
        (a, b) => Number(b.confirmed_baki_paisa) - Number(a.confirmed_baki_paisa)
      );
      const top = sorted[0];
      if (!top) {
        setActiveInsight("কোনো খাতার তথ্য পাওয়া যায়নি।");
        return;
      }
      const c = accountById.get(top.consumer_id);
      setActiveInsight(
        `সর্বোচ্চ নিশ্চিত বকেয়া: ${c?.display_name || "ক্রেতা"} — ${formatTaka(
          Number(top.confirmed_baki_paisa)
        )} (${top.overdue_days} দিন বকেয়া, ${top.head_seq}টি Dual-Verified ব্লক, Ledger #${top.id.slice(
          -4
        )})।`
      );
    } else {
      const verifiedCount = data.transactions.filter(
        (t) => t.status === "DUAL_VERIFIED"
      ).length;
      const pendingCount = data.transactions.filter(
        (t) => t.status === "PENDING_CONFIRM"
      ).length;
      const disputedCount = data.transactions.filter(
        (t) => t.status === "DISPUTED"
      ).length;
      setActiveInsight(
        `মোট নিশ্চিত বকেয়া: ${formatTaka(
          allSummary.confirmedBakiPaisa
        )} (${verifiedCount}টি Dual-Verified ব্লক) • অপেক্ষমাণ: ${formatTaka(
          allSummary.pendingBakiPaisa
        )} (${pendingCount}টি Pending) • আপত্তি: ${disputedCount}টি Disputed।`
      );
    }
  }

  // --- Tab 2 Helpers ---
  const verifiedTransactions = data.transactions.filter(
    (t) => t.status === "DUAL_VERIFIED"
  );
  const latestVerifiedTx = verifiedTransactions[0] ?? null;

  function buildTagadaMessage(
    name: string,
    confirmedPaisa: number,
    overdueDays: number,
    tone: "soft" | "normal" | "urgent"
  ): string {
    const amt = formatTaka(confirmedPaisa);
    const shopShort = shopName.split(",")[0];
    if (tone === "soft") {
      return `আসসালামু আলাইকুম ${name} ভাই, ${shopShort} থেকে বলছি। আপনার দুজনের নিশ্চিত করা বাকি ${amt} (${overdueDays} দিন)। সুবিধামতো সময়ে পরিশোধ করলে খুব উপকৃত হবো। ধন্যবাদ।`;
    }
    if (tone === "normal") {
      return `আসসালামু আলাইকুম ${name} ভাই, ${shopShort}-এ আপনার নিশ্চিত বকেয়া ${amt} (${overdueDays} দিন হয়েছে)। অনুগ্রহ করে এই সপ্তাহের মধ্যে হিসাবটি পরিশোধ করবেন।`;
    }
    return `সম্মানিত ${name} ভাই, ${shopShort}-এ আপনার নিশ্চিত বকেয়া ${amt} ইতিমধ্যেই ${overdueDays} দিন পার হয়ে গেছে। দোকানের মালামাল তোলার জন্য আগামীকালের মধ্যে টাকাটা খুব জরুরি।`;
  }

  async function copyText(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  }

  // --- Tab 3 Handlers ---
  async function handleRunBkashSms() {
    setBkashError(null);
    setBkashLoading(true);
    try {
      const res = await fetch("/api/verify-bkash", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sender: bkashSender, smsBody: bkashSms }),
      });
      const json = await res.json();
      if (!json.ok) {
        setBkashError(json.error || "যাচাই ব্যর্থ হয়েছে");
      } else {
        setBkashResult(json.result);
      }
    } catch {
      setBkashError("নেটওয়ার্ক ত্রুটি — আবার চেষ্টা করুন");
    } finally {
      setBkashLoading(false);
    }
  }

  async function handleBkashScreenshot(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBkashError(null);
    setBkashLoading(true);
    try {
      const { base64, mimeType } = await compressImageFile(file);
      const res = await fetch("/api/verify-bkash", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64, mimeType }),
      });
      const json = await res.json();
      if (!json.ok) {
        setBkashError(json.error || "স্ক্রিনশট যাচাই করা যায়নি");
      } else {
        setBkashResult(json.result);
      }
    } catch {
      setBkashError("ছবি প্রসেস ব্যর্থ — আবার চেষ্টা করুন");
    } finally {
      setBkashLoading(false);
      if (bkashImgRef.current) bkashImgRef.current.value = "";
    }
  }

  // Filter transactions for Khata tab
  const filteredTxs = data.transactions.filter((tx) => {
    const ledger = ledgerById.get(tx.ledger_id);
    const consumer = ledger ? accountById.get(ledger.consumer_id) : null;
    const matchesSearch =
      !searchQuery.trim() ||
      (consumer?.display_name || "")
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      tx.items_canonical_json.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (khataFilter === "14d") return (ledger?.overdue_days ?? 0) >= 14;
    if (khataFilter === "30d") return (ledger?.overdue_days ?? 0) >= 30;
    if (khataFilter === "pending") return tx.status === "PENDING_CONFIRM";
    if (khataFilter === "disputed") return tx.status === "DISPUTED";
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-10">
      {/* Desktop 4 Horizontal Tabs */}
      <div className="hidden lg:flex items-center gap-2 border-b border-outline-variant pb-3 mb-6 no-print">
        {(
          [
            { id: "quick_bill", label: t("কুইক বিল ও স্ক্যান", "Quick Bill & Capture"), icon: Camera },
            { id: "khata", label: t("কাস্টমার খাতা ও চেইন", "Customer Khata & SMEChain"), icon: BookOpen },
            { id: "trust", label: t("ভরসা ও আদায়", "Trust & Recovery"), icon: HeartHandshake },
            { id: "bkash", label: t("সিমুলেটেড bKash যাচাই", "Simulated bKash Screener"), icon: Smartphone },
            { id: "pdf", label: t("CMSME ব্যাংক PDF", "CMSME Bank PDF"), icon: FileText },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`min-h-[44px] px-4 rounded-lg text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === tab.id
                ? "bg-accent text-on-accent"
                : "bg-surface-lowest border border-outline-variant text-on-surface-variant hover:bg-surface-low"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ==================== TAB: TRUST SCORE & DUE RECOVERY ==================== */}
      {activeTab === "trust" && <TrustRecoveryTab data={data} shopName={shopName} />}

      {/* ==================== TAB 1: QUICK BILL & CAPTURE ==================== */}
      {activeTab === "quick_bill" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-5">
            {/* Capture Action Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Tile A: Product MRP Photo Scan */}
              <div className="bg-surface-lowest border border-outline-variant rounded-xl p-4 space-y-3 fintech-card">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleMrpFileSelected}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={Boolean(aiLoading)}
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[76px] w-full rounded-lg bg-primary-container hover:bg-primary/15 text-on-primary-container p-3 flex items-center gap-3 text-left cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-lg bg-accent text-on-accent flex items-center justify-center shrink-0">
                    <Camera className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm bn-text">
                      {t("পণ্যের MRP ছবি স্ক্যান", "Scan Product MRP")}
                    </p>
                    <p className="bn-text text-xs opacity-90">
                      {t("চিপস/সাবানের প্যাকেটের ছবি তুলুন", "Snap chips, soap, or oil packet MRP")}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={addPresetMrp}
                  className="min-h-[44px] w-full px-3 rounded-lg border border-outline text-xs font-semibold text-on-surface hover:bg-surface-low inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                  <span>Demo Preset: Potato Chips (৳10 MRP)</span>
                </button>
              </div>

              {/* Tile B: Bangla Voice Billing */}
              <div className="bg-surface-lowest border border-outline-variant rounded-xl p-4 space-y-3 fintech-card">
                <button
                  type="button"
                  disabled={Boolean(aiLoading)}
                  onClick={toggleVoiceRecording}
                  className={`min-h-[76px] w-full rounded-lg p-3 flex items-center gap-3 text-left cursor-pointer ${
                    isRecording
                      ? "bg-error text-on-primary"
                      : "bg-surface-low hover:bg-surface-container text-on-surface border border-outline/40"
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 ${
                      isRecording
                        ? "bg-on-primary text-error"
                        : "bg-accent text-on-accent"
                    }`}
                  >
                    {isRecording ? (
                      <Square className="w-5 h-5" />
                    ) : (
                      <Mic className="w-5 h-5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-sm bn-text">
                        {isRecording
                          ? t(`রেকর্ডিং... ${recordSecs}s (থামুন)`, `Recording... ${recordSecs}s (Tap Stop)`)
                          : t("বাংলা ভয়েস বিল", "Bangla Voice Bill")}
                      </p>
                      {isRecording && (
                        <span aria-hidden="true" className="inline-flex items-end gap-0.5 h-3.5">
                          <span className="w-0.5 h-full bg-on-primary rounded-full animate-eq-bar" />
                          <span
                            className="w-0.5 h-full bg-on-primary rounded-full animate-eq-bar"
                            style={{ animationDelay: "160ms" }}
                          />
                          <span
                            className="w-0.5 h-full bg-on-primary rounded-full animate-eq-bar"
                            style={{ animationDelay: "320ms" }}
                          />
                        </span>
                      )}
                    </div>
                    <p className="bn-text text-xs opacity-90">
                      {t(
                        'বলুন: "আলু ১ কেজি ৬০ টাকা, নগদ ৫০"',
                        'Speak: "Alu 1 kg 60 taka, paid 50"'
                      )}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={addPresetVoice}
                  className="min-h-[44px] w-full px-3 rounded-lg border border-outline text-xs font-semibold text-on-surface hover:bg-surface-low inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                  <span>Demo Preset: আলু ১ কেজি ৳60 + নগদ ৳50</span>
                </button>
              </div>
            </div>

            {/* Editable Bangla Voice Transcript Bar (Fallback + Live Edit) */}
            <div className="bg-surface-lowest border border-outline-variant rounded-xl p-4 space-y-2">
              <label
                htmlFor="voice-transcript-input"
                className="bn-text text-xs font-bold text-on-surface-variant block"
              >
                {t(
                  "বাংলা ভয়েস / টেক্সট এডিট (ছবি ও ভয়েস Google Gemini-তে process হয় • সর্বোচ্চ ৪৫ সেকেন্ড)",
                  "Bangla Voice / Text Edit (Media processed via Google Gemini • max 45s)"
                )}
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="voice-transcript-input"
                  type="text"
                  value={voiceTranscript}
                  onChange={(e) => setVoiceTranscript(e.target.value)}
                  placeholder={t(
                    "যেমন: আলু ১ কেজি ৬০ টাকা, নগদ ৫০ দিয়েছে",
                    "e.g. Potatoes 1 kg 60 taka, paid 50"
                  )}
                  className="min-h-[44px] flex-1 px-3 rounded-lg border border-outline bg-surface-lowest text-sm bn-text text-on-surface"
                />
                <button
                  type="button"
                  disabled={!voiceTranscript.trim() || Boolean(aiLoading)}
                  onClick={() => submitVoiceToApi({ transcriptText: voiceTranscript })}
                  className="min-h-[44px] px-4 rounded-lg bg-accent hover:bg-accent-hover text-on-accent disabled:bg-surface-container disabled:hover:bg-surface-container disabled:text-on-surface-variant disabled:border disabled:border-outline-variant disabled:cursor-not-allowed text-[13px] font-bold bn-text cursor-pointer"
                >
                  {t("AI দিয়ে বিল বানান", "Build Bill with AI")}
                </button>
              </div>
            </div>

            {aiLoading && (
              <div
                role="status"
                aria-live="polite"
                className="bg-primary-container border border-primary/30 rounded-xl p-4 text-sm font-semibold text-on-primary-container bn-text animate-pulse"
              >
                ⏳ {aiLoading}
              </div>
            )}

            {billError && (
              <div
                role="alert"
                aria-live="assertive"
                className="bg-error-container border border-error rounded-xl p-3.5 flex items-start gap-2.5"
              >
                <AlertTriangle className="w-5 h-5 text-error shrink-0 mt-0.5" />
                <p className="bn-text text-sm font-semibold text-on-error-container">
                  {billError}
                </p>
              </div>
            )}

            {/* Instant Itemized Bill Editor Card */}
            <div className="bg-surface-lowest border border-outline-variant rounded-xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="bn-text font-bold text-base text-on-surface">
                  নতুন আইটেমাইজড বিল
                </h2>
                <select
                  aria-label="Customer ledger selector"
                  value={selectedLedgerId}
                  onChange={(e) => setSelectedLedgerId(e.target.value)}
                  className="min-h-[44px] w-full sm:w-auto px-3 rounded-lg border border-outline bg-surface-lowest text-sm font-bold bn-text text-on-surface"
                >
                  {data.ledgers.map((l) => {
                    const c = accountById.get(l.consumer_id);
                    return (
                      <option key={l.id} value={l.id}>
                        👤 {c?.display_name || "ক্রেতা"} (নিশ্চিত বাকি:{" "}
                        {formatTaka(Number(l.confirmed_baki_paisa))})
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Draft Items List */}
              {draftItems.length === 0 ? (
                <div className="bg-surface-low rounded-lg p-5 text-center space-y-1">
                  <p className="bn-text text-sm font-semibold text-on-surface-variant">
                    এখনো কোনো পণ্য যোগ করা হয়নি
                  </p>
                  <p className="bn-text text-xs text-on-surface-variant">
                    উপরে MRP ছবি তুলুন, বাংলায় বলুন, বা নিচে দ্রুত যোগ করুন।
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-outline-variant border border-outline-variant rounded-lg overflow-hidden">
                  {draftItems.map((item) => (
                    <div
                      key={item.id}
                      className={`p-3 flex items-center justify-between gap-3 ${
                        item.needsReview ? "bg-warning-container" : "bg-surface-lowest"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {item.thumbUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.thumbUrl}
                            alt={item.name}
                            className="w-11 h-11 rounded-md object-cover border border-outline-variant shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="bn-text font-bold text-sm text-on-surface truncate">
                            {item.name} ({item.qty})
                          </p>
                          <p className="bn-text text-xs text-on-surface-variant truncate">
                            {item.proof_note}
                          </p>
                          {item.needsReview && (
                            <span className="inline-block mt-1 px-2 py-0.5 rounded bg-surface-lowest text-on-warning-container text-[11px] font-bold">
                              ⚠️ কম কনফিডেন্স — দাম যাচাই করুন
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          type="number"
                          inputMode="decimal"
                          min="0"
                          aria-label={`${item.name} এর দাম (টাকা)`}
                          defaultValue={item.line_paisa / 100}
                          onBlur={(e) => updateDraftItemPrice(item.id, e.target.value)}
                          onChange={(e) => updateDraftItemPrice(item.id, e.target.value)}
                          className="min-h-[44px] w-20 px-2 rounded-lg border border-outline bg-surface-lowest taka font-extrabold text-sm text-right text-on-surface"
                        />
                        <button
                          type="button"
                          aria-label="Remove item"
                          onClick={() =>
                            setDraftItems((prev) =>
                              prev.filter((x) => x.id !== item.id)
                            )
                          }
                          className="min-h-[44px] min-w-[44px] rounded-lg text-error hover:bg-error-container flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Quick Manual Add Row */}
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  aria-label="ম্যানুয়াল পণ্যের নাম"
                  placeholder="ম্যানুয়াল পণ্যের নাম (যেমন: সাবান)"
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  className="min-h-[44px] flex-1 px-3 rounded-lg border border-outline text-sm bn-text"
                />
                <input
                  type="number"
                  inputMode="decimal"
                  aria-label="ম্যানুয়াল পণ্যের দাম টাকায়"
                  placeholder="দাম (৳)"
                  value={manualPrice}
                  onChange={(e) => setManualPrice(e.target.value)}
                  className="min-h-[44px] sm:w-28 px-3 rounded-lg border border-outline text-sm taka"
                />
                <button
                  type="button"
                  onClick={addManualItem}
                  className="min-h-[44px] px-4 rounded-lg border border-outline bg-surface-low hover:bg-surface-container text-sm font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> যোগ
                </button>
              </div>

              {/* Deterministic Total / Paid / Baki Well */}
              <div className="grid grid-cols-3 gap-3 bg-surface-low rounded-xl p-3.5">
                <div>
                  <p className="bn-text text-xs font-semibold text-on-surface-variant">
                    মোট বিল
                  </p>
                  <p className="taka font-extrabold text-lg text-on-surface">
                    {formatTaka(draftTotalPaisa)}
                  </p>
                </div>
                <div>
                  <label
                    htmlFor="paid-taka-input"
                    className="bn-text text-xs font-semibold text-on-surface-variant block"
                  >
                    নগদ জমা (৳)
                  </label>
                  <input
                    id="paid-taka-input"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    value={paidTakaInput}
                    onChange={(e) => setPaidTakaInput(e.target.value)}
                    className="min-h-[44px] w-full mt-0.5 px-2.5 rounded-lg border border-outline bg-surface-lowest font-bold text-primary taka text-sm"
                  />
                </div>
                <div>
                  <p className="bn-text text-xs font-semibold text-on-surface-variant">
                    নতুন বাকি
                  </p>
                  <p className="taka font-extrabold text-lg text-on-warning-container">
                    {formatTaka(draftBakiPaisa)}
                  </p>
                </div>
              </div>

              {draftMathError && (
                <p className="bn-text text-xs font-bold text-on-error-container bg-error-container rounded-lg p-2.5">
                  ⚠️ {draftMathError}
                </p>
              )}

              <button
                type="button"
                disabled={draftItems.length === 0 || Boolean(draftMathError) || savingBill}
                onClick={handleSaveAndSendBill}
                className="min-h-[48px] w-full rounded-lg bg-accent hover:bg-accent-hover text-on-accent disabled:bg-surface-container disabled:hover:bg-surface-container disabled:text-on-surface-variant disabled:border disabled:border-outline-variant disabled:cursor-not-allowed font-bold bn-text text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>
                  {savingBill
                    ? t("সার্ভারে সেভ হচ্ছে...", "Saving to server...")
                    : t(
                        "বিল সেভ ও ক্রেতাকে পাঠান (Save & Show QR)",
                        "Save & Send to Buyer (Show QR)"
                      )}
                </span>
              </button>
            </div>
          </div>

          {/* Desktop Right Sidebar ONLY — Never crammed onto Mobile Quick Bill! */}
          <aside className="hidden lg:block lg:col-span-4 space-y-4">
            <div className="bank-card-surface text-vault-ink border border-vault-border rounded-2xl p-5 space-y-1.5 fintech-card">
              <p className="font-mono text-[10px] font-bold tracking-widest uppercase text-gold-soft">
                VERIFIED LEDGER TOTAL
              </p>
              <p className="bn-text text-xs font-semibold text-vault-muted">
                {t("নিশ্চিত বকেয়া (Confirmed Baki)", "Confirmed Baki Due")}
              </p>
              <p className="taka text-3xl font-extrabold text-vault-ink tracking-tight">
                {formatTaka(allSummary.confirmedBakiPaisa)}
              </p>
              {allSummary.pendingBakiPaisa > 0 && (
                <p className="inline-block px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container text-xs font-bold taka mt-1">
                  + {formatTaka(allSummary.pendingBakiPaisa)} Pending Consent
                </p>
              )}
            </div>

            <div className="bg-error-container border border-error/30 rounded-xl p-4 space-y-1">
              <p className="text-xs font-semibold text-on-error-container">
                Overdue 30+ Days (৩০+ দিন বকেয়া)
              </p>
              <p className="taka text-2xl font-extrabold text-on-error-container">
                {formatTaka(overdue30Paisa)}
              </p>
            </div>

            <div className="bg-success-container border border-primary/30 rounded-xl p-4 space-y-1">
              <p className="text-xs font-semibold text-primary">
                Dual-Verified HMAC Blocks
              </p>
              <p className="taka text-2xl font-extrabold text-primary">
                {data.chainSummary.totalVerifiedBlocks} /{" "}
                {data.chainSummary.totalTransactions}
              </p>
              <p className="text-xs text-primary">
                {tamperSimulatedTxId
                  ? "⚠️ Server HMAC Mismatch (RED)"
                  : data.chainSummary.allValid
                  ? "✅ All Blocks Verified from GENESIS"
                  : "⚠️ Chain Alert"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onTabChange("khata")}
              className="min-h-[44px] w-full px-4 rounded-lg border border-outline bg-surface-lowest hover:bg-surface-low text-sm font-bold text-on-surface flex items-center justify-between cursor-pointer"
            >
              <span className="bn-text">🔒 খাতা ও চুরি করে দেখুন ডেমো</span>
              <BookOpen className="w-4 h-4 text-primary" />
            </button>
          </aside>
        </div>
      )}

      {/* ==================== TAB 2: CUSTOMER KHATA & SMECHAIN AUDIT ==================== */}
      {activeTab === "khata" && (
        <div className="space-y-5">
          {/* Live Chain Integrity & Simulate Tamper Banner */}
          <div
            className={`rounded-xl border p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
              tamperSimulatedTxId
                ? "bg-error-container border-2 border-error"
                : "bg-success-container border border-primary/40"
            }`}
          >
            <div className="flex items-start gap-3">
              {tamperSimulatedTxId ? (
                <ShieldAlert className="w-7 h-7 text-error shrink-0 mt-0.5" />
              ) : (
                <ShieldCheck className="w-7 h-7 text-primary shrink-0 mt-0.5" />
              )}
              <div>
                <h2
                  className={`bn-text font-extrabold text-base ${
                    tamperSimulatedTxId ? "text-on-error-container" : "text-primary"
                  }`}
                >
                  {tamperSimulatedTxId
                    ? "🚨 SERVER TAMPER DETECTED! হ্যাশ চেইন ভেঙে গেছে (RED & TORN)"
                    : `🔒 SMEChain Verified (${data.chainSummary.totalVerifiedBlocks} Dual-Verified Blocks)`}
                </h2>
                <p
                  className={`bn-text text-xs sm:text-sm ${
                    tamperSimulatedTxId
                      ? "text-on-error-container"
                      : "text-on-primary-container"
                  }`}
                >
                  {tamperSimulatedTxId
                    ? serverTamperProof?.reason ||
                      "সার্ভার /api/verify-chain ইন-মেমোরি টেম্পারড ব্লকে HMAC-SHA256 অমিল পেয়েছে!"
                    : "Server-Authenticated, Tamper-Evident HMAC-SHA256 Hash Chain (Anchored at GENESIS)"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              {tamperSimulatedTxId ? (
                <button
                  type="button"
                  disabled={tamperLoading}
                  onClick={handleRestoreCleanChain}
                  className="min-h-[44px] px-4 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-60 text-on-accent text-xs sm:text-sm font-bold bn-text inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{tamperLoading ? "যাচাই হচ্ছে..." : "Restore Clean Chain"}</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!latestVerifiedTx || tamperLoading}
                  onClick={() =>
                    latestVerifiedTx && handleRunServerTamperDemo(latestVerifiedTx)
                  }
                  className="min-h-[44px] px-4 rounded-lg bg-error hover:bg-on-error-container disabled:opacity-50 text-on-primary text-xs sm:text-sm font-bold bn-text inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ShieldAlert className="w-4 h-4" />
                  <span>
                    {tamperLoading
                      ? "সার্ভার HMAC যাচাই হচ্ছে..."
                      : "DEMO: টেম্পার পরীক্ষা করুন (Simulate Tamper)"}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* 2 Deterministic Bangla Financial Insight Chips (Pure DB Math, Zero Hallucination) */}
          <div className="bg-surface-lowest border border-outline-variant rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-on-surface-variant">
              <BarChart3 className="w-4 h-4 text-primary" />
              <span className="bn-text">তাৎক্ষণিক বাংলা হিসাব (১০০% ডাটাবেস কোয়েরি — কোনো AI অনুমান নয়)</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => runDeterministicInsight("top_due")}
                className="min-h-[44px] px-3.5 rounded-lg bg-primary-container text-on-primary-container hover:bg-primary/20 text-xs font-bold bn-text cursor-pointer"
              >
                গত ৩ মাসে কার কাছে সবচেয়ে বেশি বাকি?
              </button>
              <button
                type="button"
                onClick={() => runDeterministicInsight("summary")}
                className="min-h-[44px] px-3.5 rounded-lg border border-outline bg-surface-low hover:bg-surface-container text-on-surface text-xs font-bold bn-text cursor-pointer"
              >
                মোট নিশ্চিত বকেয়া ও অপেক্ষমাণ হিসাব কত?
              </button>
            </div>
            {activeInsight && (
              <div
                role="status"
                aria-live="polite"
                className="bg-surface-low border border-outline-variant rounded-lg p-3 text-xs sm:text-sm font-semibold bn-text text-on-surface"
              >
                📊 {activeInsight}
              </div>
            )}
          </div>

          {/* Search & Filter Pills */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label="ক্রেতার নাম বা পণ্য খুঁজুন"
                placeholder="ক্রেতার নাম বা পণ্য খুঁজুন..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="min-h-[44px] w-full pl-9 pr-3 rounded-lg border border-outline bg-surface-lowest text-sm bn-text"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "14d", label: "14+ Days" },
                  { id: "30d", label: "30+ Days Overdue" },
                  { id: "pending", label: "Pending" },
                  { id: "disputed", label: "Disputed" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={khataFilter === f.id}
                  onClick={() => setKhataFilter(f.id)}
                  className={`min-h-[44px] px-3 rounded-full text-xs font-bold cursor-pointer ${
                    khataFilter === f.id
                      ? "bg-accent text-on-accent"
                      : "bg-surface-lowest border border-outline text-on-surface"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Customer Summary Cards with Tagada Action */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {data.ledgers.map((l) => {
              const c = accountById.get(l.consumer_id);
              const pendingForLedger = data.transactions
                .filter((t) => t.ledger_id === l.id && t.status === "PENDING_CONFIRM")
                .reduce((s, t) => s + Number(t.baki_paisa), 0);

              return (
                <div
                  key={l.id}
                  className="bg-surface-lowest border border-outline-variant rounded-xl p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="bn-text font-bold text-sm text-on-surface">
                      {c?.display_name}
                    </p>
                    {l.overdue_days >= 30 && (
                      <span className="px-2 py-0.5 rounded-full bg-error-container text-on-error-container text-[11px] font-bold">
                        {l.overdue_days}d Overdue
                      </span>
                    )}
                  </div>
                  <p className="taka font-extrabold text-xl text-on-surface">
                    {formatTaka(Number(l.confirmed_baki_paisa))}
                  </p>
                  {pendingForLedger > 0 && (
                    <p className="taka text-xs font-bold text-on-warning-container">
                      + {formatTaka(pendingForLedger)} Pending
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setTagadaCustomer({
                        name: c?.display_name || "ক্রেতা",
                        confirmedPaisa: Number(l.confirmed_baki_paisa),
                        overdueDays: l.overdue_days,
                      })
                    }
                    className="min-h-[44px] w-full rounded-lg border border-outline bg-surface-low hover:bg-surface-container text-xs font-bold bn-text inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-primary" />
                    <span>তাগাদা পাঠান (3-Tone)</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Transaction Ledger Rows */}
          <div className="space-y-3">
            {filteredTxs.map((tx: TransactionRow) => {
              const ledger = ledgerById.get(tx.ledger_id);
              const consumer = ledger ? accountById.get(ledger.consumer_id) : null;
              const items = parseItemsJson(tx.items_canonical_json);
              const isTampered = tamperSimulatedTxId === tx.id;
              const isOpen = expandedTxId === tx.id;
              const tamperedDisplayBaki = Math.max(200, Math.floor(Number(tx.baki_paisa) / 10));

              return (
                <div
                  key={tx.id}
                  className={`rounded-xl border p-4 space-y-2.5 ${
                    isTampered
                      ? "bg-error-container border-2 border-dashed border-error"
                      : "bg-surface-lowest border-outline-variant"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="bn-text font-bold text-sm text-on-surface">
                          {consumer?.display_name || "করিম মিয়া"}
                        </p>
                        {tx.seq_no && (
                          <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-surface-low text-on-surface-variant">
                            Block #{tx.seq_no}
                          </span>
                        )}
                        {isTampered ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-error text-on-primary text-xs font-bold">
                            🚨 BROKEN HMAC
                          </span>
                        ) : tx.status === "DUAL_VERIFIED" ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-success-container text-primary text-xs font-bold">
                            🔒 Dual-Verified
                          </span>
                        ) : tx.status === "DISPUTED" ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container text-xs font-bold">
                            ⚠️ Disputed
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container text-xs font-bold">
                            ⏳ Pending Confirm
                          </span>
                        )}
                      </div>
                      <p className="bn-text text-xs text-on-surface-variant mt-0.5">
                        {items.map((i) => `${i.name} (${i.qty})`).join(" • ")} •{" "}
                        {formatDateBn(tx.confirmed_at_iso || tx.created_at_iso)}
                      </p>
                    </div>

                    <div className="text-left sm:text-right shrink-0">
                      {isTampered ? (
                        <div>
                          <p className="taka text-xs line-through text-on-surface-variant">
                            সিল করা বাকি: {formatTaka(Number(tx.baki_paisa))}
                          </p>
                          <p className="taka text-base font-extrabold text-error">
                            বদলানো হয়েছে: {formatTaka(tamperedDisplayBaki)}
                          </p>
                        </div>
                      ) : (
                        <p className="taka text-base font-extrabold text-on-surface">
                          বাকি: {formatTaka(Number(tx.baki_paisa))}
                        </p>
                      )}
                      <p className="taka text-xs text-on-surface-variant">
                        মোট {formatTaka(Number(tx.total_paisa))} | জমা{" "}
                        {formatTaka(Number(tx.paid_paisa))}
                      </p>
                    </div>
                  </div>

                  {isTampered && (
                    <div className="bg-surface-lowest border border-error rounded-lg p-3 text-xs font-semibold text-on-error-container space-y-1">
                      <p className="bn-text">
                        ❌ Block #{tx.seq_no} Broken (Server `/api/verify-chain`): Expected{" "}
                        <strong>
                          {formatTaka(
                            serverTamperProof?.originalBakiPaisa ?? Number(tx.baki_paisa)
                          )}
                        </strong>
                        , Found{" "}
                        <strong>
                          {formatTaka(
                            serverTamperProof?.tamperedBakiPaisa ?? tamperedDisplayBaki
                          )}
                        </strong>
                      </p>
                      {serverTamperProof && (
                        <p className="font-mono text-[11px] break-all">
                          Stored HMAC: {formatShortHash(serverTamperProof.storedServerHmac)} ≠ Recomputed:{" "}
                          {formatShortHash(serverTamperProof.recomputedServerHmac)}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant pt-2">
                    <button
                      type="button"
                      onClick={() => setExpandedTxId(isOpen ? null : tx.id)}
                      className="min-h-[44px] px-2 text-xs font-semibold text-on-surface-variant hover:text-primary inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span className="bn-text">বিস্তারিত (Verify Proof)</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    {tx.status === "PENDING_CONFIRM" && (
                      <span className="px-3 py-1.5 rounded-lg bg-warning-container text-on-warning-container text-xs font-bold bn-text">
                        ⏳ ক্রেতা পোর্টাল / QR কনফার্মেশন অপেক্ষমাণ
                      </span>
                    )}
                  </div>

                  {isOpen && (
                    <div className="bg-surface-low rounded-lg p-3 font-mono text-xs text-on-surface-variant space-y-1">
                      <p>prev_hash: {formatShortHash(tx.prev_hash)}</p>
                      <p>record_hmac: {formatShortHash(tx.record_hmac)}</p>
                      <p>confirmed_at_iso: {tx.confirmed_at_iso || "PENDING"}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: SIMULATED BKASH/NAGAD PROOF SCREENER ==================== */}
      {activeTab === "bkash" && (
        <div className="max-w-3xl mx-auto space-y-5">
          <div className="bg-warning-container border border-warning/40 rounded-xl p-4">
            <h2 className="bn-text font-bold text-base text-on-warning-container">
              Simulated bKash / Nagad Proof Screener (AI-সহায়তাপ্রাপ্ত)
            </h2>
            <p className="bn-text text-xs text-on-warning-container mt-1">
              সতর্কতা: এটি ফরম্যাট ও প্রেরক যাচাইয়ের সিমুলেটেড স্ক্রিনার। টাকা নিশ্চিত হতে সবসময় নিজের অফিসিয়াল bKash/Nagad অ্যাপে ব্যালেন্স দেখুন।
            </p>
          </div>

          <div className="bg-surface-lowest border border-outline-variant rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setBkashSender(DEMO_PRESETS.BKASH_FAKE_SMS.sender);
                  setBkashSms(DEMO_PRESETS.BKASH_FAKE_SMS.body);
                }}
                className="min-h-[44px] px-3 rounded-lg bg-error-container text-on-error-container text-xs font-bold cursor-pointer"
              >
                Preset 1: Fake Personal-Number SMS
              </button>
              <button
                type="button"
                onClick={() => {
                  setBkashSender(DEMO_PRESETS.BKASH_GENUINE_FORMAT_SMS.sender);
                  setBkashSms(DEMO_PRESETS.BKASH_GENUINE_FORMAT_SMS.body);
                }}
                className="min-h-[44px] px-3 rounded-lg bg-primary-container text-on-primary-container text-xs font-bold cursor-pointer"
              >
                Preset 2: Genuine bKash Format SMS
              </button>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="bkash-sender-input"
                className="bn-text block text-xs font-bold text-on-surface"
              >
                প্রেরকের নাম বা নম্বর (Sender ID — যেমন bKash, NAGAD বা 017xx)
              </label>
              <input
                id="bkash-sender-input"
                type="text"
                value={bkashSender}
                onChange={(e) => setBkashSender(e.target.value)}
                placeholder="bKash বা 017XXXXXXXX"
                className="min-h-[44px] w-full px-3 rounded-lg border border-outline text-sm"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="bkash-sms-textarea"
                className="bn-text block text-xs font-bold text-on-surface"
              >
                SMS টেক্সট পেস্ট করুন
              </label>
              <textarea
                id="bkash-sms-textarea"
                rows={3}
                value={bkashSms}
                onChange={(e) => setBkashSms(e.target.value)}
                placeholder="You have received Tk 500.00 from 018... TrxID..."
                className="w-full p-3 rounded-lg border border-outline text-sm"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={bkashLoading || !bkashSms.trim()}
                onClick={handleRunBkashSms}
                className="min-h-[48px] flex-1 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-50 text-on-accent font-bold bn-text text-sm cursor-pointer"
              >
                {bkashLoading ? "যাচাই হচ্ছে..." : "SMS যাচাই করুন"}
              </button>
              <input
                ref={bkashImgRef}
                type="file"
                accept="image/*"
                onChange={handleBkashScreenshot}
                className="hidden"
              />
              <button
                type="button"
                disabled={bkashLoading}
                onClick={() => bkashImgRef.current?.click()}
                className="min-h-[48px] px-4 rounded-lg border border-outline bg-surface-low hover:bg-surface-container font-bold bn-text text-sm cursor-pointer"
              >
                📷 স্ক্রিনশট আপলোড করুন
              </button>
            </div>

            {bkashError && (
              <p className="text-xs font-bold text-on-error-container bg-error-container rounded-lg p-3">
                {bkashError}
              </p>
            )}

            {bkashResult && (
              <div
                className={`rounded-xl border p-4 space-y-3 ${
                  bkashResult.verdict === "SUSPICIOUS"
                    ? "bg-error-container border-error"
                    : bkashResult.verdict === "FORMAT_CONSISTENT"
                    ? "bg-success-container border-primary"
                    : "bg-warning-container border-warning"
                }`}
              >
                <p
                  className={`bn-text font-extrabold text-sm ${
                    bkashResult.verdict === "SUSPICIOUS"
                      ? "text-on-error-container"
                      : bkashResult.verdict === "FORMAT_CONSISTENT"
                      ? "text-primary"
                      : "text-on-warning-container"
                  }`}
                >
                  {bkashResult.verdictTitleBn}
                </p>
                <p className="bn-text text-xs text-on-surface">
                  {bkashResult.verdictAdviceBn}
                </p>
                <ul className="space-y-1.5 pt-1">
                  {bkashResult.flags.map((f, idx) => (
                    <li
                      key={idx}
                      className="bg-surface-lowest rounded-lg p-2.5 text-xs bn-text flex items-start gap-2"
                    >
                      <span>{f.passed ? "✅" : "🚩"}</span>
                      <div>
                        <strong>{f.label}:</strong> {f.detail}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 4: CMSME BANK-READY A4 PDF ==================== */}
      {activeTab === "pdf" && (
        <div className="max-w-4xl mx-auto space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
            <label className="min-h-[44px] inline-flex items-center gap-2.5 cursor-pointer bg-surface-lowest border border-outline rounded-lg px-4">
              <input
                type="checkbox"
                checked={anonymizePdf}
                onChange={(e) => setAnonymizePdf(e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
              <span className="bn-text text-sm font-bold text-on-surface">
                ক্রেতার নাম ও ফোন গোপন রাখুন (Anonymize ON)
              </span>
            </label>

            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[48px] px-5 rounded-lg bg-accent hover:bg-accent-hover text-on-accent font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save A4 CMSME PDF</span>
            </button>
          </div>

          {/* Printable A4 Pack */}
          <div className="print-card bg-surface-lowest border border-outline-variant rounded-xl p-6 space-y-5">
            <div className="border-b border-outline-variant pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  BakiBoi (বাকিবই) • CMSME Credit Readiness Summary
                </p>
                <h2 className="bn-text text-xl font-extrabold text-on-surface mt-0.5">
                  {shopName}
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Generated: {formatDateBn(data.syncedAt)} • Server-Authenticated HMAC-SHA256 Chain
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-success-container text-primary text-xs font-bold self-start">
                🔒 {data.chainSummary.totalVerifiedBlocks} Verified Blocks
              </span>
            </div>

            {/* Honest Source Separation (Dual-Verified vs Pending/Disputed) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-success-container border border-primary/30 rounded-xl p-4">
                <p className="text-xs font-bold text-primary">
                  Dual-Verified Hash-Chained Baki
                </p>
                <p className="taka text-2xl font-extrabold text-primary mt-1">
                  {formatTaka(allSummary.confirmedBakiPaisa)}
                </p>
                <p className="bn-text text-xs text-on-primary-container mt-1">
                  ক্রেতা ও বিক্রেতা দুজনের সম্মতিতে HMAC-SHA256 সিলকৃত
                </p>
              </div>
              <div className="bg-warning-container border border-warning/40 rounded-xl p-4">
                <p className="text-xs font-bold text-on-warning-container">
                  Pending / Disputed (Unconfirmed)
                </p>
                <p className="taka text-2xl font-extrabold text-on-warning-container mt-1">
                  {formatTaka(
                    allSummary.pendingBakiPaisa + allSummary.disputedBakiPaisa
                  )}
                </p>
                <p className="bn-text text-xs text-on-warning-container mt-1">
                  নিশ্চিত বাকিতে অন্তর্ভুক্ত নয় (আলাদাভাবে দেখানো হয়েছে)
                </p>
              </div>
            </div>

            {/* Anonymized Ledger Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-surface-low border-y border-outline-variant">
                    <th className="p-2.5 font-bold">Customer</th>
                    <th className="p-2.5 font-bold">Verified Blocks</th>
                    <th className="p-2.5 font-bold">Overdue Days</th>
                    <th className="p-2.5 font-bold text-right">Confirmed Baki</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {data.ledgers.map((l, idx) => {
                    const c = accountById.get(l.consumer_id);
                    return (
                      <tr key={l.id}>
                        <td className="p-2.5 bn-text font-semibold">
                          {anonymizePdf
                            ? `Customer #${idx + 1} (Anonymized)`
                            : `${c?.display_name} (${c?.phone_masked})`}
                        </td>
                        <td className="p-2.5 taka">{l.head_seq}</td>
                        <td className="p-2.5 taka">{l.overdue_days}d</td>
                        <td className="p-2.5 taka font-bold text-right">
                          {formatTaka(Number(l.confirmed_baki_paisa))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Missing Bank Documents Checklist */}
            <div className="bg-surface-low rounded-xl p-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-on-surface">
                CMSME Bank Application Checklist (ব্যাংক ঋণের প্রয়োজনীয় কাগজপত্র)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs bn-text">
                <div className="bg-surface-lowest border border-outline-variant rounded-lg p-2.5">
                  ☐ ট্রেড লাইসেন্স (Trade License)
                </div>
                <div className="bg-surface-lowest border border-outline-variant rounded-lg p-2.5">
                  ☐ জাতীয় পরিচয়পত্র (NID)
                </div>
                <div className="bg-surface-lowest border border-outline-variant rounded-lg p-2.5">
                  ☐ TIN / ৬ মাসের ব্যাংক স্টেটমেন্ট
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== LIVE JUDGE / CUSTOMER QR CODE MODAL ==================== */}
      {createdQr && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Customer QR Confirmation"
          className="fixed inset-0 z-50 bg-on-surface/55 backdrop-blur-xs flex items-center justify-center p-4 no-print"
        >
          <div className="receipt-3d bg-surface-lowest border border-outline-variant rounded-t-xl w-full max-w-md p-5 space-y-4 text-center">
            {createdQrLiveTx?.status === "DUAL_VERIFIED" ? (
              <div className="bg-success-container border border-primary rounded-xl p-5 space-y-2">
                <ShieldCheck className="w-12 h-12 text-primary mx-auto" />
                <h3 className="bn-text font-extrabold text-lg text-primary">
                  🔒 Dual-Verified! (Block #{createdQrLiveTx.seq_no})
                </h3>
                <p className="bn-text text-sm text-on-primary-container">
                  {createdQr.customerName} নিজের ফোন থেকে বিলটি কনফার্ম করেছেন!
                </p>
                <p className="font-mono text-xs text-primary">
                  HMAC: {formatShortHash(createdQrLiveTx.record_hmac)}
                </p>
              </div>
            ) : (
              <>
                <div>
                  <span className="px-3 py-1 rounded-full bg-warning-container text-on-warning-container text-xs font-bold">
                    ⏳ Waiting for Customer Confirmation
                  </span>
                  <h3 className="bn-text font-extrabold text-lg text-on-surface mt-2">
                    ক্রেতা QR স্ক্যান করে কনফার্ম করুন
                  </h3>
                  <p className="bn-text text-xs text-on-surface-variant">
                    {createdQr.customerName} • মোট {formatTaka(createdQr.totalPaisa)} | জমা{" "}
                    {formatTaka(createdQr.paidPaisa)} | বাকি{" "}
                    <strong>{formatTaka(createdQr.bakiPaisa)}</strong>
                  </p>
                </div>

                <div className="bg-surface-lowest p-4 rounded-xl border border-outline-variant inline-block mx-auto">
                  <QRCodeSVG value={createdQr.confirmUrl} size={190} />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => copyText("qr", createdQr.confirmUrl)}
                    className="min-h-[44px] flex-1 px-3 rounded-lg border border-outline text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedKey === "qr" ? (
                      <>
                        <Check className="w-4 h-4 text-primary" /> Copied Link
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" /> Copy Confirm Link
                      </>
                    )}
                  </button>
                  <a
                    href={createdQr.confirmUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[44px] flex-1 px-3 rounded-lg bg-primary-container text-on-primary-container text-xs font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    Open in New Tab
                  </a>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => setCreatedQr(null)}
              className="min-h-[44px] w-full rounded-lg bg-accent text-on-accent font-bold text-sm cursor-pointer"
            >
              বন্ধ করুন (Close)
            </button>
          </div>
        </div>
      )}

      {/* ==================== 3-TONE POLITE BANGLA TAGADA DRAWER ==================== */}
      {tagadaCustomer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Bangla Tagada Reminder"
          className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-4 no-print"
        >
          <div className="bg-surface-lowest border border-outline-variant rounded-xl w-full max-w-md p-5 space-y-4 shadow-xl">
            <h3 className="bn-text font-extrabold text-base text-on-surface">
              তাগাদা মেসেজ — {tagadaCustomer.name}
            </h3>

            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "soft", label: "নরম" },
                  { id: "normal", label: "সাধারণ" },
                  { id: "urgent", label: "জরুরি" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTagadaTone(t.id)}
                  className={`min-h-[44px] rounded-lg text-xs font-bold bn-text cursor-pointer ${
                    tagadaTone === t.id
                      ? "bg-accent text-on-accent"
                      : "bg-surface-low border border-outline text-on-surface"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {(() => {
              const msg = buildTagadaMessage(
                tagadaCustomer.name,
                tagadaCustomer.confirmedPaisa,
                tagadaCustomer.overdueDays,
                tagadaTone
              );
              return (
                <>
                  <textarea
                    readOnly
                    rows={4}
                    value={msg}
                    className="w-full p-3 rounded-lg border border-outline bg-surface-low text-sm bn-text"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => copyText("tagada", msg)}
                      className="min-h-[44px] rounded-lg border border-outline font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {copiedKey === "tagada" ? (
                        <>
                          <Check className="w-4 h-4 text-primary" /> কপি হয়েছে
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" /> কপি করুন
                        </>
                      )}
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(msg)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[44px] rounded-lg bg-accent text-on-accent font-bold text-xs inline-flex items-center justify-center gap-1.5"
                    >
                      <MessageCircle className="w-4 h-4" /> WhatsApp
                    </a>
                  </div>
                </>
              );
            })()}

            <button
              type="button"
              onClick={() => setTagadaCustomer(null)}
              className="min-h-[44px] w-full rounded-lg bg-surface-container font-bold text-xs cursor-pointer"
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      )}

      {/* Mobile Sticky Bottom Dock (Deep Vault Theme + Safe-Area Inset!) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-vault-deep/95 backdrop-blur-md border-t border-vault-border safe-bottom no-print shadow-xl">
        <div className="grid grid-cols-5 gap-1 px-2 pt-2">
          {(
            [
              { id: "quick_bill", label: t("কুইক বিল", "Quick Bill"), icon: Camera },
              { id: "khata", label: t("খাতা", "Khata"), icon: BookOpen },
              { id: "trust", label: t("আদায়", "Recovery"), icon: HeartHandshake },
              { id: "bkash", label: "bKash", icon: Smartphone },
              { id: "pdf", label: t("PDF", "PDF"), icon: FileText },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold cursor-pointer tactile-press ${
                activeTab === tab.id
                  ? "bg-vault-ink text-vault-deep shadow-xs"
                  : "text-vault-muted hover:text-vault-ink"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="bn-text">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
