// Copy rules for built pages, used by scripts/check-output.mjs (and unit-tested in tests/check-output.test.ts).

/** Visible text + attributes, without scripts/styles (JSON-LD is checked separately by tests). */
export function visible(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    // Blog teaser cards quote post titles, which may name California towns.
    .replace(/<li[^>]*data-check="post-teaser"[\s\S]*?<\/li>/g, " ");
}

const WARRANTY_OK = new Set(["/", "/services", "/services/roof-rejuvenation", "/terms"]);
const isBlog = (r) => r.startsWith("/blog/");

const rules = [
  { re: /\bsaturday\b|mon\s*[–-]\s*sat/i, why: "Saturday hours (Mon–Fri only)" },
  { re: /\bleak repair\b/i, why: "offers leak repair" },
  { re: /\b(algae|moss) removal\b/i, why: "offers algae/moss removal" },
  { re: /\{\{/, why: "unfilled {{placeholder}}" },
  { re: /\bonly \d+ (spots|slots)\b|\btoday only\b|\bact now\b|\blimited time\b/i, why: "invented scarcity" },
  // Pre-launch (no work until the license is issued): nothing reads as bookable now.
  { re: /\bbook now\b/i, why: "\"Book now\" while pre-launch" },
  { re: /href="[^"]*\.html(["#?])/, why: "link to an old .html URL" },
  {
    // Not licensed yet: no licensed/bonded/insured claims. Blog posts discuss other companies;
    // the terms page uses "licensed to Roof Fortress" in the copyright sense.
    re: /\b(licensed|bonded|insured|licensure)\b/i,
    why: "license/bond/insurance claim while unlicensed",
    clean: (r, t) => (r === "/terms" ? t.replace(/owned by or licensed to Roof Fortress/g, "") : t),
    skip: isBlog,
  },
  { re: /\b(Truckee|South Lake Tahoe|Kings Beach|Tahoe City)\b/, why: "California town outside the blog", skip: isBlog },
  { re: /6-year\s+(?:transferable\s+)?warranty(?! on rejuvenation)/i, why: "6-Year Warranty outside rejuvenation pages", skip: (r) => WARRANTY_OK.has(r) || isBlog(r) },
];

/** Problems on one built page. `route` is its URL path. */
export function checkPage(route, html) {
  const problems = [];
  const text = visible(html);
  for (const rule of rules) {
    if (rule.skip?.(route)) continue;
    const m = (rule.clean ? rule.clean(route, text) : text).match(rule.re);
    if (m) problems.push(`${route}: ${rule.why} ("${m[0]}")`);
  }
  const h1s = (text.match(/<h1[\s>]/g) ?? []).length;
  if (h1s !== 1) problems.push(`${route}: ${h1s} <h1> tags (needs exactly 1)`);
  return problems;
}
