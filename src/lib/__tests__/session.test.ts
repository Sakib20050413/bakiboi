import { describe, expect, it } from "vitest";
import { demoAccount, formatBdPhone, normalizeBdPhone } from "../session";
import { aiTakaToPaisa } from "../money";

describe("Bangladesh phone validation for sign-in", () => {
  it("accepts local, 88 and +88 forms with spaces or dashes", () => {
    expect(normalizeBdPhone("01711000101")).toBe("01711000101");
    expect(normalizeBdPhone("+88 01711-000101")).toBe("01711000101");
    expect(normalizeBdPhone("8801911222333")).toBe("01911222333");
  });

  it("rejects empty, short, and non-mobile numbers", () => {
    expect(normalizeBdPhone("")).toBeNull();
    expect(normalizeBdPhone("0171100010")).toBeNull();
    expect(normalizeBdPhone("01211000101")).toBeNull();
    expect(normalizeBdPhone("abc")).toBeNull();
  });

  it("formats for display and maps to the matching demo account", () => {
    expect(formatBdPhone("01711000101")).toBe("+88 01711-000101");
    const r = demoAccount("retailer", "+88 01711-000101");
    expect(r.role).toBe("retailer");
    expect(r.shopName).toBeTruthy();
    expect(r.phone).toBe("+88 01711-000101");
    expect(demoAccount("consumer").shopName).toBeUndefined();
  });
});

describe("AI Taka to paisa (rounded, never throws on 3+ decimals)", () => {
  it("rounds AI amounts to the nearest paisa", () => {
    expect(aiTakaToPaisa(60)).toBe(6000);
    expect(aiTakaToPaisa(33.333)).toBe(3333);
    expect(aiTakaToPaisa(10.005)).toBeGreaterThanOrEqual(1000);
  });
  it("rejects negative and non-finite AI amounts", () => {
    expect(() => aiTakaToPaisa(-1)).toThrow();
    expect(() => aiTakaToPaisa(Number.NaN)).toThrow();
    expect(() => aiTakaToPaisa(Number.POSITIVE_INFINITY)).toThrow();
  });
});
