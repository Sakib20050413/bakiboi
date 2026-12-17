import { createClient } from "@supabase/supabase-js";

export function getSupabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getHmacSecret(): string {
  const secret = process.env.LEDGER_HMAC_SECRET;
  if (!secret) {
    throw new Error("Missing LEDGER_HMAC_SECRET");
  }
  return secret;
}

/** True when Supabase says the payments table/RPC (migration 002) does not exist yet. */
export function isMissingPaymentsSchema(message: string | undefined): boolean {
  if (!message) return false;
  return /rpc_record_payment|relation .*payments.* does not exist|Could not find the (function|table)|schema cache/i.test(
    message
  );
}

export function getGeminiConfig(): { apiKey: string; modelId: string } {
  const apiKey = process.env.GEMINI_API_KEY;
  const modelId = process.env.GEMINI_MODEL_ID || "gemini-2.5-flash";
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY");
  }
  return { apiKey, modelId };
}
