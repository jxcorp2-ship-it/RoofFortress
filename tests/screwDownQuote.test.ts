import { describe, expect, test } from "vitest";
import { PRICING_CONFIG } from "@/content/screwDownPricing";
import {
  areaFromSquares,
  clampArea,
  parseArea,
  parseSquares,
  formatUSD,
  quote,
  screwEstimate,
  squaresFromArea,
  type QuoteInput,
} from "@/lib/screwDownQuote";

const base: QuoteInput = {
  area: 2000,
  pitch: "low",
  height: "one",
  fastener: "standard",
  boots: 0,
  ridge: false,
  stitch: false,
};

describe("quote", () => {
  test("default job", () => {
    const q = quote(base);
    expect(q.total).toBe(4500);
    expect(q.low).toBe(4280);
    expect(q.high).toBe(4730);
    expect(q.perSqFt).toBe(2.25);
    expect(q.screws).toBe(1500);
    expect(q.minimumApplied).toBe(false);
  });

  test("moderate, two stories, rescue, add-ons", () => {
    const q = quote({ ...base, pitch: "moderate", height: "two", fastener: "rescue", boots: 2, ridge: true, stitch: true });
    expect(q.labor).toBeCloseTo(5844, 2);
    expect(q.addOns).toBe(590);
    expect(q.total).toBeCloseTo(6434, 2);
    expect(q.access).toBeCloseTo(5844 - 2000 * 2.4, 2);
  });

  test("steep, three stories, purlin", () => {
    const q = quote({ ...base, area: 3000, pitch: "steep", height: "three", fastener: "purlin" });
    expect(q.mobilization).toBe(350);
    expect(q.total).toBeCloseTo(10925, 2);
  });

  test("minimum job", () => {
    const small = quote({ ...base, area: 500 });
    expect(small.subtotal).toBeCloseTo(1125, 2);
    expect(small.minimumApplied).toBe(false);
    const q = quote({ ...base, area: 500 }, { ...PRICING_CONFIG, baseRate: 1 });
    expect(q.subtotal).toBeCloseTo(500, 2);
    expect(q.total).toBe(950);
    expect(q.minimumApplied).toBe(true);
  });
});

describe("helpers", () => {
  test("screwEstimate rounds up to a box", () => {
    expect(screwEstimate(2001)).toBe(1750);
  });
  test("clampArea", () => {
    expect(clampArea(NaN)).toBe(2000);
    expect(clampArea(100)).toBe(500);
    expect(clampArea(99999)).toBe(15000);
  });
  test("squares", () => {
    expect(squaresFromArea(2050)).toBe(20.5);
    expect(areaFromSquares(20.5)).toBe(2050);
  });
  test("formatUSD", () => {
    expect(formatUSD(4350)).toBe("$4,350");
  });
  test("config carries the included list", () => {
    expect(PRICING_CONFIG.included).toHaveLength(4);
  });
});

describe("parsing typed area", () => {
  test("blank or non-numeric sq ft falls back to the default", () => {
    expect(parseArea("")).toBe(2000);
    expect(parseArea("  ")).toBe(2000);
    expect(parseArea("abc")).toBe(2000);
    expect(parseArea("100")).toBe(500);
    expect(parseArea("2050")).toBe(2050);
  });

  test("squares parse to an area", () => {
    expect(parseSquares("")).toBe(2000);
    expect(parseSquares("20.5")).toBe(2050);
  });
});
