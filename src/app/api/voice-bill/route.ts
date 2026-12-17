import { NextResponse } from "next/server";
import { getGeminiConfig } from "@/lib/supabase";
import { VoiceBillResponseSchema } from "@/lib/schemas";
import { aiTakaToPaisa, computeBillTotals } from "@/lib/money";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      audioBase64?: string;
      mimeType?: string;
      transcriptText?: string;
    };

    if (!body.audioBase64 && !body.transcriptText?.trim()) {
      return NextResponse.json(
        { ok: false, error: "ভয়েস অডিও বা বাংলা টেক্সট দিন" },
        { status: 400 }
      );
    }

    const { apiKey, modelId } = getGeminiConfig();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent`;

    const instruction = `You are a Bangladeshi Mudir Dokan billing extractor. Parse the Bangla voice/text order into strict JSON.
Rules:
- Convert Bengali digits (০১২৩৪৫৬৭৮৯) to standard JSON numbers in TAKA (NEVER paisa).
- "নগদ ৫০ দিয়েছে" / "জমা ৫০" means paid_taka = 50. If nothing paid mentioned, paid_taka = 0.
- Do NOT compute total or baki; just extract each item's line_taka and paid_taka accurately.
Return ONLY valid JSON:
{
  "transcript_bn": "clean Bengali transcript of what was said",
  "customer_name_guess": "customer name if mentioned else null",
  "items": [{ "name": "item name in Bangla", "qty": "e.g. ১ কেজি", "line_taka": number, "confidence": 0.0-1.0 }],
  "paid_taka": number,
  "notes": "short Bangla note"
}`;

    const parts: Array<Record<string, unknown>> = [{ text: instruction }];
    if (body.audioBase64) {
      parts.push({
        inline_data: {
          mime_type: body.mimeType || "audio/webm",
          data: body.audioBase64.replace(/^data:[^;]+;base64,/, ""),
        },
      });
    } else if (body.transcriptText) {
      parts.push({ text: `Order text: ${body.transcriptText.trim()}` });
    }

    const resp = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: {
          responseMimeType: "application/json",
          thinkingConfig: { thinkingBudget: 0 },
        },
      }),
    });

    if (!resp.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: `Gemini ভয়েস ত্রুটি (${resp.status}) — টেক্সট লিখে চেষ্টা করুন`,
        },
        { status: 502 }
      );
    }

    const raw = await resp.json();
    const jsonText = raw?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!jsonText) {
      return NextResponse.json(
        { ok: false, error: "ভয়েস বুঝতে সমস্যা হয়েছে — আবার বলুন বা টেক্সট লিখুন" },
        { status: 422 }
      );
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(jsonText);
    } catch {
      return NextResponse.json(
        { ok: false, error: "ভয়েস থেকে JSON পাওয়া যায়নি — টেক্সট লিখে চেষ্টা করুন" },
        { status: 422 }
      );
    }

    const parsed = VoiceBillResponseSchema.safeParse(parsedJson);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "ভয়েস থেকে আইটেম আলাদা করা যায়নি" },
        { status: 422 }
      );
    }

    const { transcript_bn, customer_name_guess, items, paid_taka, notes } =
      parsed.data;

    // Deterministic integer-paisa conversion & math
    const normalizedItems = items.map((it) => {
      const linePaisa = aiTakaToPaisa(it.line_taka);
      return {
        name: it.name,
        qty: it.qty,
        unit_paisa: linePaisa,
        line_paisa: linePaisa,
        proof_type: "VOICE" as const,
        proof_note: `ভয়েস: ${transcript_bn.slice(0, 60)}`,
        ai_confidence: it.confidence,
      };
    });

    const paidPaisa = aiTakaToPaisa(paid_taka);
    let warning: string | null = null;
    let safePaidPaisa = paidPaisa;
    try {
      computeBillTotals(normalizedItems, paidPaisa);
    } catch {
      warning = "নগদ জমা মোট বিলের চেয়ে বেশি দেখাচ্ছে — দয়া করে জমা যাচাই করুন";
      safePaidPaisa = 0;
    }

    return NextResponse.json({
      ok: true,
      transcript_bn,
      customer_name_guess,
      items: normalizedItems,
      paid_paisa: safePaidPaisa,
      warning,
      notes,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Voice bill failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
