"use client";

import { useEffect, useState } from "react";
import { OFFER_VALUES } from "@/content/config";
import { formatEndDate, formatPrice, isStale, priceFor, type PriceNow } from "@/lib/pricing";

export function PriceTagView({ initial, offer, tone }: { initial: PriceNow; offer: keyof typeof OFFER_VALUES; tone: "light" | "dark" }) {
  const [p, setP] = useState(initial);
  // Honest-special guard: if the special ended after this page was built, show the regular price.
  useEffect(() => {
    const now = new Date();
    // One-time sync to the visitor's clock after hydration (can't run on the server or during render).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isStale(initial, OFFER_VALUES[offer], now)) setP(priceFor(OFFER_VALUES[offer], now));
  }, [initial, offer]);

  const muted = tone === "dark" ? "text-white/70" : "text-muted";
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      {p.from && <span className={muted}>From</span>}
      <span className="font-display text-3xl font-extrabold">{formatPrice(p.price)}</span>
      <span className={muted}>per {OFFER_VALUES[offer].unit}</span>
      {p.onSpecial && p.kind === "reservation" && (
        <>
          <span className={`w-full text-sm font-semibold ${tone === "dark" ? "text-brand" : "text-earth"}`}>
            {p.label}: reserve by {formatEndDate(p.endsOn!)} and lock it in for your {p.jobWindow} job.
          </span>
          <span className={`w-full text-xs ${muted}`}>
            {formatPrice(p.regular)} per {OFFER_VALUES[offer].unit} from launch.
          </span>
        </>
      )}
      {p.onSpecial && p.kind !== "reservation" && (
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
