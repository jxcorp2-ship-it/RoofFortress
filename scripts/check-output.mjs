// After `npm run build`: scans every prerendered page for copy that breaks the content rules.
// Run: npm run check:output   (fails with a list of problems). Rules: scripts/check-rules.mjs
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { checkPage } from "./check-rules.mjs";

const ROOT = ".next/server/app";

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : [];
  });
}

const route = (file) => "/" + path.relative(ROOT, file).replace(/\.html$/, "").replace(/(^|\/)index$/, "");
const files = walk(ROOT).filter((f) => !f.includes("_not-found") && !f.includes("/_global-error"));
const problems = files.flatMap((f) => checkPage(route(f), readFileSync(f, "utf8")));

if (problems.length) {
  console.error(`check:output found ${problems.length} problem(s):\n  - ` + problems.join("\n  - "));
  process.exit(1);
}
console.log(`check:output: ${files.length} pages, 0 problems`);
