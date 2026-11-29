import { describe, expect, test, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getService } from "@/content";
import { OfferPage } from "@/components/OfferPage";
import * as servicePage from "@/app/services/[slug]/page";
import * as servicesIndex from "@/app/services/page";
import * as homePage from "@/app/page";

// LeadForm calls useRouter; there is no app router in unit tests.
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }), notFound: () => {} }));

async function meta(slug: string) {
  return servicePage.generateMetadata({ params: Promise.resolve({ slug }) });
}

describe("service page metadata", () => {
  test("coming-soon pages are noindex", async () => {
    const m = await meta("roof-coating");
    expect((m.robots as { index: boolean }).index).toBe(false);
  });

  test("live pages are indexable", async () => {
    expect((await meta("roof-rejuvenation")).robots).toBeUndefined();
  });

  test("canonical uses the new URL", async () => {
    expect((await meta("roof-inspection")).alternates?.canonical).toBe("/services/roof-inspection");
  });

  test("all five services are generated, nothing else", async () => {
    const params = await servicePage.generateStaticParams();
    expect(params.map((p) => p.slug).sort()).toEqual(
      ["metal-roof-screw-down", "roof-coating", "roof-inspection", "roof-maintenance-plans", "roof-rejuvenation"].sort(),
    );
    expect(servicePage.dynamicParams).toBe(false);
  });
});

test("pages showing prices rebuild daily", () => {
  expect(servicePage.revalidate).toBe(86400);
  expect(servicesIndex.revalidate).toBe(86400);
  expect(homePage.revalidate).toBe(86400);
});

describe("offer pages", () => {
  const html = (slug: string) => renderToStaticMarkup(createElement(OfferPage, { service: getService(slug)! }));
  /** Visible text, tags removed, whitespace collapsed. */
  const text = (h: string) => h.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

  test("screw-down is a waitlist page with a from price and no booking", () => {
    const h = html("metal-roof-screw-down");
    const t = text(h);
    expect(t).toContain("Join the waitlist");
    expect(t).toContain("From $2.25");
    expect(t).not.toContain("Get my free inspection");
    expect(t).not.toMatch(/\bBook\b/);
    expect(t).toContain("When we launch");
    expect(t).not.toContain("before winter");
  });

  test("rejuvenation shows the guarantee and the transferable warranty", () => {
    const t = text(html("roof-rejuvenation"));
    expect(t).toContain("re-treat it free");
    expect(t).toContain("transferable");
  });

  test("rejuvenation shows an honest launch reservation price with no strike-through", () => {
    const h = html("roof-rejuvenation");
    const t = text(h);
    expect(t.toLowerCase()).toContain("reserve by feb 28, 2027");
    expect(t).toContain("$2.15 per sq ft from launch");
    expect(t).toContain("$1.75");
    expect(h).not.toMatch(/<s[\s>]/);
    expect(t).not.toMatch(/regular price/i);
  });

  test("rejuvenation reads as a March reservation while pre-launch", () => {
    const t = text(html("roof-rejuvenation"));
    expect(t).toContain("Reserve my free March inspection");
    expect(t).not.toContain("Get my free inspection");
    expect(t).toContain("We&#x27;ll take up to 10 roofs a week from March 2027.");
  });

  test("an unconfirmed photo is not presented as our job", () => {
    const t = text(html("roof-rejuvenation"));
    expect(t).not.toContain("one of our jobs");
    expect(t).toContain("Example");
  });

  test("coating promises no warranty", () => {
    const h = html("roof-coating");
    expect(h.toLowerCase()).not.toContain("warranty");
    expect(text(h)).toContain("Join the waitlist");
    expect(text(h)).not.toContain("When we launch");
  });

  test("screw-down has the estimator right above the FAQ", () => {
    const h = html("metal-roof-screw-down");
    const order = ["hero", "proof", "problems", "included", "guarantee", "why-now", "quote", "faq", "book"];
    const at = order.map((id) => h.indexOf(`id="${id}"`));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });

  test("the estimator renders the default estimate, SEO heading and fine print", () => {
    const h = html("metal-roof-screw-down");
    const quote = h.slice(h.indexOf(`id="quote"`), h.indexOf(`id="faq"`));
    const t = text(quote);
    expect(t).toContain("Metal Roof Screw-Down Cost Estimator — Reno, Carson City &amp; Lake Tahoe (NV)");
    expect(t).toContain("$2.25");
    expect(t).toContain("17.5 squares");
    expect(t).toContain("$3,623 – $4,253");
    expect(t).toContain("Get My Exact Quote");
    expect(t).toContain(
      "Estimate only. Final price confirmed after on-site inspection. Includes labor and replacement fasteners; excludes panel replacement, flashing repair, and sealant work.",
    );
    expect(quote).toContain('aria-live="polite"');
    expect(quote).toContain('aria-valuetext="1,750 square feet"');
    expect(quote).toContain('type="range"');
    // No market benchmark, no hourly rates.
    expect(t).not.toMatch(/75%|market|per hour|hourly|\/hr/i);
    expect(h).not.toContain("Lock In");
  });

  test("the screw-down page keeps a single H1", () => {
    expect(html("metal-roof-screw-down").match(/<h1[\s>]/g)).toHaveLength(1);
  });

  test("rejuvenation has no quote tool", () => {
    expect(html("roof-rejuvenation")).not.toContain(`id="quote"`);
  });

  test("sections appear in the spec order", () => {
    const h = html("roof-rejuvenation");
    const order = ["hero", "proof", "problems", "included", "guarantee", "why-now", "photos", "faq", "book"];
    const at = order.map((id) => h.indexOf(`id="${id}"`));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });
});
