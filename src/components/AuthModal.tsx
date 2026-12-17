"use client";

import { useState, useEffect, useRef } from "react";
import {
  ShieldCheck,
  Store,
  User,
  LogOut,
  X,
  AlertTriangle,
  Download,
  Upload,
  Lock,
} from "lucide-react";
import {
  encryptVaultBackup,
  decryptVaultBackup,
  type EncryptedVaultEnvelope,
} from "@/lib/vault";
import type { LedgerApiPayload } from "@/lib/client-utils";
import { BakiBoiMark } from "@/components/BakiBoiLogo";
import { useLang } from "@/lib/i18n";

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
  ledgerData: LedgerApiPayload | null;
  onClose: () => void;
  onLogin: (session: DemoSession) => void;
  onLogout: () => void;
}

export function AuthModal({
  open,
  session,
  verifiedBlockCount,
  ledgerData,
  onClose,
  onLogin,
  onLogout,
}: AuthModalProps) {
  const { t } = useLang();
  const [role, setRole] = useState<"retailer" | "consumer">("retailer");
  const [phone, setPhone] = useState("+88 01711-000101");
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);

  // AES-256-GCM Encrypted Local Backup state
  const [vaultPassphrase, setVaultPassphrase] = useState("1234");
  const [vaultBusy, setVaultBusy] = useState(false);
  const [vaultMsg, setVaultMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const restoreInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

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

  async function handleExportEncryptedBackup() {
    if (!ledgerData || vaultBusy) return;
    setVaultBusy(true);
    setVaultMsg(null);
    try {
      const envelope = await encryptVaultBackup(
        {
          exportedBy: session?.shopName || session?.name || "BakiBoi Demo",
          exportedAt: new Date().toISOString(),
          verifiedBlocks: verifiedBlockCount,
          ledgers: ledgerData.ledgers,
          transactions: ledgerData.transactions,
        },
        vaultPassphrase
      );
      const blob = new Blob([JSON.stringify(envelope, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `bakiboi-aes256gcm-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setVaultMsg({
        type: "ok",
        text: `✅ AES-256-GCM এনক্রিপ্টেড ব্যাকআপ ডাউনলোড হয়েছে (100k PBKDF2 + fresh 96-bit IV)!`,
      });
    } catch (err) {
      setVaultMsg({
        type: "err",
        text: err instanceof Error ? err.message : "ব্যাকআপ তৈরি করা যায়নি",
      });
    } finally {
      setVaultBusy(false);
    }
  }

  async function handleRestoreBackupFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setVaultBusy(true);
    setVaultMsg(null);
    try {
      const text = await file.text();
      const envelope = JSON.parse(text) as EncryptedVaultEnvelope;
      const decrypted = await decryptVaultBackup<{
        exportedBy?: string;
        verifiedBlocks?: number;
        transactions?: unknown[];
      }>(envelope, vaultPassphrase);
      setVaultMsg({
        type: "ok",
        text: `🔓 AES-256-GCM আনলক সফল! ${decrypted.exportedBy || "BakiBoi"} — ${
          decrypted.transactions?.length ?? 0
        }টি লেনদেন (${decrypted.verifiedBlocks ?? 0} Verified Blocks) অক্ষত আছে।`,
      });
    } catch (err) {
      setVaultMsg({
        type: "err",
        text:
          err instanceof Error
            ? err.message
            : "ভুল PIN/Passphrase অথবা ফাইলটি ক্ষতিগ্রস্ত",
      });
    } finally {
      setVaultBusy(false);
      if (restoreInputRef.current) restoreInputRef.current.value = "";
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-surface-lowest border border-outline-variant rounded-xl w-full max-w-md p-5 sm:p-6 space-y-4 shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BakiBoiMark className="w-8 h-8 rounded-lg shrink-0" />
            <h2 id="auth-modal-title" className="bn-text font-bold text-lg text-on-surface">
              {session
                ? t("সেশন ও AES-256-GCM ব্যাকআপ", "Session & AES-256-GCM Backup")
                : t("লগইন করুন (Demo Mode)", "Sign In (Demo Mode)")}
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

            {/* Genuine Browser Web Crypto AES-256-GCM Encrypted Backup */}
            <div className="border border-outline-variant rounded-xl p-4 space-y-3 bg-surface-lowest">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-primary" />
                <p className="bn-text text-sm font-bold text-on-surface">
                  AES-256-GCM এনক্রিপ্টেড লোকাল ব্যাকআপ
                </p>
              </div>
              <p className="bn-text text-xs text-on-surface-variant">
                PBKDF2-Protected Convenience PIN অথবা শক্তিশালী Passphrase দিন (key শুধু RAM-এ থাকে)।
              </p>

              <div className="space-y-1">
                <label
                  htmlFor="vault-passphrase-input"
                  className="bn-text block text-xs font-semibold text-on-surface"
                >
                  ভল্ট PIN / Passphrase (ডিফল্ট: 1234 — ভুল দিলে আনলক ব্যর্থ হবে!)
                </label>
                <input
                  id="vault-passphrase-input"
                  type="password"
                  value={vaultPassphrase}
                  onChange={(e) => setVaultPassphrase(e.target.value)}
                  className="min-h-[44px] w-full px-3 rounded-lg border border-outline bg-surface-lowest text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={vaultBusy || !ledgerData}
                  onClick={handleExportEncryptedBackup}
                  className="min-h-[44px] px-3 rounded-lg bg-primary-container text-on-primary-container hover:bg-primary/20 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Export (.json)</span>
                </button>
                <input
                  ref={restoreInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleRestoreBackupFile}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={vaultBusy}
                  onClick={() => restoreInputRef.current?.click()}
                  className="min-h-[44px] px-3 rounded-lg border border-outline bg-surface-low hover:bg-surface-container text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>Verify Restore</span>
                </button>
              </div>

              {vaultMsg && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`rounded-lg p-2.5 text-xs font-semibold bn-text ${
                    vaultMsg.type === "ok"
                      ? "bg-success-container text-primary border border-primary/30"
                      : "bg-error-container text-on-error-container border border-error"
                  }`}
                >
                  {vaultMsg.text}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setVaultPassphrase("");
                setVaultMsg(null);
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
                aria-pressed={role === "retailer"}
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
                aria-pressed={role === "consumer"}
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
              <label
                htmlFor="auth-phone-input"
                className="bn-text block text-xs font-semibold text-on-surface"
              >
                মোবাইল নম্বর (Bangladesh)
              </label>
              <input
                id="auth-phone-input"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="min-h-[44px] w-full px-3 rounded-lg border border-outline bg-surface-lowest text-sm text-on-surface"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="auth-pin-input"
                className="bn-text block text-xs font-semibold text-on-surface"
              >
                ৪-ডিজিট ডেমো PIN (ডিফল্ট: 1234)
              </label>
              <input
                id="auth-pin-input"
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
              <div
                role="alert"
                aria-live="assertive"
                className="bg-error-container border border-error rounded-lg p-3 flex items-center gap-2 text-xs font-semibold text-on-error-container bn-text"
              >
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
