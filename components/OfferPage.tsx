/**
 * Shared layout for the three headline offers (kind: "offer"), driven by `service.offer`.
 * Server component: only LeadForm, PriceTagView and (screw-down only) ScrewDownEstimator ship JS.
 * Section order (design 2026-11-28): hero, proof, problems, included, guarantee, why-now, photos, [quote: screw-down only, above the FAQ], faq, book.
 * Coming-soon offers: waitlist form only, guarantee shown as "When we launch:", no booking.
 */
import Image from "next/image";
import { cta, guaranteeLine } from "@/content";
import { site } from "@/content/site";
import type { Service } from "@/content/types";
import { reviews } from "@/content/reviews";
import { serviceSchema } from "@/lib/jsonld";
import { JsonLd } from "./JsonLd";
import { LeadForm } from "./LeadForm";
import { PriceTag } from "./PriceTag";
import { ScrewDownEstimator } from "./ScrewDownEstimator";
import { Breadcrumbs, FAQList } from "./ui";

const AREA = site.areaLine;

export function OfferPage({ service: s }: { service: Service }) {
  const o = s.offer;
  if (!o) return null;
  const soon = s.status === "coming-soon";
  const path = `/services/${s.slug}`;
  const gLine = guaranteeLine(s);
  const proof = [...(gLine ? [gLine] : []), ...o.proof];
  const form = soon ? (
    <LeadForm variant="notify" interest={s.slug} source={path} heroField={o.heroField} />
  ) : (
    <LeadForm variant="quick" interest={s.slug} source={path} heroField={o.heroField} />
  );

  return (
    <main>
      <JsonLd data={serviceSchema(s)} />

      <section id="hero" className="bg-gradient-to-br from-navy via-[#112233] to-[#1a3a4a] text-white">
        <div className="container-x grid gap-10 py-12 sm:py-16 lg:grid-cols-[1fr_26rem] lg:items-center">
          <div>
            <p className="mb-3 text-sm font-semibold tracking-wide text-brand uppercase">
              {s.name} · {AREA}
            </p>
            <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight !text-white sm:text-5xl">{o.dreamOutcome}</h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">{o.nextStep}</p>
            {soon && (
              <p className="mt-6 inline-block rounded-md bg-earth px-3 py-1.5 text-sm font-semibold text-white">Coming soon: waitlist open</p>
            )}
            {s.pricing && (
              <div className="mt-6">
                <PriceTag offer={s.pricing} tone="dark" />
              </div>
            )}
            {!soon && (
              <p className="mt-6">
                <a href={`tel:${site.phone}`} className="btn btn-outline-light">
                  Call {site.phoneDisplay}
                </a>
              </p>
            )}
          </div>
          <div className="card p-6 text-ink">
            <h2 className="text-xl font-extrabold">{soon ? "Join the waitlist" : cta.offerCard}</h2>
            <p className="mt-1 mb-4 text-sm text-muted">{soon ? "We'll text you when dates open." : site.hoursDisplay}</p>
            {form}
          </div>
        </div>
      </section>

      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: s.name, path },
        ]}
      />

      <section id="proof" aria-label="Why Roof Fortress" className="container-x pt-6">
        <ul className="flex flex-wrap gap-x-6 gap-y-2 font-semibold text-navy">
          {proof.map((p) => (
            <li key={p}>✓ {p}</li>
          ))}
        </ul>
      </section>

      <section id="problems" className="section">
        <div className="container-x">
          <h2 className="h2">What gets in the way, and what we do about it</h2>
          <ul className="mt-8 grid gap-5 md:grid-cols-2">
            {o.obstacles.map((ob) => (
              <li key={ob.problem} className="card p-6">
                <h3 className="text-lg font-bold">{ob.problem}</h3>
                <p className="mt-2 text-muted">{ob.solution}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="included" className="section bg-paper">
        <div className="container-x max-w-3xl">
          <h2 className="h2">{soon ? "What you'll get" : "Everything you get"}</h2>
          <ul className="mt-8 grid gap-4">
            {o.stack.map((i) => (
              <li key={i.item} className="card p-5">
                <h3 className="text-lg font-bold">✓ {i.item}</h3>
                {i.detail && <p className="mt-1 text-muted">{i.detail}</p>}
              </li>
            ))}
            {o.bonuses.map((b) => (
              <li key={b.item} className="card border-brand bg-brand-tint p-5">
                <h3 className="text-lg font-bold">
                  <span className="text-earth">Bonus:</span> {b.item}
                </h3>
                {b.detail && <p className="mt-1 text-muted">{b.detail}</p>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {o.guarantee && (
        <section id="guarantee" className="bg-navy text-white">
          <div className="container-x max-w-3xl py-12">
            <h2 className="h2 !text-white">{gLine}</h2>
            <p className="mt-3 text-lg text-white/80">{o.guarantee.text}</p>
            {s.warranty && (
              <p className="mt-3 text-lg text-white/80">
                Plus the {s.warranty} on every treatment. It&apos;s transferable: it stays with the home if you sell.
              </p>
            )}
          </div>
        </section>
      )}

      {o.urgency && (
        <section id="why-now" className="section">
          <div className="container-x max-w-3xl">
            <h2 className="h2">Why now</h2>
            <p className="mt-3 text-lg">{o.urgency}</p>
          </div>
        </section>
      )}

      {(s.image || reviews.length > 0) && (
        <section id="photos" className="section bg-paper">
          <div className="container-x max-w-3xl">
            <h2 className="h2">{s.image ? (s.image.ownJob ? "Before and after: one of our jobs" : "What rejuvenation does") : "What customers say"}</h2>
            {s.image && (
              <div className="mt-6">
                <Image
                  src={s.image.src}
                  alt={s.image.alt}
                  width={s.image.width}
                  height={s.image.height}
                  sizes="(min-width: 768px) 720px, 100vw"
                  className="h-auto w-full rounded-xl"
                />
                {!s.image.ownJob && <p className="mt-2 text-sm text-muted">Example GreenSoy™ result</p>}
              </div>
            )}
            {reviews.length > 0 && (
              <ul className="mt-8 grid gap-5">
                {reviews.map((r) => (
                  <li key={r.name + r.town} className="card p-6">
                    <p>&ldquo;{r.text}&rdquo;</p>
                    <p className="mt-2 text-sm font-semibold text-navy">
                      {r.name}, {r.town}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {s.slug === "metal-roof-screw-down" && (
        <section id="quote" className="section scroll-mt-20">
          <div className="container-x">
            <h2 className="h2">Metal Roof Screw-Down Cost Estimator — Reno, Carson City &amp; Lake Tahoe (NV)</h2>
            <p className="lead mt-3 mb-8 max-w-3xl">
              Metal panels swell in the afternoon sun and shrink every cold night, and that movement slowly backs the screws out and cracks their rubber washers.
              Each loose screw leaves a hole water can follow, so tightening and replacing them early heads off leaks.
            </p>
            <ScrewDownEstimator />
          </div>
        </section>
      )}

      <FAQList faqs={s.faqs} title="Questions people ask" />

      <section id="book" className="section bg-brand-tint">
        <div className="container-x max-w-3xl">
          <div className="card p-6 sm:p-8">
            <h2 className="h2">{soon ? `Get on the ${s.shortName.toLowerCase()} waitlist` : cta.offerBook}</h2>
            <p className="mt-2 mb-6 text-muted">
              {soon ? "Not booking yet. We'll text you as soon as dates open." : `Prefer to call? ${site.phoneDisplay} · ${site.hoursDisplay}`}
            </p>
            {form}
          </div>
        </div>
      </section>
    </main>
  );
}
