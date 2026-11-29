import { describe, expect, test } from "vitest";
import { PRICING, SLIDER, calculateEstimate, clampSqFt, estimateBarPct, formatSqFt, formatUSD, parseSqFt } from "@/lib/screwDownEstimate";

describe("calculateEstimate", () => {
  test("1,750 sq ft, standard, single story → $2.25 and $3,938", () => {
    const e = calculateEstimate({ sqFt: 1750, steep: false, multiStory: false }, PRICING);
    expect(e.rate).toBe(2.25);
    expect(e.estimate).toBe(3938);
    expect(e.squares).toBe(17.5);
    expect(e.minimumApplied).toBe(false);
  });

  test("low/high are 92% and 108% of the estimate, whole dollars", () => {
    const e = calculateEstimate({ sqFt: 1750, steep: false, multiStory: false }, PRICING);
    // 3937.5 × 0.92 = 3622.5 → 3623 ; 3937.5 × 1.08 = 4252.5 → 4253
    expect(e.low).toBe(3623);
    expect(e.high).toBe(4253);
  });

  test("2,650 sq ft, steep, multi-story → rate $2.85 (2.84625 unrounded)", () => {
    const e = calculateEstimate({ sqFt: 2650, steep: true, multiStory: true }, PRICING);
    expect(e.rawRate).toBeCloseTo(2.84625, 5);
    expect(e.rate).toBe(2.85);
    // total uses the unrounded rate: 2650 × 2.84625 = 7542.5625 → 7543
    expect(e.estimate).toBe(7543);
  });

  test("400 sq ft → minimum job applies", () => {
    const e = calculateEstimate({ sqFt: 400, steep: false, multiStory: false }, PRICING);
    expect(e.minimumApplied).toBe(true);
    expect(e.estimate).toBe(1250);
    expect(e.low).toBe(1150);
    expect(e.high).toBe(1350);
  });

  test("multipliers stack", () => {
    expect(calculateEstimate({ sqFt: 1000, steep: true, multiStory: false }, PRICING).rate).toBe(2.59);
    expect(calculateEstimate({ sqFt: 1000, steep: false, multiStory: true }, PRICING).rate).toBe(2.48);
  });
});

describe("helpers", () => {
  test("slider range is 500–6,000, step 50, default 1,750", () => {
    expect(SLIDER).toEqual({ min: 500, max: 6000, step: 50, default: 1750 });
  });

  test("clampSqFt keeps values in range and on the 50 step", () => {
    expect(clampSqFt(100)).toBe(500);
    expect(clampSqFt(9000)).toBe(6000);
    expect(clampSqFt(1763)).toBe(1750);
    expect(clampSqFt(1776)).toBe(1800);
  });

  test("parseSqFt: blank or junk falls back to the default", () => {
    expect(parseSqFt("")).toBe(1750);
    expect(parseSqFt("  ")).toBe(1750);
    expect(parseSqFt("abc")).toBe(1750);
    expect(parseSqFt("2,400")).toBe(2400);
  });

  test("formatting", () => {
    expect(formatSqFt(1750)).toBe("1,750 sq ft");
    expect(formatUSD(3623)).toBe("$3,623");
  });

  test("estimateBarPct places the estimate between the cheapest and dearest possible job", () => {
    const min = calculateEstimate({ sqFt: SLIDER.min, steep: false, multiStory: false }, PRICING).estimate;
    const max = calculateEstimate({ sqFt: SLIDER.max, steep: true, multiStory: true }, PRICING).estimate;
    expect(estimateBarPct(min)).toBe(0);
    expect(estimateBarPct(max)).toBe(100);
    const mid = estimateBarPct(3938);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(100);
  });
});
