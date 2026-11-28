# Screw-Down Quote Tool Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A live metal-roof re-screw quoting tool on `/services/metal-roof-screw-down` that captures leads with the estimate attached.

**Architecture:** The pure pricing engine is `lib/screwDownQuote.ts`, driven by `PRICING_CONFIG` in `content/screwDownPricing.ts`. The client UI is `components/ScrewDownQuote.tsx`, rendered as a section of `OfferPage`. Leads go through the existing `/api/quote` route with a new `estimate` form type.

**Tech Stack:** Next.js 16, React 19, TypeScript strict, Tailwind v4, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-28-screw-down-quote-tool-design.md`

## Global Constraints

- Branch `nextjs-rebuild`. Pushing the branch is OK (preview). **Merging to `main` makes it live: never merge without the owner's go-ahead.**
- Prefix commands with `export PATH=~/.local/node/bin:~/.local/bin:$PATH`.
- Site design only: existing tokens and classes (`navy`, `brand`, `brand-dark`, `earth`, `card`, `btn btn-primary|btn-dark|btn-outline`, `field`, `field-label`). No new palette.
- All CLAUDE.md website rules apply: Nevada only, no licensed/insured wording, never a fake success, no scarcity words, 6-year warranty on rejuvenation only.
- Every value in the spec's Pricing section is copied verbatim into `PRICING_CONFIG`. The formula is fixed by the spec.
- While `metal-roof-screw-down` is `coming-soon`, the CTA reads "Save this estimate & join the waitlist", with no "Book"/"Schedule"/"Lock In" wording on the page.

## Review Focus

1. **Typed area outside 500–15,000, or blank.** Expected: clamped to range when the field loses focus. Never NaN or $0 shown (Task 1 test on `clampArea`).
2. **Tiny roof under the minimum** (e.g. 500 sq ft, no add-ons). Expected: $950 total, range around $950, minimum note shown (Task 1 test).
3. **Hostile or extra `estimate.*` keys in a POST.** Expected: only whitelisted keys kept, each ≤200 chars (Task 2 test).
4. **Zip outside Nevada or not 5 digits.** Expected: a 400 with the phone number, and the lead isn't lost silently (Task 2 test: zip must match `^89\d{3}$`).
5. **Squares and sq ft drift when typing decimals.** Expected: squares = sq ft / 100 shown to 1 decimal; editing squares sets sq ft = round(squares × 100) (Task 1 test).

---

### Task 1: Pricing config and engine

**Files:**
- Create: `content/screwDownPricing.ts`, `lib/screwDownQuote.ts`
- Modify: `content/config.ts` (`OFFER_VALUES.screwDown.regular = 2.25`), `tests/services-pages.test.ts` ("From $1.25" → "From $2.25")
- Test: `tests/screwDownQuote.test.ts`

**Interfaces:**
- Produces:
  - `PRICING_CONFIG` (exported const, commented per field): `{ baseRate: 2.25, minimumJob: 950, minimumNote: "Includes minimum crew mobilization & safety setup", area: { min: 500, max: 15000, default: 2000 }, screwsPerSqFt: 0.75, screwBox: 250, rangePct: 0.05, pitch: { low: {label:"Low / Walkable (up to 4:12)", mult:1.0}, moderate: {label:"Moderate slope (5:12 – 7:12)", mult:1.12}, steep: {label:"Steep slope / harness required (8:12+)", mult:1.25} }, height: { one:{label:"1 story", mult:1.0, fee:0}, two:{label:"2 stories", mult:1.1, fee:0}, three:{label:"3+ stories / commercial lift access", mult:1.2, fee:350} }, fastener: { standard:{label:"Standard #12 replacement screws (wood decking)", adder:0}, rescue:{label:"Oversized #14 \"rescue\" screws (stripped or enlarged holes)", adder:0.15}, purlin:{label:"Heavy-gauge metal-to-steel purlins", adder:0.15} }, addOns: { bootEach: 95, bootMax: 10, ridge: 225, stitch: 175 }, comparisonBadge: "Up to 75% less than full metal roof replacement ($18,000–$40,000+ in Reno)" as string | null }`
  - `type QuoteInput = { area: number; pitch: keyof typeof PRICING_CONFIG.pitch; height: keyof typeof PRICING_CONFIG.height; fastener: keyof typeof PRICING_CONFIG.fastener; boots: number; ridge: boolean; stitch: boolean }`
  - `type Quote = { labor: number; baseLabor: number; access: number; mobilization: number; addOns: number; subtotal: number; total: number; minimumApplied: boolean; low: number; high: number; perSqFt: number; screws: number }`
  - `quote(input: QuoteInput, cfg = PRICING_CONFIG): Quote` (the spec formula; `baseLabor = area × (base + adder)`, `access = labor − baseLabor`)
  - `screwEstimate(area: number, cfg?): number` (ceil to a box of 250)
  - `clampArea(n: number, cfg?): number` (NaN → default; clamp to min/max; round)
  - `squaresFromArea(a: number): number` (1 decimal), `areaFromSquares(s: number): number` (round(s × 100))
  - `formatUSD(n: number): string` ("$4,350")
- [ ] **Step 1: Failing tests** (`tests/screwDownQuote.test.ts`):
  - Default (2,000 sq ft, low, one, standard, no add-ons): `total === 4500`, `low === 4280` (4,275 rounded to the nearest $10), `high === 4730`, `perSqFt === 2.25`, `screws === 1500`, `minimumApplied === false`.
  - 2,000, moderate, two, rescue, 2 boots, ridge, stitch:
    - rate = 2.25 × 1.12 × 1.10 + 0.15 = 2.922
    - labor = 5844
    - addOns = 590
    - total = 6434
    - `access` ≈ 5844 − 2000 × 2.40 = 1044 (toBeCloseTo, 2)
  - 3,000, steep, three, purlin: total = 3000 × (2.25 × 1.25 × 1.2 + 0.15) + 350 = 3000 × 3.525 + 350 = 10925.
  - 500, low, one, standard: subtotal 1125, so the minimum isn't applied. Separately, with `cfg` overridden so `baseRate: 1`: subtotal 500, so total 950 and `minimumApplied === true`.
  - `screwEstimate(2001) === 1750` (1,500.75 rounds up to the next box of 250).
  - `clampArea(NaN) === 2000`, `clampArea(100) === 500`, `clampArea(99999) === 15000`.
  - `squaresFromArea(2050) === 20.5`, `areaFromSquares(20.5) === 2050`.
- [ ] **Step 2:** `npm test -- screwDownQuote`, expect FAIL.
- [ ] **Step 3:** Implement. Update `OFFER_VALUES.screwDown.regular` to 2.25 and the services-pages assertion.
- [ ] **Step 4:** `npm test && npm run typecheck`, expect PASS.
- [ ] **Step 5:** Commit `feat: screw-down pricing config and quote engine`.

### Task 2: "estimate" lead type

**Files:**
- Modify: `lib/leads.ts`, `app/thank-you/page.tsx` (estimate reads like notify while coming soon: "You're on the list, and we saved your estimate.")
- Test: `tests/leads.test.ts`

**Interfaces:**
- Produces:
  - `LEAD_FORMS` gains `"estimate"`.
  - `Lead.estimate?: Record<string, string>`, collected from `estimate.<key>` for whitelisted `ESTIMATE_KEYS = ["area","squares","pitch","height","fastener","boots","ridge","stitch","screws","low","high","perSqFt","minimumApplied"]`, each ≤200 chars.
  - Estimate leads also require `zip` (top-level field, `^89\d{3}$`, error "Please add a Nevada zip code (89xxx)."). `Lead.zip?: string`.
  - Email rows "Estimate: <key>" and "Zip". SMS body (lib/sms.ts) adds "Estimate: $low–$high" when present.
- [ ] **Step 1: Failing tests:**
  - An estimate lead with name, phone, zip "89523" and the `estimate.*` fields parses, and `lead.estimate.low === "4280"`.
  - An unknown `estimate.evil` key is dropped.
  - Zip "96161" (Truckee, CA) is rejected with /Nevada zip/.
  - Missing zip on an estimate lead is rejected.
  - `leadSmsBody` includes "Estimate: $4,280–$4,730" when `low` and `high` are given as numbers-as-strings.
- [ ] **Step 2:** `npm test -- leads`, expect FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npm test`, expect PASS.
- [ ] **Step 5:** Commit `feat: estimate lead type for the screw-down quote tool`.

### Task 3: Quote tool UI on the screw-down page

**Files:**
- Create: `components/ScrewDownQuote.tsx` (client)
- Modify: `components/OfferPage.tsx` (render `<section id="quote">` with `<ScrewDownQuote status={s.status} />` after `included` and before `guarantee`, only for `metal-roof-screw-down`), `tests/services-pages.test.ts` (section order includes `quote` for screw-down)
- Test: `tests/services-pages.test.ts`

**Interfaces:**
- Consumes: `PRICING_CONFIG`, `quote`, `screwEstimate`, `clampArea`, `squaresFromArea`, `areaFromSquares`, `formatUSD` (Task 1), `estimate` lead (Task 2), `submitLead(fields, startedAt)` from `components/submitLead.ts`.
- Layout:
  - Two columns from `lg`: controls on the left; the quote card on the right, `lg:sticky lg:top-24`. On phones the card stacks below the controls.
  - Controls:
    - Area: a range slider plus a number input (sq ft) plus a number input (squares), kept in sync. `clampArea` runs on blur. Shows "≈ N screws (boxes of 250)".
    - Pitch and height: radio cards. Fastener: radio cards. All three use the config labels.
    - Boots: a −/+ stepper from 0 to 10. Ridge and stitch: checkboxes with their prices.
  - Card:
    - The range in large type (`formatUSD(low) – formatUSD(high)`), plus "≈ $X.XX per sq ft".
    - The minimum note when `minimumApplied`.
    - The comparison badge when it's not null.
    - A "Show breakdown" toggle (`aria-expanded`) listing "Base re-screw labor & fasteners", "Pitch / height access adjustment", "Equipment mobilization" (only if > 0), "Add-ons", and "Minimum job adjustment" (only if applied).
    - **Risk reversal (owner-approved Hormozi add, 2026-11-28):** directly under the range, show the screw-down guarantee from `guaranteeLine(getService("metal-roof-screw-down"))` (content/index.ts). It already carries the "When we launch:" prefix while coming soon. Pass it as a prop from OfferPage so the client component doesn't import content/index.
    - **Value checklist (owner-approved Hormozi add):** a short ✓ list in the card: "Old backed-out screws removed", "New #12 self-sealing EPDM-washer screws", "Standard roof inspection", "Photo report of replaced screws". These come from the base-rate definition and the existing bonus. Put them in `PRICING_CONFIG.included: string[]`.
    - The CTA button (label per Global Constraints and the spec, by `status`). It opens the inline form: name, phone, email (optional), zip.
    - Hidden fields: `form=estimate`, `interest=metal-roof-screw-down`, `source=/services/metal-roof-screw-down#quote`, the honeypot `rf_trap`, and every `estimate.*` key.
    - Success goes to `/thank-you?form=estimate`. On error, show the message plus a tap-to-call link. Double-submit guard and timer on mount, as in LeadForm.
  - Accessibility: every control has a label. The range output uses `aria-live="polite"`.
- [ ] **Step 1: Failing tests:**
  - Screw-down OfferPage markup (render with `renderToStaticMarkup`, next/navigation mocked as the existing tests do) contains `id="quote"`, between `included` and `guarantee`.
  - It contains "$4,280" and "$4,730" (the default range, rendered on the server with default state).
  - It contains "Save this estimate &amp; join the waitlist" and no "Lock In".
  - It contains "When we launch" inside the quote section and "New #12 self-sealing EPDM-washer screws".
  - Rejuvenation markup has no `id="quote"`.
- [ ] **Step 2:** `npm test -- services-pages`, expect FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npm test && npm run build && npm run check:output && npm run lint && npm run typecheck`, all clean.
- [ ] **Step 5:** Commit `feat: interactive screw-down quote tool`.

### Task 4: Docs and preview

**Files:**
- Modify: `CLAUDE.md` (where `PRICING_CONFIG` lives and how to edit it; the estimate lead; the CTA switch on status), `PLACEHOLDERS.md` (comparison badge claim to verify; screw-down rates now $2.25 base, confirm after first jobs)
- [ ] **Step 1:** Update the docs. Run `npm test && npm run build && npm run check:output`, all clean. Commit `docs: screw-down quote tool`.
- [ ] **Step 2:** `git push`, wait for the Vercel status on HEAD to succeed (`gh api repos/jxcorp2-ship-it/RoofFortress/commits/<sha>/statuses`), and report. Do not merge.

### Task 5: Pre-launch mode (owner, 2026-11-28: jobs start March 2027; capacity 10 roofs/week; the license is needed for ALL work, rejuvenation included)

**Files:**
- Modify: `content/config.ts` (add `LAUNCH`), `content/validate.ts`, `content/services.ts` (urgency lines), `components/OfferPage.tsx`, `components/LeadForm.tsx`, `components/RoofAgeQuiz.tsx`, `components/OfferCards.tsx`, `app/page.tsx` (hero), `app/thank-you/page.tsx`, `components/ScrewDownQuote.tsx` (CTA label), `CLAUDE.md`
- Test: `tests/content.test.ts`, `tests/services-pages.test.ts`, `tests/check-output.test.ts`

**Interfaces:**
- Produces: `LAUNCH = { preLaunch: true, label: "March 2027", capacityPerWeek: 10 }` in content/config.ts (edit `preLaunch` to false when jobs start). `launchLine(): string | null` in content/index.ts returns `"Taking reservations now for March 2027. We book up to 10 roofs a week."` while `preLaunch`, else `"We book up to 10 roofs a week."`.
- Behavior while `LAUNCH.preLaunch`:
  - A thin site-wide strip under the header shows `launchLine()`.
  - The rejuvenation hero and #book quick form button reads "Reserve my free March inspection". The full inspection form button reads "Reserve my free inspection", and its date field is labelled "Preferred date (from March 2027)" with `min` set to 2027-03-01.
  - The rejuvenation `why-now` urgency ends with the capacity sentence.
  - The screw-down quote CTA stays "Save this estimate & join the waitlist".
  - The thank-you copy for quick/inspection says "We'll call you to set a date in March."
  - The home hero CTA reads "Reserve a free inspection".
- Validation: `LAUNCH.preLaunch` must stay true while `LICENSED.active` is false (the build fails otherwise).
- Validation: while `preLaunch`, any string in services/faqs/home copy matching `/\b(book now|this week|today|same[- ]day|tomorrow)\b/i` fails the build. check-rules flags "Book now" on built pages (the header's "Book Free Inspection" becomes "Reserve Free Inspection" while preLaunch).
- [ ] **Step 1: Failing tests:**
  - `launchLine()` includes "March 2027" and "10 roofs a week".
  - The rejuvenation OfferPage markup contains "Reserve my free March inspection" and no "Get my free inspection".
  - The `validateContent` copy "Book now" fails while preLaunch.
  - `checkPage` flags "Book now".
- [ ] **Step 2:** `npm test`, expect FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npm test && npm run build && npm run check:output && npm run lint && npm run typecheck`, all clean.
- [ ] **Step 5:** Commit `feat: pre-launch mode — reservations for March 2027, 10 roofs a week`.
