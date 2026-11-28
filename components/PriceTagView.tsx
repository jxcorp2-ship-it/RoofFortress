"use client";

import { useEffect, useState } from "react";
import { OFFER_VALUES } from "@/content/config";
import { formatEndDate, formatPrice, isStale, priceFor, type PriceNow } from "@/lib/pricing";

export function PriceTagView({ initial, tone }: { initial: PriceNow; tone: "light" | "dark" }) {
  const [p, setP] = useState(initial);
  // Honest-special guard: if the special ended after this page was built, show the regular price.
  useEffect(() => {
    const now = new Date();
    // One-time sync to the visitor's clock after hydration (can't run on the server or during render).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isStale(initial, OFFER_VALUES.rejuvenation, now)) setP(priceFor(OFFER_VALUES.rejuvenation, now));
  }, [initial]);

  const muted = tone === "dark" ? "text-white/70" : "text-muted";
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span className="font-display text-3xl font-extrabold">{formatPrice(p.price)}</span>
      <span className={muted}>per {OFFER_VALUES.rejuvenation.unit}</span>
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
