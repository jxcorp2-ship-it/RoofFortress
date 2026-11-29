# Open items only the owner can settle

| Item | Where | Now |
|---|---|---|
| Special name and end date | `content/config.ts` → `OFFER_VALUES.rejuvenation.special` | Resolved 2026-11-28: launch reservation deal ("Launch reservation price", reserve by 2027-02-28, March–April 2027 jobs) |
| Coating product and certification | `content/services.ts` → `roof-coating`; `COATING` in `content/config.ts`; see `docs/research/2026-11-roof-coating-reno.md` | Commercial, "premium silicone roof coating" (no brand). No guarantee or warranty copy until the manufacturer certifies Roof Fortress, then flip `COATING.certified` |
| Lead inbox | Vercel env `CONTACT_EMAIL`, `RESEND_API_KEY` | not set (production form shows an error with the phone number) |
| Branded sender (**required before launch**) | Verify rooffortress.com in Resend, then set `RESEND_FROM`. Without it Resend only delivers to the Resend account owner, so leads to any other inbox fail | Resend test sender |
| Text alerts (optional) | Vercel env `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` | off |
| Google Maps key | Vercel env `NEXT_PUBLIC_GOOGLE_MAPS_KEY`; restrict it to rooffortress.com + localhost in Google Cloud. The old key was public in the old HTML: rotate it. | autocomplete off on the report |
| Contractor license | `content/config.ts` → `LICENSED` | not active |
| Real reviews | `content/reviews.ts` | none (section hidden) |
| Candidate age range | Service page says 5–22 years, home FAQ says 5–20 (both from the old site) | pick one |
| Industry figures in blog posts | `content/postBodies.ts` (replacement costs, UV %, snowfall) | carried over from the old site, unverified |
| Legal pages | `content/legal.ts` | rewritten without the "licensed and insured" claim; owner to review |
| Commercial coating system | `content/services.ts` → `roof-coating` | Fresh Roof is for shingles; commercial silicone system still to pick (see research doc) |
| Screw-down price | `content/config.ts` → `OFFER_VALUES.screwDown` | "from $2.25/sq ft"; confirm after timing the first jobs |
| Offer-page bonuses and urgency | `offer` blocks in `content/services.ts` | Bonuses, guarantees and why-now wording need owner review |
| Offer headlines (dream outcomes) | `offer.dreamOutcome` in `content/services.ts`, e.g. rejuvenation "Add 6+ years to your roof…" | Owner to confirm |
| Screw-down estimator rates | `PRICING` at the top of `lib/screwDownEstimate.ts` | $2.25/sq ft base, steep ×1.15, multi-story ×1.10, $1,250 minimum, range 92%–108%: starting values, confirm after the first timed jobs |
| Estimator copy (owner review) | `components/OfferPage.tsx` (`id="quote"`) | The intro on why loose screws cause leaks (sun/cold movement backs screws out and cracks washers) |
| Rejuvenation winter special | `OFFER_VALUES.rejuvenation.special` in `content/config.ts` | Resolved 2026-11-28: launch reservation deal. Reserve by Feb 28, 2027, lock $1.75/sq ft for a March–April 2027 job; no strike-through until real jobs sell at $2.15 |
