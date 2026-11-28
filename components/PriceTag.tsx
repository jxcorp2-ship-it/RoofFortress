import { OFFER_VALUES } from "@/content/config";
import { currentPrice } from "@/lib/pricing";
import { PriceTagView } from "./PriceTagView";

/**
 * Offer price. Rendered on the server with today's price. Pages that use it export
 * `revalidate = 86400`, and PriceTagView re-checks in the browser, so an expired special
 * never shows even on a page that hasn't been rebuilt yet.
 */
export function PriceTag({ offer = "rejuvenation", tone = "light" }: { offer?: keyof typeof OFFER_VALUES; tone?: "light" | "dark" }) {
  return <PriceTagView initial={currentPrice(offer)} offer={offer} tone={tone} />;
}
