import { describe, expect, test } from "vitest";
import { validatePosts } from "@/content/validate";
import { posts } from "@/content/posts";
import { articleSchema } from "@/lib/jsonld";

describe("validatePosts", () => {
  test("real posts have no errors", () => {
    expect(validatePosts(posts)).toEqual([]);
  });

  test("old .html links are rejected", () => {
    const bad = [{ ...posts[0], body: [{ type: "p" as const, html: '<a href="service-leak-repair.html">x</a>' }] }];
    expect(validatePosts(bad).join("\n")).toMatch(/\.html/);
  });

  test("offering leak repair or algae removal is rejected", () => {
    const bad = [{ ...posts[0], body: [{ type: "p" as const, html: "Call us for leak repair." }] }];
    expect(validatePosts(bad).length).toBeGreaterThan(0);
  });

  test("duplicate slugs and bad meta lengths are rejected", () => {
    expect(validatePosts([posts[0], posts[0]]).join("\n")).toMatch(/duplicate/i);
    expect(validatePosts([{ ...posts[0], metaDescription: "short" }]).join("\n")).toMatch(/metaDescription/);
  });

  test("license words are allowed in posts (they discuss other companies)", () => {
    const ok = [{ ...posts[0], body: [{ type: "p" as const, html: "Roof Maxx dealers are licensed franchisees." }] }];
    expect(validatePosts(ok)).toEqual([]);
  });
});

test("articleSchema names the business as publisher", () => {
  const a = articleSchema(posts[0]) as { "@type": string; headline: string; publisher: { "@id": string } };
  expect(a["@type"]).toBe("Article");
  expect(a.headline).toBe(posts[0].title);
  expect(a.publisher["@id"]).toBe("https://www.rooffortress.com/#business");
});
