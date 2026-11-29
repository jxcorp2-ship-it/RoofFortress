import { describe, expect, test } from "vitest";
import { currentPrice, priceFor } from "@/lib/pricing";
import type { RejuvenationPricing } from "@/content/config";

const pricing: RejuvenationPricing = {
  unit: "sq ft",
  regular: 2.15,
  special: { kind: "sale", price: 1.75, label: "Winter special", endsOn: "2027-02-28" },
  tiers: [],
};

describe("currentPrice", () => {
  test("special applies through the end date (Pacific time)", () => {
    const p = priceFor(pricing, new Date("2027-02-28T23:30:00-08:00"));
    expect(p).toMatchObject({ price: 1.75, regular: 2.15, onSpecial: true, kind: "sale", label: "Winter special", endsOn: "2027-02-28" });
  });

  test("regular price the moment the special ends", () => {
    const p = priceFor(pricing, new Date("2027-03-01T00:00:01-08:00"));
    expect(p).toEqual({ price: 2.15, regular: 2.15, onSpecial: false });
  });

  test("end date is read in Pacific time, not UTC", () => {
    // 2027-03-01 03:00 UTC is still Feb 28 in Nevada.
    expect(priceFor(pricing, new Date("2027-03-01T03:00:00Z")).onSpecial).toBe(true);
  });

  test("no special means the regular price", () => {
    expect(priceFor({ ...pricing, special: null }, new Date("2027-01-01T12:00:00-08:00"))).toEqual({
      price: 2.15,
      regular: 2.15,
      onSpecial: false,
    });
  });

  test("currentPrice uses the real config", () => {
    expect(currentPrice("rejuvenation", new Date("2030-01-01T12:00:00-08:00")).price).toBe(2.15);
  });
});

describe("isStale (client guard for pages built before a special ended)", () => {
  test("a page built during the special is stale after endsOn", async () => {
    const { isStale } = await import("@/lib/pricing");
    const built = priceFor(pricing, new Date("2027-02-28T23:00:00-08:00"));
    expect(isStale(built, pricing, new Date("2027-03-03T10:00:00-08:00"))).toBe(true);
  });

  test("a page built during the special is fresh while it runs", async () => {
    const { isStale } = await import("@/lib/pricing");
    const built = priceFor(pricing, new Date("2027-02-01T12:00:00-08:00"));
    expect(isStale(built, pricing, new Date("2027-02-28T22:00:00-08:00"))).toBe(false);
  });
});

describe("currentPrice keys", () => {
  test("screwDown is a plain from price and ignores rejuvenation's special", () => {
    const now = new Date("2026-12-01T12:00:00-08:00");
    expect(currentPrice("rejuvenation", now).onSpecial).toBe(true);
    const p = currentPrice("screwDown", now);
    expect(p.price).toBe(2.25);
    expect(p.onSpecial).toBe(false);
  });
});
