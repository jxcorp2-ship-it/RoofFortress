import { currentPrice } from "@/lib/pricing";
import { PriceTagView } from "./PriceTagView";

/**
 * Rejuvenation price. Rendered on the server with today's price. Pages that use it export
 * `revalidate = 86400`, and PriceTagView re-checks in the browser, so an expired special
 * never shows even on a page that hasn't been rebuilt yet.
 */
export function PriceTag({ tone = "light" }: { tone?: "light" | "dark" }) {
  return <PriceTagView initial={currentPrice()} tone={tone} />;
}
