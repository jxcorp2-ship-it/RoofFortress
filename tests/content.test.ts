import { describe, expect, test } from "vitest";
import { validateContent, type ContentInput } from "@/content/validate";
import { services } from "@/content/services";
import { faqs } from "@/content/faqs";
import { site } from "@/content/site";
import { COATING, LICENSED, OFFER_VALUES } from "@/content/config";
import type { OfferBlock, Service } from "@/content/types";

function real(): ContentInput {
  return { services, faqs, site, licensed: LICENSED, offerValues: OFFER_VALUES, coating: COATING };
}

function withService(slug: string, patch: Partial<Service>): ContentInput {
  const input = real();
  return { ...input, services: input.services.map((s) => (s.slug === slug ? { ...s, ...patch } : s)) };
}

describe("validateContent", () => {
  test("real content has no errors", () => {
    expect(validateContent(real())).toEqual([]);
  });

  test("license words are rejected while not licensed", () => {
    const errors = validateContent(withService("roof-inspection", { intro: "We are licensed and insured." }));
    expect(errors.join("\n")).toMatch(/licensed/i);
  });

  test("license words are allowed once licensed", () => {
    const input = withService("roof-inspection", { intro: "We are licensed and insured in Nevada." });
    const errors = validateContent({ ...input, licensed: { active: true, licenseNumber: "0012345" } });
    expect(errors).toEqual([]);
  });

  test("warranty field outside rejuvenation is rejected", () => {
    const errors = validateContent(withService("roof-inspection", { warranty: "6-Year Warranty" }));
    expect(errors.join("\n")).toMatch(/warranty/i);
  });

  test("6-Year Warranty in copy outside rejuvenation is rejected", () => {
    const errors = validateContent(withService("roof-maintenance-plans", { intro: "Backed by our 6-Year Warranty." }));
    expect(errors.join("\n")).toMatch(/warranty/i);
  });

  test("a special without a valid endsOn is rejected", () => {
    const input = real();
    const rejuvenation = { ...input.offerValues.rejuvenation, special: { price: 1.75, label: "Deal", endsOn: "soon" } };
    const errors = validateContent({ ...input, offerValues: { ...input.offerValues, rejuvenation } });
    expect(errors.join("\n")).toMatch(/endsOn/);
  });

  test.each(["{{price}}", "Saturday", "Mon–Sat", "leak repair", "algae", "moss removal", "elevate", "seamless", "unlock"])(
    "banned text %s is rejected",
    (word) => {
      const errors = validateContent(withService("roof-inspection", { intro: `Some copy with ${word} in it.` }));
      expect(errors.length).toBeGreaterThan(0);
    },
  );

  test("duplicate slugs are rejected", () => {
    const input = real();
    const errors = validateContent({ ...input, services: [...input.services, input.services[0]] });
    expect(errors.join("\n")).toMatch(/duplicate/i);
  });

  test("meta description outside 120–160 chars is rejected", () => {
    const errors = validateContent(withService("roof-inspection", { metaDescription: "Too short." }));
    expect(errors.join("\n")).toMatch(/metaDescription/);
  });

  test("a coming-soon service with pricing is rejected", () => {
    const errors = validateContent(withService("roof-coating", { pricing: "rejuvenation" }));
    expect(errors.join("\n")).toMatch(/coming-soon/);
  });

  test("service area has no California towns", () => {
    for (const town of ["Truckee", "South Lake Tahoe", "Kings Beach", "Tahoe City"]) {
      expect(site.areaServed).not.toContain(town);
    }
  });

  test("hours are Monday to Friday", () => {
    expect(site.hours).toBe("Mo-Fr 07:00-18:00");
  });

  describe("offer rules", () => {
    const offerOf = (slug: string) => real().services.find((x) => x.slug === slug)!.offer!;
    const withOffer = (slug: string, patch: Partial<OfferBlock>) =>
      withService(slug, { offer: { ...offerOf(slug), ...patch } });

    test("guarantee on roof-coating while uncertified is rejected", () => {
      const errors = validateContent(withOffer("roof-coating", { guarantee: { title: "Guarantee", text: "We fix leaks free." } }));
      expect(errors.join("\n")).toMatch(/certified/);
    });

    test("a warranty-years claim in roof-coating while uncertified is rejected", () => {
      const errors = validateContent(withOffer("roof-coating", { nextStep: "Includes a 20-year warranty." }));
      expect(errors.join("\n")).toMatch(/certified/);
    });

    test("scarcity wording in any offer is rejected", () => {
      const errors = validateContent(withOffer("roof-rejuvenation", { urgency: "Only 3 spots left this month." }));
      expect(errors.join("\n")).toMatch(/scarcity/);
    });

    test("an offer service without an offer block is rejected", () => {
      const errors = validateContent(withService("roof-rejuvenation", { offer: undefined }));
      expect(errors.join("\n")).toMatch(/offer/);
    });

    test("coming-soon screw-down with from-pricing is allowed", () => {
      const input = withService("metal-roof-screw-down", { pricing: "screwDown" });
      expect(input.services.find((x) => x.slug === "metal-roof-screw-down")!.status).toBe("coming-soon");
      expect(validateContent(input)).toEqual([]);
    });

    test("coming-soon with non-from pricing is rejected", () => {
      const errors = validateContent(withService("metal-roof-screw-down", { pricing: "rejuvenation" }));
      expect(errors.join("\n")).toMatch(/coming-soon/);
    });
  });
});
