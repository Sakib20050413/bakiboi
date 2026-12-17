import { describe, expect, it } from "vitest";
import { computeCustomerProfile, bandOf, toBnDigits, type ProfileTx } from "../credit";

const L = { id: "L1", overdue_days: 0 };
const tx = (p: Partial<ProfileTx>): ProfileTx => ({
  ledger_id: "L1",
  status: "DUAL_VERIFIED",
  total_paisa: 10000,
  paid_paisa: 0,
  baki_paisa: 10000,
  created_at_iso: "2026-12-01T10:00:00.000Z",
  confirmed_at_iso: "2026-12-01T10:05:00.000Z",
  ...p,
});

describe("customer profile + ভরসা স্কোর (deterministic)", () => {
  it("counts only dual-verified bills as purchase/outstanding; pending & disputed kept apart", () => {
    const p = computeCustomerProfile({
      ledger: L,
      transactions: [
        tx({}),
        tx({ total_paisa: 7000, paid_paisa: 5000, baki_paisa: 2000 }),
        tx({ status: "PENDING_CONFIRM", baki_paisa: 99999 }),
        tx({ status: "DISPUTED", baki_paisa: 88888 }),
        tx({ ledger_id: "OTHER", baki_paisa: 77777 }),
      ],
      payments: [],
    });
    expect(p.verifiedBillCount).toBe(2);
    expect(p.totalPurchasePaisa).toBe(17000);
    expect(p.paidAtCounterPaisa).toBe(5000);
    expect(p.outstandingPaisa).toBe(12000);
    expect(p.partialBillCount).toBe(1);
    expect(p.pendingCount).toBe(1);
    expect(p.disputedCount).toBe(1);
  });

  it("payments reduce outstanding (never below zero) and raise total paid", () => {
    const p = computeCustomerProfile({
      ledger: L,
      transactions: [tx({})],
      payments: [
        { id: "a", ledgerId: "L1", amountPaisa: 4000, method: "bkash", trxId: "X", atIso: "2026-12-10T00:00:00Z" },
        { id: "b", ledgerId: "L1", amountPaisa: 99999, method: "cash", trxId: "Y", atIso: "2026-12-11T00:00:00Z" },
        { id: "c", ledgerId: "OTHER", amountPaisa: 5000, method: "cash", trxId: "Z", atIso: "2026-12-11T00:00:00Z" },
      ],
    });
    expect(p.outstandingPaisa).toBe(0);
    expect(p.totalPaidPaisa).toBe(10000);
    expect(p.paymentCount).toBe(2);
    expect(p.daysOutstanding).toBe(0);
  });

  it("long overdue + over limit scores lower than an on-time customer", () => {
    const good = computeCustomerProfile({
      ledger: L,
      transactions: Array.from({ length: 6 }, () => tx({ paid_paisa: 10000, baki_paisa: 0 })),
      payments: [],
    });
    const bad = computeCustomerProfile({
      ledger: { id: "L1", overdue_days: 40 },
      transactions: [tx({ total_paisa: 700000, baki_paisa: 700000 })],
      payments: [],
    });
    expect(good.score).toBeGreaterThanOrEqual(70);
    expect(good.band).toBe("good");
    expect(bad.score).toBeLessThan(45);
    expect(bad.band).toBe("risk");
    expect(bad.headroomPaisa).toBeLessThan(0);
    for (const p of [good, bad]) {
      expect(p.factors.reduce((s, f) => s + f.got, 0)).toBe(p.score);
    }
  });

  it("bands and Bangla digits", () => {
    expect(bandOf(70)).toBe("good");
    expect(bandOf(45)).toBe("watch");
    expect(bandOf(44)).toBe("risk");
    expect(toBnDigits(1250)).toBe("১২৫০");
  });
});
