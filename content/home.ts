/** Home page copy. Ported from legacy/index.html (2026-11-27), unconfirmed figures removed. */
import { cta } from "./launch";

export const home = {
  metaTitle: "Roof Rejuvenation Reno, Carson City & Lake Tahoe | Roof Fortress",
  metaDescription:
    "GreenSoy™ roof rejuvenation in Reno, Sparks, Carson City and Lake Tahoe. Up to 80% less than a new roof, installed in 1 day, 6-year warranty. Free inspection.",
  hero: {
    eyebrow: "Certified Fresh Roof Dealer",
    title: "Restore your roof. Skip the replacement.",
    intro:
      "Roof Fortress uses patented GreenSoy™ Technology to restore your existing asphalt shingle roof, with a 6-year warranty per treatment, for up to 80% less than a new roof. With up to 4 treatments, your roof's life can potentially be doubled.",
    badges: ["6-Year Warranty", "Installed in 1 day", "Up to 80% less than a new roof", "No tear-off"],
  },
  how: {
    eyebrow: "The process",
    title: "Rejuvenation in 4 simple steps",
    intro: "No tear-off, no dumpsters, no weeks of disruption. Installed in 1 day.",
    steps: [
      { title: "Free roof assessment", detail: "A 25-point inspection with a written condition report and photos. Completely free, no strings attached." },
      { title: "Custom treatment plan", detail: "Based on your roof's age, material and condition, we put together a plan and a clear, itemized quote." },
      { title: "Application in 1 day", detail: "We apply the treatment in a single day. No mess, no tear-off, just a quiet job you'll barely notice." },
      { title: "Warranty and follow-up", detail: "You get a 6-year warranty and a post-treatment report. Up to 4 treatments can be applied over the life of your roof." },
    ],
  },
  why: {
    eyebrow: "Why Roof Fortress",
    title: "The smarter alternative to replacement",
    points: [
      { title: "Up to 80% less than a new roof", detail: "Rejuvenation costs a fraction of a full replacement, and it pays for itself by putting that cost off for years." },
      { title: "Installed in 1 day", detail: "No weeks of disruption, no dumpster in your driveway, no noise for days on end." },
      { title: "6-year warranty", detail: "Every rejuvenation treatment comes with a written 6-year warranty. If something goes wrong, we come back." },
      { title: "Certified Fresh Roof Dealer", detail: "We apply patented GreenSoy™ Technology from Fresh Brands." },
    ],
    compare: [
      { label: "Cost", us: "Up to 80% less", them: "Full price" },
      { label: "Time on site", us: "1 day", them: "Several days" },
      { label: "Tear-off and landfill waste", us: "None", them: "Whole roof" },
      { label: "Warranty", us: "6 years per treatment", them: "Varies" },
    ],
  },
  blog: {
    eyebrow: "Roofing knowledge base",
    title: "Guides for Reno and Lake Tahoe homeowners",
    intro: "Real answers to real roofing questions, written for the Reno, Carson City and Tahoe climate.",
  },
  contact: {
    eyebrow: "Free, no obligation",
    title: cta.sectionTitle,
    intro: "Find out whether your roof qualifies for rejuvenation, and how much you could save compared with a full replacement.",
    points: [
      { title: "25-point inspection, free", detail: "A full photo report of your roof's condition, no strings attached." },
      { title: "Quote on site", detail: "A clear, itemized quote before we leave your driveway." },
      { title: "6-year warranty on rejuvenation", detail: "If anything goes wrong with a treatment, we come back." },
    ],
  },
} as const;
