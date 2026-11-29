/**
 * Pre-launch wording, driven by LAUNCH in config.ts. Kept apart from content/index.ts so client
 * components (LeadForm, RoofAgeQuiz, ScrewDownQuote) can import it without pulling in all content.
 * Every CTA label that changes while pre-launch lives in `cta`: flip LAUNCH.preLaunch and they all switch back.
 */
import { LAUNCH } from "./config";

const pre = LAUNCH.preLaunch;
/** "March" from "March 2027". */
export const launchMonth = LAUNCH.label.split(" ")[0];

/** Pre-launch we only take reservations, so never "we book". */
export const capacityLine = pre
  ? `We'll take up to ${LAUNCH.capacityPerWeek} roofs a week from ${LAUNCH.label}.`
  : `We book up to ${LAUNCH.capacityPerWeek} roofs a week.`;

/** The site-wide strip under the header. */
export function launchLine(): string | null {
  return pre
    ? `Taking reservations now for ${LAUNCH.label}. We'll take up to ${LAUNCH.capacityPerWeek} roofs a week.`
    : capacityLine;
}

/** Earliest date the inspection form offers (YYYY-MM-DD), given today's date. */
export function earliestDate(today: string): string {
  return pre && LAUNCH.startsOn > today ? LAUNCH.startsOn : today;
}

/** CTA labels: [pre-launch, launched]. */
export const cta = {
  /** Header, CTA bands, 404: short button. */
  button: pre ? "Reserve Free Inspection" : "Book Free Inspection",
  /** Home hero button. */
  homeHero: pre ? "Reserve a free inspection" : "Book Free Inspection",
  /** Inspection card on the offer cards. */
  card: pre ? "Reserve free inspection" : "Book free inspection",
  /** Quick form button (offer pages). */
  quickSubmit: pre ? `Reserve my free ${launchMonth} inspection` : "Get my free inspection",
  /** Full inspection form button. */
  fullSubmit: pre ? "Reserve my free inspection" : "Get my free inspection",
  /** Full inspection form date label. */
  dateLabel: pre ? `Preferred date (from ${LAUNCH.label})` : "Preferred date",
  /** Offer page quick-form card heading. */
  offerCard: pre ? `Reserve your free ${launchMonth} inspection` : "Get your free inspection",
  /** Offer page #book heading. */
  offerBook: pre ? "Reserve your free 25-point inspection" : "Get your free 25-point inspection",
  /** Inspection form headings (home #contact, service pages). */
  formTitle: pre ? "Reserve your free inspection" : "Book your free inspection",
  sectionTitle: pre ? "Reserve your free roof inspection" : "Schedule your free roof inspection",
  /** CTA band default title. */
  bandTitle: pre ? "Reserve your free 25-point roof inspection" : "Book your free 25-point roof inspection",
  /** "...and ___ a free inspection" in the quiz and its intro. */
  verb: pre ? "reserve" : "book",
  /** Quiz "we'll call you to..." tail. */
  quizNext: pre
    ? `reserve your free 25-point inspection for ${launchMonth}`
    : "book your free 25-point inspection",
  /** Rejuvenation callout: "___ a free inspection and we'll tell you...". */
  calloutVerb: pre ? "Reserve" : "Book",
  /** First step on the free-inspection page. */
  inspectionStep: pre
    ? {
        title: "Reserve in under 2 minutes",
        detail: `Fill out the form or call us. We call you to set a date from ${LAUNCH.label} and send a reminder before your appointment.`,
      }
    : { title: "Book in under 2 minutes", detail: "Pick a time online or call us. We confirm and send a reminder before your appointment." },
  /** Thank-you page, quick and inspection forms. */
  thanksTitle: pre ? "Your inspection request is in" : "You're on the schedule",
  thanksQuick: pre
    ? `We'll call you to set a date in ${launchMonth}. Questions in the meantime? Call (775) 303-1672.`
    : "We'll call you to book your free inspection and confirm a time that works. If you need us sooner, call (775) 303-1672.",
  thanksFull: pre
    ? `We'll call you to set a date in ${launchMonth}. Questions in the meantime? Call (775) 303-1672.`
    : "We'll call you to confirm your free inspection. If you need us sooner, call (775) 303-1672.",
  /** Screw-down quote CTA once the service is live (coming soon it is always the waitlist label). */
  quoteLive: pre
    ? "Lock In This Reno Estimate / Reserve Free Roof Inspection"
    : "Lock In This Reno Estimate / Schedule Free Roof Inspection",
} as const;
