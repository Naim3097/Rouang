/**
 * The paid landing page, variant B: its words, in one place, in English (this file) and Malay
 * (landing-b-ms.ts). The page itself is components/landing/b/LandingPage.tsx, served in English at
 * /home-renovation-klang-valley and in Malay at /renovasi-klang-valley (lib/landing/routes.ts), each
 * with a link to the other.
 *
 * 22 Dec 2026 (the agency's review of the first four days of ads, approved by the user): Malay first
 * for the ads, the first screen matched to the ad (a finished home for home ads; Rembayung for shop
 * and restaurant ads, ?ag=commercial or ?ag=kedai), the two buttons ("Free consultation", "WhatsApp
 * us") on the first screen, a three-screen form, the paid design stage said once near the form as
 * what the visitor gets, and a line on timing ahead of Raya.
 *
 * The first consultation is free (confirmed 15 Dec 2026, docs/CONFIRMATIONS.md), so the page says so
 * on arrival and again at the form. Never a free design or quotation: the design stage is paid.
 *
 * The rules: nothing here claims a CIDB grade, years in business, structural works, warranties,
 * durations, prices or awards, nor a fixed price or "no surprises"; nothing says a client who pays for
 * the design is then free not to build (not confirmed); nothing calls ROUANG or its people interior
 * designers or architects; renders are always "Design proposal". A line that depends on something
 * unconfirmed carries `confirmed: false` and shows only in previews (landingLines(),
 * config/landing.ts). In production the page is served only while landingFactsConfirmed() holds.
 *
 * Plain data and server-side helpers: client components get what they need as props.
 */

import type { IconName } from "@/components/landing/b/Icons";
import { LANDING_CHROME, LANDING_LANG_PATHS, type LandingLang } from "@/lib/landing/routes";
import type { LandingVariant } from "./enquiry";
import { LANDING_AREAS, landingAreasConfirmed, type Line } from "./landing";
import { ms } from "./landing-b-ms";
import { founders } from "./people";
import { studio } from "./studio";

export type { LandingLang } from "@/lib/landing/routes";

/** The tag on every event and every stored lead from this page, in either language. ("google" was retired variant A's.) */
export const LANDING_B_VARIANT = "google-b" as const;
export type LandingBVariant = typeof LANDING_B_VARIANT;
/** Any paid page's tag. */
export type AnyLandingVariant = LandingVariant | LandingBVariant;

const AREAS = LANDING_AREAS.join(" and ");
/** The same, for the page itself: "Kuala Lumpur" never breaks across two lines. (Plain in the meta.) */
const AREAS_SHOWN = AREAS.replace("Kuala Lumpur", "Kuala\u00a0Lumpur");

/**
 * The hero's two pictures, one per face (the copy's hero.faces). `ridge`: where the picture's centre
 * of interest stands across the photo (0 to 1), set in the middle of a phone's screen
 * (landing-b.css, .lpb-hero-media): the arch around Ampang's kitchen; Rembayung's roof ridge (the
 * client, 15 Dec 2026: "Make the roof as the pinpoint").
 */
export const HERO_PICTURES = {
  /** Ampang, completed: through the black arch to the kitchen. The default face, for home ads. */
  home: { project: "ampang", photo: "ampang-8070", focus: "50% 58%", ridge: 0.485 },
  /** Rembayung's pavilion with the restaurant's name, cropped clear of a stepladder and a carton at its right edge. */
  commercial: { project: "rembayung", photo: "rembayung-pavilion-hall-hero", focus: "62% 50%", ridge: 0.625 },
} as const;
export type HeroFace = keyof typeof HERO_PICTURES;

/**
 * The work: four projects, in this order, each with its pictures and footage. The words for each
 * (status, points, captions) are the copy's work.projects, by slug, in the same order as `slides`.
 * Every picture goes through projectImage() or the project's own loops, so a project that is not
 * visible here (a draft in production) takes its tab with it. Renders always carry "Design proposal"
 * on the picture; footage is always real.
 */
export type SlidePick = { photo: string; focus?: string } | { loop: number };

export const WORK_PICKS: { project: string; scopeOnly?: boolean; reel?: boolean; icons: IconName[]; slides: SlidePick[] }[] = [
  {
    project: "ampang",
    icons: ["arch", "marble", "hanger"],
    slides: [
      { photo: "ampang-8070" },
      { loop: 0 },
      { photo: "ampang-8040" },
      { photo: "ampang-powder-room" },
      { loop: 1 },
      { photo: "ampang-8449" },
      { loop: 2 },
      { photo: "ampang-8525" },
      { photo: "ampang-arched-doors" },
      { photo: "ampang-velvet-seat" },
      { photo: "ampang-7679" },
    ],
    reel: true,
  },
  {
    project: "seri-wirani-bangi",
    icons: ["glassBlock", "extension", "sun"],
    slides: [
      { photo: "seri-wirani-ext-02" },
      { loop: 1 },
      { photo: "seri-wirani-int-07" },
      { photo: "seri-wirani-int-10" },
      { loop: 0 },
      { photo: "seri-wirani-ext-07" },
      { photo: "seri-wirani-ext-06" },
      { loop: 2 },
      { photo: "seri-wirani-int-11" },
    ],
  },
  {
    project: "kota-warisan-sepang",
    icons: ["picture", "arch", "timber"],
    slides: [
      { photo: "kota-warisan-front" },
      { photo: "kota-warisan-living-03" },
      { photo: "kota-warisan-dining-02" },
      { photo: "kota-warisan-kitchen-02" },
      { photo: "kota-warisan-family-hall-01" },
      { photo: "kota-warisan-master-bedroom-02" },
      { photo: "kota-warisan-wardrobe-02" },
      { photo: "kota-warisan-master-bathroom-03" },
      { photo: "kota-warisan-corridor-01" },
    ],
  },
  {
    // The restaurant. Its scope, not its role ("Design & Fit-Out", unconfirmed).
    project: "rembayung",
    scopeOnly: true,
    icons: ["screens", "batik", "pendant"],
    slides: [
      { photo: "rembayung-long-hall" },
      { loop: 1 },
      { photo: "rembayung-a-frame-ceiling" },
      { loop: 0 },
      { photo: "rembayung-batik-shelves" },
      { photo: "rembayung-screen-frames" },
      { photo: "rembayung-upper-dining" },
      { loop: 2 },
      { photo: "rembayung-batik-frame" },
    ],
  },
];

/**
 * The project the work section opens at after each answer to "What are you planning?". Seri Wirani
 * is a renovation and extension of a whole house; Ampang's work is its interiors. For a new build,
 * Kota Warisan: a whole house designed room by room, which is where a new build starts; the button
 * says only "See our work first", never "similar".
 */
export const SHOW_FIRST: Record<string, string> = {
  "Full home renovation": "seri-wirani-bangi",
  "Renovation and interior works": "ampang",
  "New build": "kota-warisan-sepang",
  "Restaurant or commercial space": "rembayung",
  "Not sure yet": "ampang",
};

/** Beside each answer to "What are you planning?"; on a phone, the answer's tile is its icon and its name. */
export const PLAN_ICONS: Record<string, IconName> = {
  "Full home renovation": "home",
  "Renovation and interior works": "interior",
  "New build": "plan",
  "Restaurant or commercial space": "store",
  "Not sure yet": "talk",
};

/** One project's words in the work section. `rooms`: one caption per slide, in WORK_PICKS's order. */
type WorkText = {
  /** On the panel, after the place and the role: where the project stands. */
  status: string;
  /** Under the name on the tab, where it differs from the status. */
  note?: string;
  /** On a phone, in place of the case study's standfirst. */
  tagline: string;
  /** From a tablet up, in place of the case study's standfirst (which is in English). */
  lead?: string;
  /** "{n}": the number of visualisations the case study holds. */
  points: { title: string; body: string }[];
  rooms: string[];
};

/** The English page. landing-b-ms.ts has the same shape. */
export const en = {
  lang: "en" as LandingLang,
  meta: {
    title: `Home renovation in ${AREAS} · ROUANG`,
    description: `ROUANG is a design-led construction company for homes and businesses in ${AREAS}. See your project designed and quoted before construction begins.`,
  },
  /** Every button to the form: the hero's, the sticky bar's, the closing one, as the header's (lib/landing/routes.ts). */
  action: LANDING_CHROME.en.action,
  /** Every WhatsApp button's words, and the message it opens with. */
  whatsapp: { action: "WhatsApp us", greeting: "Hello ROUANG, I'd like to discuss a project.", opens: " (opens WhatsApp)", float: "Message ROUANG on WhatsApp (opens WhatsApp)" },

  /**
   * 1. The hero. Two faces, one shown (lib/landing/routes.ts, heroFace()): a home for the home ads,
   * the default; Rembayung for shop and restaurant ads. Each: the title in two parts, what ROUANG is,
   * then (from a tablet up) the promise, the two buttons and the facts. Captions are filled from the
   * project ({location}, {role}, {title}, {town}, {scope}).
   *
   * Rembayung: only what the case study states, that ROUANG designed the interior (scope "Interior
   * design"). Nothing says ROUANG built or fitted it out, and the restaurant's founder is not named.
   */
  hero: {
    faces: {
      home: {
        lead: "Renovating your home?",
        follow: "See it designed and quoted first.",
        line: `A design-led construction company for homes in ${AREAS_SHOWN}.`,
        more: "One company, from the first drawing to handover.",
        caption: "A home in {location}, completed · {role} by ROUANG",
        alt: null as string | null,
      },
      commercial: {
        lead: "Ever wondered who designed Rembayung’s interior?",
        follow: "We did.",
        line: `A design-led construction company for homes and businesses in ${AREAS_SHOWN}.`,
        more: "See your project designed and quoted before construction begins.",
        caption: "{title} restaurant, {town} · {scope} by ROUANG",
        alt: null as string | null,
      },
    },
    factsLabel: "About ROUANG",
    /** Without either picture: the promise as the title, on the green. */
    fallback: {
      lead: "See your project designed and quoted before construction begins.",
      follow: "Designed and built by one company.",
      line: `A design-led construction company for homes and businesses in ${AREAS_SHOWN}.`,
    },
  },

  /**
   * Two short facts under the hero's buttons, each only while its fact stands (trustLine()): the CIDB
   * registration (no grade, which is not known); the co-founder's experience as people.ts gives it,
   * never "architect" (a protected title) and not "architectural design".
   */
  trust: {
    cidb: "CIDB-registered contractor",
    founder: "Co-founder with 13+ years in design, project coordination and construction",
  },

  /** 2. What are you planning? The form's first question, straight after the hero, as five large choices. */
  plan: {
    lead: "What are you planning?",
    follow: "One tap starts your enquiry.",
    /**
     * Timing, ahead of Raya (10 March 2027): a reason to start talking now, with no duration promised.
     * Review after Raya.
     */
    when: "Planning to renovate after Raya? It’s worth starting the conversation now.",
    notes: {
      "Full home renovation": "The whole house, reworked inside and out.",
      "Renovation and interior works": "Selected rooms, or the interiors throughout.",
      "New build": "A new house, from the first design.",
      "Restaurant or commercial space": "A restaurant, café or another business.",
      "Not sure yet": "Tell us what you have in mind.",
    } as Record<string, string>,
    kept: "Kept as the first answer of your enquiry.",
    next: "Continue my enquiry",
    explore: "See our work first",
  },

  /** 3. Work: the projects' points are the case studies' own, shortened; nothing here is new. */
  work: {
    lead: "Explore our work.",
    follow: "From the first drawing to the finished room.",
    tabsLabel: "Projects",
    action: "Discuss a project like this",
    next: "Next",
    pictures: "{title}: pictures",
    proposal: "Design proposal",
    previous: "Previous pictures",
    more: "Next pictures",
    film: { play: "Play the film", loading: "Loading the film", label: "Film: {title}", sound: "with sound" },
    projects: {
      ampang: {
        status: "Completed",
        tagline: "A white house drawn in black.",
        points: [
          { title: "Arches throughout.", body: "Arched, black-framed doors and openings, from the front door to the dressing room." },
          { title: "Black, brass and marble.", body: "Black joinery with turned brass handles, a black and white marble inlay in the foyer, veined marble in the kitchen." },
          { title: "A walk-in wardrobe.", body: "A fluted, lit island under a crystal chandelier, and a red velvet seat in an arched recess." },
        ],
        rooms: ["Kitchen", "Living room", "Dining room", "Powder room", "Walk-in wardrobe", "Master bedroom", "Dressing alcove", "Master bathroom", "Arched doors", "Velvet seat", "Facade"],
      },
      "seri-wirani-bangi": {
        status: "Under construction",
        tagline: "A restrained transformation, not a total reinvention.",
        points: [
          { title: "Privacy, with daylight.", body: "A recessed glass-block feature in warm timber lets filtered light into the street front." },
          { title: "An extension that fits.", body: "New canopies, openings and screens only at selected points, so the pitched roof stays legible." },
          { title: "Shade from the sun.", body: "Deep overhangs, slatted screens and planted edges shade the walls." },
        ],
        rooms: [
          "From the street corner",
          "On site: the extension’s structure",
          "Dining room",
          "Living room and stair",
          "On site: new openings",
          "Glass-block screen",
          "Garden side",
          "On site: inside, during the works",
          "Kitchen",
        ],
      },
      "kota-warisan-sepang": {
        status: "Design proposal",
        tagline: "Timeless details that make room for everyday family life.",
        points: [
          { title: "Every room, visualised.", body: "The house inside and out in {n} visualisations, room by room." },
          { title: "White walls and arches.", body: "Mouldings and arches give the pale rooms their structure, with fine black frames at doors and windows." },
          { title: "Timber and pale stone.", body: "Timber floors through the shared rooms and the master suite; pale stone on the kitchen backsplash and island." },
        ],
        rooms: ["The front of the house", "Living room", "Dining room", "Kitchen", "Family hall", "Master bedroom", "Wardrobe", "Master bathroom", "Corridor"],
      },
      rembayung: {
        status: "Opened January 2026",
        note: "Restaurant",
        tagline: "A restaurant in Kampung Baru. ROUANG designed the interior.",
        points: [
          { title: "One hall, many rooms.", body: "Slatted timber screens, open frames and booths divide one tall hall into smaller dining rooms and bays." },
          { title: "Batik throughout.", body: "Laid over timber frames overhead, set into the screens and folded on open shelves." },
          { title: "Timber, rattan and terracotta.", body: "Timber, cane and bentwood furniture and woven rattan pendants, over terracotta tiles and polished concrete." },
        ],
        rooms: [
          "The long hall",
          "The planted banquette",
          "The timber-lined roof",
          "Rattan, timber and batik",
          "Batik on open shelves",
          "Screens and pendants",
          "Upstairs dining",
          "The glazed gable at night",
          "Batik overhead",
        ],
      },
    } as Record<string, WorkText>,
  },

  /**
   * 4. How a project runs: the quotation follows a developed design, the company's own stages, and
   * the two founders. Nothing here promises a cost, and the contrast is put as a condition, not as a
   * claim about what other firms usually do. No testimonials: none has been supplied with consent.
   */
  how: {
    lead: "A quotation from a design,",
    follow: "not a sketch.",
    usual: "A quotation made from a rough sketch leaves the design to be settled as the works go on.",
    pointsLabel: "How a project runs with ROUANG",
    points: [
      { title: "Design first.", icon: "design" as IconName, body: "Your project is developed with you into a full design before anything is built.", short: "Developed with you into a full design." },
      { title: "A quotation from that design.", icon: "quotation" as IconName, body: "You see what will be built, and its quotation, before construction starts.", short: "See the design and its quotation first." },
      { title: "One company sees it through.", icon: "keys" as IconName, body: "ROUANG manages the construction of your design, through to handover.", short: "Construction managed through to handover." },
    ],
    /** The six steps' titles are in English (config/process-steps.json): on the English page only. */
    sixSteps: "In six steps:" as string | null,
    founders: {
      title: "The people behind ROUANG.",
      lines: {
        "Zhafiri Zainol": "More than 13 years in design, project coordination and construction delivery.",
        "Shaidee Hafizi Khalid": "Experience across design and construction, business development and client management.",
      } as Record<string, string>,
    },
  },

  /** 5. Four short answers just before the form (the areas answer only while studio.ts confirms them). */
  faq: {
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
        a: "Yes, but the first consultation is free. If you’d like to go ahead, you appoint ROUANG for a paid design engagement, agreed before any design work starts.",
        confirmed: true,
      },
      {
        q: "How does the quotation work?",
        a: "It follows the design. Once the design is developed, we prepare a project proposal and a quotation for the works based on it.",
        confirmed: true,
      },
    ] satisfies Line<{ q: string; a: string }>[] as Line<{ q: string; a: string }>[],
  },

  /** 6. The enquiry: three screens, the page's last section. */
  enquiry: {
    lead: "Tell us about your project.",
    follow: "Three quick questions.",
    intro: "We’ll reply to arrange your free consultation.",
    /**
     * How the form sends. "whatsapp" (December 2026, the client's instruction, for now): the last
     * button opens WhatsApp with every answer written into the message, and, where ROUANG's lead sheet
     * is connected (lib/enquiry/sheet.ts), adds the same answers to it. "server": the enquiry is stored
     * and notified (lib/enquiry/action.ts).
     */
    sendBy: "whatsapp" as "whatsapp" | "server",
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
      /** Under the button while no lead sheet is connected: the answers go nowhere but WhatsApp. Formal, in both languages. */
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
        body: "Press send in WhatsApp and we’ll reply there to arrange your free consultation. If WhatsApp did not open, open it here.",
        again: "Open WhatsApp",
        edit: "Change my answers",
      },
    },
    /** Beside the form: counted as whatsapp_click. */
    whatsappLine: "Rather write it yourself? Message us on WhatsApp.",
  },

  /** The form's three screens. The answers and their lists are config/enquiry.ts's. */
  questions: {
    projectType: { legend: "What are you planning?" },
    budgetTiming: {
      legend: "Your budget and timing",
      budget: "Budget for the whole project",
      budgetHint: "A rough range is enough.",
      timeline: "When would you like to start?",
    },
    contact: {
      legend: "Where is it, and how can we reach you?",
      location: "Area of the property",
      locationHint: "For example Shah\u00a0Alam",
      name: "Your name",
      phone: "Phone or WhatsApp",
      phoneHint: "So we can call or message you back",
      /**
       * The paid design stage, said once, just before sending, as what the visitor gets: the design
       * and its quotation before construction (process steps 3 to 5). Not "before you commit".
       */
      note: "The first consultation is free. After it, our paid design stage gives you a full design and its quotation, before any construction starts.",
    },
  },

  /** The form's own words. `options`: how an answer is shown, where it differs from the value stored. */
  form: {
    progress: "{n} of {total}",
    question: "Question {n} of {total}: ",
    back: "Back",
    next: "Next",
    told: "What you told us",
    check: "Please check the answers marked below.",
    send: "Send enquiry",
    sending: "Sending…",
    thanks: { title: "Thank you.", follow: "Your enquiry is with ROUANG.", body: "We’ll reply using the details you gave, to arrange your free consultation." },
    privacyServer: {
      en: "We use these details to reply to your enquiry and to keep a record of it.",
      ms: "Kami menggunakan maklumat ini untuk membalas dan merekodkan pertanyaan anda.",
    },
    seePrivacy: { en: "See our", enLink: "privacy notice", ms: "Rujuk", msLink: "notis privasi", msAfter: "kami" },
    call: "Call",
    email: "Email",
    /** null: the server's own words (LeadFormParts.tsx, check()). */
    errors: null as Record<string, string> | null,
    options: {
      "RM150,000 to RM199,000": "RM150k – RM199k",
      "RM200,000 to RM249,000": "RM200k – RM249k",
      "RM250,000 to RM299,000": "RM250k – RM299k",
      "RM300,000 to RM349,000": "RM300k – RM349k",
      "RM350,000 to RM399,000": "RM350k – RM399k",
      "RM400,000 to RM449,000": "RM400k – RM449k",
      "RM450,000 to RM499,000": "RM450k – RM499k",
      "RM500,000 and above": "RM500k and above",
    } as Record<string, string>,
  },
};

export type LandingCopy = typeof en;
export type QuestionsCopy = LandingCopy["questions"];
export type FormCopy = LandingCopy["form"];

export function landingCopy(lang: LandingLang): LandingCopy {
  return lang === "ms" ? ms : en;
}

/** The page's address and its title and description, per language. */
export function landingMeta(lang: LandingLang) {
  const c = landingCopy(lang);
  return { path: LANDING_LANG_PATHS[lang], title: c.meta.title, description: c.meta.description };
}

/** The hero's facts, each only while its fact stands. */
export function trustLine(lang: LandingLang): string[] {
  const t = landingCopy(lang).trust;
  return [studio.cidbRegistrationNo ? t.cidb : null, founders.some((f) => f.name === "Zhafiri Zainol") ? t.founder : null].filter(
    (x): x is string => !!x,
  );
}
