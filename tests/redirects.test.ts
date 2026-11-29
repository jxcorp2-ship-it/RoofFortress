import { execSync } from "node:child_process";
import { describe, expect, test } from "vitest";
import { legacyRedirects } from "@/content/redirects";
import { posts, services } from "@/content";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";

const STATIC_ROUTES = ["/", "/services", "/blog", "/privacy", "/terms", "/roof-health-report", "/thank-you"];
const routes = new Set([...STATIC_ROUTES, ...services.map((s) => `/services/${s.slug}`), ...posts.map((p) => `/blog/${p.slug}`)]);

// Every .html page the old site published. Read from the last static-site commit (fixed history), since main no longer holds the old .html files after the Next.js site went live.
const legacyFiles = execSync("git ls-tree --name-only 4ac372f", { encoding: "utf8" })
  .split("\n")
  .filter((f) => f.endsWith(".html"))
  .map((f) => "/" + f.split("/").pop());

describe("legacy redirects", () => {
  test("found the old pages", () => {
    expect(legacyFiles.length).toBeGreaterThanOrEqual(14);
  });

  test.each(legacyFiles)("%s redirects exactly once, permanently", (file) => {
    const matches = legacyRedirects.filter((r) => r.source === file);
    expect(matches).toHaveLength(1);
    expect(matches[0].permanent).toBe(true);
  });

  test("every destination is a real page", () => {
    for (const r of legacyRedirects) expect(routes.has(r.destination.split("#")[0])).toBe(true);
  });

  test("removed services go to inspection and rejuvenation", () => {
    const to = (s: string) => legacyRedirects.find((r) => r.source === s)?.destination;
    expect(to("/service-leak-repair.html")).toBe("/services/roof-inspection");
    expect(to("/service-algae-removal.html")).toBe("/services/roof-rejuvenation");
  });
});

describe("sitemap and robots", () => {
  const urls = sitemap().map((e) => new URL(e.url).pathname);

  test("lists live pages and posts", () => {
    expect(urls).toContain("/");
    expect(urls).toContain("/services/roof-rejuvenation");
    expect(urls).toContain("/blog/roof-maxx-reno");
  });

  test("leaves out coming-soon, report and thank-you pages", () => {
    for (const p of ["/services/roof-coating", "/services/metal-roof-screw-down", "/roof-health-report", "/thank-you"]) {
      expect(urls).not.toContain(p);
    }
  });

  test("uses real per-page dates, not the build time", () => {
    const rejuv = sitemap().find((e) => e.url.endsWith("/services/roof-rejuvenation"));
    expect(String(rejuv?.lastModified)).toBe(services.find((s) => s.slug === "roof-rejuvenation")!.updated);
  });

  test("robots blocks the report and thank-you pages and points at the sitemap", () => {
    const r = robots();
    const rule = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(rule.disallow).toEqual(expect.arrayContaining(["/thank-you", "/roof-health-report"]));
    expect(r.sitemap).toBe("https://www.rooffortress.com/sitemap.xml");
  });
});
