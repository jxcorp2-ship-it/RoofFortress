// After `npm run build`: scans every prerendered page for copy that breaks the content rules.
// Run: npm run check:output   (fails with a list of problems)
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const ROOT = ".next/server/app";

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : [];
  });
}

/** Visible text + attributes, without scripts/styles (JSON-LD is checked separately by tests). */
function visible(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    // Blog teaser cards quote post titles, which may name California towns.
    .replace(/<li[^>]*data-check="post-teaser"[\s\S]*?<\/li>/g, " ");
}

const route = (file) => "/" + path.relative(ROOT, file).replace(/\.html$/, "").replace(/(^|\/)index$/, "");
const WARRANTY_OK = new Set(["/", "/services", "/services/roof-rejuvenation", "/terms"]);

const rules = [
  { re: /\bsaturday\b|mon\s*[–-]\s*sat/i, why: "Saturday hours (Mon–Fri only)" },
  { re: /\bleak repair\b/i, why: "offers leak repair" },
  { re: /\b(algae|moss) removal\b/i, why: "offers algae/moss removal" },
  { re: /\{\{/, why: "unfilled {{placeholder}}" },
  { re: /href="[^"]*\.html(["#?])/, why: "link to an old .html URL" },
  { re: /licensed (&amp;|and|&) insured|fully licensed/i, why: "claims to be licensed/insured" },
  { re: /\b(Truckee|South Lake Tahoe|Kings Beach|Tahoe City)\b/, why: "California town outside the blog", skip: (r) => r.startsWith("/blog/") },
  { re: /6-year warranty(?! on rejuvenation)/i, why: "6-Year Warranty outside rejuvenation pages", skip: (r) => WARRANTY_OK.has(r) || r.startsWith("/blog/") },
];

const problems = [];
const files = walk(ROOT).filter((f) => !f.includes("_not-found") && !f.includes("/_global-error"));
for (const file of files) {
  const r = route(file);
  const html = readFileSync(file, "utf8");
  const text = visible(html);
  for (const rule of rules) {
    if (rule.skip?.(r)) continue;
    const m = text.match(rule.re);
    if (m) problems.push(`${r}: ${rule.why} ("${m[0]}")`);
  }
  const h1s = (text.match(/<h1[\s>]/g) ?? []).length;
  if (h1s !== 1) problems.push(`${r}: ${h1s} <h1> tags (needs exactly 1)`);
}

if (problems.length) {
  console.error(`check:output found ${problems.length} problem(s):\n  - ` + problems.join("\n  - "));
  process.exit(1);
}
console.log(`check:output: ${files.length} pages, 0 problems`);
