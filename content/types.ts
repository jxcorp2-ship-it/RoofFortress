export type FAQ = { q: string; a: string };

export type ServiceStatus = "live" | "coming-soon";
export type Audience = "residential" | "commercial" | "both";

export type Img = { src: string; width: number; height: number; alt: string };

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
  /** Which price block this service shows. Never on coming-soon services. */
  pricing?: "rejuvenation";
};

export type Review = { name: string; town: string; text: string; rating: number };
