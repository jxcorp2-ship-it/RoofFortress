/**
 * The 25-Point Roof Health Report: an internal, printable inspector tool kept as its original
 * standalone HTML (content/report/roof-health-report.html), served at /roof-health-report.
 * renderReport() patches it at build time: noindex, new asset paths, Maps key from env, copy fixes.
 */
import { readFileSync } from "node:fs";
import path from "node:path";

const SOURCE = path.join(process.cwd(), "content/report/roof-health-report.html");

const COPY: [string | RegExp, string][] = [
  ["Save ~80% vs. full replacement · Same-day service · 6-Year Warranty included", "Up to 80% less than a new roof · Installed in 1 day · 6-Year Warranty included"],
  ["~80% Savings", "Up to 80% Savings"],
  ["Same-day application with a 6-Year Written Warranty.", "Installed in 1 day, with a 6-Year Written Warranty."],
  ['href="Brand_assets/favicon-32x32.png"', 'href="/favicon-32x32.png"'],
  [/src="Brand_assets\/logo\.png"/g, 'src="/logo-96.webp"'],
  [/https:\/\/www\.rooffortress\.com\/Brand_assets\/before-after\.jpg/g, "https://www.rooffortress.com/og.png"],
  ["https://www.rooffortress.com/roof-health-report.html", "https://www.rooffortress.com/roof-health-report"],
];

const MAPS_SCRIPT = /<script src="https:\/\/maps\.googleapis\.com\/maps\/api\/js\?key=[^"&]*&libraries=places&callback=initAutocomplete" async defer><\/script>/;

export function renderReport(mapsKey: string | undefined, source: string = readFileSync(SOURCE, "utf8")): string {
  let html = source;
  for (const [from, to] of COPY) {
    if (typeof from === "string" ? !html.includes(from) : !from.test(html)) {
      throw new Error(`roof health report: expected text not found: ${String(from).slice(0, 60)}`);
    }
    if (from instanceof RegExp) from.lastIndex = 0;
    html = typeof from === "string" ? html.split(from).join(to) : html.replace(from, to);
  }
  if (!MAPS_SCRIPT.test(html)) throw new Error("roof health report: Google Maps script tag not found");
  const maps = mapsKey
    ? `<script src="https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(mapsKey)}&libraries=places&callback=initAutocomplete" async defer></script>`
    : "<!-- Google Places autocomplete off: set NEXT_PUBLIC_GOOGLE_MAPS_KEY -->";
  html = html.replace(MAPS_SCRIPT, maps);
  html = html.replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n  <meta name="robots" content="noindex, nofollow" />');
  return html;
}
