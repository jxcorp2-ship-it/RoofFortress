/** Structured data (JSON-LD). Rendered with <JsonLd>. */
import { LICENSED } from "@/content/config";
import { site } from "@/content/site";
import type { FAQ, Service } from "@/content/types";
import type { Post } from "@/content/posts";
import { currentPrice } from "./pricing";

const abs = (path: string) => new URL(path, site.url).toString();
export const BUSINESS_ID = abs("/#business");

export function businessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "RoofingContractor",
    "@id": BUSINESS_ID,
    name: site.name,
    description:
      "Certified Fresh Roof Dealer offering GreenSoy™ roof rejuvenation for asphalt shingles in Northern Nevada. Up to 80% less than a new roof, installed in 1 day, with a 6-year warranty.",
    url: abs("/"),
    telephone: site.phone,
    email: site.email,
    image: abs("/logo.png"),
    logo: abs("/logo.png"),
    // Service-area business: locality only, never a street address.
    address: { "@type": "PostalAddress", addressLocality: site.locality, addressRegion: site.region, addressCountry: "US" },
    areaServed: site.areaServed.map((name) => ({ "@type": "City", name, addressRegion: "NV" })),
    openingHours: site.hours,
    ...(LICENSED.active &&
      LICENSED.licenseNumber && {
        hasCredential: { "@type": "EducationalOccupationalCredential", credentialCategory: "license", identifier: LICENSED.licenseNumber },
      }),
  };
}

export function serviceSchema(s: Service) {
  const base = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    description: s.metaDescription,
    url: abs(`/services/${s.slug}`),
    provider: { "@id": BUSINESS_ID },
    areaServed: site.areaServed.map((name) => ({ "@type": "City", name })),
  };
  if (s.status !== "live" || s.pricing !== "rejuvenation") return base;
  const p = currentPrice();
  return {
    ...base,
    offers: {
      "@type": "Offer",
      priceSpecification: { "@type": "UnitPriceSpecification", price: p.price, priceCurrency: "USD", unitText: "sq ft" },
      ...(p.onSpecial && { validThrough: p.endsOn }),
      ...(p.onSpecial && p.kind === "reservation" && { description: `Launch reservation price; work scheduled ${p.jobWindow}` }),
    },
  };
}

export function faqSchema(faqs: FAQ[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export type Crumb = { name: string; path: string };

export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.path) })),
  };
}

export function articleSchema(p: Post) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: p.title,
    description: p.metaDescription,
    datePublished: p.published,
    dateModified: p.updated,
    url: abs(`/blog/${p.slug}`),
    mainEntityOfPage: abs(`/blog/${p.slug}`),
    image: abs("/og.png"),
    author: { "@id": BUSINESS_ID },
    publisher: { "@id": BUSINESS_ID },
  };
}
