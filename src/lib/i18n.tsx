"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";

export type AppLang = "bn" | "en";

interface LanguageContextValue {
  lang: AppLang;
  setLang: (next: AppLang) => void;
  toggleLang: () => void;
  /** Inline bilingual helper: t("বাংলা টেক্সট", "English text") */
  t: (bn: string, en: string) => string;
}

const STORAGE_KEY = "bakiboi_lang_pref";

const LanguageContext = createContext<LanguageContextValue>({
  lang: "bn",
  setLang: () => {},
  toggleLang: () => {},
  t: (bn) => bn,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLang>("bn");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "bn" || saved === "en") {
        setLangState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage errors in private contexts
    }
  }, []);

  const setLang = useCallback((next: AppLang) => {
    setLangState(next);
    if (typeof document !== "undefined") {
      document.documentElement.lang = next;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "bn" ? "en" : "bn");
  }, [lang, setLang]);

  const t = useCallback(
    (bn: string, en: string) => (lang === "bn" ? bn : en),
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}

/** Accessible Bangla / English language switcher (>=44px touch target, 375px safe) */
export function LanguageToggle({
  compact = false,
  variant = "light",
}: {
  compact?: boolean;
  variant?: "light" | "dark";
}) {
  const { lang, setLang, toggleLang } = useLang();
  const isDark = variant === "dark";

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggleLang}
        aria-label={lang === "bn" ? "Switch language to English" : "ভাষা বাংলায় পরিবর্তন করুন"}
        title={lang === "bn" ? "Switch to English" : "বাংলায় দেখুন"}
        className={`min-h-[44px] min-w-[44px] px-2.5 rounded-lg border text-xs font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer tactile-press shrink-0 ${
          isDark
            ? "border-vault-border bg-vault-mid hover:bg-primary text-vault-ink"
            : "border-outline bg-surface-lowest hover:bg-surface-low text-on-surface"
        }`}
      >
        <span
          className={
            lang === "bn"
              ? isDark
                ? "text-gold-soft"
                : "text-primary"
              : isDark
              ? "text-vault-muted/70"
              : "text-on-surface-variant"
          }
        >
          বাং
        </span>
        <span className={isDark ? "text-vault-border" : "text-outline-variant"}>/</span>
        <span
          className={
            lang === "en"
              ? isDark
                ? "text-gold-soft"
                : "text-primary"
              : isDark
              ? "text-vault-muted/70"
              : "text-on-surface-variant"
          }
        >
          EN
        </span>
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Language selection"
      className={`inline-flex items-center p-0.5 rounded-lg border shrink-0 ${
        isDark
          ? "bg-vault-mid border-vault-border"
          : "bg-surface-container border-outline/40"
      }`}
    >
      <button
        type="button"
        onClick={() => setLang("bn")}
        aria-pressed={lang === "bn"}
        className={`min-h-[40px] px-2.5 rounded-md text-xs font-bold bn-text cursor-pointer transition-colors ${
          lang === "bn"
            ? isDark
              ? "bg-vault-ink text-vault-deep shadow-xs"
              : "bg-primary text-on-primary shadow-xs"
            : isDark
            ? "text-vault-muted hover:text-vault-ink"
            : "text-on-surface-variant hover:text-on-surface"
        }`}
      >
        বাংলা
      </button>
      <button
        type="button"
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        className={`min-h-[40px] px-2.5 rounded-md text-xs font-bold cursor-pointer transition-colors ${
          lang === "en"
            ? isDark
              ? "bg-vault-ink text-vault-deep shadow-xs"
              : "bg-primary text-on-primary shadow-xs"
            : isDark
            ? "text-vault-muted hover:text-vault-ink"
            : "text-on-surface-variant hover:text-on-surface"
        }`}
      >
        EN
      </button>
    </div>
  );
}
