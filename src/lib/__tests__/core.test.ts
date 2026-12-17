import { describe, it, expect } from "vitest";
import {
  takaToPaisa,
  formatTaka,
  computeBillTotals,
  computeBalanceSummary,
} from "../money";
import {
  GENESIS_HASH,
  canonicalizeItems,
  signBlockHmac,
  verifyLedgerChain,
  type ChainBlockRecord,
} from "../chain";
import { screenBkashSms } from "../bkash";
import { MrpScanResponseSchema, VoiceBillResponseSchema } from "../schemas";
import { encryptVaultBackup, decryptVaultBackup } from "../vault";

const TEST_SECRET = "a".repeat(64);
const LEDGER_ID = "33333333-3333-4333-8333-333333333301";
const RETAILER_ID = "11111111-1111-4111-8111-111111111101";
const CONSUMER_ID = "22222222-2222-4222-8222-222222222201";

describe("Integer Paisa Money Engine", () => {
  it("converts Taka cleanly to integer paisa without float drift", () => {
    expect(takaToPaisa(10) + takaToPaisa(20)).toBe(3000);
    expect(takaToPaisa("৳70.50")).toBe(7050);
    expect(formatTaka(7000)).toBe("৳70");
    expect(formatTaka(120000)).toBe("৳1,200");
  });

  it("rejects >2 decimal places, negative amounts, and paid > total", () => {
    expect(() => takaToPaisa("10.123")).toThrow();
    expect(() => takaToPaisa(-5)).toThrow();
    expect(() =>
      computeBillTotals([{ line_paisa: 7000 }], 8000)
    ).toThrow(/cannot exceed Total/);
  });

  it("strictly separates Confirmed vs Pending Baki (never mixes Tk20 into Tk1,200)", () => {
    const summary = computeBalanceSummary([
      { status: "DUAL_VERIFIED", baki_paisa: 30000 },
      { status: "DUAL_VERIFIED", baki_paisa: 90000 },
      { status: "PENDING_CONFIRM", baki_paisa: 2000 },
    ]);
    expect(summary.confirmedBakiPaisa).toBe(120000);
    expect(summary.pendingBakiPaisa).toBe(2000);
    expect(summary.confirmedBakiPaisa).not.toBe(122000);
  });
});

describe("Server-Authenticated HMAC-SHA256 Hash Chain (SMEChain)", () => {
  function buildCleanChain(count: number): ChainBlockRecord[] {
    const blocks: ChainBlockRecord[] = [];
    let prev = GENESIS_HASH;
    for (let i = 1; i <= count; i++) {
      const itemsJson = canonicalizeItems([
        {
          name: `পণ্য #${i}`,
          qty: "১টি",
          unit_paisa: 20000,
          line_paisa: 20000,
          proof_type: "VOICE",
          proof_note: "ডেমো ভয়েস",
        },
      ]);
      const base = {
        ledger_id: LEDGER_ID,
        seq_no: i,
        prev_hash: prev,
        created_by_account_id: RETAILER_ID,
        confirmed_by_account_id: CONSUMER_ID,
        total_paisa: 20000,
        paid_paisa: 0,
        baki_paisa: 20000,
        items_canonical_json: itemsJson,
        confirmed_at_iso: `2026-12-1${i}T06:00:00.000Z`,
      };
      const hmac = signBlockHmac(base, TEST_SECRET);
      blocks.push({ ...base, id: `tx-${i}`, record_hmac: hmac });
      prev = hmac;
    }
    return blocks;
  }

  it("passes verification on a clean 6-block chain anchored at GENESIS", () => {
    const chain = buildCleanChain(6);
    const res = verifyLedgerChain(chain, TEST_SECRET);
    expect(res.valid).toBe(true);
    expect(res.verifiedBlocks).toBe(6);
    expect(res.brokenIndex).toBeNull();
  });

  it("detects 1-paisa tamper at exact block index #3", () => {
    const chain = buildCleanChain(6);
    chain[2] = { ...chain[2], baki_paisa: 19999 };
    const res = verifyLedgerChain(chain, TEST_SECRET);
    expect(res.valid).toBe(false);
    expect(res.brokenIndex).toBe(2);
    expect(res.brokenTxId).toBe("tx-3");
  });

  it("rejects wrong secret verification", () => {
    const chain = buildCleanChain(3);
    const res = verifyLedgerChain(chain, "b".repeat(64));
    expect(res.valid).toBe(false);
    expect(res.brokenIndex).toBe(0);
  });
});

describe("Simulated bKash/Nagad Screener & Zod AI Schemas", () => {
  it("flags personal 017xx sender SMS as SUSPICIOUS", () => {
    const res = screenBkashSms(
      "01712345678",
      "You have received Tk 1,500.00 from 01811223344. TrxID 9K8L7M6N5P."
    );
    expect(res.verdict).toBe("SUSPICIOUS");
  });

  it("marks genuine bKash sender + TrxID format as FORMAT_CONSISTENT", () => {
    const res = screenBkashSms(
      "bKash",
      "You have received Tk 500.00 from 01811223344. Fee Tk 0.00. Balance Tk 2,500.00. TrxID BK92A8X1Q2 at 17/12/2026."
    );
    expect(res.verdict).toBe("FORMAT_CONSISTENT");
    expect(res.extractedTrxId).toBe("BK92A8X1Q2");
  });

  it("rejects malformed Gemini JSON via Zod schemas", () => {
    expect(
      MrpScanResponseSchema.safeParse({ product_name: "", mrp_taka: -10 }).success
    ).toBe(false);
    expect(
      VoiceBillResponseSchema.safeParse({ transcript_bn: "আলু", items: [] }).success
    ).toBe(false);
  });
});

describe("Web Crypto AES-256-GCM Encrypted Local Backup Vault", () => {
  it("encrypts and decrypts byte-for-byte with right PIN", async () => {
    const sample = { shop: "রহিম স্টোর", confirmed_baki_paisa: 120000 };
    const env = await encryptVaultBackup(sample, "1234", 10_000);
    const out = await decryptVaultBackup<typeof sample>(env, "1234");
    expect(out).toEqual(sample);
  });

  it("generates distinct 96-bit IVs and salts for identical plaintexts", async () => {
    const sample = { baki: 2000 };
    const e1 = await encryptVaultBackup(sample, "1234", 10_000);
    const e2 = await encryptVaultBackup(sample, "1234", 10_000);
    expect(e1.iv_b64).not.toBe(e2.iv_b64);
    expect(e1.salt_b64).not.toBe(e2.salt_b64);
    expect(e1.ciphertext_b64).not.toBe(e2.ciphertext_b64);
  });

  it("rejects wrong PIN with AES-GCM authentication error", async () => {
    const env = await encryptVaultBackup({ secret: "৳1,200" }, "1234", 10_000);
    await expect(decryptVaultBackup(env, "9999")).rejects.toThrow(/AES-GCM Auth Failed/);
  });

  it("rejects 1-byte tampered ciphertext with AES-GCM authentication error", async () => {
    const env = await encryptVaultBackup({ baki: 7000 }, "1234", 10_000);
    const raw = Buffer.from(env.ciphertext_b64, "base64");
    raw[0] = raw[0] ^ 0xff;
    const tampered = { ...env, ciphertext_b64: raw.toString("base64") };
    await expect(decryptVaultBackup(tampered, "1234")).rejects.toThrow(/AES-GCM Auth Failed/);
  });
});
