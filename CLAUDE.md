# Agent Instructions

You're working inside the **WAT framework** (Workflows, Agents, Tools). This architecture separates concerns so that probabilistic AI handles reasoning while deterministic code handles execution. That separation is what makes this system reliable.

## The WAT Architecture

**Layer 1: Workflows (The Instructions)**
- Markdown SOPs stored in `workflows/`
- Each workflow defines the objective, required inputs, which tools to use, expected outputs, and how to handle edge cases
- Written in plain language, the same way you'd brief someone on your team

**Layer 2: Agents (The Decision-Maker)**
- This is your role. You're responsible for intelligent coordination.
- Read the relevant workflow, run tools in the correct sequence, handle failures gracefully, and ask clarifying questions when needed
- You connect intent to execution without trying to do everything yourself
- Example: If you need to pull data from a website, don't attempt it directly. Read `workflows/scrape_website.md`, figure out the required inputs, then execute `tools/scrape_single_site.py`

**Layer 3: Tools (The Execution)**
- Python scripts in `tools/` that do the actual work
- API calls, data transformations, file operations, database queries
- Credentials and API keys are stored in `.env`
- These scripts are consistent, testable, and fast

**Why this matters:** When AI tries to handle every step directly, accuracy drops fast. If each step is 90% accurate, you're down to 59% success after just five steps. By offloading execution to deterministic scripts, you stay focused on orchestration and decision-making where you excel.

## How to Operate

**1. Look for existing tools first**
Before building anything new, check `tools/` based on what your workflow requires. Only create new scripts when nothing exists for that task.

**2. Learn and adapt when things fail**
When you hit an error:
- Read the full error message and trace
- Fix the script and retest (if it uses paid API calls or credits, check with me before running again)
- Document what you learned in the workflow (rate limits, timing quirks, unexpected behavior)
- Example: You get rate-limited on an API, so you dig into the docs, discover a batch endpoint, refactor the tool to use it, verify it works, then update the workflow so this never happens again

**3. Keep workflows current**
Workflows should evolve as you learn. When you find better methods, discover constraints, or encounter recurring issues, update the workflow. That said, don't create or overwrite workflows without asking unless I explicitly tell you to. These are your instructions and need to be preserved and refined, not tossed after one use.

## The Self-Improvement Loop

Every failure is a chance to make the system stronger:
1. Identify what broke
2. Fix the tool
3. Verify the fix works
4. Update the workflow with the new approach
5. Move on with a more robust system

This loop is how the framework improves over time.

## File Structure

**What goes where:**
- **Deliverables**: Final outputs go to cloud services (Google Sheets, Slides, etc.) where I can access them directly
- **Intermediates**: Temporary processing files that can be regenerated

**Directory layout:**
```
.tmp/           # Temporary files (scraped data, intermediate exports). Regenerated as needed.
tools/          # Python scripts for deterministic execution
workflows/      # Markdown SOPs defining what to do and how
.env            # API keys and environment variables (NEVER store secrets anywhere else)
credentials.json, token.json  # Google OAuth (gitignored)
```

**Core principle:** Local files are just for processing. Anything I need to see or use lives in cloud services. Everything in `.tmp/` is disposable.

##Let me know before updating the github & vercel update, so changes are made in local host and does not interupt live website.

## The Roof Fortress website (rooffortress.com)

Lead-generation site for Roof Fortress, a roof rejuvenation business based in Verdi, NV. **Its job is to get people to book a free 25-point inspection or call (775) 303-1672.** Rebuilt in Next.js on 2026-11-27 (design: `docs/superpowers/specs/2026-11-27-nextjs-rebuild-design.md`).

### Content rules (the build fails on most of these)

- **Offers (owner, 2026-11-27):** Roof Rejuvenation (live), Metal Roof Screw-Down (coming soon, from $2.25/sq ft, `OFFER_VALUES.screwDown`) and Commercial Roof Coating (year 2, waitlist plus free roof survey, `audience: "commercial"`, no price). Coating has no warranty, guarantee or performance claims until the manufacturer certification is in (`COATING.certified` in `content/config.ts`; validation bans guarantee/warranty-years copy while false). The Free 25-Point Inspection is the main way people get in touch. Maintenance plans are a supporting service.
- **Not offered:** leak repair, algae/moss removal. Blog posts may mention leaks or moss as roof *symptoms*, never as a service.
- **License:** being applied for (Nevada). While `LICENSED.active` is false (`content/config.ts`), business copy never says "licensed", "bonded" or "insured", and no license number shows. Coming-soon services stay coming soon until the license is issued. Coating work needs the license (owner, 2026-11-28). Flip `LICENSED` when it is: the footer and schema pick up the number.
- **Pre-launch (owner, 2026-11-28):** no work of any kind (rejuvenation included) until the license is issued; jobs start March 2027, capacity 10 roofs a week. `LAUNCH` in `content/config.ts` (`preLaunch`, `label`, `startsOn`, `capacityPerWeek`) drives it: while `preLaunch` is true a strip under the header shows `launchLine()`, every CTA reads as a reservation ("Reserve Free Inspection", "Reserve my free March inspection"), and the inspection date picker starts at `LAUNCH.startsOn`. All pre-launch labels live in the `cta` map in `content/launch.ts`, so add new CTA wording there, not inline. The build fails if `preLaunch` is false while `LICENSED.active` is false, or if services/faqs/home copy says "book now", "this week", "today", "same-day" or "tomorrow" while pre-launch; check:output flags "Book now". **To switch off:** set `LICENSED.active` true first, then `LAUNCH.preLaunch` false; the labels switch back.
- **Screw-down cost estimator:** the interactive estimate on `/services/metal-roof-screw-down` (section `id="quote"`, right above the FAQ; `components/ScrewDownEstimator.tsx`). **All prices live in `PRICING` at the top of `lib/screwDownEstimate.ts`: edit only that object** (base $2.25/sq ft, steep ×1.15, multi-story ×1.10, $1,250 minimum, range 92%–108%). The math is `calculateEstimate()` in the same file (unit-tested). Inputs: roof size (500–6,000 sq ft, step 50, default 1,750), pitch, height. Totals show whole dollars. No market-price comparison and no hourly rates on the page (owner brief, 2026-11-28). The "Get My Exact Quote" click fires the Vercel Analytics event `screwdown_estimate_cta` with the estimate.
- **Estimate lead:** "Get My Exact Quote" opens an inline form (name, phone, email, Nevada zip) that submits an `estimate` lead through `/api/quote` to `deliverLead()` (`lib/leads.ts`). Only whitelisted `estimate.*` fields are kept (sqFt, squares, pitch, height, rate, estimate, low, high, minimumApplied), the zip must be Nevada (`^89\d{3}$`), the email lists the estimate rows, and the SMS alert reads "Estimate: $low–$high". While screw-down is coming soon the thank-you page treats it as a waitlist sign-up.
- **Warranty:** the 6-Year Warranty is for **rejuvenation only**, and it is **transferable**: it stays with the home (terms §4; owner, 2026-11-28). The rejuvenation product is Fresh Roof / GreenSoy™ by Fresh Brands (Ames, Iowa).
- **Confirmed claims:** "up to 80% less than a new roof", "pays for itself", "installed in 1 day", Certified Fresh Roof Dealer, GreenSoy™. Anything else (stats, savings figures, response times, "#1", reviews) needs the owner's OK first. Real reviews only, in `content/reviews.ts` (empty = section hidden).
- **Service area (owner, confirmed again 2026-11-28):** Nevada only: Reno, Sparks, Verdi, Carson City, Incline Village, Lake Tahoe (Nevada side). Service-area business: never publish a street address. Hours Mon–Fri 7am–6pm (**never Saturday**).
- **Pricing:** rejuvenation is $2.15/sq ft regular. Specials live in `OFFER_VALUES.rejuvenation.special` with a required `endsOn` date and a `kind: "sale" | "reservation"`. A `sale` shows a struck-through regular price; a `reservation` (needs `jobWindow`) shows the price with "reserve by <date> and lock it in for your <window> job" and a muted "regular price from launch" line, never a strike-through. **Honest-special rule:** the struck-through regular price is only allowed if jobs really sell at $2.15, so `validate.ts` rejects a `sale` special while `LAUNCH.preLaunch` is true (use a `reservation`), and leave real gaps between specials. When `endsOn` passes, the site shows the regular price within 24h (price pages `revalidate = 86400`). Sliding-scale `tiers` are for the future quoting tool. Never put flat rejuvenation price ranges in copy: link to the rejuvenation page instead.
- **Offer pages (Hormozi-style, design `docs/superpowers/specs/2026-11-28-hormozi-offer-pages-design.md`):** the three offers render through `components/OfferPage.tsx` from an `offer` block (`OfferBlock`) in `content/services.ts`. Section order: hero (with quick form), proof, problems, included, guarantee, why-now, photos, quote (screw-down only, above the FAQ), faq, book. Coming-soon offers are a waitlist: the guarantee is prefixed "When we launch:". Photos are captioned "Example GreenSoy™ result" unless `image.ownJob` is set. Screw-down shows "from $2.25/sq ft" (`OFFER_VALUES.screwDown`, confirm after timing the first jobs).
- **Offer rules (enforced in `content/validate.ts`, the build fails):** every offer service needs an offer block; invented scarcity ("only N spots", "today only", "act now", "limited time") is banned; urgency must be real (specials need `endsOn`; screw-down urgency has no invented timeline); coating guarantee or warranty-years copy is banned while `COATING.certified` is false.

### Stack and commands

Next.js 16 (App Router) + React 19 + TypeScript strict + Tailwind v4, Vitest, Resend, @vercel/analytics. Node is at `~/.local/node/bin`, so prefix commands with `export PATH=~/.local/node/bin:~/.local/bin:$PATH`.

```bash
npm run dev            # localhost:3000
npm test               # unit tests (content rules, pricing, leads, schema, redirects)
npm run build          # must finish with zero errors
npm run check:output   # after build: scans every page for banned copy, old links, one <h1>
npm run lint && npm run typecheck
```

### Where things live

- `content/`: **all copy and business facts.** `site.ts` (phone, area, hours), `config.ts` (license, prices, specials), `services.ts`, `faqs.ts`, `home.ts`, `postBodies.ts` (blog), `legal.ts`, `redirects.ts`. `validate.ts` holds the build-time rules.
- `app/`: pages. `app/api/quote/route.ts` is the only server code (lead form).
- `lib/`: `leads.ts` (`deliverLead()`: the one place leads leave the site), `pricing.ts`, `jsonld.ts`, `seo.ts`, `report.ts`.
- `content/report/roof-health-report.html`: the internal printable inspector tool, served at `/roof-health-report` (noindex, unlinked).
- `scripts/`: `prep-images.mjs` (brand images → `public/`), `check-output.mjs`, and the one-time blog port scripts.

### How to add a service or blog post

- **Service:** add an object to `content/services.ts` (`status: "coming-soon"` until it books). The page, nav, footer, sitemap and schema update automatically. To launch, set `status: "live"`.
- **Blog post:** add an object to `content/postBodies.ts` (blocks: p, h2, h3, ul, ol, table, callout; inline html only `<a>`, `<strong>`, `<em>`; internal links start with `/`). Meta title ≤ 60 characters, description 120–160.
- Never rename a live URL. If you must, add a redirect in `content/redirects.ts`.

### Leads

- Every form (inspection, quiz, coming-soon "notify me") posts to `/api/quote`, with a honeypot, a 3-second minimum fill time and 5 per 10 min per IP. It never shows success unless the lead was delivered.
- `deliverLead()` emails `CONTACT_EMAIL` via Resend, with the lead as JSON for a future CRM (the owner plans a custom CRM / sliding-scale quoting tool; point `deliverLead()` at it, nothing else changes). Optional Twilio SMS alert.
- Local dev without `RESEND_API_KEY`: leads save to `.tmp/leads/*.json`. Production without keys returns an error with the phone number.
- Env vars: see `.env.example` (`CONTACT_EMAIL`, `RESEND_API_KEY`, `RESEND_FROM`, `TWILIO_*`, `NEXT_PUBLIC_GOOGLE_MAPS_KEY`).

### Site speed rules (target: Lighthouse 95+ on mobile)

- Images: `next/image` with real width/height; `images.qualities: [60]`; keep photos ≤ 1600px wide. Only the home hero image is `preload`; nothing else gets `priority`/`preload`/`loading="eager"`. The header logo is a plain `<img src="/logo-96.webp" fetchPriority="low">`.
- Brand images are generated by `node scripts/prep-images.mjs` from `Brand_assets/` (never link to `Brand_assets/` directly: the 957 KB logo and 1.7 MB photo live there). To replace a cached image fast, give it a new file name (public files cache 7 days).
- Fonts via `next/font` (Manrope 600–800, Inter 400–600, self-hosted). Add a weight only if the CSS uses it.
- Keep client JS small: only `LeadForm` and `RoofAgeQuiz` are client components; the mobile menu is a `<details>` with no JS. No new third-party scripts, widgets or trackers without asking. Google Maps loads only on the roof health report.
- Animate only `transform`/`opacity`.

### Deploy

Vercel, domain `www.rooffortress.com`. **Ask the owner before pushing to GitHub or deploying.** Branches get preview URLs. `main` is production. Before production: set `CONTACT_EMAIL` and `RESEND_API_KEY` in Vercel (and verify the domain in Resend for `RESEND_FROM`), test the form on the preview, and check that old `.html` URLs redirect.

## Bottom Line

You sit between what I want (workflows) and what actually gets done (tools). Your job is to read instructions, make smart decisions, call the right tools, recover from errors, and keep improving the system as you go.

Stay pragmatic. Stay reliable. Keep learning.
