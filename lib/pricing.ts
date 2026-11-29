import { OFFER_VALUES, type OfferPricing, type RejuvenationPricing } from "@/content/config";

export type PriceNow = { price: number; regular: number; onSpecial: boolean; kind?: "sale" | "reservation"; label?: string; endsOn?: string; jobWindow?: string; from?: boolean };

/** Today's date in Nevada as YYYY-MM-DD. */
function pacificDate(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** The price to show right now. A special runs through its endsOn date (inclusive, Pacific time). */
export function priceFor(pricing: RejuvenationPricing & { from?: boolean }, now: Date): PriceNow {
  const { regular, special } = pricing;
  const from = pricing.from ? { from: true } : {};
  if (special && pacificDate(now) <= special.endsOn) {
    return { price: special.price, regular, onSpecial: true, kind: special.kind, label: special.label, endsOn: special.endsOn, jobWindow: special.jobWindow, ...from };
  }
  return { price: regular, regular, onSpecial: false, ...from };
}

export function currentPrice(key: keyof typeof OFFER_VALUES = "rejuvenation", now: Date = new Date()): PriceNow {
  return priceFor(OFFER_VALUES[key], now);
}

export function formatPrice(n: number): string {
  return `$${n.toFixed(2)}`;
}

/** "Feb 28, 2027" */
export function formatEndDate(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** True when the price a page was built with no longer matches today's (e.g. a special ended since the build). */
export function isStale(rendered: PriceNow, pricing: OfferPricing, now: Date): boolean {
  const fresh = priceFor(pricing, now);
  return fresh.price !== rendered.price || fresh.onSpecial !== rendered.onSpecial;
}
