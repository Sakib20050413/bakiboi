import { NextResponse } from "next/server";
import { getGeminiConfig } from "@/lib/supabase";
import { MrpScanResponseSchema } from "@/lib/schemas";
import { aiTakaToPaisa } from "@/lib/money";

export async function POST(req: Request) {
  try {
    const { imageBase64, mimeType = "image/jpeg" } = (await req.json()) as {
      imageBase64?: string;
      mimeType?: string;
    };

    if (!imageBase64) {
      return NextResponse.json(
        { ok: false, error: "পণ্যের ছবি পাওয়া যায়নি" },
        { status: 400 }
      );
    }

    const { apiKey, modelId } = getGeminiConfig();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent`;

    const prompt = `You are scanning a Bangladeshi retail product packet (e.g. chips, soap, biscuits, oil, snacks) to read the printed MRP (Maximum Retail Price in Bangladeshi Taka).
Return ONLY valid JSON matching:
{
  "product_name": "string (short Bengali or English product name)",
  "mrp_taka": number or null (ONLY the printed MRP in Taka, e.g. 10 or 25.50 — NEVER invent a price if unreadable, return null),
  "confidence": number between 0 and 1,
  "multiple_prices_found": boolean,
  "notes": "short note in Bengali"
}`;

    const resp = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: mimeType,
                  data: imageBase64.replace(/^data:[^;]+;base64,/, ""),
                },
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          thinkingConfig: { thinkingBudget: 0 },
        },
      }),
    });

    if (!resp.ok) {
      return NextResponse.json(
        { ok: false, error: `Gemini API ত্রুটি (${resp.status}) — আবার চেষ্টা করুন` },
        { status: 502 }
      );
    }

    const raw = await resp.json();
    const jsonText = raw?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!jsonText) {
      return NextResponse.json(
        { ok: false, error: "ছবি থেকে তথ্য পড়া যায়নি — আবার চেষ্টা করুন" },
        { status: 422 }
      );
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(jsonText);
    } catch {
      return NextResponse.json(
        { ok: false, error: "AI উত্তর পড়া যায়নি — ম্যানুয়ালি দাম দিন" },
        { status: 422 }
      );
    }

    const parsed = MrpScanResponseSchema.safeParse(parsedJson);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "AI ফরম্যাট অসঙ্গত — ম্যানুয়ালি দাম দিন" },
        { status: 422 }
      );
    }

    const { product_name, mrp_taka, confidence, multiple_prices_found, notes } =
      parsed.data;

    const mrp_paisa = mrp_taka !== null ? aiTakaToPaisa(mrp_taka) : 0;
    const needsReview = mrp_taka === null || confidence < 0.85 || multiple_prices_found;

    return NextResponse.json({
      ok: true,
      item: {
        name: product_name,
        qty: "১টি",
        unit_paisa: mrp_paisa,
        line_paisa: mrp_paisa,
        proof_type: "MRP_SCAN" as const,
        proof_note:
          mrp_taka !== null
            ? `MRP Scan • ৳${mrp_taka} (${Math.round(confidence * 100)}%)`
            : "MRP স্পষ্ট নয় — দাম যাচাই করুন",
        ai_confidence: confidence,
      },
      needsReview,
      notes,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "MRP scan failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
