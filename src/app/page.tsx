"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Store,
  User,
  UserCircle2,
  RefreshCw,
} from "lucide-react";
import { BakiBoiMark } from "@/components/BakiBoiLogo";
import { LanguageToggle, useLang } from "@/lib/i18n";
import { LandingView } from "@/components/LandingView";
import { KhataCover } from "@/components/KhataCover";
import {
  RetailerDashboard,
  type RetailerTab,
} from "@/components/RetailerDashboard";
import { ConsumerPortal } from "@/components/ConsumerPortal";
import { AuthModal, type DemoSession } from "@/components/AuthModal";
import type { LedgerApiPayload } from "@/lib/client-utils";

type ViewMode = "landing" | "retailer" | "consumer";

export default function BakiBoiApp() {
  const { t } = useLang();
  const [view, setView] = useState<ViewMode>("landing");
  // Red khata cover intro: shown once per browser session
  const [coverShut, setCoverShut] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem("bakiboi-cover-opened") !== "1") setCoverShut(true);
  }, []);
  const openCover = useCallback(() => {
    sessionStorage.setItem("bakiboi-cover-opened", "1");
    setCoverShut(false);
  }, []);
  const [retailerTab, setRetailerTab] = useState<RetailerTab>("quick_bill");
  const [ledgerData, setLedgerData] = useState<LedgerApiPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [tamperSimulatedTxId, setTamperSimulatedTxId] = useState<string | null>(
    null
  );
  const [authOpen, setAuthOpen] = useState(false);
  const [session, setSession] = useState<DemoSession | null>({
    role: "retailer",
    name: "রহিম মিয়া",
    shopName: "রহিম স্টোর, কুমিল্লা",
    phone: "+88 017XX-XXX101",
  });

  const fetchLedger = useCallback(async () => {
    try {
      const res = await fetch("/api/ledger", { cache: "no-store" });
      const json = (await res.json()) as LedgerApiPayload;
      if (json.ok) {
        setLedgerData(json);
        setSyncError(null);
      } else {
        setSyncError("ডাটাবেস সিঙ্ক ব্যর্থ হয়েছে");
      }
    } catch {
      setSyncError("নেটওয়ার্ক সিঙ্ক বিচ্ছিন্ন — আবার চেষ্টা হচ্ছে...");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLedger();
    // Resilient 1.5s polling primary sync (immune to auditorium Wi-Fi WebSocket drops!)
    const timer = setInterval(fetchLedger, 1500);
    return () => clearInterval(timer);
  }, [fetchLedger]);

  const verifiedBlockCount = ledgerData?.chainSummary.totalVerifiedBlocks ?? 0;

  if (view === "landing") {
    return (
      <>
        <LandingView
          verifiedBlockCount={verifiedBlockCount}
          onOpenRetailer={() => setView("retailer")}
          onOpenConsumer={() => setView("consumer")}
        />
        {coverShut && <KhataCover onOpened={openCover} />}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      {/* Unified Deep-Vault App Command Header with Explicit DEMO SWITCH */}
      <header className="sticky top-0 z-30 bg-vault-deep/95 backdrop-blur-md border-b border-vault-border text-vault-ink no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setView("landing")}
              aria-label="BakiBoi Home"
              title="BakiBoi Home"
              className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center shrink-0 cursor-pointer tactile-press"
            >
              <BakiBoiMark className="w-10 h-10 rounded-xl shadow-xs ring-1 ring-vault-muted/25" />
            </button>
            <div className="min-w-0">
              <p className="khata-wordmark text-xl leading-none text-vault-ink">বাকিবই</p>
              <p className="bn-text font-bold text-[13px] sm:text-sm text-vault-muted truncate">
                {view === "retailer"
                  ? t("রহিম স্টোর, কুমিল্লা", "Rahim Store, Cumilla")
                  : t("করিম মিয়া • কাস্টমার", "Karim Mia • Customer")}
              </p>
              <p className="text-[11px] text-vault-muted flex items-center gap-1.5">
                <span className="relative flex h-2 w-2 shrink-0">
                  {!syncError && (
                    <span className="animate-sync-ping absolute inline-flex h-full w-full rounded-full bg-vault-muted opacity-65" />
                  )}
                  <span
                    className={`relative inline-flex rounded-full h-2 w-2 ${
                      syncError ? "bg-error" : "bg-gold-soft"
                    }`}
                  />
                </span>
                <span className="bn-text">
                  {syncError
                    ? t("পুনরায় সংযুক্ত হচ্ছে...", "Reconnecting...")
                    : t("লাইভ সিঙ্কড (1.5s)", "Live Synced (1.5s)")}
                </span>
              </p>
            </div>
          </div>

          {/* Explicit DEMO SWITCH Pill */}
          <div
            className="flex items-center gap-1 sm:gap-1.5 bg-vault-mid border border-vault-border p-1 rounded-full"
            aria-label="Demo mode role switcher"
          >
            <span className="md:hidden pl-2 pr-0.5 text-[10px] font-extrabold tracking-wider text-gold-soft uppercase">
              DEMO
            </span>
            <span className="hidden md:inline pl-2 text-[10px] font-extrabold tracking-wider text-gold-soft uppercase">
              DEMO SWITCH:
            </span>
            <button
              type="button"
              onClick={() => setView("retailer")}
              className={`min-h-[44px] px-3 rounded-full text-xs font-bold inline-flex items-center gap-1 cursor-pointer tactile-press ${
                view === "retailer"
                  ? "bg-vault-ink text-vault-deep shadow-xs"
                  : "text-vault-muted hover:text-vault-ink"
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span className="bn-text">{t("দোকানদার", "Retailer")}</span>
            </button>
            <button
              type="button"
              onClick={() => setView("consumer")}
              className={`min-h-[44px] px-3 rounded-full text-xs font-bold inline-flex items-center gap-1 cursor-pointer tactile-press ${
                view === "consumer"
                  ? "bg-vault-ink text-vault-deep shadow-xs"
                  : "text-vault-muted hover:text-vault-ink"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span className="bn-text">{t("ক্রেতা", "Consumer")}</span>
            </button>
          </div>

          {/* Right Controls: Language + Verify Chain + Account */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <LanguageToggle compact variant="dark" />
            <button
              type="button"
              aria-label={tamperSimulatedTxId ? "Tamper alert — Verify chain" : "Verify chain"}
              title={tamperSimulatedTxId ? "Tamper alert — Verify chain" : "Verify chain"}
              onClick={() => {
                setView("retailer");
                setRetailerTab("khata");
              }}
              className={`min-h-[44px] min-w-[44px] px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer tactile-press ${
                tamperSimulatedTxId
                  ? "bg-error text-on-primary"
                  : "bg-vault-mid text-gold-soft border border-gold-accent/40 hover:bg-primary"
              }`}
            >
              {tamperSimulatedTxId ? (
                <>
                  <ShieldAlert className="w-4 h-4" />
                  <span className="hidden sm:inline">Tamper Alert!</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span className="hidden sm:inline">
                    Verify Chain ({verifiedBlockCount})
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              aria-label="Account"
              title="Account"
              onClick={() => setAuthOpen(true)}
              className="min-h-[44px] min-w-[44px] rounded-lg border border-vault-border bg-vault-mid hover:bg-primary flex items-center justify-center cursor-pointer tactile-press"
            >
              <UserCircle2 className="w-5 h-5 text-vault-ink" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      {loading || !ledgerData ? (
        <div className="max-w-md mx-auto px-4 py-16 text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-primary mx-auto animate-spin" />
          <p className="bn-text text-sm font-semibold text-on-surface-variant">
            বাকিবই খাতা ও HMAC চেইন লোড হচ্ছে...
          </p>
        </div>
      ) : view === "retailer" ? (
        <RetailerDashboard
          data={ledgerData}
          activeTab={retailerTab}
          onTabChange={setRetailerTab}
          onRefresh={fetchLedger}
          tamperSimulatedTxId={tamperSimulatedTxId}
          onToggleTamper={setTamperSimulatedTxId}
        />
      ) : (
        <ConsumerPortal data={ledgerData} onRefresh={fetchLedger} />
      )}

      <AuthModal
        open={authOpen}
        session={session}
        verifiedBlockCount={verifiedBlockCount}
        ledgerData={ledgerData}
        onClose={() => setAuthOpen(false)}
        onLogin={(s) => {
          setSession(s);
          setView(s.role);
        }}
        onLogout={() => setSession(null)}
      />
    </div>
  );
}
