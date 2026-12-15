/**
 * Google Ads landing page, variant B (/home-renovation-klang-valley): its words, in one place. The
 * only paid page since variant A (/renovation-contractor-klang-valley) was retired on 2 Dec 2026.
 *
 * B makes one promise and lets Rembayung, the work and a one-question-at-a-time form carry the rest.
 * The promise is the company's own process (config/process-steps.json): after a first discussion, a
 * paid design stage; the quotation from that developed design; and construction, managed by the same
 * company through to handover.
 * Every event and lead is tagged with the page (LANDING_B_VARIANT).
 *
 * The first discussion is free (confirmed 15 Dec 2026, docs/CONFIRMATIONS.md) and the ads offer it,
 * so the page says so on arrival and again at the form. Always "free first discussion", never a free
 * design or quotation: the design stage is paid, and the two are said together.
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

import type { IconName } from "@/components/landing/b/Icons";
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
  description: `ROUANG is a design-led construction company for homes and businesses in ${AREAS}. See your project designed and quoted before construction begins.`,
} as const;

/**
 * Message match: the ad group in the final URL (?ag=…) swaps the name of the service in the line
 * under the hero's title, and only that. Anything else, or nothing, gives the default. The line is
 * built here for each hero (AdMatch.tsx shows the one that applies).
 */
const SERVICES: { default: string; byAdGroup: Record<string, string> } = {
  default: "Home renovation",
  byAdGroup: { "full-home": "Full home renovation", "renovation-interior": "Renovation and interior works" },
};

export type MatchedLine = { default: string; byAdGroup: Record<string, string> };

/** One line per ad group, from a sentence about the service. */
export function matched(sentence: (service: string) => string): MatchedLine {
  return {
    default: sentence(SERVICES.default),
    byAdGroup: Object.fromEntries(Object.entries(SERVICES.byAdGroup).map(([k, v]) => [k, sentence(v)])),
  };
}

/**
 * 1. The hero (December 2026, the client's second brief): Rembayung first, as the page's title. A
 * question many visitors from Kuala Lumpur can answer with a picture in their head, then the answer,
 * then what ROUANG is for them. One button to the form and one to the work.
 *
 * Round 3 (15 Dec 2026): Rembayung is a restaurant, and ROUANG works for homes and businesses, so
 * the words under the title say so in the main site's own terms (the footer's and the services
 * page's "for homes and businesses", Pathways' "Restaurants and commercial spaces"), the caption calls
 * Rembayung a restaurant, and three sectors follow, the first matched to the ad. Nothing says ROUANG
 * built Rembayung: the line is about the company, the title about the interior.
 *
 * Only what the case study states: ROUANG designed the interior (content/projects/rembayung.md,
 * scope "Interior design"). Nothing says ROUANG built or fitted it out (the role "Design & Fit-Out"
 * awaits confirmation, docs/CONFIRMATIONS.md), and the restaurant's founder is not named: on a paid
 * page his name would read as an endorsement, which no one has given. Shown only while Rembayung is
 * visible here (a draft is not, in production); otherwise the hero is the green, with the promise as
 * its title.
 */
export const heroB = {
  lead: "Ever wondered who designed Rembayung’s interior?",
  /** Faded up a moment after the question (landing-b.css), at once with reduced motion. */
  follow: "We did.",
  /** What ROUANG is, as the main site puts it (app/manifest.ts, SiteFooter), with the areas. */
  line: `A design-led construction company for homes and businesses in ${AREAS_SHOWN}.`,
  /**
   * The promise, in the company's own order (process steps 2 to 5), not "before any work" (the
   * design stage is paid work) and not "priced". On a wide screen only: on a phone the page's next
   * sections say it.
   */
  more: "See your project designed and quoted before construction begins.",
  /** Who ROUANG works for, at a glance: the first is the ad's own service (?ag=), then the businesses. */
  sectors: [
    { icon: "home", label: matched((service) => service) },
    { icon: "dining", label: "Restaurants and cafés" },
    { icon: "store", label: "Commercial spaces" },
  ] satisfies { icon: IconName; label: MatchedLine | string }[] as { icon: IconName; label: MatchedLine | string }[],
  /**
   * The picture with the restaurant's name on its pavilion, so it is known at a glance: the case
   * study's hero, cropped clear of a stepladder and a carton at its right edge. Edge to edge on a
   * wide screen, with the words over its darker left side; on a phone a band at the top, the
   * pavilion in it, and the words under it.
   *
   * ridge: where the roof's ridge, its peak, stands across the photo (0 to 1). On a phone and an
   * upright tablet it is set exactly in the middle of the screen, whatever the screen's size (the
   * client, 15 Dec 2026: "Make the roof as the pinpoint"; landing-b.css, .lpb-hero-media).
   */
  picture: { project: "rembayung", photo: "rembayung-pavilion-hall-hero", focus: "62% 50%", ridge: 0.625, kind: "restaurant" },
  action: "Discuss your project",
  secondary: "See our work",
  /** Without Rembayung: the promise as the title, on the green. "One company", as the profile has it; not "one team", which no source confirms. */
  fallback: {
    lead: "See your project designed and quoted before construction begins.",
    follow: "Designed and built by one company.",
  },
};

/**
 * Three short facts about the company, under the hero's buttons. Each only while its fact stands: the
 * CIDB number (no grade, which is not known); the co-founder's experience as people.ts gives it
 * ("more than 13 years of experience in architectural design, project coordination and construction
 * delivery"), shortened without dropping its construction half, never "architect" (a protected
 * title) and not "architectural design", which on a sales page would read as a service ROUANG
 * offers; and what the first two steps cost: the first discussion nothing, the design stage a fee.
 */
export function trustLine(): string[] {
  return [
    studio.cidbRegistrationNo ? "CIDB-registered contractor" : null,
    founders.some((f) => f.name === "Zhafiri Zainol") ? "Co-founder with 13+ years in design, project coordination and construction" : null,
    "A free first discussion, then a paid design stage",
  ].filter((x): x is string => !!x);
}

/**
 * 2. What are you planning? The form's first question, straight after the hero, as four large
 * choices. A tap keeps the answer (the form opens at its next question whenever the visitor gets
 * there) and offers two ways on: the next question now, or the work first, opened at the project
 * nearest the answer. The answers and their order are config/enquiry.ts's (leadProjectTypes).
 */
export const planB = {
  lead: "What are you planning?",
  follow: "One tap starts your enquiry.",
  /** Under each answer: what it covers, in the visitor's terms, claiming nothing about past work. */
  notes: {
    "Full home renovation": "The whole house, reworked inside and out.",
    "Renovation and interior works": "Selected rooms, or the interiors throughout.",
    "New build": "A new house, from the first design.",
    // The main site's "Restaurants and commercial spaces" (Pathways), naming no other kind of business.
    "Restaurant or commercial space": "A restaurant, café or another business.",
    "Not sure yet": "Tell us what you have in mind.",
  } as Record<string, string>,
  /** Beside each answer; on a phone, the answer's tile is its icon and its name. */
  icons: {
    "Full home renovation": "home",
    "Renovation and interior works": "interior",
    "New build": "plan",
    "Restaurant or commercial space": "store",
    "Not sure yet": "talk",
  } as Record<string, IconName>,
  /** After a tap, in a polite live region: the answer, then this. */
  kept: "Kept as the first answer of your enquiry.",
  next: "Continue my enquiry",
  explore: "See our work first",
  /**
   * The project the work section opens at after each answer. Seri Wirani is a renovation and
   * extension of a whole house; Ampang's work is its interiors. For a new build, Kota Warisan: not a
   * new build itself (a refurbishment and extension), but a whole house designed room by room, which
   * is where a new build starts; the button says only "See our work first", never "similar".
   */
  showFirst: {
    "Full home renovation": "seri-wirani-bangi",
    "Renovation and interior works": "ampang",
    "New build": "kota-warisan-sepang",
    "Restaurant or commercial space": "rembayung",
    "Not sure yet": "ampang",
  } as Record<string, string>,
};

/**
 * 3. Work: four projects to explore without leaving the page, one at a time (tabs held at the top
 * of the screen while the visitor is in the section), each with what stands out in it, a strip of
 * its pictures and footage, a button to the form and one on to the next project. The homes first,
 * the finished one at their head; Rembayung last, the restaurant the hero began with. Every picture
 * goes through projectImage() or the project's own loops, so a project that is not visible here (a
 * draft in production) takes its tab with it. Renders always carry "Design proposal" on the picture;
 * footage is always real.
 *
 * The points are the case studies' own (materials, concept, challenges, standfirsts), shortened;
 * nothing here is new.
 */
export type SlidePick = { photo: string; focus?: string; room: string } | { loop: number; room: string };

export type WorkPick = {
  project: string;
  /** On the panel, after the place and the role: where the project stands. */
  status: string;
  /** Under the name on the tab, where it differs from the status. */
  note?: string;
  /** The project's scope (what the case study confirms) in place of its role, where the role is unconfirmed. */
  scopeOnly?: boolean;
  /** On a phone, in place of the standfirst: its first sentence, or the case study's own facts in one line. */
  tagline: string;
  /** On a phone each point is its icon and its title; the sentence shows from a tablet up. */
  points: { title: string; body: string; icon: IconName }[];
  slides: SlidePick[];
  /** The project's full film (its `reel`), played in the panel on request. */
  reel?: boolean;
};

export const workB = {
  lead: "Explore our work.",
  follow: "From the first drawing to the finished room.",
  /** The tabs' name, for a screen reader. */
  tabsLabel: "Projects",
  action: "Discuss a project like this",
  /** "Next: Seri Wirani". */
  next: "Next",
  projects: [
    {
      project: "ampang",
      status: "Completed",
      tagline: "A white house drawn in black.",
      points: [
        { title: "Arches throughout.", icon: "arch", body: "Arched, black-framed doors and openings, from the front door to the dressing room." },
        { title: "Black, brass and marble.", icon: "marble", body: "Black joinery with turned brass handles, a black and white marble inlay in the foyer, veined marble in the kitchen." },
        { title: "A walk-in wardrobe.", icon: "hanger", body: "A fluted, lit island under a crystal chandelier, and a red velvet seat in an arched recess." },
      ],
      slides: [
        { photo: "ampang-8070", room: "Kitchen" },
        { loop: 0, room: "Living room" },
        { photo: "ampang-8040", room: "Dining room" },
        { photo: "ampang-powder-room", room: "Powder room" },
        { loop: 1, room: "Walk-in wardrobe" },
        { photo: "ampang-8449", room: "Master bedroom" },
        { loop: 2, room: "Dressing alcove" },
        { photo: "ampang-8525", room: "Master bathroom" },
        { photo: "ampang-arched-doors", room: "Arched doors" },
        { photo: "ampang-velvet-seat", room: "Velvet seat" },
        { photo: "ampang-7679", room: "Facade" },
      ],
      reel: true,
    },
    {
      project: "seri-wirani-bangi",
      status: "Under construction",
      tagline: "A restrained transformation, not a total reinvention.",
      points: [
        { title: "Privacy, with daylight.", icon: "glassBlock", body: "A recessed glass-block feature in warm timber lets filtered light into the street front." },
        { title: "An extension that fits.", icon: "extension", body: "New canopies, openings and screens only at selected points, so the pitched roof stays legible." },
        { title: "Shade from the sun.", icon: "sun", body: "Deep overhangs, slatted screens and planted edges shade the walls." },
      ],
      slides: [
        { photo: "seri-wirani-ext-02", room: "From the street corner" },
        { loop: 1, room: "On site: the extension’s structure" },
        { photo: "seri-wirani-int-07", room: "Dining room" },
        { photo: "seri-wirani-int-10", room: "Living room and stair" },
        { loop: 0, room: "On site: new openings" },
        { photo: "seri-wirani-ext-07", room: "Glass-block screen" },
        { photo: "seri-wirani-ext-06", room: "Garden side" },
        { loop: 2, room: "On site: inside, during the works" },
        { photo: "seri-wirani-int-11", room: "Kitchen" },
      ],
    },
    {
      project: "kota-warisan-sepang",
      status: "Design proposal",
      tagline: "Timeless details that make room for everyday family life.",
      points: [
        // "{n}" is the number of visualisations the case study holds.
        { title: "Every room, visualised.", icon: "picture", body: "The house inside and out in {n} visualisations, room by room." },
        { title: "White walls and arches.", icon: "arch", body: "Mouldings and arches give the pale rooms their structure, with fine black frames at doors and windows." },
        { title: "Timber and pale stone.", icon: "timber", body: "Timber floors through the shared rooms and the master suite; pale stone on the kitchen backsplash and island." },
      ],
      slides: [
        { photo: "kota-warisan-front", room: "The front of the house" },
        { photo: "kota-warisan-living-03", room: "Living room" },
        { photo: "kota-warisan-dining-02", room: "Dining room" },
        { photo: "kota-warisan-kitchen-02", room: "Kitchen" },
        { photo: "kota-warisan-family-hall-01", room: "Family hall" },
        { photo: "kota-warisan-master-bedroom-02", room: "Master bedroom" },
        { photo: "kota-warisan-wardrobe-02", room: "Wardrobe" },
        { photo: "kota-warisan-master-bathroom-03", room: "Master bathroom" },
        { photo: "kota-warisan-corridor-01", room: "Corridor" },
      ],
    },
    {
      // The restaurant the hero begins with. Its scope, not its role ("Design & Fit-Out", unconfirmed).
      project: "rembayung",
      status: "Opened January 2026",
      note: "Restaurant",
      scopeOnly: true,
      tagline: "A restaurant in Kampung Baru. ROUANG designed the interior.",
      points: [
        { title: "One hall, many rooms.", icon: "screens", body: "Slatted timber screens, open frames and booths divide one tall hall into smaller dining rooms and bays." },
        { title: "Batik throughout.", icon: "batik", body: "Laid over timber frames overhead, set into the screens and folded on open shelves." },
        { title: "Timber, rattan and terracotta.", icon: "pendant", body: "Timber, cane and bentwood furniture and woven rattan pendants, over terracotta tiles and polished concrete." },
      ],
      slides: [
        { photo: "rembayung-long-hall", room: "The long hall" },
        { loop: 1, room: "The planted banquette" },
        { photo: "rembayung-a-frame-ceiling", room: "The timber-lined roof" },
        { loop: 0, room: "Rattan, timber and batik" },
        { photo: "rembayung-batik-shelves", room: "Batik on open shelves" },
        { photo: "rembayung-screen-frames", room: "Screens and pendants" },
        { photo: "rembayung-upper-dining", room: "Upstairs dining" },
        { loop: 2, room: "The glazed gable at night" },
        { photo: "rembayung-batik-frame", room: "Batik overhead" },
      ],
    },
  ] satisfies WorkPick[] as WorkPick[],
};

/**
 * 4. How a project runs: the idea the page is built on (the quotation follows a developed design),
 * the company's own stages, and the two founders. The three points are the company's own stages, so
 * the page tells them once, here, with the profile's six steps under them in small print.
 *
 * Nothing here promises a cost: the visitor sees the quotation for the design before construction
 * starts, not a price that cannot change. The contrast is put as a condition ("a quotation made from
 * a rough sketch…"), not as a claim about what other firms usually do, which no source supports; and
 * nothing says a client who pays for the design is then free not to build, which is not confirmed.
 * No testimonials: none has been supplied with the client's consent (docs/CONFIRMATIONS.md).
 */
export const howB = {
  lead: "A quotation from a design,",
  follow: "not a sketch.",
  /** The other way, as a condition and naming no one: the section's lead, under its title. */
  usual: "A quotation made from a rough sketch leaves the design to be settled as the works go on.",
  /** For a screen reader: names the three points. */
  pointsLabel: "How a project runs with ROUANG",
  // Process steps 2 to 6 (config/process-steps.json). On a phone each is its icon, its title and the
  // short line; the sentence shows from a tablet up.
  points: [
    // The profile's words (process step 3: the concept developed into a full design), not a list
    // of what the design covers, which no source gives.
    { title: "Design first.", icon: "design", body: "Your project is designed in a paid design stage and developed with you into a full design before anything is built.", short: "Developed with you in a paid design stage." },
    { title: "A quotation from that design.", icon: "quotation", body: "You see what will be built, and its quotation, before construction starts.", short: "See the design and its quotation first." },
    { title: "One company sees it through.", icon: "keys", body: "ROUANG manages the construction of your design, through to handover.", short: "Construction managed through to handover." },
  ] satisfies { title: string; icon: IconName; body: string; short: string }[] as { title: string; icon: IconName; body: string; short: string }[],
  sixSteps: "In six steps:",
  /**
   * The founders, as people.ts gives them: the role, and one line condensed from the biography
   * without adding to it (Zhafiri's without "architectural design", as in the hero's facts).
   */
  founders: {
    title: "The people behind ROUANG.",
    lines: {
      "Zhafiri Zainol": "More than 13 years in design, project coordination and construction delivery.",
      "Shaidee Hafizi Khalid": "Experience across design and construction, business development and client management.",
    } as Record<string, string>,
  },
  action: "Discuss your project",
} as const;

/** 6. The enquiry: one question per screen, the page's last section. */
export const enquiryB = {
  lead: "Tell us about your project.",
  follow: "Six quick questions.",
  intro: "We’ll reply to arrange your free first discussion.",
  /**
   * How the form sends. "whatsapp" (December 2026, the client's instruction, for now): the last
   * button opens WhatsApp with every answer written into the message, to the studio's number
   * (studio.ts), and, where ROUANG's lead sheet is connected (lib/enquiry/sheet.ts), adds the same
   * answers to it. "server": the enquiry is stored and notified (lib/enquiry/action.ts). Without a
   * WhatsApp number the form falls back to the server.
   */
  sendBy: "whatsapp" as "whatsapp" | "server",
  /** The form's WhatsApp hand-off (StepForm, WhatsAppSend). */
  whatsappSend: {
    action: "Send on WhatsApp",
    greeting: "Hello ROUANG, I’d like to discuss my project.",
    labels: {
      projectType: "Project",
      budget: "Budget",
      timeline: "Start",
      propertyType: "Property",
      location: "Area",
      name: "Name",
      phone: "Phone",
      email: "Email",
      details: "Notes",
    },
    /** Under the button while no lead sheet is connected: the answers go nowhere but WhatsApp. */
    privacy: {
      en: "Your answers open in WhatsApp as a message to ROUANG. Nothing is sent until you press send there.",
      ms: "Jawapan anda dibuka dalam WhatsApp sebagai mesej kepada ROUANG. Tiada apa-apa dihantar sehingga anda menekan butang hantar di sana.",
    },
    /** Under the button once it is (docs/LEAD-SHEET.md): pressing it also records the answers. */
    privacyRecorded: {
      en: "When you press the button, your answers are saved in ROUANG’s enquiry records and open in WhatsApp as a message to us.",
      ms: "Apabila anda menekan butang ini, jawapan anda disimpan dalam rekod pertanyaan ROUANG dan dibuka dalam WhatsApp sebagai mesej kepada kami.",
    },
    done: {
      title: "Your message is ready in WhatsApp.",
      body: "Press send in WhatsApp and we’ll reply there to arrange your free first discussion. If WhatsApp did not open, open it here.",
      again: "Open WhatsApp",
      edit: "Change my answers",
    },
  },
  /** Beside the form, once the number is confirmed (studio.ts): counted as whatsapp_click. */
  whatsapp: "Rather write it yourself? Message us on WhatsApp.",
  whatsappAction: "Message us on WhatsApp",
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
    note: "The first discussion is free. Our design stage is paid, and agreed with you before any design work starts.",
  },
} as const;
export type QuestionsCopy = typeof questionsCopy;

/** 5. Four short answers just before the form (the areas answer only while studio.ts confirms them). */
export const faqB = {
  title: "Before you enquire",
  items: [
    {
      q: "What does ROUANG do?",
      a: "ROUANG is a design-led construction company. Design, planning, project management and construction are one coordinated process, from the first discussion to handover.",
      confirmed: true,
    },
    {
      q: "Which areas do you cover?",
      a: `Mainly ${AREAS_SHOWN}. If your project is further afield, tell us where: we consider projects elsewhere case by case.`,
      confirmed: landingAreasConfirmed(),
    },
    {
      q: "Is the design stage paid?",
      a: "Yes, but the first discussion is free. If you’d like to go ahead, you appoint ROUANG for a paid design engagement, agreed before any design work starts.",
      confirmed: true,
    },
    {
      q: "How does the quotation work?",
      a: "It follows the design. Once the design is developed, we prepare a project proposal and a quotation for the works based on it.",
      confirmed: true,
    },
  ] satisfies Line<{ q: string; a: string }>[],
};

