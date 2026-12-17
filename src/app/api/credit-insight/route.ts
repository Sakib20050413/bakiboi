import { NextResponse } from "next/server";
import { z } from "zod";
import { getGeminiConfig } from "@/lib/supabase";

/**
 * Gemini writes a short plain-Bangla explanation + advice for a customer's ভরসা স্কোর.
 * The score itself is computed deterministically on the client (src/lib/credit.ts);
 * the AI never changes it. Only anonymous numbers are sent: no names, no phone numbers.
 */
const InsightRequestSchema = z.object({
  score: z.number().int().min(0).max(100),
  band: z.enum(["good", "watch", "risk"]),
  verifiedBillCount: z.number().int().min(0).max(100000),
  creditBillCount: z.number().int().min(0).max(100000),
  partialBillCount: z.number().int().min(0).max(100000),
  paymentCount: z.number().int().min(0).max(100000),
  disputedCount: z.number().int().min(0).max(100000),
  daysOutstanding: z.number().int().min(0).max(10000),
  outstandingTaka: z.number().min(0).max(1e9),
  totalPurchaseTaka: z.number().min(0).max(1e9),
  totalPaidTaka: z.number().min(0).max(1e9),
  limitTaka: z.number().min(0).max(1e9),
});

const InsightResponseSchema = z.object({
  summary_bn: z.string().min(1).max(400),
  advice_bn: z.string().min(1).max(300),
});

export async function POST(req: Request) {
  try {
    const parsed = InsightRequestSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "অবৈধ তথ্য" }, { status: 400 });
    }
    const p = parsed.data;

    const { apiKey, modelId } = getGeminiConfig();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent`;

    const instruction = `You advise a small Bangladeshi grocery shopkeeper about one credit (baki) customer.
The trust score (0-100) was already computed by fixed rules. Do NOT change or re-compute it.
Facts (anonymous): ${JSON.stringify(p)}
Write in simple, polite Bangla a shopkeeper understands (no English jargon, no percentages unless given).
- summary_bn: 1-2 short sentences explaining WHY the score is what it is, using these facts.
- advice_bn: 1 short practical sentence: how much more credit is safe, or what to do before giving more.
Never promise anything, never mention AI, never invent numbers not in the facts.
Return ONLY JSON: {"summary_bn": "...", "advice_bn": "..."}`;

    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: instruction }] }],
        generationConfig: {
          responseMimeType: "application/json",
          thinkingConfig: { thinkingBudget: 0 },
        },
      }),
    });

    if (!resp.ok) {
      return NextResponse.json({ ok: false, error: `Gemini ত্রুটি (${resp.status})` }, { status: 502 });
    }
    const raw = await resp.json();
    const text = raw?.candidates?.[0]?.content?.parts?.[0]?.text;
    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      return NextResponse.json({ ok: false, error: "AI উত্তর পড়া যায়নি" }, { status: 422 });
    }
    const out = InsightResponseSchema.safeParse(json);
    if (!out.success) {
      return NextResponse.json({ ok: false, error: "AI উত্তরের ফরম্যাট ঠিক নেই" }, { status: 422 });
    }
    return NextResponse.json({ ok: true, ...out.data, model: modelId });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Insight failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
