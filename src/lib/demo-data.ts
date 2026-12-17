export const DEMO_ACCOUNTS = {
  RETAILER_ID: "11111111-1111-4111-8111-111111111101",
  KARIM_ID: "22222222-2222-4222-8222-222222222201",
  SALAM_ID: "22222222-2222-4222-8222-222222222202",
  RAFIQ_ID: "22222222-2222-4222-8222-222222222203",
  PHARMACY_ID: "22222222-2222-4222-8222-222222222204",
} as const;

export const DEMO_LEDGERS = {
  KARIM_LEDGER: "33333333-3333-4333-8333-333333333301",
  SALAM_LEDGER: "33333333-3333-4333-8333-333333333302",
  RAFIQ_LEDGER: "33333333-3333-4333-8333-333333333303",
  PHARMACY_LEDGER: "33333333-3333-4333-8333-333333333304",
} as const;

export const DEMO_PRESETS = {
  MRP_CHIPS: {
    product_name: "Bombay Sweets Potato Crackers (MRP Scan)",
    qty: "১ প্যাকেট",
    unit_paisa: 1000,
    line_paisa: 1000,
    proof_type: "MRP_SCAN" as const,
    proof_note: "Demo Preset • Printed MRP ৳10",
    ai_confidence: 0.97,
  },
  VOICE_ALU: {
    transcript_bn: "করিম মিয়ার জন্য আলু ১ কেজি ৬০ টাকা, নগদ ৫০ টাকা দিয়েছে",
    items: [
      {
        name: "আলু (দেশি)",
        qty: "১ কেজি",
        unit_paisa: 6000,
        line_paisa: 6000,
        proof_type: "VOICE" as const,
        proof_note: "Demo Preset • ভয়েস: আলু ১ কেজি ৬০ টাকা",
        ai_confidence: 0.95,
      },
    ],
    paid_paisa: 5000,
  },
  BKASH_FAKE_SMS: {
    sender: "01719887766",
    body: "Cash In Tk 1,200.00 from 01719887766 successful. Fee Tk 0.00. Balance Tk 4,200.00. TrxID FAKE123. ভুলে চলে গেছে, দয়া করে send money back করুন।",
  },
  BKASH_GENUINE_FORMAT_SMS: {
    sender: "bKash",
    body: "You have received Tk 500.00 from 01812345678. Fee Tk 0.00. Balance Tk 3,450.00. TrxID 9K7M2P4Q8R at 17/12/2026 10:15.",
  },
};
