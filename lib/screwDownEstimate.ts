/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  METAL ROOF SCREW-DOWN ESTIMATOR — PRICING
 *  This is the only place to change screw-down prices. Edit a number, save,
 *  and the estimator on /services/metal-roof-screw-down updates.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const PRICING = {
  baseRatePerSqFt: 2.25, // $ per sq ft: labor + replacement gasketed screws
  steepPitchMultiplier: 1.15, // "Steep pitch (+15%)"
  multiStoryMultiplier: 1.1, // "Multi-story (+10%)"; stacks with steep: 2.25 → 2.85
  minimumJob: 1250, // smallest job we price ("Minimum service charge applies.")
  rangeLowPct: 0.92, // low end of the displayed range
  rangeHighPct: 1.08, // high end of the displayed range
};

/** Roof size slider. */
export const SLIDER = { min: 500, max: 6000, step: 50, default: 1750 };

export type Pricing = typeof PRICING;
export type EstimateInput = { sqFt: number; steep: boolean; multiStory: boolean };
export type Estimate = {
  /** $ per sq ft, rounded to cents for display. */
  rate: number;
  /** Unrounded rate (the totals use this). */
  rawRate: number;
  /** Roofing squares (100 sq ft), 1 decimal. */
  squares: number;
  /** Whole-dollar totals. */
  estimate: number;
  low: number;
  high: number;
  minimumApplied: boolean;
};

const cents = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const dollars = (n: number) => Math.round(n + 1e-9);

/** The estimator math. Pure: same inputs, same answer. */
export function calculateEstimate(input: EstimateInput, p: Pricing = PRICING): Estimate {
  const rawRate = p.baseRatePerSqFt * (input.steep ? p.steepPitchMultiplier : 1) * (input.multiStory ? p.multiStoryMultiplier : 1);
  const raw = input.sqFt * rawRate;
  const minimumApplied = raw < p.minimumJob;
  const total = minimumApplied ? p.minimumJob : raw;
  return {
    rate: cents(rawRate),
    rawRate,
    squares: Math.round(input.sqFt / 10) / 10,
    estimate: dollars(total),
    low: dollars(total * p.rangeLowPct),
    high: dollars(total * p.rangeHighPct),
    minimumApplied,
  };
}

/** Keep a typed size inside the slider range and on its step. */
export function clampSqFt(n: number): number {
  if (!Number.isFinite(n)) return SLIDER.default;
  const stepped = Math.round(n / SLIDER.step) * SLIDER.step;
  return Math.min(SLIDER.max, Math.max(SLIDER.min, stepped));
}

/** Text from the number box → a valid size. Blank or junk → the default. */
export function parseSqFt(text: string): number {
  const cleaned = text.replace(/,/g, "").trim();
  return cleaned === "" ? SLIDER.default : clampSqFt(Number(cleaned));
}

export const formatSqFt = (n: number) => `${n.toLocaleString("en-US")} sq ft`;
export const formatUSD = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

/** Where an estimate sits between the cheapest and the dearest job the slider allows (0–100). */
export function estimateBarPct(estimate: number, p: Pricing = PRICING): number {
  const lo = calculateEstimate({ sqFt: SLIDER.min, steep: false, multiStory: false }, p).estimate;
  const hi = calculateEstimate({ sqFt: SLIDER.max, steep: true, multiStory: true }, p).estimate;
  return Math.min(100, Math.max(0, ((estimate - lo) / (hi - lo)) * 100));
}
