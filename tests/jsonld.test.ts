import { describe, expect, test } from "vitest";
import { breadcrumbSchema, businessSchema, faqSchema, serviceSchema } from "@/lib/jsonld";
import { getService, site } from "@/content";
import { currentPrice } from "@/lib/pricing";

describe("businessSchema", () => {
  const b = businessSchema() as Record<string, unknown> & { address: Record<string, string>; areaServed: { name: string }[] };

  test("is a RoofingContractor", () => {
    expect(b["@type"]).toBe("RoofingContractor");
  });

  test("lists Verdi, NV with no street address", () => {
    expect(b.address).toMatchObject({ addressLocality: "Verdi", addressRegion: "NV", addressCountry: "US" });
    expect(b.address).not.toHaveProperty("streetAddress");
  });

  test("is open Monday to Friday", () => {
    expect(b.openingHours).toBe("Mo-Fr 07:00-18:00");
  });

  test("serves exactly the site's Nevada towns", () => {
    expect(b.areaServed.map((a) => a.name)).toEqual([...site.areaServed]);
  });

  test("drops the old price range and shows no license while unlicensed", () => {
    expect(JSON.stringify(b)).not.toContain("1,500");
    expect(b).not.toHaveProperty("hasCredential");
  });
});

describe("serviceSchema", () => {
  test("rejuvenation offers today's price per sq ft", () => {
    const s = serviceSchema(getService("roof-rejuvenation")!) as { offers: { priceSpecification: Record<string, unknown> } };
    expect(s.offers.priceSpecification).toMatchObject({ unitText: "sq ft", price: currentPrice().price, priceCurrency: "USD" });
  });

  test("rejuvenation reservation offer carries validThrough and the job window", () => {
    const s = serviceSchema(getService("roof-rejuvenation")!) as { offers: Record<string, unknown> };
    expect(s.offers.validThrough).toBe("2027-02-28");
    expect(String(s.offers.description)).toContain("March–April 2027");
    expect(s.offers.description).toBe("Launch reservation price; work scheduled March–April 2027");
  });

  test("coming-soon screw-down has no offer", () => {
    expect(serviceSchema(getService("metal-roof-screw-down")!)).not.toHaveProperty("offers");
  });

  test("coming-soon services have no offer", () => {
    expect(serviceSchema(getService("roof-coating")!)).not.toHaveProperty("offers");
  });
});

test("faqSchema maps questions", () => {
  const f = faqSchema([{ q: "Q?", a: "A." }]) as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
  expect(f.mainEntity[0]).toMatchObject({ name: "Q?", acceptedAnswer: { text: "A." } });
});

test("breadcrumbSchema uses absolute URLs", () => {
  const c = breadcrumbSchema([{ name: "Home", path: "/" }]) as { itemListElement: { item: string; position: number }[] };
  expect(c.itemListElement[0]).toMatchObject({ position: 1, item: "https://www.rooffortress.com/" });
});
