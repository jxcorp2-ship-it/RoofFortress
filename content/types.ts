export type FAQ = { q: string; a: string };

export type ServiceStatus = "live" | "coming-soon";
export type Audience = "residential" | "commercial" | "both";

export type Img = {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** True only when the owner confirms the photo is a Roof Fortress job. */
  ownJob?: boolean;
};

export type Service = {
  slug: string;
  name: string;
  /** Short name for the nav and cards. */
  shortName: string;
  status: ServiceStatus;
  audience: Audience;
  /** "offer" = one of the three headline offers; "supporting" = inspection, maintenance. */
  kind: "offer" | "supporting";
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  headline: string;
  intro: string;
  /** One-line summary for cards. */
  summary: string;
  /** Short proof points shown under the hero. */
  highlights: string[];
  body: string[];
  included: { title: string; detail: string }[];
  steps?: { title: string; detail: string }[];
  callout?: { title: string; text: string };
  faqs: FAQ[];
  /** YYYY-MM-DD, the last real content change. */
  updated: string;
  image?: Img;
  /** Only roof-rejuvenation may carry a warranty. */
  warranty?: string;
  /** Which price block this service shows. Coming-soon services may only use a "from" price. */
  pricing?: "rejuvenation" | "screwDown";
  /** Hormozi-style offer content. Required when kind is "offer". */
  offer?: OfferBlock;
};

export type OfferBlock = {
  dreamOutcome: string;
  nextStep: string;
  proof: string[];
  obstacles: { problem: string; solution: string }[];
  stack: { item: string; detail?: string }[];
  bonuses: { item: string; detail?: string }[];
  guarantee?: { title: string; text: string };
  urgency?: string;
  heroField: { name: "roofSize" | "buildingType"; label: string; options: string[] };
};

export type Review = { name: string; town: string; text: string; rating: number };
