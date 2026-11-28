import Link from "next/link";
import { getService, offerServices } from "@/content";
import { PriceTag } from "./PriceTag";

/** The three headline offers plus the free inspection. Pages using it must export revalidate = 86400. */
export function OfferCards() {
  const inspection = getService("roof-inspection");
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
      {offerServices().map((s) => {
        const soon = s.status === "coming-soon";
        return (
          <article key={s.slug} className={`card flex flex-col p-6 ${soon ? "bg-paper" : ""}`}>
            <p className={`text-xs font-semibold tracking-wide uppercase ${soon ? "text-earth" : "text-brand-dark"}`}>
              {soon ? "Coming soon" : s.warranty}
            </p>
            <h3 className="mt-2 text-xl font-extrabold">{s.name}</h3>
            <p className="mt-2 flex-1 text-muted">{s.summary}</p>
            {s.pricing === "rejuvenation" && (
              <div className="mt-4">
                <PriceTag />
              </div>
            )}
            <Link href={`/services/${s.slug}`} className={`btn mt-5 ${soon ? "btn-outline" : "btn-dark"}`}>
              {soon ? "Get notified" : "Learn more"}
              <span className="sr-only"> about {s.name}</span>
            </Link>
          </article>
        );
      })}
      {inspection && (
        <article className="card flex flex-col border-brand bg-brand-tint p-6">
          <p className="text-xs font-semibold tracking-wide text-brand-dark uppercase">Start here</p>
          <h3 className="mt-2 text-xl font-extrabold">{inspection.name}</h3>
          <p className="mt-2 flex-1 text-muted">{inspection.summary}</p>
          <Link href="/#contact" className="btn btn-primary mt-5">
            Book free inspection
          </Link>
        </article>
      )}
    </div>
  );
}
