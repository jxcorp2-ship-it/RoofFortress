/** Lookups over the content files, plus build-time validation (a bad entry fails `npm run build`). */
import { services } from "./services";
import { faqs } from "./faqs";
import { site } from "./site";
import { COATING, LAUNCH, LICENSED, OFFER_VALUES } from "./config";
import { home } from "./home";
import { validateContent, validatePosts } from "./validate";
import { posts } from "./posts";
import type { Service } from "./types";

export { services, faqs, site, posts };
export * from "./types";
export { launchLine, cta } from "./launch";

const errors = [
  ...validateContent({ services, faqs, site, licensed: LICENSED, offerValues: OFFER_VALUES, coating: COATING, launch: LAUNCH, home }),
  ...validatePosts(posts),
];
if (errors.length) throw new Error("Content validation failed:\n  - " + errors.join("\n  - "));

export function getService(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}

export function liveServices(): Service[] {
  return services.filter((s) => s.status === "live");
}

const OFFER_ORDER = ["roof-rejuvenation", "metal-roof-screw-down", "roof-coating"];

/** The three headline offers, in order. */
export function offerServices(): Service[] {
  return OFFER_ORDER.map((slug) => getService(slug)).filter((s): s is Service => Boolean(s));
}

/** An offer's guarantee one-liner, prefixed "When we launch:" while it isn't booking. */
export function guaranteeLine(s: Service): string | null {
  const g = s.offer?.guarantee;
  if (!g) return null;
  return s.status === "coming-soon" ? `When we launch: ${g.title}` : g.title;
}

export function getPost(slug: string) {
  return posts.find((p) => p.slug === slug);
}
