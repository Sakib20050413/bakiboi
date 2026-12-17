"use client";

import { useState, useRef } from "react";
import {
  Camera,
  Mic,
  ShieldAlert,
  Smartphone,
  FileText,
  Store,
  User,
  ArrowRight,
  Lock,
  AlertTriangle,
  Check,
  X,
  RotateCcw,
  LogIn,
  LogOut,
  HeartHandshake,
  BellRing,
  QrCode,
  UserRound,
  } from "lucide-react";
import { BakiBoiMark } from "@/components/BakiBoiLogo";
import { LanguageToggle, useLang } from "@/lib/i18n";
import type { DemoSession } from "@/lib/session";

interface LandingViewProps {
  onOpenRetailer: () => void;
  onOpenConsumer: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onShowCover: () => void;
  session: DemoSession | null;
  verifiedBlockCount: number;
}

export function LandingView({
  onOpenRetailer,
  onOpenConsumer,
  onSignIn,
  onSignOut,
  onShowCover,
  session,
  verifiedBlockCount,
}: LandingViewProps) {
  const { lang, t } = useLang();
  const displayBlockCount = verifiedBlockCount > 0 ? verifiedBlockCount : 6;

  // Interactive 3D perspective tilt state on paper receipt card
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 30, active: false });
  // Synchronized live 3D Tamper Break state (drives BOTH the 3D WebGL/Canvas blocks AND the receipt card!)
  const [heroTampered, setHeroTampered] = useState(false);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || !cardRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 14;
    const rx = (0.5 - py) * 12;
    setTilt({
      rx,
      ry,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  }

  function handlePointerLeave() {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 30, active: false });
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface overflow-x-clip">
      {/* Sleek Frosted Deep-Vault Navbar (Seamlessly Anchors the 3D Hero Stage, 375px Safe) */}
      <header className="sticky top-0 z-30 bg-vault-deep/95 backdrop-blur-md border-b border-vault-border text-vault-ink">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onShowCover}
            aria-label={t("খাতার মলাট দেখুন", "Show the khata cover")}
            title={t("খাতার মলাট দেখুন", "Show the khata cover")}
            className="flex items-center gap-2 min-w-0 min-h-[44px] text-left cursor-pointer tactile-press"
          >
            <BakiBoiMark className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 shadow-sm rounded-xl ring-1 ring-vault-muted/25" />
            <div className="min-w-0">
              <p className="khata-wordmark text-2xl sm:text-[28px] leading-none text-vault-ink whitespace-nowrap">
                বাকিবই
              </p>
              <p className="hidden sm:block text-[11px] text-vault-muted/90 font-medium truncate">
                BakiBoi • {t("দোকানের সব বাকি এক খাতায়", "Every shop's baki in one khata")}
              </p>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-vault-muted">
            <a href="#features" className="hover:text-vault-ink transition-colors bn-text">
              {t("সুবিধাসমূহ", "Capabilities")}
            </a>
            <a href="#recovery" className="hover:text-vault-ink transition-colors bn-text">
              {t("আদায় ও পেমেন্ট", "Recovery & Pay")}
            </a>
            <a href="#how-it-works" className="hover:text-vault-ink transition-colors bn-text">
              {t("কেন দুই পক্ষ?", "Why Two-Party")}
            </a>
            <a href="#trust" className="hover:text-vault-ink transition-colors bn-text">
              {t("নিরাপত্তা", "Trust & Security")}
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="sm:hidden">
              <LanguageToggle compact variant="dark" />
            </div>
            <div className="hidden sm:block">
              <LanguageToggle variant="dark" />
            </div>
            {session ? (
              <>
                <button
                  type="button"
                  onClick={session.role === "retailer" ? onOpenRetailer : onOpenConsumer}
                  className="min-h-[44px] px-2.5 sm:px-3.5 rounded-lg bg-accent hover:bg-accent-hover text-on-accent text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer tactile-press shadow-xs max-w-[46vw] sm:max-w-none"
                >
                  {session.role === "retailer" ? (
                    <Store className="w-4 h-4 shrink-0" />
                  ) : (
                    <User className="w-4 h-4 shrink-0" />
                  )}
                  <span className="bn-text truncate">
                    {session.role === "retailer"
                      ? t("আমার খাতা", "My Khata")
                      : t("আমার বাকি", "My Dues")}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  aria-label={t("লগআউট", "Sign out")}
                  title={t("লগআউট", "Sign out")}
                  className="min-h-[44px] min-w-[44px] px-2.5 rounded-lg border border-vault-border bg-vault-mid hover:bg-khata-deep text-vault-ink text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer tactile-press"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline bn-text">{t("লগআউট", "Sign out")}</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="min-h-[44px] px-3 sm:px-4 rounded-lg bg-accent hover:bg-accent-hover text-on-accent text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer tactile-press shadow-xs"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span className="bn-text">{t("লগইন", "Sign in")}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Architectural Deep-Forest Emerald Hero Stage + Live 3D Cryptographic Ledger Canvas */}
      <section className="vault-stage text-vault-ink border-b border-vault-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-9 pb-14 lg:pt-14 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-8 items-center">
            {/* Left High-Contrast Editorial Column */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-block bg-white p-1.5 rounded-[4px] shadow-[0_14px_30px_-16px_rgba(42,14,18,0.7)]">
                <div className="border-2 border-khata rounded-[2px] px-4 py-2 flex items-baseline gap-3">
                  <span className="khata-wordmark text-khata text-[30px] leading-none">বাকিবই</span>
                  <span className="bn-text text-on-surface text-sm font-semibold">
                    {t("মুদি দোকানের ডিজিটাল খাতা", "Digital khata for Mudir Dokan")}
                  </span>
                </div>
              </div>

              <h1
                className={`${
                  lang === "bn" ? "bn-text leading-[1.22]" : "leading-[1.08]"
                } text-3xl sm:text-4xl lg:text-[48px] font-extrabold tracking-tight text-vault-ink`}
              >
                {t(
                  "টাইপ ছাড়াই বাকির খাতা ও দুই পক্ষের নিশ্চিত বিশ্বাস",
                  "Zero-Typing Baki Khata & Two-Party Verified Trust"
                )}
              </h1>

              <p className="bn-text text-base sm:text-lg text-vault-muted max-w-xl">
                {t(
                  "ছবি ও বাংলা ভয়েসে হিসাব — ক্রেতা-বিক্রেতা দুজনের সম্মতিতে সুরক্ষিত। বাকি নিয়ে ঝগড়া শেষ, প্রতিটি অনুমোদিত বিল সার্ভার-স্বাক্ষরিত HMAC-SHA256 হ্যাশ চেইনে লিপিবদ্ধ।",
                  "Capture bills with product MRP photos or Bangla voice — confirmed by both shopkeeper and customer, sealed into a server-authenticated HMAC-SHA256 tamper-evident hash chain."
                )}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenRetailer}
                  className="min-h-[56px] px-7 rounded-[10px] bg-accent hover:bg-accent-hover text-on-accent font-extrabold text-base sm:text-lg inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg tactile-press bn-text"
                >
                  <Store className="w-5 h-5" />
                  <span>{t("খাতা খুলুন (দোকানদার)", "Open the Khata (Retailer)")}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenConsumer}
                  className="min-h-[56px] px-6 rounded-[10px] border-2 border-white/80 hover:bg-white/10 text-vault-ink font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer tactile-press bn-text"
                >
                  <User className="w-5 h-5 text-gold-soft" />
                  <span>{t("ক্রেতা পোর্টাল দেখুন", "Try Customer Portal")}</span>
                </button>
              </div>

              <p className="bn-text text-[13px] text-vault-muted/90 pt-0.5">
                {t(
                  "প্রতিটি বিল দুই পক্ষের সম্মতিতে, Tamper-Evident চেইনে",
                  "Every confirmed bill is consented by both parties in a Tamper-Evident chain"
                )}
              </p>

              {/* Frosted Vault Glass Proof Metrics */}
              <div className="grid grid-cols-3 gap-2.5 pt-2 max-w-lg">
                <div className="vault-glass-card rounded-xl px-3 py-2.5">
                  <p className="font-mono text-[10px] font-bold text-gold-soft tracking-wider">
                    BIGINT PAISA
                  </p>
                  <p className="bn-text text-[13px] font-bold text-vault-ink mt-0.5">
                    {t("১০০% নির্ভুল", "100% Exact")}
                  </p>
                </div>
                <div className="vault-glass-card rounded-xl px-3 py-2.5">
                  <p className="font-mono text-[10px] font-bold text-gold-soft tracking-wider">
                    2-PARTY QR
                  </p>
                  <p className="bn-text text-[13px] font-bold text-vault-ink mt-0.5">
                    {t("ক্রেতার ✅ সম্মতি", "Buyer Consent")}
                  </p>
                </div>
                <div className="vault-glass-card rounded-xl px-3 py-2.5">
                  <p className="font-mono text-[10px] font-bold text-gold-soft tracking-wider">
                    AES-256-GCM
                  </p>
                  <p className="bn-text text-[13px] font-bold text-vault-ink mt-0.5">
                    {t("লোকাল ভল্ট", "Local Vault")}
                  </p>
                </div>
              </div>
            </div>

            {/* Right: tactile floating sample receipt (tamper preview) */}
            <div className="lg:col-span-6 space-y-4">
              <div className="max-w-lg mx-auto space-y-3.5">

                {/* Tactile paper receipt card */}
                <div
                  className="perspective-stage"
                  onPointerMove={handlePointerMove}
                  onPointerLeave={handlePointerLeave}
                >
                  <div
                    ref={cardRef}
                    className={`receipt-3d rounded-t-xl border p-4 sm:p-5 space-y-3.5 overflow-hidden ${
                      heroTampered
                        ? "receipt-3d-tampered bg-error-container border-error animate-tamper-shake text-on-surface"
                        : "bg-surface-lowest border-outline-variant text-on-surface"
                    }`}
                    style={{
                      transform: tilt.active
                        ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale3d(1.015, 1.015, 1.015)`
                        : "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
                      transition: tilt.active
                        ? "transform 90ms linear, background-color 180ms ease-out"
                        : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease-out",
                    }}
                  >
                    {/* Cursor-Reactive Warm Specular Sheen */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-t-xl transition-opacity duration-200"
                      style={{
                        opacity: tilt.active ? 1 : 0,
                        background: heroTampered
                          ? `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(220, 38, 38, 0.14), transparent 70%)`
                          : `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(11, 95, 115, 0.11), transparent 70%)`,
                      }}
                    />

                    {/* Receipt Header */}
                    <div className="relative flex items-start justify-between gap-2 border-b border-dashed border-outline-variant pb-3">
                      <div>
                        <p className="font-mono text-[10px] font-bold tracking-widest uppercase text-on-surface-variant">
                          SMECHAIN RECEIPT // BLOCK #0{Math.min(displayBlockCount, 9)}
                        </p>
                        <p className="bn-text font-bold text-base text-on-surface mt-0.5">
                          {t("নমুনা রসিদ • আপনার দোকান", "Sample receipt • Your shop")}
                        </p>
                        <p className="bn-text text-[13px] text-on-surface-variant">
                          {t(
                            `ক্রেতা: উদাহরণ • Verified Chain (${displayBlockCount} Blocks)`,
                            `Buyer: example • Verified Chain (${displayBlockCount} Blocks)`
                          )}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 shrink-0 ${
                          heroTampered
                            ? "bg-error text-on-primary"
                            : "bg-success-container text-primary border border-primary/20"
                        }`}
                      >
                        {heroTampered ? (
                          <>
                            <ShieldAlert className="w-3.5 h-3.5" /> HMAC Broken!
                          </>
                        ) : (
                          <>
                            <Lock className="w-3 h-3" /> Dual-Verified
                          </>
                        )}
                      </span>
                    </div>

                    {/* Itemized Rows + Compact Deterministic Well */}
                    <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                      <div className="space-y-1.5 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-on-surface">Potato Chips</span>
                          <span className="taka font-bold text-on-surface">৳10</span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="bn-text font-semibold text-on-surface">
                            {t("আলু (১ কেজি)", "Potatoes (1 kg)")}
                          </span>
                          <span className="taka font-bold text-on-surface">৳60</span>
                        </div>
                      </div>

                      <div
                        className={`grid grid-cols-3 gap-1.5 rounded-lg p-2.5 text-center border ${
                          heroTampered
                            ? "bg-surface-lowest border-error/40"
                            : "bg-surface-low border-outline-variant/60"
                        }`}
                      >
                        <div>
                          <p className="text-[11px] text-on-surface-variant bn-text">
                            {t("মোট", "Total")}
                          </p>
                          <p className="taka font-bold text-sm text-on-surface">৳70</p>
                        </div>
                        <div>
                          <p className="text-[11px] text-on-surface-variant bn-text">
                            {t("নগদ", "Paid")}
                          </p>
                          <p className="taka font-bold text-sm text-primary">৳50</p>
                        </div>
                        <div>
                          <p className="text-[11px] text-on-surface-variant bn-text">
                            {t("বাকি", "Baki")}
                          </p>
                          {heroTampered ? (
                            <p className="taka font-extrabold text-sm text-error">
                              <span className="line-through opacity-60 mr-0.5">৳20</span>৳2
                            </p>
                          ) : (
                            <p className="taka font-extrabold text-sm text-on-warning-container">
                              ৳20
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Barcode + Interactive 3D Tamper Break Trigger */}
                    <div className="relative space-y-2.5 pt-1 border-t border-dashed border-outline-variant">
                      <div aria-hidden="true" className="h-3.5 w-full rounded-xs receipt-barcode" />
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-mono truncate ${
                            heroTampered
                              ? "text-on-error-container font-bold"
                              : "text-on-surface-variant"
                          }`}
                        >
                          {heroTampered ? "hmac:8f4e ≠ e91c (TAMPERED)" : "hmac:8f4e...93b7"}
                        </span>
                        <span
                          className={`font-semibold shrink-0 bn-text ${
                            heroTampered ? "text-error" : "text-primary"
                          }`}
                        >
                          {heroTampered
                            ? t("১ টাকা বদল ধরা পড়েছে!", "1-Taka Change Caught!")
                            : t("উভয় পক্ষ অনুমোদিত", "Confirmed by Both Parties")}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setHeroTampered((prev) => !prev)}
                        className={`min-h-[44px] w-full px-3 rounded-lg text-[13px] font-bold bn-text inline-flex items-center justify-center gap-1.5 cursor-pointer tactile-press ${
                          heroTampered
                            ? "bg-accent hover:bg-accent-hover text-on-accent"
                            : "bg-vault-deep hover:bg-vault-mid text-vault-ink"
                        }`}
                      >
                        {heroTampered ? (
                          <>
                            <RotateCcw className="w-4 h-4" />
                            <span>{t("চেইন রিস্টোর করুন", "Restore Verified Chain")}</span>
                          </>
                        ) : (
                          <>
                            <ShieldAlert className="w-4 h-4 text-gold-soft" />
                            <span>
                              {t(
                                "চুরি করে দেখুন — ৳20 → ৳2 (3D Preview)",
                                "Simulate Tamper — ৳20 → ৳2 (3D Preview)"
                              )}
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* High-Contrast Asymmetric Fintech Bento Grid (Alternating Paper Ivory & Dark Emerald Vault!) */}
      <section
        id="features"
        className="ledger-grid-bg max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20 space-y-7"
      >
        <div className="max-w-2xl space-y-1.5">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
            {t("দ্রুততা ও স্বচ্ছতার জন্য তৈরি", "BUILT FOR SPEED & AUDITABILITY")}
          </p>
          <h2 className="bn-text text-2xl sm:text-3xl font-extrabold tracking-tight text-on-surface">
            {t(
              "প্রতিটি ফিচারে বিশ্বাস — কোনো চ্যাটবট নয়",
              "Every Interaction Earns Trust — Zero Chatbot Clutter"
            )}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Bento 1 (Wide 7 cols): Zero-Typing Capture */}
          <div className="lg:col-span-7 bg-surface-lowest border border-outline-variant rounded-2xl p-6 space-y-4 fintech-card shadow-xs">
            <div className="flex items-center justify-between gap-3">
              <div className="w-11 h-11 rounded-xl bg-vault-deep text-gold-soft flex items-center justify-center shrink-0">
                <Camera className="w-5 h-5" />
              </div>
              <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full bg-surface-low text-on-surface-variant border border-outline-variant">
                GEMINI 2.5 FLASH → ZOD JSON
              </span>
            </div>
            <div>
              <h3 className="bn-text font-extrabold text-lg text-on-surface">
                {t(
                  "প্যাকেট MRP ছবি + বাংলা ভয়েস বিলিং",
                  "Product MRP Photo + Bangla Voice Billing"
                )}
              </h3>
              <p className="bn-text text-sm text-on-surface-variant mt-1">
                {t(
                  "প্যাকেটের MRP ছবি তুলুন বা আলু-পেঁয়াজের দাম বাংলায় বলুন। AI শুধু structured JSON দেয় — টাকার সব হিসাব ১০০% নির্ভুল integer paisa কোডে হয়।",
                  "Snap a packaged MRP photo or speak loose produce items in Bangla. AI extracts structured JSON only — deterministic integer-paisa code computes every Taka figure."
                )}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div className="rounded-xl bg-surface-low border border-outline-variant p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Camera className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-xs font-bold text-on-surface truncate">
                    Potato Chips MRP
                  </span>
                </div>
                <span className="taka text-xs font-extrabold text-primary shrink-0">৳10</span>
              </div>
              <div className="rounded-xl bg-surface-low border border-outline-variant p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Mic className="w-4 h-4 text-primary shrink-0" />
                  <span className="bn-text text-xs font-bold text-on-surface truncate">
                    {t("আলু ১ কেজি • নগদ ৳50", "Potatoes 1kg • Paid ৳50")}
                  </span>
                </div>
                <span className="taka text-xs font-extrabold text-on-warning-container shrink-0">
                  {t("বাকি ৳20", "Due ৳20")}
                </span>
              </div>
            </div>
          </div>

          {/* Bento 2 (5 cols — DARK VAULT EMERALD SPOTLIGHT CARD!) */}
          <div className="lg:col-span-5 bank-card-surface text-vault-ink border border-vault-border rounded-2xl p-6 space-y-4 fintech-card">
            <div className="flex items-center justify-between gap-3">
              <div className="w-11 h-11 rounded-xl bg-vault-mid border border-vault-border text-gold-soft flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full bg-vault-mid border border-gold-accent/40 text-gold-soft">
                REAL SERVER VERIFY
              </span>
            </div>
            <div>
              <h3 className="bn-text font-extrabold text-lg text-vault-ink">
                {t(
                  "দুই পক্ষের QR কনফার্ম ও SMEChain",
                  "Two-Party QR Confirm & SMEChain"
                )}
              </h3>
              <p className="bn-text text-sm text-vault-muted mt-1">
                {t(
                  "ক্রেতা নিজের ফোনে QR স্ক্যান করে ✅ ঠিক আছে বা ❌ ভুল আছে ট্যাপ করেন। অনুমোদিত বিলে ১ পয়সা বদলালেই সার্ভার HMAC-SHA256 লাল সতর্কতা দেয়।",
                  "Customer scans the QR on their own phone to tap Confirm or Dispute. Altering even 1 paisa on a confirmed block triggers a crimson server HMAC-SHA256 mismatch."
                )}
              </p>
            </div>
            <div className="rounded-xl bg-vault-deep/80 border border-vault-border p-3 font-mono text-[11px] text-vault-muted flex items-center justify-between">
              <span>SELECT ... FOR UPDATE</span>
              <span className="text-gold-soft font-bold">APPEND-ONLY</span>
            </div>
          </div>

          {/* Bento 3 (5 cols): Honest Simulated bKash Screener */}
          <div className="lg:col-span-5 bg-surface-lowest border border-outline-variant rounded-2xl p-6 space-y-4 fintech-card shadow-xs">
            <div className="flex items-center justify-between gap-3">
              <div className="w-11 h-11 rounded-xl bg-warning-container text-on-warning-container flex items-center justify-center shrink-0 border border-warning/40">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container">
                3 HONEST VERDICTS
              </span>
            </div>
            <div>
              <h3 className="bn-text font-extrabold text-lg text-on-surface">
                {t(
                  "সিমুলেটেড bKash/Nagad প্রমাণ যাচাই",
                  "Simulated bKash/Nagad Screener"
                )}
              </h3>
              <p className="bn-text text-sm text-on-surface-variant mt-1">
                {t(
                  "ব্যক্তিগত 017xx নম্বর, TrxID ফরম্যাট ও ব্যালেন্স যাচাই করে সৎ সতর্কতা দেয় — এবং সবসময় অফিসিয়াল অ্যাপে ব্যালেন্স দেখতে বলে।",
                  "Screens personal 017xx sender numbers, TrxID patterns, and balance math with 3 honest verdicts — always advising merchants to verify in the official wallet app."
                )}
              </p>
            </div>
          </div>

          {/* Bento 4 (Wide 7 cols): CMSME Bank-Ready A4 PDF & AES-256-GCM Vault */}
          <div className="lg:col-span-7 bg-surface-lowest border border-outline-variant rounded-2xl p-6 space-y-4 fintech-card shadow-xs">
            <div className="flex items-center justify-between gap-3">
              <div className="w-11 h-11 rounded-xl bg-primary-container text-primary flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container">
                A4 PRINT + AES-256-GCM
              </span>
            </div>
            <div>
              <h3 className="bn-text font-extrabold text-lg text-on-surface">
                {t(
                  "CMSME ব্যাংক-রেডি A4 PDF ও এনক্রিপ্টেড ভল্ট",
                  "CMSME Bank-Ready A4 PDF & Encrypted Local Vault"
                )}
              </h3>
              <p className="bn-text text-sm text-on-surface-variant mt-1">
                {t(
                  "Dual-Verified ও Pending হিসাব আলাদা করে ক্রেতার নাম গোপন রেখে ১ ক্লিকে ব্যাংকের A4 রিপোর্ট প্রিন্ট। সাথে ব্রাউজার Web Crypto AES-256-GCM এনক্রিপ্টেড ব্যাকআপ।",
                  "Exports an anonymized 1-click A4 bank pack strictly separating Dual-Verified vs Pending totals, paired with a browser-native Web Crypto AES-256-GCM encrypted backup."
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-0.5">
              <span className="px-2.5 py-1 rounded-full bg-success-container text-primary text-xs font-bold">
                Dual-Verified Separated
              </span>
              <span className="px-2.5 py-1 rounded-full bg-surface-low border border-outline-variant text-on-surface text-xs font-bold">
                Customer Names Anonymized
              </span>
              <span className="px-2.5 py-1 rounded-full bg-surface-low border border-outline-variant text-on-surface text-xs font-bold">
                PBKDF2 100k + 96-bit IV
              </span>
            </div>
          </div>
        </div>
      </section>


      {/* Credit trust + due recovery + smart payment (new features) */}
      <section id="recovery" className="bg-surface-lowest border-t border-outline-variant py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-7">
          <div className="max-w-2xl space-y-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-khata">
              {t("বাকি দেওয়া থেকে আদায় পর্যন্ত", "FROM CREDIT TO COLLECTION")}
            </p>
            <h2 className="bn-text text-2xl sm:text-3xl font-extrabold tracking-tight text-on-surface">
              {t("কাকে কত বাকি দেবেন, কীভাবে টাকা তুলবেন", "Who to trust, and how to get paid back")}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {(
              [
                {
                  icon: HeartHandshake,
                  tag: "CREDIT RISK • GEMINI",
                  title: t("ভরসা স্কোর", "Trust score"),
                  body: t(
                    "কতবার বাকি নিয়েছেন, সময়মতো দিয়েছেন কিনা, কত দিন বাকি, আংশিক পরিশোধ: এসব মিলিয়ে ০–১০০ স্কোর আর নিরাপদ বাকির সীমা। ব্যাখ্যা লেখে Gemini।",
                    "Credit count, on-time repayment, days outstanding and partial payments become a 0-100 score and a safe credit limit. Gemini explains it in Bangla."
                  ),
                  points: [t("সময়মতো জমা ৪০", "On-time 40"), t("নিয়মিত কেনাকাটা ৩০", "Regular 30"), t("সীমার মধ্যে ৩০", "Within limit 30")],
                },
                {
                  icon: BellRing,
                  tag: "DUE RECOVERY",
                  title: t("অটো বাকি আদায়", "Automatic due recovery"),
                  body: t(
                    "দেরি করা কাস্টমার নিজে থেকে ধরা পড়ে \"আজকের কাজ\"-এ ওঠে। নরম, সোজা বা জরুরি সুরে SMS ও WhatsApp রিমাইন্ডার, নির্দিষ্ট দিন পরপর অটো-রিমাইন্ডার।",
                    "Overdue customers are detected automatically. Soft, direct or urgent SMS/WhatsApp reminders, with repeating auto-reminders."
                  ),
                  points: ["SMS", "WhatsApp", t("ওভারডিউ ডিটেকশন", "Overdue detection")],
                },
                {
                  icon: QrCode,
                  tag: "SMART PAYMENT (DEMO)",
                  title: t("QR ও লিংকে টাকা নেওয়া", "Pay by QR or link"),
                  body: t(
                    "প্রতি কাস্টমারের জন্য Dynamic QR ও পেমেন্ট লিংক। bKash, Nagad, Rocket বা ব্যাংক বেছে পরিশোধ, যাচাই, সাথে সাথে খাতা আপডেট আর ডিজিটাল রসিদ।",
                    "Dynamic QR and payment link per customer. Pay via bKash, Nagad, Rocket or bank, verified, instant ledger update and a digital receipt."
                  ),
                  points: ["bKash", "Nagad", "Rocket", t("ব্যাংক", "Bank")],
                },
                {
                  icon: UserRound,
                  tag: "CUSTOMER PROFILE",
                  title: t("কাস্টমার প্রোফাইল ও লোকাল ভল্ট", "Customer profile & local vault"),
                  body: t(
                    "মোট কেনাকাটা, মোট পরিশোধ, এখনকার বাকি আর পরিশোধের ধারাবাহিকতা এক জায়গায়। পুরো খাতার ব্যাকআপ AES-256-GCM এনক্রিপ্টেড লোকাল ভল্টে।",
                    "Total purchase, total paid, outstanding due and payment reliability in one place. Full ledger backup in an AES-256-GCM encrypted local vault."
                  ),
                  points: [t("মোট কেনাকাটা", "Purchases"), t("পরিশোধ", "Paid"), "AES-256-GCM"],
                },
              ] as const
            ).map((f) => (
              <article
                key={f.tag}
                className="bg-surface border border-outline-variant rounded-2xl p-6 flex flex-col gap-4 fintech-card"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="w-11 h-11 rounded-xl bg-khata text-white grid place-items-center shrink-0">
                    <f.icon className="w-5 h-5" />
                  </span>
                  <span className="font-mono text-[10px] font-bold px-2 py-1 rounded-full bg-khata-soft text-khata text-right">
                    {f.tag}
                  </span>
                </div>
                <h3 className="bn-text text-lg font-extrabold text-on-surface">{f.title}</h3>
                <p className="bn-text text-sm text-on-surface-variant flex-1">{f.body}</p>
                <ul className="flex flex-wrap gap-1.5">
                  {f.points.map((pt) => (
                    <li key={pt} className="bn-text text-xs font-bold px-2.5 py-1 rounded-full bg-surface-low text-on-surface">
                      {pt}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Competitor Comparison Strip ("Notification != Consent" — Dark Vault Winner Spotlight) */}
      <section id="how-it-works" className="bg-surface-low border-t border-outline-variant py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
                {t("কেন দুই পক্ষের সম্মতি জরুরি", "WHY TWO-PARTY MATTERS")}
              </p>
              <h2 className="bn-text text-2xl sm:text-3xl font-extrabold tracking-tight text-on-surface mt-1">
                {t("নোটিফিকেশন ≠ সম্মতি", "Notification ≠ Consent")}
              </h2>
            </div>
            <p className="bn-text text-sm text-on-surface-variant max-w-md">
              {t(
                "প্রচলিত খাতা অ্যাপগুলো একতরফা — দোকানদার একা লিখে রাখেন। BakiBoi-এ ক্রেতার সম্মতি ছাড়া কোনো বাকি নিশ্চিত হয় না।",
                "Conventional khata apps are one-sided — only the merchant logs entries. In BakiBoi, no due becomes confirmed without the buyer's explicit consent."
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            <div className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 space-y-3">
              <p className="font-bold text-base text-on-surface bn-text">
                {t("কাগজের বাকি খাতা", "Paper Baki Khata")}
              </p>
              <ul className="space-y-2.5 text-sm text-on-surface-variant bn-text">
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-error shrink-0 mt-1" />
                  <span>
                    {t("হাতে লিখতে সময় নষ্ট ও ভুল হিসাব", "Slow handwriting & calculation errors")}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-error shrink-0 mt-1" />
                  <span>
                    {t("মাস শেষে ক্রেতার সাথে বাকি নিয়ে ঝগড়া", "Month-end disputes over credit totals")}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-error shrink-0 mt-1" />
                  <span>
                    {t("ব্যাংক CMSME লোনে গ্রহণযোগ্য নয়", "Not usable for CMSME bank loan files")}
                  </span>
                </li>
              </ul>
            </div>

            <div className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 space-y-3">
              <p className="font-bold text-base text-on-surface bn-text">
                {t(
                  "একতরফা অ্যাপ (TallyKhata / OkCredit)",
                  "One-Sided Apps (TallyKhata / OkCredit)"
                )}
              </p>
              <ul className="space-y-2.5 text-sm text-on-surface-variant bn-text">
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-error shrink-0 mt-1" />
                  <span>
                    {t("প্রতিটি পণ্য ম্যানুয়ালি টাইপ করতে হয়", "Every item requires manual typing")}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-error shrink-0 mt-1" />
                  <span>
                    {t("শুধু SMS নোটিফিকেশন — ক্রেতার সম্মতি নয়", "SMS alerts only — no buyer consent")}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-error shrink-0 mt-1" />
                  <span>
                    {t("রেকর্ড পরিবর্তনের ক্রিপ্টোগ্রাফিক প্রমাণ নেই", "No tamper-evident hash chain proof")}
                  </span>
                </li>
              </ul>
            </div>

            {/* Winning Dark Vault Column */}
            <div className="bank-card-surface text-vault-ink border border-vault-border rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-extrabold text-base text-vault-ink">BakiBoi SMEChain</p>
                <span className="px-2.5 py-0.5 rounded-full bg-vault-mid border border-gold-accent/45 text-gold-soft text-[11px] font-bold">
                  Two-Party
                </span>
              </div>
              <ul className="space-y-2.5 text-sm text-vault-muted bn-text">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-gold-soft shrink-0 mt-1" />
                  <span className="text-vault-ink">
                    {t(
                      "MRP ছবি + বাংলা ভয়েসে জিরো-টাইপিং বিল",
                      "Zero-typing MRP photo + Bangla voice billing"
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-gold-soft shrink-0 mt-1" />
                  <span className="text-vault-ink">
                    {t(
                      "ক্রেতার QR ✅/❌ সম্মতিতে Tamper-Evident চেইন",
                      "Buyer QR ✅/❌ consent sealed in HMAC chain"
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-gold-soft shrink-0 mt-1" />
                  <span className="text-vault-ink">
                    {t(
                      "১ ক্লিকে Anonymized CMSME Bank-Ready PDF",
                      "1-click Anonymized CMSME Bank-Ready A4 PDF"
                    )}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Deep Vault Trust Footer */}
      <footer
        id="trust"
        className="border-t border-vault-border bg-vault-deep text-vault-muted py-7"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <BakiBoiMark className="w-7 h-7 shrink-0 rounded-lg ring-1 ring-vault-muted/25" />
            <p className="bn-text text-vault-ink">
              <strong>BakiBoi (বাকিবই)</strong> • Team Avengers (BCC-34) • GDG DevFest BAIUST
            </p>
          </div>
          <p className="bn-text text-center sm:text-right text-vault-muted/90">
            {t(
              "Server-Authenticated, Tamper-Evident HMAC-SHA256 • ছবি ও ভয়েস Google Gemini-তে process হয় • Zero Generic Chatbot",
              "Server-Authenticated, Tamper-Evident HMAC-SHA256 • Media processed via Google Gemini • Zero Generic Chatbot"
            )}
          </p>
        </div>
      </footer>
    </div>
  );
}
