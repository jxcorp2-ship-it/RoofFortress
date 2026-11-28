import { describe, expect, test } from "vitest";
import * as servicePage from "@/app/services/[slug]/page";
import * as servicesIndex from "@/app/services/page";
import * as homePage from "@/app/page";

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
