import { describe, expect, test } from "vitest";
// @ts-expect-error plain .mjs module without types
import { checkPage } from "../scripts/check-rules.mjs";

const page = (body: string) => `<html><body><h1>T</h1>${body}</body></html>`;

describe("checkPage", () => {
  test("a clean page passes", () => {
    expect(checkPage("/", page("<p>Free inspection.</p>"))).toEqual([]);
  });

  test.each(["We're insured.", "Bonded crew.", "A licensed team."])("flags license claim: %s", (copy) => {
    expect(checkPage("/", page(`<p>${copy}</p>`)).join("\n")).toMatch(/licens|insur|bond/i);
  });

  test("allows the copyright sense on the terms page", () => {
    expect(checkPage("/terms", page("<p>owned by or licensed to Roof Fortress</p>"))).toEqual([]);
  });

  test("allows license words in blog posts", () => {
    expect(checkPage("/blog/roof-maxx-reno", page("<p>licensed Roof Maxx dealers</p>"))).toEqual([]);
  });

  test("ignores JSON-LD and scripts", () => {
    expect(checkPage("/", page('<script>var licensed = 1</script><p>ok</p>'))).toEqual([]);
  });
});

test("flags invented scarcity", () => {
  expect(checkPage("/services/x", page("<p>Only 3 spots left</p>")).join("\n")).toMatch(/scarcity/i);
});

test("flags the 6-year transferable warranty outside rejuvenation pages", () => {
  expect(checkPage("/services/roof-coating", page("<p>A 6-year transferable warranty</p>")).join("\n")).toMatch(/6-Year Warranty/);
  expect(checkPage("/services/roof-rejuvenation", page("<p>A 6-year transferable warranty</p>"))).toEqual([]);
});

test("flags Book now", () => {
  expect(checkPage("/", page("<a>Book now</a>")).join("\n")).toMatch(/Book now/);
  expect(checkPage("/", page("<a>Reserve Free Inspection</a>"))).toEqual([]);
});
