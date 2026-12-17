/**
 * Demo session helpers (client-only).
 *
 * BakiBoi runs in hackathon "Demo Mode": the ledger data in Supabase belongs to
 * one demo shop and its customers, so a successful sign-in maps to that demo
 * account. The session itself lives only in this browser (localStorage) and
 * never carries secrets.
 */

export type SessionRole = "retailer" | "consumer";

export interface DemoSession {
  role: SessionRole;
  name: string;
  shopName?: string;
  phone: string;
}

const STORAGE_KEY = "bakiboi-session-v1";
export const DEMO_PIN = "1234";

/** Accepts 01XXXXXXXXX, 8801XXXXXXXXX or +8801XXXXXXXXX (spaces/dashes allowed). */
export function normalizeBdPhone(input: string): string | null {
  const digits = input.replace(/[\s-]/g, "");
  const m = /^(?:\+?88)?(01[3-9]\d{8})$/.exec(digits);
  return m ? m[1] : null;
}

/** 01711000101 -> +88 01711-000101 */
export function formatBdPhone(local: string): string {
  return `+88 ${local.slice(0, 5)}-${local.slice(5)}`;
}

export function demoAccount(role: SessionRole, phone?: string): DemoSession {
  if (role === "retailer") {
    return {
      role,
      name: "রহিম মিয়া",
      shopName: "রহিম স্টোর, কুমিল্লা",
      phone: phone ?? "+88 01711-000101",
    };
  }
  return { role, name: "করিম মিয়া", phone: phone ?? "+88 01811-000201" };
}

export function loadSession(): DemoSession | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Partial<DemoSession>;
    if ((s.role === "retailer" || s.role === "consumer") && typeof s.name === "string" && typeof s.phone === "string") {
      return { role: s.role, name: s.name, phone: s.phone, shopName: s.shopName };
    }
  } catch {
    /* corrupt or blocked storage: treat as signed out */
  }
  return null;
}

export function saveSession(s: DemoSession | null): void {
  try {
    if (s) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable (private mode): session stays in memory only */
  }
}
