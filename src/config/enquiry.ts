/**
 * Enquiry form options. Plain data so the client form and the server validation share one list.
 * Budget brackets are provisional until the company confirms how it wants to qualify enquiries.
 */

export const categories = [
  { value: "residential", label: "A home" },
  { value: "commercial", label: "A business" },
] as const;

export const projectTypes = {
  // New houses are part of the New Build & Construction capability (company profile, p.4).
  residential: ["Condominium or apartment", "Landed house", "New house", "One room or area", "Not sure yet"],
  // Restaurants are the commercial work shown so far. The profile names no particular kinds of
  // commercial space, so the rest stays neutral.
  commercial: ["Restaurant, café or bar", "Another food business", "Another kind of space", "Not sure yet"],
} as const;

export const budgets = [
  "Not sure yet",
  "Under RM 50,000",
  "RM 50,000 to RM 100,000",
  "RM 100,000 to RM 250,000",
  "RM 250,000 to RM 500,000",
  "Above RM 500,000",
] as const;

export const timelines = ["As soon as possible", "Within 3 months", "In 3 to 6 months", "In 6 to 12 months", "Just exploring for now"] as const;

export type Category = (typeof categories)[number]["value"];

/*
 * The paid landing page's form (components/landing/b/StepForm.tsx, three screens since 22 Dec 2026).
 * Every lead is stored as residential; the answers are kept in the same columns as the main form's
 * (project_type, budget, timeline), plus property_type for leads from before 22 Dec 2026, when it was
 * still asked (supabase/migrations/20261201000000_*.sql).
 * The main form keeps its own lists above, and its validation never accepts these.
 */

/** "What are you planning?" A landing page's own scope options, stored as the project type. */
// "Restaurant or commercial space" (15 Dec 2026): the landing page speaks to businesses too, as the
// main site does ("Restaurants and commercial spaces").
export const leadProjectTypes = ["Full home renovation", "Renovation and interior works", "New build", "Restaurant or commercial space", "Not sure yet"] as const;

export const propertyTypes = ["Terrace or link house", "Semi-detached", "Bungalow", "Condominium or apartment", "Shop lot or commercial unit", "Other"] as const;

/**
 * The landing form's budget bands: from RM150,000, in steps of RM50,000, to RM500,000 and above (the
 * client, 15 Dec 2026; the agency's bands, from below RM100,000, before). "Not sure yet" stays, so
 * no one is turned away: the form qualifies, it does not reject. Enquiries sent with the old bands
 * keep them, as stored.
 */
export const leadBudgets = [
  "RM150,000 to RM199,000",
  "RM200,000 to RM249,000",
  "RM250,000 to RM299,000",
  "RM300,000 to RM349,000",
  "RM350,000 to RM399,000",
  "RM400,000 to RM449,000",
  "RM450,000 to RM499,000",
  "RM500,000 and above",
  "Not sure yet",
] as const;

/**
 * The paid-page tags the server accepts besides the live page's (LANDING_B_VARIANT,
 * config/landing-b.ts). "google" was variant A's, retired on 2 Dec 2026; it stays accepted, as the
 * landing_attribution migration names it. Add "meta" when the Meta variant is built.
 */
export const landingVariants = ["google"] as const;
export type LandingVariant = (typeof landingVariants)[number];
