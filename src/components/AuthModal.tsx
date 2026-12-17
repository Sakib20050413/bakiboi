"use client";

import { useState } from "react";
import { ShieldCheck, Store, User, LogOut, X, AlertTriangle } from "lucide-react";

export interface DemoSession {
  role: "retailer" | "consumer";
  name: string;
  shopName?: string;
  phone: string;
}

interface AuthModalProps {
  open: boolean;
  session: DemoSession | null;
  verifiedBlockCount: number;
  onClose: () => void;
  onLogin: (session: DemoSession) => void;
  onLogout: () => void;
}

export function AuthModal({
  open,
  session,
  verifiedBlockCount,
  onClose,
  onLogin,
  onLogout,
}: AuthModalProps) {
  const [role, setRole] = useState<"retailer" | "consumer">("retailer");
  const [phone, setPhone] = useState("+88 01711-000101");
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (pin.trim() !== "1234") {
      setError("ভুল ডেমো PIN! হ্যাকাথন ডেমো PIN হলো: 1234");
      return;
    }
    if (role === "retailer") {
      onLogin({
        role: "retailer",
        name: "রহিম মিয়া",
        shopName: "রহিম স্টোর, কুমিল্লা",
        phone: phone || "+88 017XX-XXX101",
      });
    } else {
      onLogin({
        role: "consumer",
        name: "করিম মিয়া",
        phone: phone || "+88 018XX-XXX201",
      });
    }
    setPin("");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-surface-lowest border border-outline-variant rounded-xl w-full max-w-md p-5 sm:p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            <h2 className="bn-text font-bold text-lg text-on-surface">
              {session ? "অ্যাকাউন্ট ও সেশন" : "লগইন করুন (Demo Mode)"}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-lg hover:bg-surface-low flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Strict Mutual Exclusion: Logged-In vs Logged-Out */}
        {session ? (
          <div className="space-y-4">
            <div className="bg-surface-low rounded-xl p-4 space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                {session.role === "retailer" ? "🏪 Retailer Active" : "👤 Consumer Active"}
              </p>
              <p className="bn-text font-bold text-base text-on-surface">
                {session.shopName || session.name}
              </p>
              <p className="text-xs text-on-surface-variant">{session.phone}</p>
              <p className="text-xs font-semibold text-primary pt-1">
                🔒 {verifiedBlockCount} Dual-Verified HMAC-SHA256 Blocks Synced
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="min-h-[48px] w-full rounded-lg border-2 border-error text-on-error-container hover:bg-error-container font-bold bn-text text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>লগআউট করুন (Sign Out)</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-2 bg-surface-container p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setRole("retailer")}
                className={`min-h-[44px] rounded-md text-xs sm:text-sm font-bold bn-text flex items-center justify-center gap-1.5 cursor-pointer ${
                  role === "retailer"
                    ? "bg-primary text-on-primary"
                    : "text-on-surface-variant"
                }`}
              >
                <Store className="w-4 h-4" /> দোকানদার
              </button>
              <button
                type="button"
                onClick={() => setRole("consumer")}
                className={`min-h-[44px] rounded-md text-xs sm:text-sm font-bold bn-text flex items-center justify-center gap-1.5 cursor-pointer ${
                  role === "consumer"
                    ? "bg-primary text-on-primary"
                    : "text-on-surface-variant"
                }`}
              >
                <User className="w-4 h-4" /> কাস্টমার
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="bn-text block text-xs font-semibold text-on-surface">
                মোবাইল নম্বর (Bangladesh)
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="min-h-[44px] w-full px-3 rounded-lg border border-outline bg-surface-lowest text-sm text-on-surface"
              />
            </div>

            <div className="space-y-1.5">
              <label className="bn-text block text-xs font-semibold text-on-surface">
                ৪-ডিজিট ডেমো PIN (ডিফল্ট: 1234)
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                placeholder="1234"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="min-h-[44px] w-full px-3 rounded-lg border border-outline bg-surface-lowest text-sm text-on-surface"
              />
            </div>

            {error && (
              <div className="bg-error-container border border-error rounded-lg p-3 flex items-center gap-2 text-xs font-semibold text-on-error-container bn-text">
                <AlertTriangle className="w-4 h-4 text-error shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="min-h-[48px] w-full rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-bold bn-text text-sm cursor-pointer"
            >
              লগইন করুন (Sign In)
            </button>

            <div className="pt-2 border-t border-outline-variant space-y-2">
              <p className="text-xs font-semibold text-on-surface-variant text-center">
                1-Click Hackathon Demo Login:
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onLogin({
                      role: "retailer",
                      name: "রহিম মিয়া",
                      shopName: "রহিম স্টোর, কুমিল্লা",
                      phone: "+88 017XX-XXX101",
                    });
                    onClose();
                  }}
                  className="min-h-[44px] px-3 rounded-lg bg-primary-container text-on-primary-container text-xs font-bold bn-text cursor-pointer"
                >
                  🏪 রহিম স্টোর
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLogin({
                      role: "consumer",
                      name: "করিম মিয়া",
                      phone: "+88 018XX-XXX201",
                    });
                    onClose();
                  }}
                  className="min-h-[44px] px-3 rounded-lg bg-surface-low border border-outline text-on-surface text-xs font-bold bn-text cursor-pointer"
                >
                  👤 করিম মিয়া
                </button>
              </div>
            </div>

            <p className="bn-text text-[11px] text-on-surface-variant text-center">
              সার্ভার-স্বাক্ষরিত HMAC-SHA256 চেইন • ছবি ও ভয়েস Google Gemini-তে process হয়
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
