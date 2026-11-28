import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getService, services, site } from "@/content";
import { pageMetadata } from "@/lib/seo";
import { serviceSchema } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { LeadForm } from "@/components/LeadForm";
import { OfferPage } from "@/components/OfferPage";
import { PriceTag } from "@/components/PriceTag";
import { Breadcrumbs, CTASection, FAQList, PageHero } from "@/components/ui";

// The rejuvenation price can change when a special ends: rebuild daily.
export const revalidate = 86400;
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props) {
  const s = getService((await params).slug);
  if (!s) return {};
  return pageMetadata({
    title: s.metaTitle,
    description: s.metaDescription,
    path: `/services/${s.slug}`,
    noindex: s.status === "coming-soon",
  });
}

export default async function ServicePage({ params }: Props) {
  const s = getService((await params).slug);
  if (!s) notFound();
  if (s.kind === "offer") return <OfferPage service={s} />;
  const soon = s.status === "coming-soon";
  const path = `/services/${s.slug}`;

  return (
    <main>
      <JsonLd data={serviceSchema(s)} />
      <PageHero eyebrow={s.eyebrow} title={s.headline} intro={s.intro}>
        {soon ? (
          <p className="mt-6 inline-block rounded-md bg-earth px-3 py-1.5 text-sm font-semibold text-white">Coming soon: not booking yet</p>
        ) : (
          <>
            {s.pricing && (
              <div className="mt-6">
                <PriceTag offer={s.pricing} tone="dark" />
              </div>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#book" className="btn btn-primary">
                Book Free Inspection
              </Link>
              <a href={`tel:${site.phone}`} className="btn btn-outline-light">
                Call {site.phoneDisplay}
              </a>
            </div>
          </>
        )}
        <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/80">
          {s.highlights.map((h) => (
            <li key={h}>✓ {h}</li>
          ))}
        </ul>
      </PageHero>
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: s.name, path },
        ]}
      />

      <section className="section pt-8">
        <div className={`container-x grid gap-10 ${s.image ? "lg:grid-cols-2" : "max-w-3xl"}`}>
          <div className="prose-plain text-lg">
            {s.body.map((p) => (
              <p key={p.slice(0, 40)}>{p}</p>
            ))}
          </div>
          {s.image && (
            <Image
              src={s.image.src}
              alt={s.image.alt}
              width={s.image.width}
              height={s.image.height}
              sizes="(min-width: 1152px) 528px, (min-width: 1024px) 45vw, 100vw"
              className="h-auto w-full rounded-xl"
            />
          )}
        </div>
      </section>

      <section className="section bg-paper">
        <div className="container-x">
          <h2 className="h2">{soon ? "What it will cover" : "What's included"}</h2>
          <ul className="mt-8 grid gap-5 md:grid-cols-2">
            {s.included.map((i) => (
              <li key={i.title} className="card p-6">
                <h3 className="text-lg font-bold">{i.title}</h3>
                <p className="mt-1 text-muted">{i.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {s.steps && (
        <section className="section">
          <div className="container-x">
            <h2 className="h2">How it works</h2>
            <ol className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {s.steps.map((st, i) => (
                <li key={st.title} className="card p-6">
                  <span className="font-display text-3xl font-extrabold text-brand-dark">{i + 1}</span>
                  <h3 className="mt-2 text-lg font-bold">{st.title}</h3>
                  <p className="mt-2 text-muted">{st.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {s.callout && (
        <section className="bg-navy text-white">
          <div className="container-x max-w-3xl py-12">
            <h2 className="h2 !text-white">{s.callout.title}</h2>
            <p className="mt-3 text-lg text-white/80">{s.callout.text}</p>
          </div>
        </section>
      )}

      <FAQList faqs={s.faqs} />

      <section id="book" className="section bg-brand-tint">
        <div className="container-x max-w-3xl">
          <div className="card p-6 sm:p-8">
            {soon ? (
              <>
                <h2 className="h2">Get notified when it launches</h2>
                <p className="mt-2 mb-6 text-muted">Leave your name and number and we&apos;ll let you know as soon as {s.name.toLowerCase()} is available.</p>
                <LeadForm variant="notify" interest={s.slug} source={path} />
              </>
            ) : (
              <>
                <h2 className="h2">Schedule your free roof inspection</h2>
                <p className="mt-2 mb-6 text-muted">
                  Takes less than 2 minutes. Prefer to call? {site.phoneDisplay} · {site.hoursDisplay}
                </p>
                <LeadForm variant="inspection" source={path} />
              </>
            )}
          </div>
        </div>
      </section>

      {soon && <CTASection title="In the meantime: free 25-point roof inspection" />}
    </main>
  );
}
