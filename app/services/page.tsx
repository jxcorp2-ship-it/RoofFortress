import Link from "next/link";
import { services } from "@/content";
import { pageMetadata } from "@/lib/seo";
import { OfferCards } from "@/components/OfferCards";
import { Breadcrumbs, CTASection, PageHero } from "@/components/ui";

// Shows the rejuvenation price: rebuild daily so an expired special drops off.
export const revalidate = 86400;

export const metadata = pageMetadata({
  title: "Roof Rejuvenation, Inspection & Coating Services | Roof Fortress",
  description:
    "Rejuvenation with a 6-year warranty, free 25-point inspections and maintenance plans in Reno and Carson City. Screw-down and commercial coating coming soon.",
  path: "/services",
});

export default function ServicesIndex() {
  const supporting = services.filter((s) => s.kind === "supporting");
  return (
    <main>
      <PageHero
        eyebrow="Services"
        title="Everything your roof needs"
        intro="Three main offers, starting with GreenSoy™ rejuvenation, and a free inspection to find out which one fits your roof."
      />
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ]}
      />
      <section className="section pt-8">
        <div className="container-x">
          <OfferCards />
        </div>
      </section>
      <section className="section bg-paper">
        <div className="container-x">
          <h2 className="h2">Also from Roof Fortress</h2>
          <ul className="mt-8 grid gap-5 md:grid-cols-2">
            {supporting.map((s) => (
              <li key={s.slug} className="card p-6">
                <h3 className="text-xl font-extrabold">
                  <Link href={`/services/${s.slug}`} className="text-navy no-underline hover:text-brand-dark">
                    {s.name}
                  </Link>
                </h3>
                <p className="mt-2 text-muted">{s.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CTASection />
    </main>
  );
}
