import { describe, expect, test } from "vitest";
import { renderReport } from "@/lib/report";

const LEGACY_KEY = "AIzaSyCsnnw6P4XHG5c7ub_2gNcMm9tkkCLgfs8";

describe("roof health report page", () => {
  test("is noindex", () => {
    expect(renderReport(undefined)).toMatch(/<meta name="robots" content="noindex, nofollow"/);
  });

  test("never ships the old hardcoded Maps key", () => {
    expect(renderReport(undefined)).not.toContain(LEGACY_KEY);
    expect(renderReport("abc123")).not.toContain(LEGACY_KEY);
  });

  test("loads Places with the env key when set", () => {
    expect(renderReport("abc123")).toContain("maps.googleapis.com/maps/api/js?key=abc123&libraries=places&callback=initAutocomplete");
  });

  test("works without Maps when no key is set", () => {
    expect(renderReport(undefined)).not.toContain("maps.googleapis.com");
  });

  test("uses the new logo and drops unconfirmed promises", () => {
    const html = renderReport(undefined);
    expect(html).not.toContain("Brand_assets/");
    expect(html).toContain("/logo-96.webp");
    expect(html).not.toMatch(/same-day/i);
    expect(html).not.toMatch(/licensed|insured/i);
  });
});
