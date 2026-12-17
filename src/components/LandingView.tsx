"use client";

import { useState, useRef } from "react";
import {
  Camera,
  Mic,
  ShieldCheck,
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
  Link2,
} from "lucide-react";

interface LandingViewProps {
  onOpenRetailer: () => void;
  onOpenConsumer: () => void;
  verifiedBlockCount: number;
}

export function LandingView({
  onOpenRetailer,
  onOpenConsumer,
  verifiedBlockCount,
}: LandingViewProps) {
  const displayBlockCount = verifiedBlockCount > 0 ? verifiedBlockCount : 6;

  // Interactive 3D perspective tilt state (desktop pointer + glare coordinates)
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 30, active: false });
  // Interactive hero preview: let judges experience Tamper-Evident HMAC break in 1 tap!
  const [heroTampered, setHeroTampered] = useState(false);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || !cardRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 14; // max +/-7deg
    const rx = (0.5 - py) * 12; // max +/-6deg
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

  const chainBlocks = ["GENESIS", "#01", "#02", "#03", "#04", `#0${Math.min(displayBlockCount, 9)}`];

  return (
    <div className="min-h-screen bg-surface text-on-surface overflow-x-clip">
      {/* Top Navbar (375px safe — zero truncation) */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-extrabold text-base sm:text-lg tracking-tight leading-tight truncate">
                BakiBoi{" "}
                <span className="hidden sm:inline bn-text font-bold text-primary">
                  (বাকিবই)
                </span>
              </p>
              <p className="hidden sm:block text-[11px] text-on-surface-variant font-medium truncate">
                DokanLens AI • SMEChain Edition
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-on-surface-variant">
            <a href="#how-it-works" className="hover:text-primary transition-colors">
              Why Two-Party
            </a>
            <a href="#features" className="hover:text-primary transition-colors">
              Capabilities
            </a>
            <a href="#trust" className="hover:text-primary transition-colors">
              Trust &amp; Security
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenConsumer}
              className="min-h-[44px] px-3 sm:px-4 rounded-lg border border-outline bg-surface-lowest hover:bg-surface-low text-on-surface text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer tactile-press"
            >
              <User className="w-4 h-4 text-primary" />
              <span className="hidden sm:inline">Consumer Demo</span>
              <span className="sm:hidden">Consumer</span>
            </button>
            <button
              type="button"
              onClick={onOpenRetailer}
              className="min-h-[44px] px-3 sm:px-4 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer tactile-press"
            >
              <Store className="w-4 h-4" />
              <span className="hidden sm:inline">Retailer Demo</span>
              <span className="sm:hidden">Retailer</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section — Warm Editorial Ledger Grid + Interactive 3D Tactile Receipt */}
      <section className="relative ledger-grid-bg border-b border-outline-variant">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 70% at 50% 45%, transparent 30%, #FAF8F5 92%)",
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-14 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Editorial Pitch */}
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-container text-on-primary-container text-xs font-bold tracking-wide border border-primary/15">
                <Store className="w-3.5 h-3.5" />
                Built for Bangladeshi Mudir Dokan Commerce
              </span>

              <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold tracking-tight text-on-surface leading-[1.12]">
                Zero-Typing Baki Khata &amp; Two-Party Verified Trust
              </h1>

              <p className="bn-text text-base sm:text-lg text-on-surface-variant max-w-xl">
                ছবি ও বাংলা ভয়েসে হিসাব — ক্রেতা-বিক্রেতা দুজনের সম্মতিতে সুরক্ষিত। বাকি নিয়ে ঝগড়া শেষ, প্রতিটি অনুমোদিত বিল সার্ভার-স্বাক্ষরিত{" "}
                <strong className="text-on-surface">HMAC-SHA256</strong> হ্যাশ চেইনে লিপিবদ্ধ।
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenRetailer}
                  className="min-h-[48px] px-6 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm tactile-press"
                >
                  <Store className="w-5 h-5" />
                  <span>Open Retailer Demo (দোকানদার)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenConsumer}
                  className="min-h-[48px] px-6 rounded-lg border border-outline bg-surface-lowest hover:bg-surface-low text-on-surface font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer tactile-press"
                >
                  <User className="w-5 h-5 text-primary" />
                  <span>Try Customer Portal (ক্রেতা)</span>
                </button>
              </div>

              <p className="bn-text text-[13px] text-on-surface-variant pt-0.5">
                প্রতিটি বিল দুই পক্ষের সম্মতিতে, Tamper-Evident চেইনে
              </p>

              {/* Grounded Architecture Proof Strip (Zero Vanity Slop) */}
              <div className="grid grid-cols-3 gap-2.5 pt-2 max-w-lg">
                <div className="bg-surface-lowest/90 border border-outline-variant rounded-xl px-3 py-2.5">
                  <p className="font-mono text-[11px] font-bold text-primary">BIGINT PAISA</p>
                  <p className="bn-text text-[13px] font-semibold text-on-surface mt-0.5">
                    ১০০% নির্ভুল গণনা
                  </p>
                </div>
                <div className="bg-surface-lowest/90 border border-outline-variant rounded-xl px-3 py-2.5">
                  <p className="font-mono text-[11px] font-bold text-primary">2-PARTY QR</p>
                  <p className="bn-text text-[13px] font-semibold text-on-surface mt-0.5">
                    ক্রেতার ✅ সম্মতি
                  </p>
                </div>
                <div className="bg-surface-lowest/90 border border-outline-variant rounded-xl px-3 py-2.5">
                  <p className="font-mono text-[11px] font-bold text-primary">AES-256-GCM</p>
                  <p className="bn-text text-[13px] font-semibold text-on-surface mt-0.5">
                    এনক্রিপ্টেড ভল্ট
                  </p>
                </div>
              </div>
            </div>

            {/* Right Interactive 3D Tactile Paper Receipt Showcase (Stripe/Mercury Craft) */}
            <div className="lg:col-span-6 space-y-4">
              <div
                className="perspective-stage max-w-md mx-auto"
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
              >
                <div
                  ref={cardRef}
                  className={`receipt-3d rounded-t-xl border p-5 sm:p-6 space-y-4 overflow-hidden ${
                    heroTampered
                      ? "receipt-3d-tampered bg-error-container border-error animate-tamper-shake"
                      : "bg-surface-lowest border-outline-variant"
                  } ${!tilt.active && !heroTampered ? "animate-gentle-float" : ""}`}
                  style={{
                    transform: tilt.active
                      ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale3d(1.015, 1.015, 1.015)`
                      : "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
                    transition: tilt.active
                      ? "transform 90ms linear, background-color 180ms ease-out, border-color 180ms ease-out"
                      : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease-out, border-color 180ms ease-out",
                  }}
                >
                  {/* Cursor-Reactive Warm Specular Sheen (Subtle Paper-Emerald Light) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-t-xl transition-opacity duration-200"
                    style={{
                      opacity: tilt.active ? 1 : 0,
                      background: heroTampered
                        ? `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(220, 38, 38, 0.12), transparent 70%)`
                        : `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(6, 95, 70, 0.10), transparent 70%)`,
                    }}
                  />

                  {/* Receipt Header */}
                  <div className="relative flex items-start justify-between gap-2 border-b border-dashed border-outline-variant pb-3.5">
                    <div>
                      <p className="font-mono text-[10px] font-bold tracking-widest uppercase text-on-surface-variant">
                        SMECHAIN RECEIPT // BLOCK #0{Math.min(displayBlockCount, 9)}
                      </p>
                      <p className="bn-text font-bold text-base text-on-surface mt-0.5">
                        রহিম স্টোর, কুমিল্লা
                      </p>
                      <p className="bn-text text-[13px] text-on-surface-variant">
                        ক্রেতা: করিম মিয়া • Verified Chain ({displayBlockCount} Blocks)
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

                  {/* Itemized Rows */}
                  <div className="relative space-y-2.5">
                    <div className="flex items-center justify-between text-sm">
                      <div>
                        <p className="font-semibold text-on-surface">Potato Chips</p>
                        <p className="text-xs text-on-surface-variant">MRP Photo Scan • 97% conf</p>
                      </div>
                      <p className="taka font-bold text-on-surface">৳10</p>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div>
                        <p className="bn-text font-semibold text-on-surface">আলু (১ কেজি)</p>
                        <p className="bn-text text-xs text-on-surface-variant">
                          Bangla Voice Billing • &ldquo;আলু ১ কেজি ৬০ টাকা&rdquo;
                        </p>
                      </div>
                      <p className="taka font-bold text-on-surface">৳60</p>
                    </div>
                  </div>

                  {/* Deterministic Summary Well */}
                  <div
                    className={`relative grid grid-cols-3 gap-2 rounded-lg p-3 text-center border ${
                      heroTampered
                        ? "bg-surface-lowest border-error/40"
                        : "bg-surface-low border-outline-variant/60"
                    }`}
                  >
                    <div>
                      <p className="text-xs text-on-surface-variant">Total</p>
                      <p className="taka font-bold text-base text-on-surface">৳70</p>
                    </div>
                    <div>
                      <p className="text-xs text-on-surface-variant">Paid</p>
                      <p className="taka font-bold text-base text-primary">৳50</p>
                    </div>
                    <div>
                      <p className="text-xs text-on-surface-variant">Baki</p>
                      {heroTampered ? (
                        <p className="taka font-extrabold text-base text-error">
                          <span className="line-through opacity-60 mr-1">৳20</span>৳2
                        </p>
                      ) : (
                        <p className="taka font-extrabold text-base text-on-warning-container">
                          ৳20
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Tamper Proof / Cryptographic Footer */}
                  <div className="relative space-y-2.5 pt-1 border-t border-dashed border-outline-variant">
                    <div aria-hidden="true" className="h-4 w-full rounded-xs receipt-barcode" />
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span
                        className={`font-mono truncate ${
                          heroTampered ? "text-on-error-container font-bold" : "text-on-surface-variant"
                        }`}
                      >
                        {heroTampered ? "hmac:8f4e ≠ e91c (TAMPERED)" : "hmac:8f4e...93b7"}
                      </span>
                      <span
                        className={`font-semibold shrink-0 ${
                          heroTampered ? "text-error" : "text-primary"
                        }`}
                      >
                        {heroTampered ? "1-Taka Change Caught!" : "Confirmed by Both Parties"}
                      </span>
                    </div>

                    {/* Interactive 1-Tap 3D Preview Toggle */}
                    <button
                      type="button"
                      onClick={() => setHeroTampered((prev) => !prev)}
                      className={`min-h-[44px] w-full px-3 rounded-lg text-[13px] font-bold bn-text inline-flex items-center justify-center gap-1.5 cursor-pointer tactile-press ${
                        heroTampered
                          ? "bg-primary hover:bg-primary-hover text-on-primary"
                          : "bg-surface-low hover:bg-surface-container text-on-surface border border-outline/60"
                      }`}
                    >
                      {heroTampered ? (
                        <>
                          <RotateCcw className="w-4 h-4" />
                          <span>চেইন রিস্টোর করুন (Restore Verified)</span>
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="w-4 h-4 text-error" />
                          <span>চুরি করে দেখুন — ৳20 → ৳2 (3D Preview)</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Animated Linked HMAC Chain Ribbon under the 3D Receipt */}
              <div className="max-w-md mx-auto bg-surface-lowest/95 border border-outline-variant rounded-xl px-3.5 py-2.5 shadow-xs">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-[10px] font-bold tracking-wider uppercase text-on-surface-variant inline-flex items-center gap-1">
                    <Link2 className="w-3.5 h-3.5 text-primary" />
                    LIVE HMAC-SHA256 LEDGER CHAIN
                  </span>
                  <span
                    className={`font-mono text-[10px] font-bold ${
                      heroTampered ? "text-error" : "text-primary"
                    }`}
                  >
                    {heroTampered ? "BROKEN AT HEAD" : "ALL BLOCKS VALID"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 overflow-x-auto pb-0.5">
                  {chainBlocks.map((blk, idx) => {
                    const isHead = idx === chainBlocks.length - 1;
                    const broken = heroTampered && isHead;
                    return (
                      <div key={blk} className="flex items-center gap-1 shrink-0">
                        <span
                          className={`px-2 py-1 rounded-md font-mono text-[10px] font-bold border ${
                            broken
                              ? "bg-error-container border-error text-on-error-container"
                              : isHead
                              ? "bg-primary text-on-primary border-primary animate-chain-pulse"
                              : "bg-success-container border-primary/25 text-primary"
                          }`}
                        >
                          {blk}
                        </span>
                        {!isHead && (
                          <span
                            aria-hidden="true"
                            className={`text-[10px] font-mono ${
                              heroTampered && idx === chainBlocks.length - 2
                                ? "text-error font-bold"
                                : "text-on-surface-variant"
                            }`}
                          >
                            {heroTampered && idx === chainBlocks.length - 2 ? "✕" : "→"}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Asymmetric Fintech Bento Grid (Ramp / Stripe Architecture — Breaks Uniform AI-Slop Grid) */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-6">
        <div className="max-w-2xl space-y-1.5">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
            BUILT FOR SPEED &amp; AUDITABILITY
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-on-surface">
            Every Interaction Earns Trust — Zero Chatbot Clutter
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Bento 1 (Wide 7 cols): Zero-Typing Capture */}
          <div className="lg:col-span-7 bg-surface-lowest border border-outline-variant rounded-xl p-6 space-y-4 fintech-card">
            <div className="flex items-center justify-between gap-3">
              <div className="w-11 h-11 rounded-lg bg-primary-container text-primary flex items-center justify-center shrink-0">
                <Camera className="w-5 h-5" />
              </div>
              <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full bg-surface-low text-on-surface-variant border border-outline-variant">
                GEMINI 2.5 FLASH → ZOD JSON
              </span>
            </div>
            <div>
              <h3 className="font-bold text-lg text-on-surface">
                Product MRP Photo + Bangla Voice Billing
              </h3>
              <p className="bn-text text-sm text-on-surface-variant mt-1">
                প্যাকেটের MRP ছবি তুলুন বা আলু-পেঁয়াজের দাম বাংলায় বলুন। AI শুধু structured JSON দেয় — টাকার সব হিসাব ১০০% নির্ভুল integer paisa কোডে হয়।
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div className="rounded-lg bg-surface-low border border-outline-variant p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Camera className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-xs font-bold text-on-surface truncate">
                    Potato Chips MRP
                  </span>
                </div>
                <span className="taka text-xs font-extrabold text-primary shrink-0">৳10</span>
              </div>
              <div className="rounded-lg bg-surface-low border border-outline-variant p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Mic className="w-4 h-4 text-primary shrink-0" />
                  <span className="bn-text text-xs font-bold text-on-surface truncate">
                    আলু ১ কেজি • নগদ ৳50
                  </span>
                </div>
                <span className="taka text-xs font-extrabold text-on-warning-container shrink-0">
                  বাকি ৳20
                </span>
              </div>
            </div>
          </div>

          {/* Bento 2 (5 cols): Two-Party QR & Tamper Proof */}
          <div className="lg:col-span-5 bg-surface-lowest border border-outline-variant rounded-xl p-6 space-y-4 fintech-card">
            <div className="flex items-center justify-between gap-3">
              <div className="w-11 h-11 rounded-lg bg-success-container text-primary flex items-center justify-center shrink-0 border border-primary/20">
                <Smartphone className="w-5 h-5" />
              </div>
              <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full bg-success-container text-primary">
                REAL SERVER VERIFY
              </span>
            </div>
            <div>
              <h3 className="font-bold text-lg text-on-surface">
                Two-Party QR Confirm &amp; SMEChain
              </h3>
              <p className="bn-text text-sm text-on-surface-variant mt-1">
                ক্রেতা নিজের ফোনে QR স্ক্যান করে ✅ ঠিক আছে বা ❌ ভুল আছে ট্যাপ করেন। অনুমোদিত বিলে ১ পয়সা বদলালেই সার্ভার HMAC-SHA256 লাল সতর্কতা দেয়।
              </p>
            </div>
            <div className="rounded-lg bg-surface-low border border-outline-variant p-3 font-mono text-[11px] text-on-surface-variant flex items-center justify-between">
              <span>SELECT ... FOR UPDATE</span>
              <span className="text-primary font-bold">APPEND-ONLY</span>
            </div>
          </div>

          {/* Bento 3 (5 cols): Honest Simulated bKash Screener */}
          <div className="lg:col-span-5 bg-surface-lowest border border-outline-variant rounded-xl p-6 space-y-4 fintech-card">
            <div className="flex items-center justify-between gap-3">
              <div className="w-11 h-11 rounded-lg bg-warning-container text-on-warning-container flex items-center justify-center shrink-0 border border-warning/30">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container">
                3 HONEST VERDICTS
              </span>
            </div>
            <div>
              <h3 className="font-bold text-lg text-on-surface">
                Simulated bKash/Nagad Screener
              </h3>
              <p className="bn-text text-sm text-on-surface-variant mt-1">
                ব্যক্তিগত <code className="font-mono text-xs">017xx</code> নম্বর, TrxID ফরম্যাট ও ব্যালেন্স যাচাই করে সৎ সতর্কতা দেয় — এবং সবসময় অফিসিয়াল অ্যাপে ব্যালেন্স দেখতে বলে।
              </p>
            </div>
          </div>

          {/* Bento 4 (Wide 7 cols): CMSME Bank-Ready A4 PDF & AES-256-GCM Vault */}
          <div className="lg:col-span-7 bg-surface-lowest border border-outline-variant rounded-xl p-6 space-y-4 fintech-card">
            <div className="flex items-center justify-between gap-3">
              <div className="w-11 h-11 rounded-lg bg-primary-container text-primary flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container">
                A4 PRINT + AES-256-GCM
              </span>
            </div>
            <div>
              <h3 className="font-bold text-lg text-on-surface">
                CMSME Bank-Ready A4 PDF &amp; Encrypted Local Vault
              </h3>
              <p className="bn-text text-sm text-on-surface-variant mt-1">
                Dual-Verified ও Pending হিসাব আলাদা করে ক্রেতার নাম গোপন রেখে ১ ক্লিকে ব্যাংকের A4 রিপোর্ট প্রিন্ট। সাথে ব্রাউজার Web Crypto AES-256-GCM এনক্রিপ্টেড ব্যাকআপ।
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

      {/* Competitor Comparison Strip ("Notification != Consent") */}
      <section id="how-it-works" className="bg-surface-low border-y border-outline-variant py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
                WHY TWO-PARTY MATTERS
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-on-surface mt-1">
                Notification ≠ Consent
              </h2>
            </div>
            <p className="bn-text text-sm text-on-surface-variant max-w-md">
              প্রচলিত খাতা অ্যাপগুলো একতরফা — দোকানদার একা লিখে রাখেন। BakiBoi-এ ক্রেতার সম্মতি ছাড়া কোনো বাকি নিশ্চিত হয় না।
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Paper Khata */}
            <div className="bg-surface-lowest border border-outline-variant rounded-xl p-5 space-y-3">
              <p className="font-bold text-base text-on-surface">Paper Baki Khata</p>
              <ul className="space-y-2 text-sm text-on-surface-variant bn-text">
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-error shrink-0 mt-1" />
                  <span>হাতে লিখতে সময় নষ্ট ও ভুল হিসাব</span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-error shrink-0 mt-1" />
                  <span>মাস শেষে ক্রেতার সাথে বাকি নিয়ে ঝগড়া</span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-error shrink-0 mt-1" />
                  <span>ব্যাংক CMSME লোনে গ্রহণযোগ্য নয়</span>
                </li>
              </ul>
            </div>

            {/* One-Sided Apps */}
            <div className="bg-surface-lowest border border-outline-variant rounded-xl p-5 space-y-3">
              <p className="font-bold text-base text-on-surface">
                One-Sided Apps (TallyKhata / OkCredit)
              </p>
              <ul className="space-y-2 text-sm text-on-surface-variant bn-text">
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-error shrink-0 mt-1" />
                  <span>প্রতিটি পণ্য ম্যানুয়ালি টাইপ করতে হয়</span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-error shrink-0 mt-1" />
                  <span>শুধু SMS নোটিফিকেশন — ক্রেতার সম্মতি নয়</span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-error shrink-0 mt-1" />
                  <span>রেকর্ড পরিবর্তনের ক্রিপ্টোগ্রাফিক প্রমাণ নেই</span>
                </li>
              </ul>
            </div>

            {/* BakiBoi SMEChain */}
            <div className="bg-surface-lowest border-2 border-primary rounded-xl p-5 space-y-3 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="font-extrabold text-base text-primary">BakiBoi SMEChain</p>
                <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container text-[11px] font-bold">
                  Two-Party
                </span>
              </div>
              <ul className="space-y-2 text-sm text-on-surface bn-text">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-primary shrink-0 mt-1" />
                  <span>MRP ছবি + বাংলা ভয়েসে জিরো-টাইপিং বিল</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-primary shrink-0 mt-1" />
                  <span>ক্রেতার QR ✅/❌ সম্মতিতে Tamper-Evident চেইন</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-primary shrink-0 mt-1" />
                  <span>১ ক্লিকে Anonymized CMSME Bank-Ready PDF</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Footer */}
      <footer id="trust" className="border-t border-outline-variant bg-surface-lowest py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-on-surface-variant">
          <p className="bn-text">
            <strong>Team Avengers (BCC-34)</strong> • GDG DevFest Hackathon by BAIUST Computer Club
          </p>
          <p className="bn-text">
            Server-Authenticated, Tamper-Evident HMAC-SHA256 • ছবি ও ভয়েস Google Gemini-তে process হয় • Zero Generic Chatbot
          </p>
        </div>
      </footer>
    </div>
  );
}
