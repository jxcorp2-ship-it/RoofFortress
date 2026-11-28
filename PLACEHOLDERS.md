# Open items only the owner can settle

| Item | Where | Now |
|---|---|---|
| Special name and end date | `content/config.ts` → `OFFER_VALUES.rejuvenation.special` | "Winter special", ends 2027-02-28 (placeholder) |
| Coating product | `content/services.ts` → `roof-coating`; see `docs/research/2026-11-roof-coating-reno.md` | "premium elastomeric coating" (no brand) |
| Lead inbox | Vercel env `CONTACT_EMAIL`, `RESEND_API_KEY` | not set (production form shows an error with the phone number) |
| Branded sender (**required before launch**) | Verify rooffortress.com in Resend, then set `RESEND_FROM`. Without it Resend only delivers to the Resend account owner, so leads to any other inbox fail | Resend test sender |
| Text alerts (optional) | Vercel env `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` | off |
| Google Maps key | Vercel env `NEXT_PUBLIC_GOOGLE_MAPS_KEY`; restrict it to rooffortress.com + localhost in Google Cloud. The old key was public in the old HTML: rotate it. | autocomplete off on the report |
| Contractor license | `content/config.ts` → `LICENSED` | not active |
| Real reviews | `content/reviews.ts` | none (section hidden) |
| Candidate age range | Service page says 5–22 years, home FAQ says 5–20 (both from the old site) | pick one |
| Industry figures in blog posts | `content/postBodies.ts` (replacement costs, UV %, snowfall) | carried over from the old site, unverified |
| Legal pages | `content/legal.ts` | rewritten without the "licensed and insured" claim; owner to review |
| Coating product for metal/low-slope roofs | `content/services.ts` → `roof-coating` | Fresh Roof is for shingles; metal coating product still to pick (see research doc) |
