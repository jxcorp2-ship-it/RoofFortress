import { currentPrice, formatEndDate, formatPrice } from "@/lib/pricing";
import { OFFER_VALUES } from "@/content/config";

/**
 * Rejuvenation price. Server component: pages that render it must export
 * `revalidate = 86400` so an expired special drops off within a day.
 */
export function PriceTag({ tone = "light" }: { tone?: "light" | "dark" }) {
  const p = currentPrice();
  const unit = OFFER_VALUES.rejuvenation.unit;
  const muted = tone === "dark" ? "text-white/70" : "text-muted";
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span className="font-display text-3xl font-extrabold">{formatPrice(p.price)}</span>
      <span className={muted}>per {unit}</span>
      {p.onSpecial && (
        <>
          <s className={muted} aria-label={`regular price ${formatPrice(p.regular)}`}>
            {formatPrice(p.regular)}
          </s>
          <span className={`w-full text-sm font-semibold ${tone === "dark" ? "text-brand" : "text-earth"}`}>
            {p.label}, ends {formatEndDate(p.endsOn!)}
          </span>
        </>
      )}
    </div>
  );
}
