import "server-only";
import { z } from "zod";
import {
  budgets,
  landingVariants,
  leadBudgets,
  leadProjectTypes,
  projectTypes,
  propertyTypes,
  timelines,
} from "@/config/enquiry";
import { LANDING_B_VARIANT, type AnyLandingVariant } from "@/config/landing-b";
import { ATTRIBUTION_KEYS, ATTRIBUTION_LIMITS, type Attribution } from "@/lib/landing/attribution";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Please keep this under ${max} characters.`)
    .transform((v) => (v === "" ? null : v));

const phonePattern = /^\+?[\d\s\-().]{8,20}$/;

export const CONTACT_REQUIRED = "Please give us an email address or a phone number.";

/** Neither an email nor a phone number. Checked on its own too, because zod skips the rule below
 * while other fields are invalid, which would hide it until a second attempt. */
export function missingContact(values: Record<string, string>) {
  return !values.email?.trim() && !values.phone?.trim();
}

export const enquirySchema = z
  .object({
    name: z.string().trim().min(2, "Please tell us your name.").max(120, "Please shorten your name."),
    email: optionalText(254).refine((v) => v === null || z.email().safeParse(v).success, "That email address doesn't look right."),
    phone: optionalText(24).refine(
      (v) => v === null || (phonePattern.test(v) && v.replace(/\D/g, "").length >= 8),
      "Please include the full number, for example +60 12 345 6789.",
    ),
    category: z.enum(["residential", "commercial"], { error: "Is this for a home or a business?" }),
    projectType: optionalText(80),
    location: optionalText(120),
    budget: optionalText(60).refine((v) => v === null || (budgets as readonly string[]).includes(v), "Please choose a budget range."),
    timeline: optionalText(60).refine((v) => v === null || (timelines as readonly string[]).includes(v), "Please choose a timeline."),
    message: z
      .string()
      .trim()
      .min(10, "A sentence or two about the space helps us reply properly.")
      .max(3000, "Please keep this under 3,000 characters. You can send more detail later."),
    sourcePath: optionalText(300),
    utm: optionalText(500),
  })
  .superRefine((v, ctx) => {
    if (!v.email && !v.phone) {
      ctx.addIssue({ code: "custom", path: ["email"], message: CONTACT_REQUIRED });
      ctx.addIssue({ code: "custom", path: ["phone"], message: CONTACT_REQUIRED });
    }
    if (v.projectType) {
      const allowed = projectTypes[v.category] as readonly string[];
      if (!allowed.includes(v.projectType)) {
        ctx.addIssue({ code: "custom", path: ["projectType"], message: "Please choose a project type." });
      }
    }
  });

export type Enquiry = z.infer<typeof enquirySchema>;

/* ——— The landing page's form (components/landing/b/StepForm.tsx) ———
   Its own schema, so the main form's validation stays exactly as it is. The project questions are
   required choices from fixed lists plus the area (the property type, asked until 22 Dec 2026, is now
   optional); the contact step requires a name and a phone or WhatsApp number. The database needs a message of at least 10 characters, so when "anything
   else" is left empty the message is composed from the project answers (composeLeadMessage). */

const choice = <T extends readonly [string, ...string[]]>(options: T, message: string) =>
  z.enum(options, { error: message });

/** Every tag the server accepts: the live page's (config/landing-b.ts) and the retired "google" (config/enquiry.ts). */
const leadVariants = [...landingVariants, LANDING_B_VARIANT] as const;

export const leadSchema = z.object({
  // A missing or unknown tag is the live page's: it is the only page that posts here.
  variant: z.enum(leadVariants).catch(LANDING_B_VARIANT),
  projectType: choice(leadProjectTypes, "Please choose what you’re planning."),
  // Asked until 22 Dec 2026; the three-screen form no longer asks it. An answer still has to be one
  // of the list; none is stored as null.
  propertyType: z.preprocess((v) => (v === "" || v == null ? null : v), choice(propertyTypes, "Please choose the type of property.").nullable()),
  budget: choice(leadBudgets, "Please choose a budget range, or Not sure yet."),
  location: z.string().trim().min(2, "Please tell us the area, for example Shah\u00a0Alam.").max(120, "Please keep the area under 120 characters."),
  timeline: choice(timelines, "Please choose when you’d like to start."),
  name: z.string().trim().min(2, "Please tell us your name.").max(120, "Please shorten your name."),
  phone: z
    .string()
    .trim()
    .min(1, "Please give a phone or WhatsApp number, so we can reply.")
    .max(24, "Please include the full number, for example +60 12 345 6789.")
    // An empty number is reported once, by min() above.
    .refine((v) => v === "" || (phonePattern.test(v) && v.replace(/\D/g, "").length >= 8), "Please include the full number, for example +60 12 345 6789."),
  email: optionalText(254).refine((v) => v === null || z.email().safeParse(v).success, "That email address doesn’t look right."),
  details: optionalText(3000),
  sourcePath: optionalText(300),
  attribution: z.string().optional().default(""),
});

export type Lead = z.infer<typeof leadSchema>;

/** The project answers on one line: "Full home renovation · RM300,000 to RM349,000 · Shah Alam · Within 3 months" (with the property, where given). */
export function leadSummary(l: Pick<Lead, "projectType" | "propertyType" | "budget" | "location" | "timeline">) {
  return [l.projectType, l.propertyType, l.budget, l.location, l.timeline].filter(Boolean).join(" · ");
}

/**
 * The enquiry's message: the visitor's own words when they wrote enough, otherwise the project
 * answers (with any short note after them), so it always meets the database's 10-character minimum.
 */
export function composeLeadMessage(l: Pick<Lead, "projectType" | "propertyType" | "budget" | "location" | "timeline" | "details">) {
  const details = l.details?.trim() ?? "";
  if (details.length >= 10) return details.slice(0, 3000);
  return [leadSummary(l), details].filter(Boolean).join(" · ").slice(0, 3000);
}

const utm = z.string().max(ATTRIBUTION_LIMITS.utm).optional();
const clickId = z.string().max(ATTRIBUTION_LIMITS.clickId).regex(/^[\w.~-]+$/).optional();
const url = z.string().max(ATTRIBUTION_LIMITS.url).regex(/^https?:\/\/[^\s?#]+$/);
const touchSchema = z.object({
  utm_source: utm,
  utm_medium: utm,
  utm_campaign: utm,
  utm_term: utm,
  utm_content: utm,
  gclid: clickId,
  gbraid: clickId,
  wbraid: clickId,
  fbclid: clickId,
  landing_url: url,
  referrer: url.nullable(),
  at: z.iso.datetime(),
});
const attributionSchema = z.object({ first: touchSchema.nullable(), last: touchSchema.nullable() });

/**
 * The hidden attribution field (lib/landing/attribution.ts), checked against the same limits the
 * browser applies. Unknown keys are dropped; anything oversized or malformed gives null, and the
 * enquiry is kept without it: attribution never costs a lead.
 */
export function parseAttribution(raw: string | null | undefined): Attribution | null {
  // Measured in bytes, as the database's own limit is (pg_column_size, 8 KB): a campaign name in
  // another script takes up to three bytes a character.
  if (!raw || Buffer.byteLength(raw, "utf8") > ATTRIBUTION_LIMITS.field) return null;
  try {
    const parsed = attributionSchema.safeParse(JSON.parse(raw));
    if (!parsed.success || (!parsed.data.first && !parsed.data.last)) return null;
    return parsed.data as Attribution;
  } catch {
    return null;
  }
}

/** The last touch's campaign tags as a query string, for the existing `utm` column. */
export function utmString(a: Attribution | null) {
  const t = a?.last;
  if (!t) return null;
  const pairs = ATTRIBUTION_KEYS.filter((k) => t[k]).map((k) => `${k}=${t[k]}`);
  return pairs.length ? pairs.join("&").slice(0, 500) : null;
}

/** What delivery stores and sends: a main-form enquiry, or a landing lead with its extra fields. */
export type StoredEnquiry = Enquiry & {
  propertyType?: string | null;
  attribution?: Attribution | null;
  landingVariant?: AnyLandingVariant | null;
};
