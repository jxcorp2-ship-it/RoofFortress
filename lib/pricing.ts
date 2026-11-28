import { OFFER_VALUES, type RejuvenationPricing } from "@/content/config";

export type PriceNow = { price: number; regular: number; onSpecial: boolean; label?: string; endsOn?: string };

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
export function priceFor(pricing: RejuvenationPricing, now: Date): PriceNow {
  const { regular, special } = pricing;
  if (special && pacificDate(now) <= special.endsOn) {
    return { price: special.price, regular, onSpecial: true, label: special.label, endsOn: special.endsOn };
  }
  return { price: regular, regular, onSpecial: false };
}

export function currentPrice(now: Date = new Date()): PriceNow {
  return priceFor(OFFER_VALUES.rejuvenation, now);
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
