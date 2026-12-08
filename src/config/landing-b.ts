/**
 * Google Ads landing page, variant B (/home-renovation-klang-valley): its words, in one place. The
 * only paid page since variant A (/renovation-contractor-klang-valley) was retired on 2 Dec 2026.
 *
 * B makes one promise and lets the film, the work and a one-question-at-a-time form carry the rest.
 * The promise is the company's own process (config/process-steps.json): after a first discussion, a
 * paid design stage; the quotation from that developed design; and construction, managed by the same
 * company through to handover.
 * Every event and lead is tagged with the page (LANDING_B_VARIANT).
 *
 * The rules: nothing here claims a CIDB grade, years in business, structural works, warranties,
 * durations, prices or awards, nor a fixed price or "no surprises"; nothing calls ROUANG or its
 * people interior designers or architects; renders are always "Design proposal". A line that
 * depends on something unconfirmed carries `confirmed: false` and shows only in previews
 * (landingLines(), config/landing.ts). In production the page is served only while
 * landingFactsConfirmed() holds (config/landing.ts).
 *
 * Plain data and server-side helpers: client components get what they need as props.
 */

import type { LandingVariant } from "./enquiry";
import { LANDING_AREAS, landingAreasConfirmed, type Line } from "./landing";
import { founders } from "./people";
import { studio } from "./studio";

/** The tag on every event and every stored lead from this page. ("google" was retired variant A's.) */
export const LANDING_B_VARIANT = "google-b" as const;
export type LandingBVariant = typeof LANDING_B_VARIANT;
/** Any paid page's tag. */
export type AnyLandingVariant = LandingVariant | LandingBVariant;

const AREAS = LANDING_AREAS.join(" and ");
/** The same, for the page itself: "Kuala Lumpur" never breaks across two lines. (Plain in the meta.) */
const AREAS_SHOWN = AREAS.replace("Kuala Lumpur", "Kuala\u00a0Lumpur");

export const landingBMeta = {
  path: "/home-renovation-klang-valley",
  title: `Home renovation in ${AREAS} · ROUANG`,
  description: `See your home designed and quoted before construction begins. ROUANG designs your renovation in a paid design stage, quotes for the works from that design and builds it, in ${AREAS}.`,
} as const;

/**
 * Message match: the ad group in the final URL (?ag=…) swaps the eyebrow, and only the eyebrow.
 * Anything else, or nothing, gives the default.
 */
export const eyebrows = {
  default: `Home renovation in ${AREAS_SHOWN}`,
  byAdGroup: {
    "full-home": `Full home renovation in ${AREAS_SHOWN}`,
    "renovation-interior": `Renovation and interior works in ${AREAS_SHOWN}`,
  } as Record<string, string>,
};

export const heroB = {
  /**
   * The promise, in the company's own order (process steps 2 to 5): the design, then the quotation
   * for the works, then construction. Not "before any work" (the design stage is paid work) and not
   * "priced" (a quotation, not a price that cannot change).
   */
  lead: "See your home designed and quoted before construction begins.",
  /** One company, as the profile has it ("design and construction together"); not "one team", which no source confirms. */
  follow: "Designed and built by one company.",
  /** The form's first question, asked in the hero: one tap answers it and opens the form at the next. */
  question: "What are you planning?",
  /** The film is Ampang's, shown only while that project is visible here (getProjects()). */
  filmProject: "ampang",
};

/**
 * Three short facts about the company: under the hero's buttons on a wide screen, and in a slim
 * strip directly under the hero on a phone. Each part only while its fact stands: the CIDB number
 * (no grade, which is not known); the co-founder's experience as people.ts gives it ("more than 13
 * years of experience in architectural design, project coordination and construction delivery"),
 * shortened without dropping its construction half, never "architect" (a protected title) and not
 * "architectural design", which on a sales page would read as a service ROUANG offers; and the paid
 * design stage (process step 2, after the first discussion), said here because a visitor who
 * answers in the hero goes straight to the form, past every other mention of it. The areas are the
 * eyebrow's.
 */
export function trustLine(): string[] {
  return [
    studio.cidbRegistrationNo ? "CIDB-registered contractor" : null,
    founders.some((f) => f.name === "Zhafiri Zainol") ? "Co-founder with 13+ years in design, project coordination and construction" : null,
    "A paid design stage before the quotation",
  ].filter((x): x is string => !!x);
}

/**
 * 01. The idea the page is built on, and how a project runs: the quotation follows a developed
 * design. The three points are the company's own stages, so the page tells them once, here, with
 * the profile's six steps under them in small print.
 *
 * Nothing here promises a cost: the visitor sees the quotation for the design before construction
 * starts, not a price that cannot change. The contrast is put as a condition ("a quotation made from
 * a rough sketch…"), not as a claim about what other firms usually do, which no source supports; and
 * nothing says a client who pays for the design is then free not to build, which is not confirmed.
 */
export const difference = {
  label: "The difference",
  lead: "A quotation from a design,",
  follow: "not a sketch.",
  /** The other way, as a condition and naming no one: the section's lead, under its title. */
  usual: "A quotation made from a rough sketch leaves the design to be settled as the works go on.",
  ours: {
    label: "With ROUANG",
    // Process steps 2 to 6 (config/process-steps.json).
    points: [
      // The profile's words (process step 3: the concept developed into a full design), not a list
      // of what the design covers, which no source gives.
      { title: "Design first.", body: "Your home is designed in a paid design stage and developed with you into a full design before anything is built." },
      { title: "A quotation from that design.", body: "You see what will be built, and its quotation, before construction starts." },
      { title: "One company sees it through.", body: "ROUANG manages the construction of your design, through to handover." },
    ],
  },
  sixSteps: "In six steps:",
} as const;

/**
 * 02. Work: a swipeable strip of ROUANG's homes, in this order. Ampang's real photographs and
 * footage first (its role, interior design, on every caption, with what the frame shows), then the
 * two design proposals, each picture labelled "Design proposal". It opens on the arched doors, the
 * house's signature and its sharpest picture, with a loop second, so the first swipe brings movement.
 * Every picture goes through projectImage() or the project's own loops, so a project that is not
 * visible here (a draft in production) takes its slides with it.
 */
export type SlidePick = { project: string; photo: string; focus?: string; room?: string } | { project: string; loop: number; room?: string };

export const workB = {
  label: "Work",
  lead: "Homes we have worked on.",
  /** The one-line subtitle, true to what the strip holds. */
  follow: (real: boolean, proposals: boolean) =>
    real && proposals ? "Finished rooms and design proposals." : proposals ? "Design proposals." : "Finished rooms.",
  slides: ([
    { project: "ampang", photo: "ampang-arched-doors", room: "Arched doors" },
    { project: "ampang", loop: 0, room: "Living room" },
    { project: "ampang", loop: 1, room: "Walk-in wardrobe" },
    { project: "ampang", photo: "ampang-powder-room", room: "Powder room" },
    { project: "ampang", loop: 2, room: "Dressing alcove" },
    { project: "ampang", photo: "ampang-velvet-seat", room: "Velvet seat" },
    { project: "seri-wirani-bangi", photo: "seri-wirani-kitchen", focus: "55% 50%" },
    { project: "seri-wirani-bangi", photo: "seri-wirani-dining-kitchen", focus: "50% 50%" },
    { project: "kota-warisan-sepang", photo: "kota-warisan-guest-room", focus: "46% 50%" },
    { project: "kota-warisan-sepang", photo: "kota-warisan-guest-dressing", focus: "50% 50%" },
  ] satisfies SlidePick[]) as SlidePick[],
};

/** 03. The enquiry: one question per screen. */
export const enquiryB = {
  label: "Enquiry",
  lead: "Tell us about your home.",
  follow: "Six quick questions.",
  intro: "We’ll reply to arrange a first conversation.",
} as const;

/** The form's questions, in order. The answers and their lists are config/enquiry.ts's. */
export const questionsCopy = {
  projectType: { legend: "What are you planning?" },
  budget: { legend: "What is the budget for the whole project?", hint: "A rough range is enough." },
  timeline: { legend: "When would you like to start?" },
  propertyType: { legend: "What type of property is it?" },
  location: { legend: "Where is the property?", label: "Area", hint: "For example Shah\u00a0Alam" },
  contact: {
    legend: "How can we reach you?",
    /** Said once more just before sending (process step 2), so no one enquires expecting a free design. */
    note: "Good to know: our design stage is a paid engagement, agreed with you before any design work starts.",
  },
} as const;
export type QuestionsCopy = typeof questionsCopy;

/** 04. Four short answers before the visitor enquires (the areas answer only while studio.ts confirms them). */
export const faqB = {
  label: "Questions",
  title: "Before you enquire",
  items: [
    {
      q: "What does ROUANG do?",
      a: "ROUANG is a design-led construction company. Design, planning, project management and construction are one coordinated process, from the first discussion to handover.",
      confirmed: true,
    },
    {
      q: "Which areas do you cover?",
      a: `Mainly homes in ${AREAS_SHOWN}. If your home is further afield, tell us where: we consider projects elsewhere case by case.`,
      confirmed: landingAreasConfirmed(),
    },
    {
      q: "Is the design stage paid?",
      a: "Yes. After a first discussion, you appoint ROUANG for a paid design engagement, agreed before any design work starts.",
      confirmed: true,
    },
    {
      q: "How does the quotation work?",
      a: "It follows the design. Once the design is developed, we prepare a project proposal and a quotation for the works based on it.",
      confirmed: true,
    },
  ] satisfies Line<{ q: string; a: string }>[],
};

export const closeB = {
  lead: "Ready to see your home designed?",
  follow: "Start with one question.",
  action: "Discuss your project",
} as const;
