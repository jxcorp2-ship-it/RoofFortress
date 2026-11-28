import type { Service } from "./types";

/**
 * Order matters: the three headline offers first (rejuvenation, screw-down, coating),
 * then supporting services. Copy ported from legacy/service-*.html (2026-11-27), with
 * unconfirmed numbers removed (see docs/superpowers/specs/2026-11-27-nextjs-rebuild-design.md).
 */
export const services: Service[] = [
  {
    slug: "roof-rejuvenation",
    name: "Roof Rejuvenation Treatment",
    shortName: "Rejuvenation",
    status: "live",
    audience: "residential",
    kind: "offer",
    metaTitle: "Roof Rejuvenation in Reno — 6-Year Warranty | Roof Fortress",
    metaDescription:
      "GreenSoy™ roof rejuvenation for asphalt shingles in Reno, Sparks, Carson City and Tahoe. Installed in 1 day, up to 80% less than a new roof, 6-year warranty.",
    eyebrow: "Flagship service",
    headline: "Extend your roof's life, with a 6-year warranty per treatment",
    intro:
      "Patented GreenSoy™ Technology soaks into asphalt shingles and restores their flexibility, UV resistance and waterproofing from the inside out. No tear-off. Up to 4 treatments over the life of your roof.",
    summary: "Restore aging asphalt shingles for up to 80% less than a new roof. Installed in 1 day.",
    highlights: ["6-Year transferable warranty", "Installed in 1 day", "Up to 80% less than a new roof", "Up to 4 treatments possible"],
    body: [
      "GreenSoy™ Technology, developed by Fresh Brands, builds on bio-based asphalt research from Iowa State University. It's made from soybean oil, the same kind of natural oils that keep asphalt shingles flexible and waterproof when they're new.",
      "Over time, sun and weather cycles dry those oils out, leaving shingles brittle, cracked and vulnerable. GreenSoy™ soaks into the shingle and replaces the lost oils, bringing it back close to its original condition without any tear-off.",
      "The result is a roof that flexes instead of cracking and sheds water instead of soaking it up. It pays for itself by putting off the cost of a full replacement for years.",
    ],
    included: [
      { title: "Restores shingle flexibility", detail: "Helps prevent cracking and splitting from Nevada's big day-to-night temperature swings." },
      { title: "Rebuilds UV and weather resistance", detail: "Slows granule loss and early aging from high-desert sun." },
      { title: "Re-seals from the inside out", detail: "Helps keep moisture out of the shingle." },
      { title: "Eco-safe, bio-based formula", detail: "No harsh chemicals. Safe for kids, pets and plants." },
    ],
    steps: [
      { title: "Free 25-point roof inspection", detail: "We check your roof's condition, age and whether it qualifies. You get a written report with photos, at no charge and no obligation." },
      { title: "Treatment plan and quote", detail: "Based on your roof, we put together a rejuvenation plan and give you a clear, itemized quote on site." },
      { title: "GreenSoy™ application, installed in 1 day", detail: "We apply the treatment evenly across the whole roof. No tear-off, no dumpsters, no mess." },
      { title: "6-year warranty issued", detail: "You get your written 6-year warranty and a post-treatment report. Up to 4 total treatments over the life of your roof." },
    ],
    callout: {
      title: "Is your roof a candidate?",
      text: "Most asphalt shingle roofs between 5 and 22 years old qualify for rejuvenation. Book a free inspection and we'll tell you exactly what to expect, including what you'd save compared with a full replacement.",
    },
    faqs: [
      {
        q: "How long does the treatment last?",
        a: "Each treatment comes with a 6-year warranty, and it's transferable: it stays with the home if you sell. Up to four treatments are possible over the life of your roof, each backed by its own 6-year warranty.",
      },
      {
        q: "Will it change how my roof looks?",
        a: "The treatment is clear and doesn't leave a visible coating or change the texture. It restores the shingles' natural look, often deepening their color.",
      },
      {
        q: "How long does it take?",
        a: "Most roofs are installed in 1 day. You don't need to be home, and we clean up completely before we leave.",
      },
    ],
    updated: "2026-11-27",
    image: { src: "/before-after.webp", width: 940, height: 940, alt: "Weathered roof before and after GreenSoy™ rejuvenation treatment" },
    warranty: "6-Year Warranty",
    pricing: "rejuvenation",
    offer: {
      dreamOutcome: "A roof that lasts longer, without paying for a new one.",
      nextStep: "Book your free inspection.",
      proof: [],
      obstacles: [],
      stack: [],
      bonuses: [],
      guarantee: { title: "12-month follow-up guarantee", text: "If our inspection says your roof qualifies and it doesn't pass the 12-month follow-up check, we re-treat it free." },
      heroField: { name: "roofSize", label: "Roof size", options: ["Under 1,500 sq ft", "1,500–2,500 sq ft", "Over 2,500 sq ft", "Not sure"] },
    },
  },
  {
    slug: "metal-roof-screw-down",
    name: "Metal Roof Screw-Down",
    shortName: "Screw-Down",
    status: "coming-soon",
    audience: "both",
    kind: "offer",
    metaTitle: "Metal Roof Screw-Down in Reno — Coming Soon | Roof Fortress",
    metaDescription:
      "Metal roof screw-down service for Reno, Sparks and Carson City is coming soon. Loose and worn roof screws replaced with new gasketed fasteners. Get notified.",
    eyebrow: "Coming soon",
    headline: "Metal roof screw-down",
    intro:
      "On exposed-fastener metal roofs, the screws that hold the panels down loosen over time as the metal expands and contracts, and their rubber washers dry out and crack. We're adding a service to tighten and replace them.",
    summary: "Loose and worn screws on exposed-fastener metal roofs, tightened or replaced.",
    highlights: ["Exposed-fastener metal roofs", "Homes and outbuildings"],
    body: [
      "Every screw on an exposed-fastener metal roof is a small hole in the roof, sealed by a rubber washer. Northern Nevada's sun and freeze-thaw cycles wear those washers out and work the screws loose.",
      "A screw-down service goes over the roof screw by screw, tightening the good ones and replacing worn or stripped ones with new gasketed fasteners.",
      "This service isn't booking yet. Leave your details and we'll let you know when it launches.",
    ],
    included: [
      { title: "Check every fastener", detail: "Loose, backed-out, stripped and missing screws found and marked." },
      { title: "New gasketed screws", detail: "Worn screws replaced with new fasteners and fresh washers." },
    ],
    faqs: [
      {
        q: "When will this be available?",
        a: "Soon. Leave your name and number and we'll text you when it's booking.",
      },
    ],
    updated: "2026-11-27",
    pricing: "screwDown",
    offer: {
      dreamOutcome: "Tight, sealed fasteners on your metal roof.",
      nextStep: "Join the waitlist.",
      proof: [],
      obstacles: [],
      stack: [],
      bonuses: [],
      heroField: { name: "buildingType", label: "Building type", options: ["Home", "Outbuilding or shop", "Other"] },
    },
  },
  {
    slug: "roof-coating",
    name: "Roof Coating",
    shortName: "Coating",
    status: "coming-soon",
    audience: "both",
    kind: "offer",
    metaTitle: "Roof Coating in Reno — Coming Soon | Roof Fortress",
    metaDescription:
      "Premium elastomeric roof coating for metal and low-slope roofs in Reno, Sparks and Carson City is coming soon. Homes first, commercial later. Get notified.",
    eyebrow: "Coming soon",
    headline: "Roof coating for metal and low-slope roofs",
    intro:
      "A premium elastomeric coating seals the whole roof surface in one continuous layer, reflecting sun and keeping water out. We're starting with homes, and commercial roofs come later.",
    summary: "A sealing coat for metal and low-slope roofs. Homes first, commercial later.",
    highlights: ["Metal and low-slope roofs", "Homes first, commercial later"],
    body: [
      "Roof coatings are a liquid-applied layer that cures into a flexible, waterproof membrane over the existing roof. On metal roofs, they cover the seams and fasteners. On low-slope roofs, they protect the surface from sun and standing water.",
      "We're choosing the coating system best suited to Reno's high-desert sun, freeze-thaw winters and snow.",
      "This service isn't booking yet. Leave your details and we'll let you know when it launches.",
    ],
    included: [
      { title: "Metal roofs", detail: "Pairs with a screw-down so every fastener is tight before it's sealed." },
      { title: "Low-slope and flat roofs", detail: "For homes now, and commercial buildings later." },
    ],
    faqs: [
      {
        q: "Do you coat commercial roofs?",
        a: "Not yet. We're starting with homes. Commercial roofs are planned for later, so leave your details if you manage a building and want to hear when that starts.",
      },
    ],
    updated: "2026-11-27",
    offer: {
      dreamOutcome: "A sealed, protected roof surface.",
      nextStep: "Join the waitlist.",
      proof: [],
      obstacles: [],
      stack: [],
      bonuses: [],
      heroField: { name: "buildingType", label: "Building type", options: ["Home", "Commercial building", "Other"] },
    },
  },
  {
    slug: "roof-inspection",
    name: "Free 25-Point Roof Inspection",
    shortName: "Free Inspection",
    status: "live",
    audience: "residential",
    kind: "supporting",
    metaTitle: "Free 25-Point Roof Inspection — Reno & Carson City | Roof Fortress",
    metaDescription:
      "Free 25-point roof inspection in Reno, Sparks, Carson City and Tahoe. A written report with photos before we leave, plain-language options, no sales pressure.",
    eyebrow: "Completely free",
    headline: "Know exactly what's happening on your roof",
    intro:
      "Our 25-point roof inspection gives you a complete, photographed assessment of your roof's condition, so you can make smart decisions before small problems become expensive ones.",
    summary: "A free 25-point check with a written photo report. No obligation.",
    highlights: ["100% free", "Full photo report", "No sales pressure"],
    body: [
      "Most homeowners don't know what's happening on their roof until water is dripping through the ceiling. Our free inspection changes that. We walk your entire roof and check 25 specific points that predict where problems form.",
      "You get a written report with photos of every issue we find, not just a verbal summary. We explain what we found, what it means and what your options are. No jargon, no pressure.",
      "Whether or not you need any work done, the inspection costs you nothing.",
    ],
    included: [
      { title: "Shingle condition, granule loss and aging", detail: "Early signs of UV damage and brittleness." },
      { title: "Flashing, valleys and ridge caps", detail: "The most common places water gets in." },
      { title: "Gutters, fascia and drainage", detail: "Blocked drainage leads to ice dams and fascia rot." },
      { title: "Signs of moisture, rot or structural issues", detail: "Caught early, before they need major work." },
    ],
    steps: [
      { title: "Book in under 2 minutes", detail: "Pick a time online or call us. We confirm and send a reminder before your appointment." },
      { title: "On-site assessment (45–60 min)", detail: "We walk the full roof and perimeter, check all 25 points and photograph every issue. You're welcome to come along." },
      { title: "Written report before we leave", detail: "You get a written report with photos, and we walk you through every finding in plain language." },
      { title: "No-pressure recommendations", detail: "If we find something, we explain your options, including doing nothing. If your roof needs no work, we'll tell you that too." },
    ],
    callout: {
      title: "What if we find something serious?",
      text: "If your roof needs replacing, we'll tell you honestly. If it qualifies for GreenSoy™ rejuvenation, we'll show you what you'd save compared with a full replacement, right there on the spot.",
    },
    faqs: [
      { q: "Is the inspection really free?", a: "Yes. There's no charge and no obligation, whether or not you need any work done." },
      { q: "Do I need to be home?", a: "No, but you're welcome to be there and walk the roof with us." },
      { q: "How long does it take?", a: "About 45 to 60 minutes on site, and you get the written report before we leave." },
    ],
    updated: "2026-11-27",
  },
  {
    slug: "roof-maintenance-plans",
    name: "Roof Maintenance Plans",
    shortName: "Maintenance Plans",
    status: "live",
    audience: "residential",
    kind: "supporting",
    metaTitle: "Roof Maintenance Plans — Reno Homeowners | Roof Fortress",
    metaDescription:
      "Annual roof maintenance plans in Reno, Sparks and Carson City. Spring and fall 25-point inspections, gutter and drainage checks, and priority scheduling.",
    eyebrow: "Year-round protection",
    headline: "Protect your roof year after year",
    intro:
      "Our annual maintenance plan keeps your roof checked, cleaned and in top condition, catching small problems before they become expensive repairs and getting the most out of every treatment we've applied.",
    summary: "Spring and fall inspections, drainage checks and priority scheduling.",
    highlights: ["Two inspections a year", "Priority scheduling", "Pays for itself"],
    body: [
      "A roof is your home's first line of defense against the weather, and like anything under constant stress, it needs regular attention. Our annual plan is built to catch problems early, look after every earlier treatment and keep your roof in good shape year-round.",
      "Plan members get priority scheduling, discounted rates on additional treatments and an annual written report tracking your roof's condition over time.",
      "The plan pays for itself in prevented repairs. It's the most cost-effective way to protect a roof we've already rejuvenated.",
    ],
    included: [
      { title: "Full 25-point inspection twice a year", detail: "Spring and fall, catching issues before they add up." },
      { title: "Gutter and drainage check", detail: "Blocked drainage is a leading cause of ice dams and rot." },
      { title: "Priority scheduling", detail: "Plan members go to the front of the line." },
      { title: "Discounted rates", detail: "Members save on rejuvenation treatments." },
    ],
    steps: [
      { title: "Spring inspection and tune-up", detail: "After winter we check for ice-dam damage, lifted shingles and any moisture that got in during the cold season." },
      { title: "Fall inspection and winter prep", detail: "Before winter we inspect again, clear gutters and valleys and make sure drainage is clear." },
      { title: "Priority access year-round", detail: "Plan members are scheduled ahead of non-member jobs." },
      { title: "Annual report and recommendations", detail: "A written report with photos, tracking changes year over year and flagging any treatments to consider." },
    ],
    callout: {
      title: "Combine with rejuvenation",
      text: "Pair the plan with a GreenSoy™ Rejuvenation Treatment to get the most life out of your roof, with it checked and looked after every year in between. Ask about bundle pricing when you call or fill out the form.",
    },
    faqs: [
      { q: "How many visits are included?", a: "Two full inspections a year, one in spring and one in fall." },
      { q: "Do I need a rejuvenation treatment first?", a: "No. The plan works for any asphalt shingle roof, but it pairs well with rejuvenation." },
      { q: "What does the plan cost?", a: "We explain pricing and what's included at your free inspection, with no surprises." },
    ],
    updated: "2026-11-27",
  },
];
