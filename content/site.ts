/** Business facts. One source for the header, footer, schema and Google Business Profile. */
export const site = {
  name: "Roof Fortress",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.rooffortress.com",
  phone: "+17753031672",
  phoneDisplay: "(775) 303-1672",
  email: "hello@rooffortress.com",
  /** Service-area business: never publish a street address. */
  locality: "Verdi",
  region: "NV",
  areaServed: ["Reno", "Sparks", "Verdi", "Carson City", "Incline Village", "Lake Tahoe"],
  areaLine: "Reno, Sparks, Verdi, Carson City, Incline Village and Lake Tahoe (Nevada side)",
  hours: "Mo-Fr 07:00-18:00",
  hoursDisplay: "Mon–Fri, 7am–6pm",
  tagline: "Roof rejuvenation for Northern Nevada",
  trust: ["Certified Fresh Roof Dealer", "GreenSoy™ treatment", "6-Year Warranty on rejuvenation"],
} as const;

export type Site = typeof site;
