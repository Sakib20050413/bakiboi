import { z } from "zod";

// Always ask Gemini for Taka (amount_taka / mrp_taka), NEVER paisa!
// Deterministic TypeScript code converts Taka -> integer paisa via takaToPaisa().

export const MrpScanResponseSchema = z.object({
  product_name: z.string().min(1),
  mrp_taka: z.number().nonnegative().nullable(),
  confidence: z.number().min(0).max(1),
  multiple_prices_found: z.boolean().default(false),
  notes: z.string().default(""),
});

export const VoiceBillItemSchema = z.object({
  name: z.string().min(1),
  qty: z.string().default("১টি"),
  line_taka: z.number().nonnegative(),
  confidence: z.number().min(0).max(1).default(0.9),
});

export const VoiceBillResponseSchema = z.object({
  transcript_bn: z.string().min(1),
  customer_name_guess: z.string().nullable().default(null),
  items: z.array(VoiceBillItemSchema).min(1),
  paid_taka: z.number().nonnegative().default(0),
  notes: z.string().default(""),
});

export const CreateTxRequestSchema = z.object({
  ledger_id: z.string().uuid(),
  idempotency_key: z.string().min(8).max(128),
  created_by_account_id: z.string().uuid(),
  source_mode: z.enum(["MRP_SCAN", "VOICE", "MANUAL", "CORRECTION"]),
  items: z
    .array(
      z.object({
        name: z.string().min(1),
        qty: z.string().min(1),
        unit_paisa: z.number().int().nonnegative(),
        line_paisa: z.number().int().nonnegative(),
        proof_type: z.enum(["MRP_SCAN", "VOICE", "MANUAL"]),
        proof_note: z.string().optional(),
        ai_confidence: z.number().min(0).max(1).optional(),
      })
    )
    .min(1),
  paid_paisa: z.number().int().nonnegative(),
});

export const ConfirmTxRequestSchema = z
  .object({
    tx_id: z.string().uuid(),
    confirm_token: z.string().min(8).optional(),
    demo_consumer_pin: z.string().min(4).optional(),
    confirmed_by_account_id: z.string().uuid(),
  })
  .refine((v) => Boolean(v.confirm_token || v.demo_consumer_pin), {
    message: "Either confirm_token (from QR) or demo_consumer_pin is required",
  });

export const DisputeTxRequestSchema = z
  .object({
    tx_id: z.string().uuid(),
    confirm_token: z.string().min(8).optional(),
    demo_consumer_pin: z.string().min(4).optional(),
    dispute_by_account_id: z.string().uuid(),
    reason: z.string().min(2).max(200),
  })
  .refine((v) => Boolean(v.confirm_token || v.demo_consumer_pin), {
    message: "Either confirm_token (from QR) or demo_consumer_pin is required",
  });
