# Roof Fortress — Next.js rebuild (design)

Date: 2026-11-27. Status: **approved by owner 2026-11-27.**

## Why

Roof Fortress (rooffortress.com) is growing. The same crew is adding **metal roof screw-down** and **roof coating** (commercial roofs targeted in year 2), and will keep adding services and blog posts. The owner is working on the business's contractor license and wants the site polished before setting up the Google Business Profile.

Today's site is 14 hand-written HTML files. The header, nav, footer, form and styles are copied into every page, so every menu or contact change means editing 14 files and pages drift apart. Moving to Next.js gives one source for shared parts, content in data files, build-time checks on claims, and automatic image optimization. It follows the setup already working on the owner's other site, Kiwi Handyman Tahoe (`~/Documents/Kiwihandymantahoewebsite`), and reuses its patterns.

## Goals

1. Rebuild every current public page in Next.js with the **same look** (brand colors, fonts and layout from `DESIGN.md`) and the **same copy**, cleaned up where it's inconsistent. It's a polish pass, not a redesign.
2. Add two new offers, **Metal Roof Screw-Down** and **Roof Coating**, as "Coming soon" until the license is issued. Remove leak repair and algae/moss removal (see Pages).
3. Make adding a service or blog post a one-entry change in a content file.
4. **Real lead delivery:** the inspection form emails every lead to the owner. Today it shows a fake success and sends nothing.
5. Keep search rankings: every old `.html` URL 308-redirects to its new URL, with canonical tags, sitemap and JSON-LD kept up to date.
6. Lighthouse 95+ on mobile (follow "Site Speed Rules" in `CLAUDE.md`).

## Non-goals

- The custom CRM and sliding-scale quoting tool. That's a separate, later project. This rebuild only stores leads in a shape it can import later (see Lead capture).
- A visual redesign.
- New towns or new blog posts beyond what exists (the system must make adding them easy).
- Going live. Everything is built and checked on localhost. **Nothing is pushed to GitHub or deployed to Vercel until the owner says so.**

## Anti-goals (a failure even if it works)

- Anything that reads as advertising work the business isn't licensed for. New services are "Coming soon": no "book now" for them, and no prices, warranty terms or timelines that haven't been confirmed.
- Invented reviews, stats, years in business, job counts or certifications. Testimonials were deliberately removed in commit `cfce381` and stay removed until real ones exist.
- Losing Google rankings because of broken or changed URLs without redirects.
- A form that says "sent" when it wasn't.
- A slower site than today's (after the image fixes).

## Constraints

- Hosting stays on Vercel, under the domain `www.rooffortress.com`. Production deploys only after the owner signs off.
- Stack, matching Kiwi: Next.js 16 App Router + React 19 + TypeScript (strict) + Tailwind CSS v4, with every page statically generated. The only server code is the lead API route.
- On the owner's Mac, Node is at `~/.local/node/bin` (prefix `PATH`), same as Kiwi.
- Phone `+1 775-303-1672`, email `hello@rooffortress.com`.
- **Nevada first (owner, 2026-11-27).** The license being applied for is Nevada's. The business works out of Verdi, NV. It's a **service-area business**: no street address shown on the site, in schema, or on the Google Business Profile. Schema uses `addressLocality: "Verdi", addressRegion: "NV"` plus `areaServed`, and replaces today's South Lake Tahoe, CA address. Service area (builder's call, Nevada only): Reno, Sparks, Verdi, Carson City, Incline Village, Nevada-side Lake Tahoe. California towns (Truckee, South Lake Tahoe, Kings Beach, Tahoe City) come off the service area and schema. The Tahoe/Truckee blog post stays as an article.
- **Hours: Monday–Friday only (owner, 2026-11-27, no Saturday work).** Schema `openingHours: "Mo-Fr 07:00-18:00"`. Remove any "Saturday" or "Mon–Sat" from the copy.
- **Warranty (owner, 2026-11-27): the 6-Year Warranty is for rejuvenation only.** Remove it from every other service page ("6-Year Warranty Backed", "Every job fully guaranteed" on inspection, leak repair, algae and maintenance). Trust claims that stay: Certified Fresh Roof Dealer, GreenSoy™, 6-Year Warranty on rejuvenation.
- **Numbers the owner confirmed (2026-11-27), which stay:** rejuvenation costs "up to 80% less than a new roof", "pays for itself", and is "installed in 1 day". (Today "pays for itself" appears on the maintenance-plan page. Keep it there and use it for rejuvenation too.) "Slows re-infestation by 2–3 years" goes away with the algae service.
- **Rejuvenation pricing (owner, 2026-11-27):** regular price **$2.15 per sq ft**, special **$1.75 per sq ft**. Prices live in `OFFER_VALUES` in `content/config.ts` (one place to change them), are shown on the rejuvenation page and home offer card, and go in the JSON-LD as an `Offer` with `priceSpecification` per sq ft. They replace the old `priceRange` "$1,500–$4,500".
  - **Honest-special rule:** a struck-through "regular" price is only allowed if jobs really are sold at $2.15. A "was $2.15" that nobody ever pays is a fake discount (FTC guides on former-price comparisons; Nevada deceptive trade practices law). So the special has a real end date or condition (`SPECIAL = { price, label, endsOn }`). When `endsOn` passes, the page shows the regular price automatically. The build fails if a special has no end date.
  - The **sliding-scale price** (for example, a lower rate per sq ft for bigger roofs) comes with the future quoting tool, not this rebuild. The pricing config should allow tiers later without changing pages.

## Approaches considered

1. **Full Next.js rebuild, Kiwi-style.** *Chosen by the owner.* It costs the most upfront, but every later service or post is cheap, and it reuses Kiwi's proven code (content validation, license switch, lead route, SEO helpers).
2. **Add the new pages in HTML now and migrate later.** Rejected: the new pages get built twice, and the copied header and footer keep multiplying.
3. **Astro.** Rejected: slightly lighter, but it loses the patterns that can be reused from Kiwi.

## The design

### Pages and URLs

| Today | New URL | Notes |
|---|---|---|
| `/` (index.html) | `/` | Hero, roof-age quiz, services, how it works, why us, guides, FAQ, inspection form. Testimonials section stays hidden while `reviews` is empty. |
| `/services.html` | `/services` | Grid built from `content/services.ts`. Coming-soon services show with a badge. |
| `/service-rejuvenation.html` | `/services/roof-rejuvenation` | |
| `/service-inspection.html` | `/services/roof-inspection` | |
| `/service-leak-repair.html` | **removed** → 308 to `/services/roof-inspection` | Owner (2026-11-27): not offering leak repair for now. It may come back later as a service entry. |
| `/service-algae-removal.html` | **removed** → 308 to `/services/roof-rejuvenation` | Owner (2026-11-27): dropped. |
| `/service-maintenance.html` | `/services/roof-maintenance-plans` | Builder's call: kept as a supporting service. The owner didn't mention it, so confirm it at review. |
| — | `/services/metal-roof-screw-down` | **New, coming soon** |
| — | `/services/roof-coating` | **New, coming soon.** Homes first. Commercial roofs are targeted in year 2, after licensing. Coating product: **to be researched** (owner: "the best commercial sealer for Reno": high-desert UV, freeze-thaw, snow load, metal and low-slope roofs). The plan includes a research task that compares the top systems (for example silicone, acrylic and SEBS) on warranty, Reno climate fit, and local availability or certified-applicator programs, then recommends one for the owner to choose. Until then the page says "premium elastomeric coating" with no brand. |

**Service lineup (owner, 2026-11-27).** Three headline offers: **Roof Rejuvenation** (live, the only one with the 6-Year Warranty), **Metal Roof Screw-Down** and **Roof Coating** (both coming soon, two separate offers). The **Free 25-Point Roof Inspection** stays as the main way people get in touch ("inspection is key for getting jobs"), and it gets top billing in calls to action. Maintenance plans are a supporting service. The home page, nav and services grid lead with the three offers plus inspection.

**Removing leak repair and algae/moss everywhere** (owner: "take that out of blog"). Remove every line that *offers* leak repair or algae/moss removal, or links to those pages, from the home page, services, FAQs, schema and all 4 blog posts. Builder's call: blog sentences that mention leaks or moss as **roof symptoms** (for example, "active leaks are a sign you need replacement") stay, because they're useful advice, not an offer. Rewrite any of them that end in "we can fix that for you" to point at the free inspection.
| `/blog-*.html` (4) | `/blog/<slug>` (slug = file name minus `blog-` and `.html`) | Blog index at `/blog`. |
| `/roof-health-report.html` | `/roof-health-report` | Internal inspector tool (printable 25-point report, Google Places address autocomplete). Unlinked today; keep it unlinked, add `noindex`, and load Maps only on this page. |
| `/privacy-policy.html`, `/terms-of-service.html` | `/privacy`, `/terms` | Terms already mentions commercial work. |

Every old URL 308-redirects in `next.config.ts`. Also redirect `rooffortress.com` → `www` (as now).

### Content layer (`content/`)

Same idea as Kiwi: all copy and business facts live here, and pages only render it.

- `site.ts`: name, phone, email, service area, URL, trust lines.
- `services.ts`: one object per service with `slug`, `status: "live" | "coming-soon"`, `audience: "residential" | "commercial" | "both"`, meta title and description, headline, intro, what's included, FAQs, `updated` date and image.
- `posts.ts` (or MDX files in `content/blog/`, the builder's call): the 4 existing posts, moved over word for word except for link updates.
- `faqs.ts`, `reviews.ts` (empty), `config.ts` (flags: `LICENSED`, `RESEND` settings).
- `index.ts`: build-time validation. The build fails on unknown slugs, missing meta, duplicate photos, `{{placeholder}}` text, and banned phrases (to be agreed; start with "licensed", "bonded" and "insured" while `LICENSED.active` is false, plus AI fluff like "elevate", "seamless" and "unlock"). Builder's call: the license-word ban checks business copy (site, services, FAQs, schema). Blog posts are exempt, because they talk about other companies (for example, licensed Roof Maxx dealers) and are moved over word for word.

### License switch and "Coming soon"

- `LICENSED = { active: false, licenseNumber: null }` in `content/config.ts`.
- While `active` is false: coming-soon service pages render a short page with the headline, a plain description of the service, an "Coming soon" badge, and a **"Get notified when we launch"** option (the same lead form with `interest=<service>`), never "book now". They're excluded from the sitemap and set to `noindex` until live, so Google doesn't index half-finished pages. Copy limits are in Anti-goals.
- When the owner flips a service to `live` (and the license is active, if they want the license number shown in the footer and schema), the page, sitemap, nav, JSON-LD and form dropdown update automatically.

### Commercial audience

Commercial coating (year 2, after licensing) is for building owners and property managers, not homeowners. In this rebuild the coating page mentions commercial roofs as coming later, with no separate commercial nav item yet. A fuller `/commercial` hub page is a later step, once the service is live and there are real jobs to show.

### Lead capture

- One form component, used on the home page, service pages and coming-soon pages. Fields match today's form: first name, last name, phone, email, address, roof type, roof age, preferred date and time, notes, plus hidden `source` (page) and `interest` (service).
- It posts to `app/api/quote/route.ts`, which validates, uses a honeypot + minimum fill time + per-IP rate limit (copied from Kiwi), and **emails the lead via Resend** to a private `CONTACT_EMAIL`. It also includes the lead as a JSON block in the email so a future CRM can import it.
- An SMS alert via Twilio is optional: build it in but leave it off unless the env vars are set (same as Kiwi).
- Success goes to `/thank-you` (noindex). On failure the page shows an error with the phone number, never a fake success.
- The CRM swap later: the route has one `deliverLead()` function. Pointing it at the CRM is the only change needed.
- **The roof-age quiz sends leads too** (builder's call, approved in review). Today its contact step also shows a fake "thank you". It posts to the same route with `form=quiz` and its extra answers (pitch, conditions, contact preference, zip), and the lead JSON has a `form` type field so the CRM can tell the two apart.
- **Testing on localhost** (builder's call): with no `RESEND_API_KEY` set in development, `deliverLead()` writes each lead as JSON to `.tmp/leads/` and logs it, so the success path and the JSON format can be checked locally. In production, missing keys return an error, never a fake success. Real email delivery is first tested on the Vercel preview.

### SEO

- `pageMetadata()` helper (title, description, canonical, OG image), exactly one `<h1>` per page.
- JSON-LD: `RoofingContractor`/`LocalBusiness` site-wide (no license number while inactive), `Service` on service pages, `FAQPage`, `BreadcrumbList`, `Article` on posts. Carry over today's structured data from commit `e76130d`.
- `sitemap.ts` and `robots.ts` generated from content, with real per-page `updated` dates.
- Google Business Profile readiness: name, phone and service area are the same everywhere (site, schema, footer).

### Performance

Follow `CLAUDE.md` → Site Speed Rules. In this rebuild specifically: `next/image` everywhere, logo re-exported at ~96px WebP, `before-after` photo converted and sized correctly, fonts through `next/font` (only the weights used), Google Maps only on `/roof-health-report`, `@vercel/analytics`.

### Docs

- Rewrite `CLAUDE.md` for the new stack (keep the WAT section and the "ask before GitHub/Vercel" rule), modeled on Kiwi's: content rules, how to add a service or post, the license switch, and speed rules updated for Next.js.

## Left to the builder

- Component breakdown, file layout inside `app/`, `components/` and `lib/`, and how much code is copied from Kiwi versus written fresh.
- MDX versus TS objects for blog posts.
- Exact copy for the two coming-soon pages, within the limits above (plain description of the service, no unconfirmed specifics). The owner reviews it before launch.
- How to port the roof-age quiz and the roof health report (client components; keep their behavior).
- Whether to work on a git branch locally (recommended: `nextjs-rebuild`; the old HTML stays on `main` until cutover).

## Cutover (owner's go-ahead needed)

1. Owner reviews the site on localhost.
2. Owner sets `CONTACT_EMAIL` and `RESEND_API_KEY` in Vercel (verifying the domain in Resend for a `quotes@rooffortress.com` sender).
3. Push the branch to GitHub to get a Vercel **preview** URL, check redirects and the form there.
4. Merge to `main` only when the owner says so.
