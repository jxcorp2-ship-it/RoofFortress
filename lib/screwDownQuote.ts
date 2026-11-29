import { PRICING_CONFIG, type PricingConfig } from "@/content/screwDownPricing";

export type QuoteInput = {
  area: number;
  pitch: keyof typeof PRICING_CONFIG.pitch;
  height: keyof typeof PRICING_CONFIG.height;
  fastener: keyof typeof PRICING_CONFIG.fastener;
  boots: number;
  ridge: boolean;
  stitch: boolean;
};

export type Quote = {
  labor: number;
  baseLabor: number;
  access: number;
  mobilization: number;
  addOns: number;
  subtotal: number;
  total: number;
  minimumApplied: boolean;
  low: number;
  high: number;
  perSqFt: number;
  screws: number;
};

const round10 = (n: number) => Math.round(n / 10) * 10;

export function screwEstimate(area: number, cfg: PricingConfig = PRICING_CONFIG): number {
  return Math.ceil((area * cfg.screwsPerSqFt) / cfg.screwBox) * cfg.screwBox;
}

export function clampArea(n: number, cfg: PricingConfig = PRICING_CONFIG): number {
  if (!Number.isFinite(n)) return cfg.area.default;
  return Math.round(Math.min(cfg.area.max, Math.max(cfg.area.min, n)));
}

export const squaresFromArea = (a: number): number => Math.round(a / 10) / 10;
export const areaFromSquares = (s: number): number => Math.round(s * 100);

/** Typed text to a number; blank or non-numeric is NaN (Number("") would be 0). */
const toNumber = (text: string): number => (text.trim() === "" ? NaN : Number(text));

/** Typed sq ft to an area: blank or junk gives the default, otherwise clamped. */
export function parseArea(text: string, cfg: PricingConfig = PRICING_CONFIG): number {
  return clampArea(toNumber(text), cfg);
}

/** Typed roofing squares to an area: blank or junk gives the default, otherwise clamped. */
export function parseSquares(text: string, cfg: PricingConfig = PRICING_CONFIG): number {
  return clampArea(areaFromSquares(toNumber(text)), cfg);
}

export function formatUSD(n: number): string {
  return "$" + Math.round(n).toLocaleString("en-US");
}

export function quote(input: QuoteInput, cfg: PricingConfig = PRICING_CONFIG): Quote {
  const { area } = input;
  const height = cfg.height[input.height];
  const adder = cfg.fastener[input.fastener].adder;
  const rate = cfg.baseRate * cfg.pitch[input.pitch].mult * height.mult + adder;
  const labor = area * rate;
  const baseLabor = area * (cfg.baseRate + adder);
  const access = labor - baseLabor;
  const mobilization = height.fee;
  const boots = Math.min(cfg.addOns.bootMax, Math.max(0, Math.round(input.boots) || 0));
  const addOns =
    boots * cfg.addOns.bootEach + (input.ridge ? cfg.addOns.ridge : 0) + (input.stitch ? cfg.addOns.stitch : 0);
  const subtotal = labor + mobilization + addOns;
  const total = Math.max(subtotal, cfg.minimumJob);
  return {
    labor,
    baseLabor,
    access,
    mobilization,
    addOns,
    subtotal,
    total,
    minimumApplied: subtotal < cfg.minimumJob,
    low: round10(total * (1 - cfg.rangePct)),
    high: round10(total * (1 + cfg.rangePct)),
    perSqFt: total / area,
    screws: screwEstimate(area, cfg),
  };
}
