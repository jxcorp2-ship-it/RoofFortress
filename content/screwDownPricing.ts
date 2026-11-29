// SCREW-DOWN PRICING: the one place the owner edits quote rates.
// Change a number here and the quote tool on /services/metal-roof-screw-down
// updates everywhere. The formula itself lives in lib/screwDownQuote.ts.
export const PRICING_CONFIG = {
  // Base labor + fasteners, dollars per sq ft, before pitch/height/fastener changes.
  baseRate: 2.25,
  // Smallest job we take, in dollars. Applies when the subtotal is lower.
  minimumJob: 950,
  // Shown to the customer when the minimum is applied.
  minimumNote: "Includes minimum crew mobilization & safety setup",
  // Roof area slider and number input limits, in sq ft.
  area: { min: 500, max: 15000, default: 2000 },
  // Used for the screw estimate (area x this).
  screwsPerSqFt: 0.75,
  // Screws come in boxes of this size; the estimate rounds up to a full box.
  screwBox: 250,
  // The quote range is the total plus/minus this share (0.05 = 5%).
  rangePct: 0.05,
  // Roof pitch: label shown, and multiplier on the base rate.
  pitch: {
    low: { label: "Low / Walkable (up to 4:12)", mult: 1.0 },
    moderate: { label: "Moderate slope (5:12 – 7:12)", mult: 1.12 },
    steep: { label: "Steep slope / harness required (8:12+)", mult: 1.25 },
  },
  // Building height: multiplier on the base rate plus a flat equipment fee in dollars.
  height: {
    one: { label: "1 story", mult: 1.0, fee: 0 },
    two: { label: "2 stories", mult: 1.1, fee: 0 },
    three: { label: "3+ stories / commercial lift access", mult: 1.2, fee: 350 },
  },
  // Fastener type: adder in dollars per sq ft, added after the multipliers.
  fastener: {
    standard: { label: "Standard #12 replacement screws (wood decking)", adder: 0 },
    rescue: { label: 'Oversized #14 "rescue" screws (stripped or enlarged holes)', adder: 0.15 },
    purlin: { label: "Heavy-gauge metal-to-steel purlins", adder: 0.15 },
  },
  // Optional extras, in dollars. Boots are per piece (up to bootMax); ridge and stitch are flat.
  addOns: { bootEach: 95, bootMax: 10, ridge: 225, stitch: 175 },
  // Badge under the quote. Set to null to hide it.
  comparisonBadge: "Up to 75% less than full metal roof replacement ($18,000–$40,000+ in Reno)" as string | null,
  // What the base price includes; shown as a checklist on the quote card.
  included: [
    "Old backed-out screws removed",
    "New #12 self-sealing EPDM-washer screws",
    "Standard roof inspection",
    "Photo report of replaced screws",
  ] as string[],
};

export type PricingConfig = typeof PRICING_CONFIG;
