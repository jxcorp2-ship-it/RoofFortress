# Hormozi Offer Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the three offer pages (rejuvenation, metal screw-down, commercial coating) into one shared, content-driven "Grand Slam Offer" layout with guarantees, value stacks, real urgency and a short hero form.

**Architecture:** Each offer service in `content/services.ts` gets an `offer` block. `components/OfferPage.tsx` renders it in the fixed section order, and `app/services/[slug]/page.tsx` uses it for `kind: "offer"` (supporting services keep today's layout). Pricing generalizes from rejuvenation-only to a keyed `OFFER_VALUES`. New content rules live in `content/validate.ts` and `scripts/check-rules.mjs`.

**Tech Stack:** Next.js 16, React 19, TypeScript strict, Tailwind v4, Vitest (existing).

**Spec:** `docs/superpowers/specs/2026-11-28-hormozi-offer-pages-design.md` (and the earlier `2026-11-27-nextjs-rebuild-design.md`).

## Global Constraints

- Branch `nextjs-rebuild`. Pushing to it is OK (preview only). **Never merge to `main`.**
- Prefix commands with `export PATH=~/.local/node/bin:~/.local/bin:$PATH`.
- Everything in `CLAUDE.md` → "The Roof Fortress website" still holds (Nevada only, Mon–Fri, no licensed/insured claims, 6-year transferable warranty on rejuvenation only, `deliverLead()`, speed rules).
- Guarantees (owner, verbatim meaning):
  - rejuvenation: "If our inspection says your roof qualifies and it doesn't pass the 12-month follow-up check, we re-treat it free."
  - screw-down: "If any screw we replaced leaks within 2 years, we come back and fix it free."
  - coating: manufacturer warranty only once `COATING.certified` is true.
- Screw-down price: **from $1.25/sq ft** (`OFFER_VALUES.screwDown.regular = 1.25`, `from: true`). Shown on its waitlist page as "from", with no special.
- Coating: free roof survey, no price, `audience: "commercial"`. The product name stays unnamed ("premium silicone roof coating").
- Coming-soon offers: noindex, out of the sitemap, form = "Join the waitlist" (`notify`), and the guarantee shown only as "When we launch:"-prefixed (owner confirmed the screw-down guarantee itself).
- Bonuses and urgency are the builder proposals in the spec. Coating's moisture-scan bonus is **left out** (needs owner gear, unconfirmed).
- Banned in offer copy (build fails): `only \d+ (spots|slots)`, `today only`, `act now`, `limited time` (no basis), plus all existing banned words.

## Review Focus

1. **Coming-soon offers must not look bookable.** A price plus "Book" on screw-down would read as an offer the owner can't legally take yet. Expected: waitlist wording, "from" price, no inspection form (test in Task 3).
2. **A guarantee on the wrong offer.** For example, the screw-down guarantee copy pasted onto coating. Expected: the build fails (test in Task 1).
3. **Coating warranty years showing before certification.** Expected: the build fails while `COATING.certified` is false (test in Task 1).
4. **Short hero form submitted with only name and phone.** Expected: a delivered `quick` lead carrying `interest` and the offer field, never a 400 for a missing address (test in Task 2).
5. **Price rendering for two offers.** The screw-down "from $1.25" must not pick up rejuvenation's special. Expected: separate keys (test in Task 1).

---

### Task 1: Offer content model, pricing keys and rules

**Files:**
- Modify: `content/types.ts`, `content/config.ts`, `content/validate.ts`, `lib/pricing.ts`, `components/PriceTag.tsx`, `components/PriceTagView.tsx`, `lib/jsonld.ts`, `content/services.ts` (types only in this task: add placeholder `offer` blocks that pass validation)
- Test: `tests/content.test.ts`, `tests/pricing.test.ts`, `tests/jsonld.test.ts`

**Interfaces:**
- Produces:
  - `type OfferBlock = { dreamOutcome: string; nextStep: string; proof: string[]; obstacles: { problem: string; solution: string }[]; stack: { item: string; detail?: string }[]; bonuses: { item: string; detail?: string }[]; guarantee?: { title: string; text: string }; urgency?: string; heroField: { name: "roofSize" | "buildingType"; label: string; options: string[] } }`, with `Service.offer?: OfferBlock`
  - `Service.pricing?: "rejuvenation" | "screwDown"` (rename of the existing union)
  - `OFFER_VALUES: { rejuvenation: OfferPricing; screwDown: OfferPricing }`, where `OfferPricing = RejuvenationPricing & { from?: boolean }` (keep the `RejuvenationPricing` alias)
  - `COATING = { certified: false, warrantyYears: null as number | null }`
  - `priceFor(pricing, now)` unchanged. `currentPrice(key: keyof typeof OFFER_VALUES = "rejuvenation", now?: Date)`
  - `<PriceTag offer?: "rejuvenation" | "screwDown" tone? />` renders "From $1.25 per sq ft" when `from`
- Validation changes in `validateContent`:
  - The coming-soon + pricing rule becomes "coming-soon services may only use pricing with `from: true`".
  - Error if `offer.guarantee` exists on `roof-coating` while `!COATING.certified`.
  - Error if any string in an offer block matches `/\b\d+\s*-?\s*(year|yr)s?\b.*warrant/i` on `roof-coating` while uncertified.
  - Error on scarcity words (Global Constraints).
  - Error if `offer` is missing on a `kind: "offer"` service.
  - `ContentInput` gains `coating: typeof COATING`.

- [ ] **Step 1: Failing tests**:
  - content: `guarantee on roof-coating while uncertified → error /certified/`; `"20-year warranty" in roof-coating offer while uncertified → error`; `"only 3 spots left" in any offer → error /scarcity/`; `offer service without offer block → error`; `screw-down with pricing "screwDown" (from:true) and status coming-soon → no error`.
  - pricing: `currentPrice("screwDown").price === 1.25` and `onSpecial === false` while `rejuvenation` is on special.
  - jsonld: `serviceSchema(screw-down)` has no `offers` (coming soon).
- [ ] **Step 2:** `npm test`, expect the new tests FAIL.
- [ ] **Step 3:** Implement. Update callers of `currentPrice()` / `PriceTag` (OfferCards, home, `[slug]` page) to compile.
- [ ] **Step 4:** `npm test && npm run typecheck`, expect PASS.
- [ ] **Step 5:** Commit `feat: offer content model, keyed pricing, offer rules`.

### Task 2: Quick hero form ("quick" lead)

**Files:**
- Modify: `lib/leads.ts`, `components/LeadForm.tsx`, `app/thank-you/page.tsx`
- Test: `tests/leads.test.ts`

**Interfaces:**
- Produces: `LEAD_FORMS` gains `"quick"`. `Lead` gains `roofSize?: string; buildingType?: string` (in `OPTIONAL`). `<LeadForm variant="quick" | "inspection" | "notify" interest? source heroField? />`. `quick` renders first name, phone and the `heroField` select. The button reads "Get my free inspection" (live) or "Join the waitlist" (when `notify`). `notify` also renders `heroField` when it's given.
- [ ] **Step 1: Failing tests:** `parseLead` accepts `{form:"quick", firstName, phone, interest:"roof-rejuvenation", roofSize:"1,500–2,500 sq ft"}` and keeps `roofSize`; `parseLead` keeps `buildingType` on a notify lead.
- [ ] **Step 2:** `npm test -- leads`, expect FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npm test`, expect PASS.
- [ ] **Step 5:** Commit `feat: quick hero form for offer pages`.

### Task 3: OfferPage layout and the three offers' content

**Files:**
- Create: `components/OfferPage.tsx`
- Modify: `app/services/[slug]/page.tsx` (render `<OfferPage service={s} />` when `s.kind === "offer"`), `content/services.ts` (real `offer` blocks, coating renamed to "Commercial Roof Coating", `audience: "commercial"`, meta copy), `components/OfferCards.tsx` (dream outcome, guarantee one-liner, PriceTag or waitlist badge), `scripts/check-rules.mjs` (scarcity regex)
- Test: `tests/services-pages.test.ts`, `tests/check-output.test.ts`

**Interfaces:**
- Consumes: `OfferBlock`, `PriceTag offer`, `LeadForm variant="quick" | "notify"`, `FAQList`, `Breadcrumbs`, `JsonLd`, `serviceSchema`.
- Section ids, in order: `hero`, `proof`, `problems`, `included`, `guarantee`, `why-now`, `photos` (only when `image`), `faq`, `book`.
- Content per offer, from the spec table:
  - Dream outcomes:
    - rejuvenation: "Add 6+ years to your roof for up to 80% less than a new one"
    - screw-down: "Stop metal-roof leaks before they start"
    - coating: "A sealed, reflective roof without a tear-off". No warranty years while `COATING.certified` is false.
  - Bonuses: rejuvenation gets the photo report and 12-month follow-up check. Screw-down gets the photo report of replaced screws and a gutter and flashing check. Coating has none.
  - Urgency:
    - rejuvenation: "We apply only on dry days above 40°F, so spring and summer dates fill first."
    - screw-down: "Loose screws let water in during freeze-thaw. Get on the list before winter."
    - coating: "The first buildings on the list get the first survey dates."
  - heroField:
    - rejuvenation and screw-down use `roofSize`, with options "Under 1,500 sq ft", "1,500–2,500 sq ft", "2,500–3,500 sq ft", "Over 3,500 sq ft", "Not sure"
    - coating uses `buildingType`, with options "Retail / office", "Warehouse / industrial", "Multifamily / HOA", "Church / school", "Other"
- [ ] **Step 1: Failing tests:**
  - services-pages: `OfferPage` markup for `metal-roof-screw-down` (render with `renderToStaticMarkup`) contains "Join the waitlist" and "From $1.25" and not "Get my free inspection".
  - Rejuvenation markup contains "re-treat it free" and "transferable".
  - Coating markup contains no "warranty".
  - Section ids appear in the spec order.
  - check-output: `checkPage("/services/x", page("<p>Only 3 spots left</p>"))` flags scarcity.
- [ ] **Step 2:** `npm test`, expect FAIL.
- [ ] **Step 3:** Implement the page, the content and the card updates. Supporting services keep the existing layout untouched.
- [ ] **Step 4:** `npm test && npm run build && npm run check:output && npm run lint && npm run typecheck`, all clean.
- [ ] **Step 5:** Commit `feat: Hormozi-style offer pages for rejuvenation, screw-down and commercial coating`.

### Task 4: Docs, preview, handover

**Files:**
- Modify: `CLAUDE.md` (offers section: guarantees, screw-down price, coating = commercial, the OfferPage section order, the new rules), `PLACEHOLDERS.md` (screw-down price confirm after timing first jobs; coating product + certification; bonuses/urgency owner review)
- [ ] **Step 1:** Update the docs.
- [ ] **Step 2:** `npm test && npm run build && npm run check:output`, all clean. Commit `docs: offer pages`.
- [ ] **Step 3:** `git push`, wait for the Vercel check to pass, then fetch `/services/metal-roof-screw-down` on the preview and confirm 200 and "Join the waitlist".
