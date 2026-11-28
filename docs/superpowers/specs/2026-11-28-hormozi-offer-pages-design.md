# Three Hormozi-style offer pages (design)

Date: 2026-11-28. Status: **approved by owner 2026-11-28.** Builds on `2026-11-27-nextjs-rebuild-design.md` (branch `nextjs-rebuild`, not yet merged). Research: `docs/research/2026-11-offers-research.md`.

## Why

The owner wants Roof Fortress's three offers built the way Alex Hormozi builds "Grand Slam Offers": a clear dream outcome, a guarantee, a value stack, real urgency and a price, so each page sells one offer hard. The site is going to Google Business Profile once the license is in.

## The three offers (owner, 2026-11-28)

| | Roof Rejuvenation (shingles) | Metal Roof Screw-Down | Commercial Roof Coating |
|---|---|---|---|
| Slug (unchanged) | `roof-rejuvenation` | `metal-roof-screw-down` | `roof-coating` |
| Product | Fresh Roof / GreenSoy™ (Fresh Brands, Ames, Iowa) | New gasketed screws | High-solids silicone (product TBD: GAF Unisil HS or Gaco S20) |
| Audience | Homeowners, asphalt shingles | Homes, shops, barns with exposed-fastener metal | Commercial buildings (year 2) |
| Status | Live | Coming soon, waitlist (license) | Coming soon, waitlist (license, year 2) |
| Guarantee (owner) | If our inspection says it qualifies and it doesn't pass the 12-month follow-up check, we re-treat it free. Plus the 6-year **transferable** warranty | Any screw we replaced leaks within 2 years: we come back and fix it free | Manufacturer warranty, shown only once certified. Until then: none promised |
| Price | $2.15/sq ft, specials with end dates (existing) | **From $1.25/sq ft** (builder proposal, owner to confirm; `OFFER_VALUES`) | Free roof survey, then a quote |
| Bonuses (builder proposal) | Photo report; 12-month follow-up check | Photo report of replaced screws; gutter and flashing check | Moisture/infrared check in the survey (only if the owner has the gear) |
| Real urgency (builder proposal) | Applied on dry days above 40°F, so spring slots fill first | Fix before winter freeze-thaw | First on the list get the first survey dates |

The "commercial" angle moves fully onto `roof-coating`: it becomes the commercial offer. Shingle rejuvenation stays residential.

## Goals

- One shared **OfferPage** layout for the three offers, driven by content. Section order:
  1. Hero: dream-outcome headline with the area, one line on what happens next, price or "waitlist" badge, a short form (3–5 fields) or call button above the fold on desktop, with the form straight after the hero on mobile.
  2. Proof bar: guarantee one-liner, warranty, "installed in 1 day" or equivalent, Certified Fresh Roof Dealer (rejuvenation only).
  3. Problem to solution: each customer obstacle paired with what we do.
  4. Value stack: everything included, plus the bonuses.
  5. Guarantee box: the owner's wording.
  6. Why now: the real urgency line.
  7. Proof: real job photos, and reviews once they exist (hidden while empty).
  8. FAQ (objections), then the form again.
- Coming-soon offers use the same layout, but the price is "from" (screw-down) or hidden (coating), the form is "Join the waitlist" (`notify`), and the page stays noindex and out of the sitemap until live.
- Content-level guards (build fails):
  - a guarantee or warranty on an offer the owner hasn't confirmed (the screw-down guarantee shows only while `status` is live)
  - urgency text containing invented scarcity words ("only N spots", "today only") without a real basis
  - coating warranty years shown before `COATING.certified` is true
- The screw-down price lives in `OFFER_VALUES.screwDown`, same rules as rejuvenation (specials need `endsOn`).
- Home page offer cards show each offer's dream outcome, guarantee one-liner and price or waitlist badge.

## Non-goals

- Separate `/offers/*` ad pages (option 2). Later, if paid ads start.
- Choosing the coating product (owner and manufacturer calls).
- The CRM / quoting tool.

## Anti-goals

- Fake scarcity, fake reviews, stock photos presented as Roof Fortress jobs, or any guarantee the owner didn't give.
- Promising screw-down or coating work as bookable before the license.
- Longer forms: keep 3–5 fields above the fold (the full inspection form stays on the contact section).

## Constraints

All rules in `CLAUDE.md` still apply: Nevada only, Mon–Fri, no licensed/insured claims, 6-year warranty on rejuvenation only (now transferable), lead delivery through `deliverLead()`, speed rules.

## Approaches

1. **Upgrade the existing service pages into one shared offer template.** *Chosen by owner.* Same URLs and one layout, so improvements land on all three.
2. Separate no-nav ad pages at `/offers/*`. Rejected for now: two copies to maintain, only worth it with paid ads.
3. Copy-only rewrite. Rejected: it loses the value stack, guarantee and urgency sections.

## Left to the builder

- Component breakdown, copy wording within the facts above (owner reviews before launch).
- The short hero form fields: first name, phone, and one offer-specific field such as roof size or building type. Email stays optional.
- Inspection and maintenance pages keep the current service layout.
