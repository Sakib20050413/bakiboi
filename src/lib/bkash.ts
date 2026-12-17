// Deterministic Simulated bKash / Nagad Proof Screener (Layer 1 — 0ms)
// Always outputs ONE of 3 honest verdicts and advises checking the official wallet app.

export type BkashVerdictLevel = "SUSPICIOUS" | "FORMAT_CONSISTENT" | "UNREADABLE";

export interface BkashCheckFlag {
  label: string;
  passed: boolean;
  detail: string;
}

export interface BkashScreenResult {
  verdict: BkashVerdictLevel;
  verdictTitleBn: string;
  verdictAdviceBn: string;
  flags: BkashCheckFlag[];
  extractedTrxId: string | null;
  extractedAmountTaka: number | null;
}

const OFFICIAL_SENDERS = new Set(["bkash", "nagad", "16247", "16167"]);
const PERSONAL_BD_NUMBER_RE = /(?:\+?88)?01[3-9]\d{8}/;
const TRX_ID_RE = /\bTrxID[:\s#-]*([A-Z0-9]{8,12})\b/i;
const AMOUNT_RE = /(?:Tk|BDT|৳)\s*([\d,]+(?:\.\d{1,2})?)/i;

export function screenBkashSms(senderRaw: string, smsBodyRaw: string): BkashScreenResult {
  const sender = senderRaw.trim();
  const body = smsBodyRaw.trim();

  if (body.length < 15) {
    return {
      verdict: "UNREADABLE",
      verdictTitleBn: "ছবি/টেক্সট স্পষ্ট নয় — পুনরায় আপলোড করুন",
      verdictAdviceBn:
        "সম্পূর্ণ SMS টেক্সট বা স্পষ্ট স্ক্রিনশট দিন এবং নিজের bKash/Nagad অ্যাপে ব্যালেন্স দেখুন।",
      flags: [
        {
          label: "Message Length",
          passed: false,
          detail: "SMS টেক্সট অসম্পূর্ণ বা খুব ছোট",
        },
      ],
      extractedTrxId: null,
      extractedAmountTaka: null,
    };
  }

  const flags: BkashCheckFlag[] = [];
  let suspicious = false;

  // 1. Sender ID check
  const senderLower = sender.toLowerCase();
  if (sender) {
    if (PERSONAL_BD_NUMBER_RE.test(sender)) {
      suspicious = true;
      flags.push({
        label: "Sender ID (প্রেরক)",
        passed: false,
        detail: `ব্যক্তিগত মোবাইল নম্বর (${sender}) থেকে এসেছে — অফিসিয়াল bKash/NAGAD বা 16247/16167 নয়!`,
      });
    } else if (OFFICIAL_SENDERS.has(senderLower)) {
      flags.push({
        label: "Sender ID (প্রেরক)",
        passed: true,
        detail: `অফিসিয়াল শর্টকোড/আলফানিউমেরিক প্যাটার্ন (${sender}) মিলেছে`,
      });
    } else {
      suspicious = true;
      flags.push({
        label: "Sender ID (প্রেরক)",
        passed: false,
        detail: `অপরিচিত প্রেরক "${sender}" (অফিসিয়াল তালিকা: bKash, NAGAD, 16247, 16167)`,
      });
    }
  } else {
    flags.push({
      label: "Sender ID (প্রেরক)",
      passed: false,
      detail: "প্রেরকের নাম/নম্বর দেওয়া হয়নি — যাচাই অসম্পূর্ণ",
    });
  }

  // 2. TrxID format check
  const trxMatch = body.match(TRX_ID_RE);
  const extractedTrxId = trxMatch ? trxMatch[1] : null;
  if (extractedTrxId) {
    flags.push({
      label: "TrxID ফরম্যাট",
      passed: true,
      detail: `বৈধ আলফানিউমেরিক TrxID পাওয়া গেছে: ${extractedTrxId}`,
    });
  } else {
    suspicious = true;
    flags.push({
      label: "TrxID ফরম্যাট",
      passed: false,
      detail: "বৈধ TrxID পাওয়া যায়নি বা ফরম্যাট অসঙ্গত",
    });
  }

  // 3. Amount & Receive keyword check
  const amtMatch = body.match(AMOUNT_RE);
  const extractedAmountTaka = amtMatch
    ? Number.parseFloat(amtMatch[1].replace(/,/g, ""))
    : null;
  const hasReceivePhrase = /received|cash\s*in|payment|টাকা\s*পেয়েছেন/i.test(body);

  if (extractedAmountTaka !== null && hasReceivePhrase) {
    flags.push({
      label: "পেমেন্ট বিবরণ",
      passed: true,
      detail: `টাকার পরিমাণ ৳${extractedAmountTaka.toLocaleString("en-IN")} এবং রিসিভ ফরম্যাট পাওয়া গেছে`,
    });
  } else {
    suspicious = true;
    flags.push({
      label: "পেমেন্ট বিবরণ",
      passed: false,
      detail: "স্ট্যান্ডার্ড Cash-In / Received / Payment কাঠামো মেলেনি",
    });
  }

  // 4. Scam red-flag phrases
  if (/send\s*money\s*back|ভুলে\s*চলে\s*গেছে|urgent\s*return|pin\s*দিন/i.test(body)) {
    suspicious = true;
    flags.push({
      label: "স্ক্যাম প্যাটার্ন",
      passed: false,
      detail: "সন্দেহজনক প্রতারণামূলক বাক্যাংশ শনাক্ত হয়েছে!",
    });
  }

  if (suspicious) {
    return {
      verdict: "SUSPICIOUS",
      verdictTitleBn:
        "সন্দেহজনক প্রমাণ — ভরসা করবেন না, নিজের bKash/Nagad অ্যাপে ব্যালেন্স দেখুন",
      verdictAdviceBn:
        "সতর্কতা: এটি AI-সহায়তাপ্রাপ্ত সিমুলেটেড স্ক্রিনার। টাকা নিশ্চিত করতে অবশ্যই নিজের bKash/Nagad অ্যাপের স্টেটমেন্ট চেক করুন।",
      flags,
      extractedTrxId,
      extractedAmountTaka,
    };
  }

  return {
    verdict: "FORMAT_CONSISTENT",
    verdictTitleBn: "ফরম্যাট মিল আছে — তবু নিজের অ্যাপে ব্যালেন্স নিশ্চিত করুন",
    verdictAdviceBn:
      "SMS ফরম্যাট অফিসিয়াল প্যাটার্নের সাথে মিলেছে, তবে এটি চূড়ান্ত প্রমাণ নয় — নিজের bKash/Nagad অ্যাপে ব্যালেন্স দেখুন।",
    flags,
    extractedTrxId,
    extractedAmountTaka,
  };
}
