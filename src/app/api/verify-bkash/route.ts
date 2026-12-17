import { NextResponse } from "next/server";
import { screenBkashSms } from "@/lib/bkash";
import { getGeminiConfig } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      sender?: string;
      smsBody?: string;
      imageBase64?: string;
      mimeType?: string;
    };

    // Layer 1: Deterministic 0ms SMS rule check
    if (body.smsBody?.trim()) {
      const result = screenBkashSms(body.sender || "", body.smsBody);
      return NextResponse.json({ ok: true, mode: "SMS", result });
    }

    // Layer 2: Gemini multimodal screenshot inspection
    if (body.imageBase64) {
      const { apiKey, modelId } = getGeminiConfig();
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent`;

      const prompt = `Inspect this Bangladeshi bKash or Nagad payment screenshot for visual anomalies (edited font weight, misaligned numbers, personal mobile number posing as bKash/NAGAD, missing/invalid TrxID).
Return ONLY valid JSON:
{
  "verdict": "SUSPICIOUS" | "FORMAT_CONSISTENT" | "UNREADABLE",
  "sender_seen": "string",
  "trx_id": "string or null",
  "amount_taka": number or null,
  "findings_bn": ["1 to 3 short bullet findings in Bengali"]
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
                    mime_type: body.mimeType || "image/jpeg",
                    data: body.imageBase64.replace(/^data:[^;]+;base64,/, ""),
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
          { ok: false, error: `স্ক্রিনশট যাচাই ব্যর্থ (${resp.status})` },
          { status: 502 }
        );
      }

      const raw = await resp.json();
      const jsonText = raw?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!jsonText) {
        return NextResponse.json(
          { ok: false, error: "ছবি থেকে ফলাফল পাওয়া যায়নি" },
          { status: 422 }
        );
      }
      let ai: {
        verdict?: string;
        trx_id?: string | null;
        amount_taka?: number | null;
        findings_bn?: string[];
      };
      try {
        ai = JSON.parse(jsonText);
      } catch {
        return NextResponse.json(
          { ok: false, error: "AI ফলাফল পড়া যায়নি — স্পষ্ট স্ক্রিনশট দিন" },
          { status: 422 }
        );
      }

      const verdict: "SUSPICIOUS" | "FORMAT_CONSISTENT" | "UNREADABLE" =
        ai.verdict === "SUSPICIOUS" ||
        ai.verdict === "FORMAT_CONSISTENT" ||
        ai.verdict === "UNREADABLE"
          ? ai.verdict
          : "UNREADABLE";

      const titleMap = {
        SUSPICIOUS:
          "সন্দেহজনক প্রমাণ — ভরসা করবেন না, নিজের bKash/Nagad অ্যাপে ব্যালেন্স দেখুন",
        FORMAT_CONSISTENT:
          "ফরম্যাট মিল আছে — তবু নিজের অ্যাপে ব্যালেন্স নিশ্চিত করুন",
        UNREADABLE: "ছবি/টেক্সট স্পষ্ট নয় — পুনরায় আপলোড করুন",
      } as const;

      return NextResponse.json({
        ok: true,
        mode: "SCREENSHOT",
        result: {
          verdict,
          verdictTitleBn: titleMap[verdict],
          verdictAdviceBn:
            "সতর্কতা: এটি AI-সহায়তাপ্রাপ্ত সিমুলেটেড স্ক্রিনার। চূড়ান্ত নিশ্চিত হতে নিজের bKash/Nagad অ্যাপে ব্যালেন্স দেখুন।",
          flags: (ai.findings_bn || []).map((f: string) => ({
            label: "AI ভিজ্যুয়াল স্ক্রিনিং",
            passed: verdict === "FORMAT_CONSISTENT",
            detail: f,
          })),
          extractedTrxId: ai.trx_id || null,
          extractedAmountTaka: ai.amount_taka ?? null,
        },
      });
    }

    return NextResponse.json(
      { ok: false, error: "SMS টেক্সট অথবা স্ক্রিনশট দিন" },
      { status: 400 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Screener failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
