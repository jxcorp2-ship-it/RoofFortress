/**
 * Settings only the owner can confirm. Look for TODO(owner).
 */

/** Contractor license. While inactive, business copy can't say licensed/bonded/insured. */
export const LICENSED: { active: boolean; licenseNumber: string | null } = {
  active: false,
  licenseNumber: null,
};

export type Special = { price: number; label: string; endsOn: string /* YYYY-MM-DD, inclusive, Pacific time */ };

export type RejuvenationPricing = {
  unit: "sq ft";
  regular: number;
  special: Special | null;
  /** Sliding scale for the future quoting tool. Empty = not shown. */
  tiers: { minSqFt: number; price: number }[];
};

export type OfferPricing = RejuvenationPricing & {
  /** Show as "From $X". Required for coming-soon services that show a price. */
  from?: boolean;
};

/** Roof coating needs the manufacturer's certification before any guarantee or warranty copy. */
export const COATING = { certified: false, warrantyYears: null as number | null }; // TODO(owner): flip once certified

export const OFFER_VALUES: { rejuvenation: OfferPricing; screwDown: OfferPricing } = {
  rejuvenation: {
    unit: "sq ft",
    regular: 2.15,
    // A struck-through regular price is only honest if jobs really sell at $2.15.
    // Every special needs a real end date, with gaps between specials.
    special: { price: 1.75, label: "Winter special", endsOn: "2027-02-28" }, // TODO(owner): real label + end date
    tiers: [],
  },
  screwDown: {
    unit: "sq ft",
    regular: 2.25,
    from: true,
    special: null,
    tiers: [],
  },
};

/**
 * Pre-launch (owner, 2026-11-28): no work of any kind until the license is issued; jobs start March 2027.
 * While `preLaunch` is true every CTA reads as a reservation, the date picker starts at `startsOn`, and
 * "book now / today / this week / same-day / tomorrow" copy fails the build. It must stay true while
 * LICENSED.active is false. TODO(owner): set preLaunch to false when jobs start.
 */
export const LAUNCH: { preLaunch: boolean; label: string; startsOn: string /* YYYY-MM-DD */; capacityPerWeek: number } = {
  preLaunch: true,
  label: "March 2027",
  startsOn: "2027-03-01",
  capacityPerWeek: 10,
};
