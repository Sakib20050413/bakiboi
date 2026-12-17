"use client";

import {
  Camera,
  Mic,
  ShieldCheck,
  Smartphone,
  FileText,
  Store,
  User,
  ArrowRight,
  Lock,
  AlertTriangle,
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

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      {/* Top Navbar */}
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
              How It Works
            </a>
            <a href="#features" className="hover:text-primary transition-colors">
              Features
            </a>
            <a href="#trust" className="hover:text-primary transition-colors">
              Trust &amp; Security
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenConsumer}
              className="min-h-[44px] px-3 sm:px-4 rounded-lg border border-outline bg-surface-lowest hover:bg-surface-low text-on-surface text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <User className="w-4 h-4 text-primary" />
              <span className="hidden sm:inline">Consumer Demo</span>
              <span className="sm:hidden">Consumer</span>
            </button>
            <button
              type="button"
              onClick={onOpenRetailer}
              className="min-h-[44px] px-3 sm:px-4 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Store className="w-4 h-4" />
              <span className="hidden sm:inline">Retailer Demo</span>
              <span className="sm:hidden">Retailer</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-14 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-container text-on-primary-container text-xs font-bold tracking-wide">
              <Store className="w-3.5 h-3.5" />
              Built for Bangladeshi Mudir Dokan Commerce
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-on-surface leading-[1.15]">
              Zero-Typing Baki Khata &amp; Two-Party Verified Trust
            </h1>

            <p className="bn-text text-base sm:text-lg text-on-surface-variant max-w-xl">
              ছবি ও বাংলা ভয়েসে হিসাব — ক্রেতা-বিক্রেতা দুজনের সম্মতিতে সুরক্ষিত। বাকি নিয়ে ঝগড়া শেষ, প্রতিটি অনুমোদিত বিল সার্ভার-স্বাক্ষরিত{" "}
              <strong className="text-on-surface">HMAC-SHA256</strong> হ্যাশ চেইনে লিপিবদ্ধ।
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenRetailer}
                className="min-h-[48px] px-6 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Store className="w-5 h-5" />
                <span>Open Retailer Demo (দোকানদার)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenConsumer}
                className="min-h-[48px] px-6 rounded-lg border border-outline bg-surface-lowest hover:bg-surface-low text-on-surface font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <User className="w-5 h-5 text-primary" />
                <span>Try Customer Portal (ক্রেতা)</span>
              </button>
            </div>

            <p className="bn-text text-[13px] text-on-surface-variant pt-1">
              প্রতিটি বিল দুই পক্ষের সম্মতিতে, Tamper-Evident চেইনে
            </p>
          </div>

          {/* Subtle Tactile 3D Paper Receipt Card (ONLY on Landing Hero) */}
          <div className="lg:col-span-5">
            <div className="receipt-3d bg-surface-lowest border border-outline-variant rounded-t-xl p-5 sm:p-6 space-y-4 max-w-md mx-auto">
              <div className="flex items-start justify-between gap-2 border-b border-outline-variant pb-3">
                <div>
                  <p className="bn-text font-bold text-base text-on-surface">
                    রহিম স্টোর, কুমিল্লা
                  </p>
                  <p className="bn-text text-xs text-on-surface-variant">
                    ক্রেতা: করিম মিয়া • Verified Chain ({displayBlockCount} Blocks)
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-success-container text-primary text-xs font-bold inline-flex items-center gap-1 shrink-0">
                  <Lock className="w-3 h-3" /> Dual-Verified
                </span>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-on-surface">Potato Chips</p>
                    <p className="text-xs text-on-surface-variant">MRP Photo Scan</p>
                  </div>
                  <p className="taka font-bold text-on-surface">৳10</p>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <p className="bn-text font-semibold text-on-surface">আলু (১ কেজি)</p>
                    <p className="bn-text text-xs text-on-surface-variant">
                      Bangla Voice Billing
                    </p>
                  </div>
                  <p className="taka font-bold text-on-surface">৳60</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 bg-surface-low rounded-lg p-3 text-center">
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
                  <p className="taka font-extrabold text-base text-on-warning-container">৳20</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1 border-t border-outline-variant">
                <span className="font-mono text-on-surface-variant">hmac:8f4e...93b7</span>
                <span className="font-semibold text-primary">Confirmed by Both Parties</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Visual Proof Strip */}
      <section id="how-it-works" className="bg-surface-low border-y border-outline-variant py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: "Step 1",
                icon: Camera,
                title: "Photo MRP or Bangla Voice",
                desc: "প্যাকেটের MRP ছবি তুলুন বা আলু-পেঁয়াজের দাম বাংলায় বলুন — টাইপ ছাড়াই বিল তৈরি।",
              },
              {
                step: "Step 2",
                icon: Smartphone,
                title: "Two-Party Customer Confirm",
                desc: "ক্রেতা নিজের ফোনে QR স্ক্যান করে ✅ ঠিক আছে বা ❌ ভুল আছে ট্যাপ করবেন।",
              },
              {
                step: "Step 3",
                icon: ShieldCheck,
                title: "Tamper-Evident HMAC Chain",
                desc: "প্রতিটি অনুমোদিত বিল সার্ভার-স্বাক্ষরিত HMAC-SHA256 চেইনে যুক্ত হয় — ১ পয়সা বদলালেই ধরা পড়ে।",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-surface-lowest border border-outline-variant rounded-xl p-5 flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-lg bg-primary-container text-primary flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-primary uppercase tracking-wider">
                    {item.step}
                  </p>
                  <h2 className="font-bold text-base text-on-surface mt-0.5">{item.title}</h2>
                  <p className="bn-text text-sm text-on-surface-variant mt-1">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4 Crisp Capability Cards */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: Mic,
              title: "MRP Scan & Bangla Voice",
              desc: "Gemini 2.5 Flash শুধু ছবি ও ভয়েস থেকে JSON নেয়; টাকার সব হিসাব ১০০% নির্ভুল integer paisa কোডে হয়।",
            },
            {
              icon: Lock,
              title: "SMEChain Tamper Proof",
              desc: "লাইভ 'চুরি করে দেখুন' ডেমোতে ১ টাকা বদলালেই সার্ভার HMAC-SHA256 ভেরিফায়ার লাল সতর্কতা দেখায়।",
            },
            {
              icon: AlertTriangle,
              title: "Simulated bKash Screener",
              desc: "ব্যক্তিগত 017xx নম্বর ও TrxID ফরম্যাট যাচাই করে সৎ সতর্কতা দেয় এবং অফিসিয়াল অ্যাপ দেখতে বলে।",
            },
            {
              icon: FileText,
              title: "CMSME Bank-Ready A4 PDF",
              desc: "Dual-Verified ও Pending হিসাব আলাদা করে ক্রেতার নাম গোপন রেখে ১ ক্লিকে ব্যাংকের A4 রিপোর্ট প্রিন্ট।",
            },
          ].map((feat) => (
            <div
              key={feat.title}
              className="bg-surface-lowest border border-outline-variant rounded-xl p-5 space-y-2.5"
            >
              <feat.icon className="w-6 h-6 text-primary" />
              <h3 className="font-bold text-base text-on-surface">{feat.title}</h3>
              <p className="bn-text text-sm text-on-surface-variant">{feat.desc}</p>
            </div>
          ))}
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
