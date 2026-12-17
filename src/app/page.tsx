"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Store,
  User,
  UserCircle2,
  RefreshCw,
  LogOut,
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
import { AuthModal } from "@/components/AuthModal";
import type { LedgerApiPayload } from "@/lib/client-utils";
import {
  demoAccount,
  loadSession,
  saveSession,
  type DemoSession,
  type SessionRole,
} from "@/lib/session";

type ViewMode = "landing" | SessionRole;

export default function BakiBoiApp() {
  const { t } = useLang();
  const [view, setView] = useState<ViewMode>("landing");
  const [retailerTab, setRetailerTab] = useState<RetailerTab>("quick_bill");
  const [ledgerData, setLedgerData] = useState<LedgerApiPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [tamperSimulatedTxId, setTamperSimulatedTxId] = useState<string | null>(null);

  // ---- Session (signed out by default; remembered in this browser only) ----
  const [session, setSession] = useState<DemoSession | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authRole, setAuthRole] = useState<SessionRole>("retailer");
  const [notice, setNotice] = useState<string | null>(null);

  // Red khata cover intro (src/components/KhataCover.tsx): shown on every page load,
  // and again whenever the বাকিবই logo on the landing header is clicked.
  const [coverShut, setCoverShut] = useState(false);

  useEffect(() => {
    setSession(loadSession());
    setSessionReady(true);
    setCoverShut(true);
  }, []);

  const openCover = useCallback(() => setCoverShut(false), []);

  const applySession = useCallback((s: DemoSession | null) => {
    setSession(s);
    saveSession(s);
  }, []);

  /** Open a role's view; ask for sign-in first when nobody is signed in. */
  const openRole = useCallback(
    (role: SessionRole) => {
      if (session?.role === role) {
        setView(role);
        return;
      }
      if (!session) {
        setAuthRole(role);
        setAuthOpen(true);
        return;
      }
      // Signed in as the other side: the DEMO SWITCH swaps to that side's demo account.
      applySession(demoAccount(role));
      setView(role);
    },
    [session, applySession]
  );

  const signOut = useCallback(() => {
    applySession(null);
    setTamperSimulatedTxId(null);
    setView("landing");
    setNotice(t("নিরাপদে লগআউট হয়েছে", "Signed out safely"));
  }, [applySession, t]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // Never show a dashboard without a session
  useEffect(() => {
    if (sessionReady && !session && view !== "landing") setView("landing");
  }, [sessionReady, session, view]);

  const fetchLedger = useCallback(async () => {
    try {
      const res = await fetch("/api/ledger", { cache: "no-store" });
      const json = (await res.json()) as LedgerApiPayload;
      if (json.ok) {
        setLedgerData(json);
        setSyncError(null);
      } else {
        setSyncError("ডাটাবেস সিঙ্ক ব্যর্থ হয়েছে");
      }
    } catch {
      setSyncError("নেটওয়ার্ক সিঙ্ক বিচ্ছিন্ন — আবার চেষ্টা হচ্ছে...");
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

  const authModal = (
    <AuthModal
      open={authOpen}
      initialRole={authRole}
      session={session}
      verifiedBlockCount={verifiedBlockCount}
      ledgerData={ledgerData}
      onClose={() => setAuthOpen(false)}
      onLogin={(s) => {
        applySession(s);
        setView(s.role);
        setNotice(t(`স্বাগতম, ${s.shopName || s.name}`, `Welcome, ${s.shopName || s.name}`));
      }}
      onLogout={signOut}
    />
  );

  const noticeToast = notice && (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 sm:bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-3 rounded-xl bg-on-surface text-white text-sm font-semibold bn-text shadow-xl"
    >
      {notice}
    </div>
  );

  if (view === "landing" || !session) {
    return (
      <>
        <LandingView
          verifiedBlockCount={verifiedBlockCount}
          session={session}
          onOpenRetailer={() => openRole("retailer")}
          onOpenConsumer={() => openRole("consumer")}
          onSignIn={() => {
            setAuthRole("retailer");
            setAuthOpen(true);
          }}
          onSignOut={signOut}
          onShowCover={() => setCoverShut(true)}
        />
        {coverShut && <KhataCover shopName={session?.shopName} onOpened={openCover} />}
        {authModal}
        {noticeToast}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="lg:sticky top-0 z-30 bg-vault-deep/95 backdrop-blur-md border-b border-vault-border text-vault-ink no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setView("landing")}
              aria-label={t("হোম পেজে ফিরুন", "Back to home")}
              title={t("হোম", "Home")}
              className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center shrink-0 cursor-pointer tactile-press"
            >
              <BakiBoiMark className="w-10 h-10 rounded-xl shadow-xs ring-1 ring-vault-muted/25" />
            </button>
            <div className="min-w-0">
              <p className="khata-wordmark text-xl leading-none text-vault-ink">বাকিবই</p>
              <p className="bn-text font-bold text-[13px] sm:text-sm text-vault-muted truncate max-w-[52vw] sm:max-w-none">
                {session.role === "retailer"
                  ? session.shopName || session.name
                  : `${session.name} • ${t("কাস্টমার", "Customer")}`}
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
                    ? t("পুনরায় সংযুক্ত হচ্ছে...", "Reconnecting...")
                    : t("লাইভ সিঙ্কড (1.5s)", "Live Synced (1.5s)")}
                </span>
              </p>
            </div>
          </div>

          {/* DEMO SWITCH: lets judges see both sides on one laptop */}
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
              aria-pressed={view === "retailer"}
              onClick={() => openRole("retailer")}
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
              aria-pressed={view === "consumer"}
              onClick={() => openRole("consumer")}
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

          {/* Right Controls: Language + Verify Chain + Account + Sign out */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <LanguageToggle compact variant="dark" />
            <button
              type="button"
              aria-label={tamperSimulatedTxId ? "Tamper alert — Verify chain" : "Verify chain"}
              title={tamperSimulatedTxId ? "Tamper alert — Verify chain" : "Verify chain"}
              onClick={() => {
                openRole("retailer");
                setRetailerTab("khata");
              }}
              className={`min-h-[44px] min-w-[44px] px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer tactile-press ${
                tamperSimulatedTxId
                  ? "bg-error text-on-primary"
                  : "bg-vault-mid text-gold-soft border border-gold-accent/40 hover:bg-khata"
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
                  <span className="hidden sm:inline">Verify Chain ({verifiedBlockCount})</span>
                </>
              )}
            </button>

            <button
              type="button"
              aria-label={t("অ্যাকাউন্ট ও ব্যাকআপ", "Account & backup")}
              title={t("অ্যাকাউন্ট ও ব্যাকআপ", "Account & backup")}
              onClick={() => setAuthOpen(true)}
              className="min-h-[44px] min-w-[44px] rounded-lg border border-vault-border bg-vault-mid hover:bg-khata flex items-center justify-center cursor-pointer tactile-press"
            >
              <UserCircle2 className="w-5 h-5 text-vault-ink" />
            </button>
            <button
              type="button"
              aria-label={t("লগআউট", "Sign out")}
              title={t("লগআউট", "Sign out")}
              onClick={signOut}
              className="min-h-[44px] min-w-[44px] px-2.5 rounded-lg border border-vault-border bg-vault-mid hover:bg-khata text-vault-ink text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer tactile-press"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden lg:inline bn-text">{t("লগআউট", "Sign out")}</span>
            </button>
          </div>
        </div>
      </header>

      {loading || !ledgerData ? (
        <div className="max-w-md mx-auto px-4 py-16 text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-primary mx-auto animate-spin" />
          <p className="bn-text text-sm font-semibold text-on-surface-variant">
            {syncError || "বাকিবই খাতা ও HMAC চেইন লোড হচ্ছে..."}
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

      {authModal}
      {noticeToast}
    </div>
  );
}
