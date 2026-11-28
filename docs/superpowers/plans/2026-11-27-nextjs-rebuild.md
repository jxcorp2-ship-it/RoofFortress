# Roof Fortress Next.js Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild rooffortress.com (14 static HTML pages) as a statically generated Next.js site, with content in data files, real lead delivery, the new service lineup, and old URLs redirected. Everything is checked on localhost only.

**Architecture:** Next.js App Router. All copy and business facts live in `content/` and are validated at build time. Pages only render content. The one server route, `app/api/quote`, delivers leads through a single `deliverLead()` function: JSON files in `.tmp/leads/` in development, Resend email in production. Patterns are copied from `~/Documents/Kiwihandymantahoewebsite` (read it, don't modify it).

**Tech Stack:** Next.js 16, React 19, TypeScript strict, Tailwind CSS v4, Resend, @vercel/analytics, Vitest (unit tests), sharp (image prep).

**Spec:** `docs/superpowers/specs/2026-11-27-nextjs-rebuild-design.md` (read it before any task).

## Global Constraints

- Work on branch `nextjs-rebuild`. **Never `git push` or deploy to Vercel.** The owner gives that go-ahead separately.
- Node is at `~/.local/node/bin`: prefix every command with `export PATH=~/.local/node/bin:~/.local/bin:$PATH`.
- The new app lives at the repo root. The old HTML files move to `legacy/` in Task 1 (read-only reference for porting copy) and are deleted in Task 10.
- Look: colors `#4DBFBF` primary, `#0D1B2A` secondary, `#8B5E3C` tertiary, `#1A1A1A` neutral. Manrope for headings, Inter for body and labels. Light theme, subtle roundedness. White text on `#4DBFBF` fails contrast, so teal buttons use navy text.
- Phone `+1 775-303-1672`, email `hello@rooffortress.com`, domain `https://www.rooffortress.com`.
- Location: Verdi, NV, service-area business, **no street address anywhere**. Service area: Reno, Sparks, Verdi, Carson City, Incline Village, Lake Tahoe (Nevada side). No California towns in the service area or schema.
- Hours: `Mo-Fr 07:00-18:00`. Never Saturday.
- The 6-Year Warranty appears **only** on Roof Rejuvenation content.
- Confirmed claims (allowed): "up to 80% less than a new roof", "pays for itself", "installed in 1 day", Certified Fresh Roof Dealer, GreenSoy™.
- Rejuvenation price: regular `$2.15` per sq ft, special `$1.75` per sq ft. The special must have an `endsOn` date.
- No leak repair or algae/moss removal offered anywhere. Leaks and moss may be mentioned as roof symptoms in blog posts.
- No invented reviews, stats, counts or certifications. `reviews` is empty, so the testimonials section is hidden.
- While `LICENSED.active` is false: no "licensed", "bonded" or "insured" in business copy (blog posts exempt), and no license number shown.
- Coming-soon services: `noindex`, left out of the sitemap, a "Get notified" form instead of "Book", no prices.
- Lighthouse mobile 95+. Follow "Site Speed Rules" in `CLAUDE.md`.

## Review Focus

1. **A special that expires after the build.** Pages are static, so a price page built before `endsOn` would keep showing $1.75 forever. Expected: price pages revalidate daily, so the regular price shows within 24h of `endsOn` (test in Task 3).
2. **Old URLs with query strings or a trailing slash** (`/service-inspection.html?utm_source=gbp`, `/services.html/`). Expected: they still 308 to the new page, and the query is kept (test in Task 10).
3. **Double-tapping submit or a slow network.** Expected: one lead, the button disabled while it sends, and an error that shows the phone number if it fails, never a fake success (test in Task 4).
4. **Hostile or huge input** (HTML in the name field, 20,000-character notes). Expected: escaped in the email, notes cut at 2,000 characters, and no crash (test in Task 4).
5. **Rate limited or production without keys.** Expected: a clear message with the phone number and HTTP 429/503, never a 200 (test in Task 4).

---

### Task 1: Scaffold the app, tooling and brand assets

**Files:**
- Move: all `*.html`, `robots.txt`, `sitemap.xml` → `legacy/` (`git mv`)
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.ts`, `.gitignore` (add `.next/`, `node_modules/`, `.tmp/`, `.env*.local`), `.env.example`
- Create: `app/globals.css` (Tailwind v4 `@theme` tokens: `--color-brand: #4DBFBF; --color-brand-dark: #1D7171; --color-navy: #0D1B2A; --color-earth: #8B5E3C; --color-ink: #1A1A1A`), `app/layout.tsx` (fonts via `next/font/google`: Manrope 600/700/800, Inter 400/500/600; check against legacy CSS and drop unused weights), placeholder `app/page.tsx`
- Create: `scripts/prep-images.mjs` (sharp: writes `public/logo-96.webp` 96×96, `public/logo.png` 512×512, `public/favicon-32x32.png`, `public/apple-touch-icon.png` 180×180, `public/icon-192.png`, `public/icon-512.png`, `public/before-after.webp` from `Brand_assets/before-after.jpg`, which is a 940×940 PNG, max 940px wide, quality 75, metadata stripped)
- Test: `tests/smoke.test.ts`

**Interfaces:**
- Produces: `npm run dev|build|start|lint|typecheck|test`. `@/` path alias to the repo root. Tailwind tokens `brand`, `brand-dark`, `navy`, `earth`, `ink`.

- [ ] **Step 1:** `git checkout -b nextjs-rebuild`, then `git mv` the legacy files into `legacy/`.
- [ ] **Step 2:** Create the config files. Dependency versions match Kiwi's `package.json`, plus `vitest` as a devDependency. Add `"test": "vitest run"`. `.env.example` lists `CONTACT_EMAIL`, `RESEND_API_KEY`, `RESEND_FROM`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM`, `ALERT_SMS_TO`, `NEXT_PUBLIC_GOOGLE_MAPS_KEY`, `NEXT_PUBLIC_SITE_URL`.
- [ ] **Step 3:** Write `tests/smoke.test.ts` asserting `1 + 1 === 2`, run `npm test`, expect 1 passed.
- [ ] **Step 4:** Run `node scripts/prep-images.mjs`. Expect `public/logo-96.webp` < 10 KB and `public/before-after.webp` < 150 KB (check with `ls -l`).
- [ ] **Step 5:** Run `npm run build && npm run lint && npm run typecheck`, expect zero errors or warnings.
- [ ] **Step 6:** Commit: `chore: scaffold Next.js app, move legacy HTML, optimized brand images`.

### Task 2: Content layer and build-time validation

**Files:**
- Create: `content/types.ts`, `content/site.ts`, `content/config.ts`, `content/services.ts`, `content/faqs.ts`, `content/reviews.ts` (`export const reviews: Review[] = []`), `content/index.ts`
- Test: `tests/content.test.ts`

**Interfaces:**
- Produces:
  - `type ServiceStatus = "live" | "coming-soon"`, `type Audience = "residential" | "commercial" | "both"`
  - `type Service = { slug; name; status: ServiceStatus; audience: Audience; kind: "offer" | "supporting"; metaTitle; metaDescription; headline; intro; included: string[]; faqs: FAQ[]; updated: string /*YYYY-MM-DD*/; image?: { src; width; height; alt }; warranty?: string; pricing?: "rejuvenation" }`
  - `site = { name: "Roof Fortress", url, phone: "+17753031672", phoneDisplay: "(775) 303-1672", email: "hello@rooffortress.com", locality: "Verdi", region: "NV", areaServed: ["Reno","Sparks","Verdi","Carson City","Incline Village","Lake Tahoe"], hours: "Mo-Fr 07:00-18:00", hoursDisplay: "Mon–Fri, 7am–6pm", trust: string[] }`
  - `LICENSED = { active: false, licenseNumber: null as string | null }`
  - `OFFER_VALUES.rejuvenation = { unit: "sq ft", regular: 2.15, special: { price: 1.75, label: string, endsOn: string } | null, tiers: [] as { minSqFt: number; price: number }[] }` (owner to confirm the special's label and `endsOn`. Until then use `label: "Winter special"`, `endsOn: "2027-02-28"`, marked `// TODO(owner)`)
  - `getService(slug): Service | undefined`, `liveServices(): Service[]`, `offerServices(): Service[]` (in the order rejuvenation, metal-roof-screw-down, roof-coating), `validateContent(input): string[]` (pure, returns errors), and at module load `const errors = validateContent({ services, faqs, site }); if (errors.length) throw new Error(...)`
- Services (slugs fixed): `roof-rejuvenation` (live, offer, warranty "6-Year Warranty", pricing "rejuvenation"), `metal-roof-screw-down` (coming-soon, offer), `roof-coating` (coming-soon, offer, audience "both"; product is "premium elastomeric coating" until research is done), `roof-inspection` (live, supporting, the main way in), `roof-maintenance-plans` (live, supporting). Copy is ported from `legacy/service-*.html` under the Global Constraints. Coming-soon copy: a plain description of the work only.

- [ ] **Step 1: Write the failing tests** in `tests/content.test.ts`, each building a minimal valid fixture and changing one field:
  - `validateContent` returns `[]` for the real content.
  - An error containing "licensed" when a service `intro` says "licensed and insured" while `LICENSED.active` is false.
  - An error containing "warranty" when any service other than `roof-rejuvenation` has `warranty` set, or its copy includes "6-Year Warranty".
  - An error containing "endsOn" when `OFFER_VALUES.rejuvenation.special` has no valid `endsOn`.
  - An error for any copy containing `{{`, "Saturday", "Mon–Sat", "leak repair", "algae", "moss removal", "elevate", "seamless" or "unlock".
  - An error for a duplicate slug, or a `metaDescription` outside 120–160 characters.
  - An error when a `coming-soon` service has `pricing` set.
  - `site.areaServed` contains none of "Truckee", "South Lake Tahoe", "Kings Beach", "Tahoe City".
- [ ] **Step 2:** Run `npm test -- content`, expect FAIL (module not found).
- [ ] **Step 3:** Implement the files above. Validation scans every string field of `services`, `faqs` and `site` with a recursive string walker. Banned words are matched case-insensitively on word boundaries.
- [ ] **Step 4:** Run `npm test -- content`, expect all PASS. Run `npm run build`, expect success.
- [ ] **Step 5:** Commit: `feat: content layer with build-time validation`.

### Task 3: Pricing

**Files:**
- Create: `lib/pricing.ts`, `components/PriceTag.tsx`
- Test: `tests/pricing.test.ts`

**Interfaces:**
- Consumes: `OFFER_VALUES.rejuvenation` (Task 2)
- Produces: `currentPrice(now: Date): { price: number; regular: number; onSpecial: boolean; label?: string; endsOn?: string }`. `<PriceTag />` (a server component) renders "$1.75/sq ft" with the regular price struck through, plus "Winter special, ends Feb 28, 2027" while on special. Otherwise it renders "$2.15/sq ft". Every page that renders `PriceTag` exports `export const revalidate = 86400`.

- [ ] **Step 1: Failing tests:** `currentPrice(new Date("2027-02-28T12:00:00-08:00")).price === 1.75`, `currentPrice(new Date("2027-03-01T00:00:01-08:00"))` gives `{ price: 2.15, onSpecial: false }`, `special: null` gives the regular price, and `endsOn` is compared in `America/Los_Angeles` and is inclusive.
- [ ] **Step 2:** `npm test -- pricing`, expect FAIL.
- [ ] **Step 3:** Implement `currentPrice` and `PriceTag`.
- [ ] **Step 4:** `npm test -- pricing`, expect PASS.
- [ ] **Step 5:** Commit: `feat: rejuvenation pricing with expiring special`.

### Task 4: Lead delivery (form + API)

**Files:**
- Create: `lib/leads.ts`, `lib/rate-limit.ts` (copy from Kiwi), `lib/sms.ts` (copy from Kiwi, adapt `leadSmsBody`), `app/api/quote/route.ts`, `components/LeadForm.tsx` (client), `app/thank-you/page.tsx` (noindex)
- Test: `tests/leads.test.ts`

**Interfaces:**
- Produces:
  - `type Lead = { form: "inspection" | "notify" | "quiz"; firstName: string; lastName?: string; phone: string; email?: string; address?: string; roofType?: string; roofAge?: string; preferredDate?: string; preferredTime?: string; notes?: string; interest?: string /* service slug */; quiz?: Record<string, string>; source: string /* page path */; receivedAt: string }`
  - `parseLead(form: FormData): { ok: true; lead: Lead } | { ok: false; error: string }`. Required fields: `firstName`, `phone` (10 digits after stripping), plus `address` and `preferredDate` when `form === "inspection"`. Free text is trimmed, `notes` is cut to 2000 characters, and every other field to 200.
  - `deliverLead(lead: Lead, env = process.env): Promise<{ ok: true } | { ok: false; status: 503 | 502 }>`. In development with no `RESEND_API_KEY`, it writes `.tmp/leads/<receivedAt>-<form>.json` and returns ok. In production with no key or `CONTACT_EMAIL`, it returns `{ ok: false, status: 503 }`. Otherwise it sends a Resend email to `CONTACT_EMAIL` (subject `[ROOF] <form> — <firstName> — <interest|roofType>`, HTML-escaped fields, plus a `<pre>` JSON block of the lead), then sends the SMS if Twilio is configured (an SMS failure doesn't fail the lead).
  - `POST /api/quote`: honeypot `website` filled or fill time under 3s gives a fake 200 (bot). Rate limited gives 429. Then `parseLead` (400 on error) and `deliverLead`. Responses are JSON `{ ok, error? }`.
  - `<LeadForm variant="inspection" | "notify" interest?: string source: string />`: the button is disabled while sending, success calls `router.push("/thank-you")`, and an error shows the message plus a tap-to-call link `tel:+17753031672`.

- [ ] **Step 1: Failing tests** (`tests/leads.test.ts`, with `fs` and Resend mocked via `vi.mock`):
  - `parseLead` rejects a missing phone and a 7-digit phone.
  - `parseLead` accepts a `notify` lead with only firstName, phone and interest.
  - `parseLead` cuts a 20,000-character `notes` to 2000.
  - The Resend HTML for `firstName: "<script>x</script>"` contains `&lt;script&gt;`.
  - `deliverLead` in `NODE_ENV=development` without a key writes one JSON file whose `form` is "quiz" for a quiz lead.
  - `deliverLead` in `NODE_ENV=production` without a key returns `{ ok: false, status: 503 }`.
  - The route returns 429 on the 6th POST from one IP within 10 minutes.
- [ ] **Step 2:** `npm test -- leads`, expect FAIL.
- [ ] **Step 3:** Implement the files.
- [ ] **Step 4:** `npm test -- leads`, expect PASS.
- [ ] **Step 5:** Manual check: `npm run dev`, submit the form on `/` (after Task 6), click twice fast, and expect exactly one file in `.tmp/leads/` and a landing on `/thank-you`.
- [ ] **Step 6:** Commit: `feat: lead form and API with real delivery`.

### Task 5: Layout, shared components, SEO and JSON-LD

**Files:**
- Create: `lib/seo.ts` (copy Kiwi's `pageMetadata`), `lib/jsonld.ts`, `components/{Header,Footer,MobileNav,PageHero,Breadcrumbs,FAQList,JsonLd,CTASection,ContactLink}.tsx`
- Modify: `app/layout.tsx` (header, footer, site-wide `businessSchema()`, `<Analytics />`)
- Test: `tests/jsonld.test.ts`

**Interfaces:**
- Consumes: `site`, `LICENSED`, `services`, `currentPrice` (Tasks 2–3)
- Produces: `pageMetadata({ title, description, path, noindex?, image? }): Metadata`, `businessSchema()`, `serviceSchema(s: Service)`, `faqSchema(faqs)`, `breadcrumbSchema(crumbs: {name; path}[])`, `articleSchema(post)`. Nav: Rejuvenation · Screw-Down · Coating · Free Inspection · Blog, with the primary button "Book Free Inspection" pointing to `/#contact`. Coming-soon nav items carry a small "Soon" badge.

- [ ] **Step 1: Failing tests:**
  - `businessSchema()["@type"]` is `"RoofingContractor"`.
  - `address` has `addressLocality: "Verdi"`, `addressRegion: "NV"` and **no** `streetAddress`.
  - `openingHours === "Mo-Fr 07:00-18:00"`.
  - `areaServed` names equal `site.areaServed`.
  - There's no `priceRange` "$1,500".
  - There's no `hasCredential`/license while inactive.
  - `serviceSchema(rejuvenation).offers.priceSpecification` has `unitText: "sq ft"` and `price` equal to `currentPrice(now).price`.
  - `serviceSchema(roof-coating)` has no `offers`.
- [ ] **Step 2:** `npm test -- jsonld`, expect FAIL.
- [ ] **Step 3:** Implement. Carry over any extra schema fields from `legacy/index.html` that don't conflict with the constraints.
- [ ] **Step 4:** `npm test -- jsonld`, expect PASS. Run `npm run build`.
- [ ] **Step 5:** Commit: `feat: site layout, shared components, SEO and schema`.

### Task 6: Home page and roof-age quiz

**Files:**
- Create: `app/page.tsx`, `components/home/{Hero,OfferCards,HowItWorks,WhyUs,BlogTeasers,ContactSection}.tsx`, `components/RoofAgeQuiz.tsx` (client)
- Content: `content/home.ts` (home copy ported from `legacy/index.html`)

**Interfaces:**
- Consumes: `offerServices()`, `PriceTag`, `LeadForm`, `FAQList`, `posts` (Task 8, so render `BlogTeasers` once Task 8 lands, or stub it with an empty list until then)
- Produces: sections with ids `quiz`, `services`, `how-it-works`, `why-us`, `blog`, `faq`, `contact`, the same as legacy, so existing `#` links keep working. The testimonials section renders only if `reviews.length > 0`.

- [ ] **Step 1:** Port the copy into `content/home.ts`. Remove leak/algae offers, the warranty on non-rejuvenation lines, Saturday, and California towns. Offer cards: Rejuvenation (PriceTag, 6-Year Warranty, "installed in 1 day"), Screw-Down ("Coming soon"), Coating ("Coming soon"), with a Free Inspection card as the main call to action.
- [ ] **Step 2:** Port the quiz. Keep the legacy question flow and the 10–22 year "best candidate" highlight (commit `24196d3`). The contact step submits through `LeadForm`'s submit helper with `form: "quiz"` and `quiz` answers.
- [ ] **Step 3:** Add `export const revalidate = 86400`. Run `npm run build`, then `npm start`, open `/`, and check that every section renders and the quiz submits into `.tmp/leads/` (via `npm run dev`).
- [ ] **Step 4:** Commit: `feat: home page and roof-age quiz`.

### Task 7: Services pages (live and coming soon)

**Files:**
- Create: `app/services/page.tsx`, `app/services/[slug]/page.tsx`, `components/ServiceGrid.tsx`, `components/ComingSoon.tsx`
- Test: `tests/services-pages.test.ts`

**Interfaces:**
- Consumes: `services`, `getService`, `pageMetadata`, `serviceSchema`, `LeadForm`, `PriceTag`
- Produces: `generateStaticParams()` over all 5 slugs, `dynamicParams = false`. `generateMetadata` sets `noindex: true` for coming-soon services. Live pages: hero, intro, included, FAQs and an inspection `LeadForm`, plus `PriceTag` and the warranty on rejuvenation only. Coming-soon pages: headline, description, a "Coming soon" badge and `<LeadForm variant="notify" interest={slug} />`. No "Book" wording, no price.

- [ ] **Step 1: Failing test:** importing the page module's `generateMetadata` for `roof-coating` returns `robots.index === false`, and for `roof-rejuvenation` returns no robots override. Also, `app/services/[slug]/page.tsx`, `app/services/page.tsx` and `app/page.tsx` each export `revalidate === 86400`, so an expired special drops off within a day (Review Focus 1).
- [ ] **Step 2:** `npm test -- services-pages`, expect FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Tests PASS. Then run `npm run build` and `grep -L "Book" .next/server/app/services/roof-coating.html`, which should list the file (no "Book" in it).
- [ ] **Step 5:** Commit: `feat: service pages with coming-soon variant`.

### Task 8: Blog

**Files:**
- Create: `content/posts/*.mdx` (4 posts) or `content/posts.ts` (builder's choice), `app/blog/page.tsx`, `app/blog/[slug]/page.tsx`
- Modify: `content/index.ts` (validate posts: slug unique, meta lengths, dates; license words **not** checked in posts)

**Interfaces:**
- Produces: `posts: Post[]` with `Post = { slug; title; metaTitle; metaDescription; published; updated; body }`. Slugs: `lake-tahoe-truckee-roofing`, `replace-or-rejuvenate-reno`, `roof-maxx-reno`, `roof-replacement-cost-reno`. `articleSchema` on each post.

- [ ] **Step 1:** Port each post word for word from `legacy/blog-*.html`, then edit: remove every sentence or link that offers leak repair or algae/moss removal, or links to `service-leak-repair.html` / `service-algae-removal.html`. Keep symptom mentions. Endings that point at removed services point at `/services/roof-inspection` instead. Update internal links to the new URLs. Remove "Saturday" and any warranty claim outside rejuvenation context.
- [ ] **Step 2:** Run `grep -riE "leak repair|algae removal|moss removal|service-leak|service-algae" content/posts`, expect no output.
- [ ] **Step 3:** `npm run build`, open `/blog` and each post, check headings, images and links (no 404s in the terminal).
- [ ] **Step 4:** Commit: `feat: blog with four ported posts`.

### Task 9: Roof Health Report tool, legal pages, 404

**Files:**
- Create: `app/roof-health-report/page.tsx` (noindex, not linked from nav or sitemap), `components/RoofHealthReport.tsx` (client), `app/privacy/page.tsx`, `app/terms/page.tsx`, `app/not-found.tsx`

**Interfaces:**
- Produces: the report keeps legacy behavior (25-point checklist, editable fields, print via `window.print`, `no-print` toolbar). Places autocomplete loads with `next/script` `strategy="lazyOnload"` only on this page, using `process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY`. If the key is missing, the address field still works as plain text.

- [ ] **Step 1:** Port the report. Move the hardcoded Maps key out of the code. Tell the owner to restrict the key to `rooffortress.com` and `localhost` in Google Cloud. The key is already public in the legacy HTML.
- [ ] **Step 2:** Port privacy and terms. In terms, remove leak repair and algae from the service list, and keep commercial as a future service.
- [ ] **Step 3:** `npm run build`. Open `/roof-health-report`, fill in two items, and print preview hides the toolbar. Check that view-source has `noindex`.
- [ ] **Step 4:** Commit: `feat: roof health report, legal pages, 404`.

### Task 10: Redirects, sitemap, robots, output checks

**Files:**
- Modify: `next.config.ts` (redirects, image config, cache headers as in Kiwi)
- Create: `app/sitemap.ts`, `app/robots.ts`, `content/redirects.ts`, `scripts/check-output.mjs`
- Delete: `legacy/` (after the checks pass)
- Test: `tests/redirects.test.ts`

**Interfaces:**
- Produces: `legacyRedirects: { source: string; destination: string; permanent: true }[]`:
  - `/index.html` → `/`
  - `/services.html` → `/services`
  - `/service-rejuvenation.html` → `/services/roof-rejuvenation`
  - `/service-inspection.html` → `/services/roof-inspection`
  - `/service-maintenance.html` → `/services/roof-maintenance-plans`
  - `/service-leak-repair.html` → `/services/roof-inspection`
  - `/service-algae-removal.html` → `/services/roof-rejuvenation`
  - `/blog-<slug>.html` → `/blog/<slug>` (4)
  - `/roof-health-report.html` → `/roof-health-report`
  - `/privacy-policy.html` → `/privacy`
  - `/terms-of-service.html` → `/terms`

  Add `trailingSlash: false`. Next keeps query strings on redirects by default.
- `sitemap.ts`: `/`, `/services`, live service pages, `/blog`, posts, `/privacy`, `/terms`, each with its own `updated` date. No coming-soon pages, no report, no thank-you. `robots.ts`: allow all, sitemap URL, disallow `/thank-you` and `/roof-health-report`.
- `scripts/check-output.mjs` (`npm run check:output`, after build): scans every `.next/server/app/**/*.html` and fails on "Saturday", "Mon–Sat", "Truckee"/"South Lake Tahoe"/"Kings Beach"/"Tahoe City" outside `/blog/`, "6-Year Warranty" outside `/services/roof-rejuvenation`, `/` and `/services`, "leak repair", "algae removal", `{{`, `.html"` links, or more than one `<h1>` per page.

- [ ] **Step 1: Failing test:** every legacy file name (list them from `git show main --name-only --format= -- '*.html'`) has exactly one entry in `legacyRedirects`, and every destination is a route that exists (from `services`, `posts` and the static route list).
- [ ] **Step 2:** `npm test -- redirects`, expect FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Tests PASS. Run `npm run build && npm run check:output`, expect "0 problems". Then `npm start`, and `curl -sI "localhost:3000/service-inspection.html?utm_source=gbp"`, expecting `308` with `location: /services/roof-inspection?utm_source=gbp`. Also `curl -sI localhost:3000/services.html/`, expecting a 308 that ends at `/services`.
- [ ] **Step 5:** `git rm -r legacy/`, then commit: `feat: redirects from old URLs, sitemap, robots, output checks`.

### Task 11: Coating research (no code)

**Files:**
- Create: `docs/research/2026-11-roof-coating-reno.md`

- [ ] **Step 1:** Research with web search (extended mode): the best roof coating systems for Reno's climate (high-desert UV, big day-night temperature swings, freeze-thaw, snow load) on **metal roofs and low-slope commercial roofs**. Compare at least silicone, acrylic and SEBS/rubber systems, plus 3–5 named products, on: fit for the climate, metal and low-slope suitability, the warranty term and what it needs (for example, a certified applicator), whether it's available in Reno/Sparks, and anything Nevada licensing requires to apply it. Cite every source with a URL. Mark unverified points as such.
- [ ] **Step 2:** End with one recommendation and a runner-up, and the facts the owner must confirm with the manufacturer. Don't put prices or warranty terms into site copy.
- [ ] **Step 3:** Commit: `docs: roof coating research for Reno`.

### Task 12: Docs, performance pass, owner handover

**Files:**
- Modify: `CLAUDE.md` (keep the WAT section and the "ask before GitHub & Vercel" line; replace the HTML speed rules with Next.js ones modeled on Kiwi's CLAUDE.md; add content rules from Global Constraints, how to add a service or post, the license switch, the special-price rule, lead delivery and the env vars)
- Create: `PLACEHOLDERS.md` (special `label`/`endsOn`, coating product, `CONTACT_EMAIL`, Resend domain, Maps key restriction, license number)

- [ ] **Step 1:** Write the docs.
- [ ] **Step 2:** `npm run build && npm start`. Run Lighthouse mobile on `/`, `/services/roof-rejuvenation` and `/blog/roof-maxx-reno`, expecting each ≥95 Performance and ≥95 Accessibility and SEO. Record total KB and request counts for `/` against the legacy numbers (logo 957 KB + before-after 1.7 MB) in the commit message.
- [ ] **Step 3:** `npm test && npm run lint && npm run typecheck && npm run check:output`, all clean.
- [ ] **Step 4:** Commit: `docs: CLAUDE.md for Next.js, placeholders list`. **Stop here.** Tell the owner the site is ready on localhost, and ask before any push or deploy.
