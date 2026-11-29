/**
 * Build-time content checks. Pure: returns a list of problems.
 * content/index.ts runs it on import and throws, so `npm run build` fails loudly.
 */
import type { FAQ, Service } from "./types";
import type { Site } from "./site";
import type { COATING, LAUNCH, OfferPricing } from "./config";
import type { Post } from "./posts";

export type ContentInput = {
  services: Service[];
  faqs: FAQ[];
  site: Site;
  licensed: { active: boolean; licenseNumber: string | null };
  offerValues: { rejuvenation: OfferPricing; screwDown: OfferPricing };
  coating: typeof COATING;
  launch: typeof LAUNCH;
  /** content/home.ts copy, scanned for pre-launch wording. */
  home: Record<string, unknown>;
};

const ALWAYS_BANNED: [RegExp, string][] = [
  [/\{\{/, "unfilled {{placeholder}}"],
  [/\bsaturday\b/i, "Saturday (Mon–Fri only)"],
  [/mon\s*[–-]\s*sat/i, "Mon–Sat (Mon–Fri only)"],
  [/\bleak repair\b/i, "leak repair (not offered)"],
  [/\balgae\b/i, "algae (not offered)"],
  [/\bmoss removal\b/i, "moss removal (not offered)"],
  [/\b(elevate|seamless|unlock)\w*/i, "AI-fluff word"],
];
const LICENSE_WORDS = /\b(licensed|bonded|insured)\b/i;
const WARRANTY_WORDS = /6-year\s+(transferable\s+)?warranty/i;
const SCARCITY = /\bonly \d+ (spots|slots)\b|\btoday only\b|\bact now\b|\blimited time\b/i;
const WARRANTY_YEARS = /\b\d+\s*-?\s*(year|yr)s?\b.*warrant/i;
const COATING_PROMISE = /guarant|warrant/i;
const REJUVENATION = "roof-rejuvenation";
const COATING_SLUG = "roof-coating";
/** Pre-launch: nothing can be done soon, so no copy may promise it. */
const PRE_LAUNCH_BANNED = /\b(book now|we book|this week|today|same[- ]day|tomorrow)\b/i;

/** Every string inside a value, with a dotted path for error messages. */
function strings(value: unknown, path: string): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => strings(v, `${path}.${k}`));
  return [];
}

function isDate(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
}

export function validateContent(input: ContentInput): string[] {
  const errors: string[] = [];
  const { services, faqs, site, licensed, offerValues, coating, launch, home } = input;

  if (!licensed.active && !launch.preLaunch) errors.push("LAUNCH.preLaunch: must stay true while LICENSED.active is false");
  if (!isDate(launch.startsOn)) errors.push("LAUNCH.startsOn: needs a real YYYY-MM-DD date");
  if (launch.preLaunch) {
    const copy: [string, string][] = [
      ...services.flatMap((s) => strings(s, `services.${s.slug}`)),
      ...strings(faqs, "faqs"),
      ...strings(home, "home"),
    ];
    for (const [path, text] of copy) {
      const m = text.match(PRE_LAUNCH_BANNED);
      if (m) errors.push(`${path}: "${m[0]}" while pre-launch (no work until ${launch.label})`);
    }
  }

  const all: [string, string][] = [
    ...services.flatMap((s) => strings(s, `services.${s.slug}`)),
    ...strings(faqs, "faqs"),
    ...strings(site, "site"),
  ];
  for (const [path, text] of all) {
    for (const [re, why] of ALWAYS_BANNED) if (re.test(text)) errors.push(`${path}: ${why}`);
    if (!licensed.active && LICENSE_WORDS.test(text)) errors.push(`${path}: says licensed/bonded/insured while LICENSED.active is false`);
  }

  const seen = new Set<string>();
  for (const s of services) {
    if (seen.has(s.slug)) errors.push(`services: duplicate slug "${s.slug}"`);
    seen.add(s.slug);

    const len = s.metaDescription.length;
    if (len < 120 || len > 160) errors.push(`services.${s.slug}.metaDescription: ${len} chars (needs 120–160)`);
    if (s.metaTitle.length > 70) errors.push(`services.${s.slug}.metaTitle: ${s.metaTitle.length} chars (max 70)`);
    if (!isDate(s.updated)) errors.push(`services.${s.slug}.updated: not YYYY-MM-DD`);

    if (s.slug !== REJUVENATION) {
      if (s.warranty) errors.push(`services.${s.slug}.warranty: the 6-Year Warranty is for rejuvenation only`);
      for (const [path, text] of strings(s, `services.${s.slug}`)) {
        if (WARRANTY_WORDS.test(text)) errors.push(`${path}: mentions the 6-Year Warranty outside rejuvenation`);
      }
    }
    if (s.status === "coming-soon" && s.pricing && !offerValues[s.pricing].from) {
      errors.push(`services.${s.slug}: coming-soon services can only show a "from" price`);
    }

    if (s.slug === COATING_SLUG && !coating.certified) {
      for (const [path, text] of strings(s, `services.${s.slug}`)) {
        if (WARRANTY_YEARS.test(text)) errors.push(`${path}: warranty years need COATING.certified`);
        if (COATING_PROMISE.test(text)) errors.push(`${path}: guarantee/warranty wording needs COATING.certified`);
      }
    }

    if (s.kind === "offer" && !s.offer) errors.push(`services.${s.slug}.offer: offer services need an offer block`);
    if (s.offer) {
      const offerStrings = strings(s.offer, `services.${s.slug}.offer`);
      for (const [path, text] of offerStrings) {
        if (SCARCITY.test(text)) errors.push(`${path}: scarcity wording has no basis`);
      }
      if (s.slug === COATING_SLUG && !coating.certified && s.offer.guarantee) {
        errors.push(`services.${s.slug}.offer.guarantee: roof coating needs COATING.certified before it can carry a guarantee`);
      }
    }
  }

  for (const [key, pricing] of Object.entries(offerValues) as [keyof ContentInput["offerValues"], OfferPricing][]) {
    const special = pricing.special;
    if (!special) continue;
    if (!isDate(special.endsOn)) errors.push(`OFFER_VALUES.${key}.special.endsOn: needs a real YYYY-MM-DD end date`);
    if (special.kind === "reservation" && !special.jobWindow) {
      errors.push(`OFFER_VALUES.${key}.special.jobWindow: a reservation special needs the job window (e.g. "March–April 2027")`);
    }
    if (special.kind === "sale" && launch.preLaunch) {
      errors.push(`OFFER_VALUES.${key}.special: a strike-through sale is not allowed while pre-launch (no jobs have sold at the regular price yet); use kind "reservation"`);
    }
    if (special.price >= pricing.regular) errors.push(`OFFER_VALUES.${key}.special.price: must be below the regular price`);
    for (const s of services) {
      if (s.status === "coming-soon" && s.pricing === key) {
        errors.push(`services.${s.slug}: coming-soon services cannot show a special (OFFER_VALUES.${key}.special)`);
      }
    }
  }

  return errors;
}

const POST_BANNED: [RegExp, string][] = [
  [/\{\{/, "unfilled {{placeholder}}"],
  [/\bsaturday\b|mon\s*[–-]\s*sat/i, "Saturday hours (Mon–Fri only)"],
  [/\bleak repair\b/i, "leak repair (not offered)"],
  [/\b(algae|moss) removal\b/i, "algae/moss removal (not offered)"],
  [/href="(?!\/|https?:|#|tel:|mailto:)[^"]*"/, "relative or old .html link"],
  [/href="[^"]*\.html/, "old .html link"],
];

/** Blog checks. License words are allowed here: posts discuss other companies. */
export function validatePosts(posts: Post[]): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const p of posts) {
    if (seen.has(p.slug)) errors.push(`posts: duplicate slug "${p.slug}"`);
    seen.add(p.slug);
    const len = p.metaDescription.length;
    if (len < 120 || len > 160) errors.push(`posts.${p.slug}.metaDescription: ${len} chars (needs 120–160)`);
    if (p.metaTitle.length > 60) errors.push(`posts.${p.slug}.metaTitle: ${p.metaTitle.length} chars (max 60)`);
    if (!isDate(p.published) || !isDate(p.updated)) errors.push(`posts.${p.slug}: dates must be YYYY-MM-DD`);
    for (const [path, text] of strings(p, `posts.${p.slug}`)) {
      for (const [re, why] of POST_BANNED) if (re.test(text)) errors.push(`${path}: ${why}`);
    }
  }
  return errors;
}
