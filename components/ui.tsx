/** Small shared page pieces: hero, breadcrumbs, FAQ list, call-to-action band. */
import Link from "next/link";
import { site } from "@/content/site";
import { cta } from "@/content/launch";
import type { FAQ } from "@/content/types";
import { breadcrumbSchema, faqSchema, type Crumb } from "@/lib/jsonld";
import { JsonLd } from "./JsonLd";

export function PageHero({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="bg-gradient-to-br from-navy via-[#112233] to-[#1a3a4a] text-white">
      <div className="container-x py-14 sm:py-20">
        {eyebrow && <p className="mb-3 text-sm font-semibold tracking-wide text-brand uppercase">{eyebrow}</p>}
        <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight !text-white sm:text-5xl">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <>
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <nav aria-label="Breadcrumb" className="container-x pt-5 text-sm text-muted">
        <ol className="flex flex-wrap gap-1">
          {crumbs.map((c, i) => (
            <li key={c.path}>
              {i > 0 && <span aria-hidden="true"> / </span>}
              {i === crumbs.length - 1 ? (
                <span aria-current="page">{c.name}</span>
              ) : (
                <Link href={c.path} className="text-brand-dark">
                  {c.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

export function FAQList({ faqs, title = "Frequently asked questions" }: { faqs: FAQ[]; title?: string }) {
  if (!faqs.length) return null;
  return (
    <section id="faq" className="section">
      <JsonLd data={faqSchema(faqs)} />
      <div className="container-x max-w-3xl">
        <h2 className="h2">{title}</h2>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold text-navy">
                {f.q}
                <span aria-hidden="true" className="text-brand-dark transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CTASection({ title = cta.bandTitle, text }: { title?: string; text?: string }) {
  return (
    <section className="bg-brand-tint">
      <div className="container-x flex flex-col items-start gap-5 py-12 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="h2">{title}</h2>
          <p className="mt-2 text-muted">{text ?? `Free, with a written photo report. ${site.hoursDisplay}.`}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/#contact" className="btn btn-primary">
            {cta.button}
          </Link>
          <a href={`tel:${site.phone}`} className="btn btn-outline">
            Call {site.phoneDisplay}
          </a>
        </div>
      </div>
    </section>
  );
}
