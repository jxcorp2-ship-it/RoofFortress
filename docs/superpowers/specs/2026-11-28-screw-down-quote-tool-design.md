# Metal roof screw-down quoting tool (design)

Date: 2026-11-28. Status: **approved by owner 2026-11-28** (owner's pasted spec, plus the 4 adjustments below; owner: "keep it with our same design").

## Why

Homeowners and building owners see a live, honest price range for a metal-roof re-screw and leave their details with the estimate attached. The owner wants to tweak the rates anytime in seconds.

## Where

A client component `components/ScrewDownQuote.tsx` on `/services/metal-roof-screw-down`, rendered by `OfferPage` as its own section `id="quote"` between `included` and `guarantee`. It uses the site's existing design: navy, teal (`brand`), earth accents, `card`, `btn`, `field` classes, Manrope/Inter. No new color scheme. Pricing logic is pure TypeScript in `lib/screwDownQuote.ts`. Rates live in `content/screwDownPricing.ts` as `PRICING_CONFIG` (commented, at the top, the only place to edit).

## Pricing (owner spec, verbatim values)

- Base $2.25/sq ft (includes removing backed-out fasteners, new #12 self-sealing EPDM-washer screws, standard roof inspection).
- Minimum job $950. When applied, show "Includes minimum crew mobilization & safety setup".
- Area: 500–15,000 sq ft, default 2,000, slider + number, synced with roofing squares (1 square = 100 sq ft). Screw estimate = area × 0.75, rounded up to a box of 250.
- Pitch multiplier on the base rate: Low/Walkable (up to 4:12) 1.00, Moderate (5:12–7:12) 1.12, Steep / harness (8:12+) 1.25.
- Height multiplier: 1 story 1.00, 2 stories 1.10, 3+ / commercial lift 1.20 plus a $350 equipment mobilization fee.
- Fastener adder per sq ft: standard #12 (wood decking) +$0.00; oversized #14 "rescue" +$0.15; heavy-gauge metal-to-steel purlins +$0.15.
- Add-ons: pipe boot / vent collar $95 each (0–10); ridge cap reseal and closure strips $225; panel seam stitching $175.
- Output: range ±5% around the total (rounded to the nearest $10), effective $/sq ft, an itemized breakdown toggle (base re-screw labor and fasteners; pitch/height access adjustment; add-ons; minimum if applied), and the comparison badge "Up to 75% less than full metal roof replacement ($18,000–$40,000+ in Reno)". The badge text is in `PRICING_CONFIG` and can be set to `null` to hide it.

### Formula (builder may not change it)

```
rate        = (base × pitch × height) + fastenerAdder
labor       = area × rate
access      = labor − area × (base + fastenerAdder)    // the pitch/height share, shown separately
mobilization= height === "3+" ? 350 : 0
addOns      = boots × 95 + (ridge ? 225 : 0) + (stitch ? 175 : 0)
subtotal    = labor + mobilization + addOns
total       = max(subtotal, 950); minimumApplied = subtotal < 950
range       = [round10(total × 0.95), round10(total × 1.05)]
perSqFt     = total / area
```

## Owner-approved adjustments to the pasted spec

1. **License:** while the service is `coming-soon`, the CTA reads "Save this estimate & join the waitlist" and submits a `notify`-style lead. When live it reads "Lock In This Reno Estimate / Schedule Free Roof Inspection". The switch is driven by `status`.
2. **Price on the page:** `OFFER_VALUES.screwDown.regular` becomes 2.25, so the "From" price reads $2.25/sq ft and matches the tool.
3. **Comparison badge** kept, editable in config, and added to PLACEHOLDERS.md owner review.
4. **Design:** the site's existing design, not slate/amber.

## Lead capture

The CTA opens an inline form: name, phone, email, Nevada zip (5 digits). It posts to `/api/quote` with `form="estimate"` and every input plus the range as `estimate.*` fields. `parseLead` collects them into `lead.estimate: Record<string,string>` (same pattern as `quiz.*`, capped at a whitelist of known keys). The email lists them. All existing rules apply: honeypot, fill time, never a fake success, `/thank-you`.

## Non-goals

A standalone embeddable HTML version for other site builders (offer later if needed). Saving estimates in a database (the CRM later).
