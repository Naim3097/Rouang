"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { randomUUID } from "node:crypto";
import { deliveryConfigured, hashIp, isRateLimited, notifyByEmail, storeEnquiry, verifyTurnstile } from "./deliver";
import { limitedInMemory } from "./limit";
import { recordEnquiryInSheet, recordLeadInSheet } from "./sheet";
import {
  CONTACT_REQUIRED,
  composeLeadMessage,
  enquirySchema,
  leadSchema,
  leadSummary,
  missingContact,
  parseAttribution,
  utmString,
  type StoredEnquiry,
} from "./validate";

export type EnquiryState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<string, string>>;
  values?: Record<string, string>;
  firstName?: string;
  category?: string;
};

const FIELDS = ["name", "email", "phone", "category", "projectType", "location", "budget", "timeline", "message", "sourcePath", "utm"] as const;

const NOT_SENT =
  "Sorry, your message didn't go through. Please try again in a moment, or contact us directly using the details on this page.";
const OFFLINE = "Online enquiries aren't switched on yet. Please email or call us directly for now.";

type Messages = { notSent: string; offline: string };

/**
 * Spam traps, shared by both forms. A person never sees the honeypot field; a form sent within 2.5
 * seconds of loading is a script. When the page's script ran (js=1) it always stamps the time, so a
 * missing or odd stamp is not a browser. Returns the message to show, or null.
 */
function spamCheck(formData: FormData, notSent: string): string | null {
  if (String(formData.get("company_website") ?? "") !== "") return notSent;
  const started = Number(formData.get("started_at") || 0);
  if (formData.get("js") === "1" && !(started > 0 && started < Date.now() + 60_000)) return notSent;
  if (started > 0 && Date.now() - started < 2500) return "That was quick. Please check your details and send the form again.";
  return null;
}

/**
 * Rate limit, Turnstile, then delivery, shared by both forms. It only reports success once the
 * enquiry has been stored: in the database, or, if none is configured, in ROUANG's Google Sheet
 * (`toSheet`), or, failing that too, once the notification email has been accepted.
 */
async function protectAndDeliver(
  formData: FormData,
  enquiry: StoredEnquiry,
  messages: Messages,
  toSheet: (id: string) => Promise<boolean>,
): Promise<{ ok: true; id: string | null } | { ok: false; message: string }> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;
  const ipHash = hashIp(ip);
  const configured = deliveryConfigured();

  // Checked before Turnstile, so a rate-limited request does not spend the visitor's one-use token.
  // The same four in ten minutes without a database, counted in memory.
  if (configured.database ? await isRateLimited(ipHash) : !!ipHash && limitedInMemory(`form:${ipHash}`, 4)) {
    return { ok: false, message: "We've received several messages from you in the last few minutes. Please wait a little before sending another." };
  }

  if (!(await verifyTurnstile(String(formData.get("cf-turnstile-response") ?? "") || null, ip))) {
    return { ok: false, message: "We couldn't confirm you're not a bot. Please try again." };
  }

  if (!configured.database && !configured.sheet && !configured.email) {
    console.error("[enquiry] No delivery configured: set LEAD_SHEET_URL and LEAD_SHEET_SECRET, SUPABASE_URL and SUPABASE_SECRET_KEY, or RESEND_API_KEY.");
    return { ok: false, message: messages.offline };
  }

  if (configured.database) {
    const result = await storeEnquiry(enquiry, { ipHash, userAgent: h.get("user-agent") });
    if (!result.stored) return { ok: false, message: messages.notSent };
    // Stored safely: the Sheet's row and the notification can go after the response is sent.
    after(() => Promise.all([toSheet(result.id), notifyByEmail(enquiry, result.id)]));
    return { ok: true, id: result.id };
  }
  if (configured.sheet) {
    const id = randomUUID();
    if (await toSheet(id)) {
      after(() => notifyByEmail(enquiry, id));
      return { ok: true, id };
    }
  }
  const sent = await notifyByEmail(enquiry, null);
  if (!sent) return { ok: false, message: messages.notSent };
  return { ok: true, id: null };
}

/**
 * Receives the enquiry form (home page and Contact).
 */
export async function submitEnquiry(_prev: EnquiryState, formData: FormData): Promise<EnquiryState> {
  const values = Object.fromEntries(FIELDS.map((f) => [f, String(formData.get(f) ?? "")]));
  const fail = (message: string, fieldErrors?: EnquiryState["fieldErrors"]): EnquiryState => ({
    status: "error",
    message,
    fieldErrors,
    values,
  });

  const spam = spamCheck(formData, NOT_SENT);
  if (spam) return fail(spam);

  const parsed = enquirySchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    if (missingContact(values)) {
      fieldErrors.email ??= CONTACT_REQUIRED;
      fieldErrors.phone ??= CONTACT_REQUIRED;
    }
    return fail("Please check the highlighted fields.", fieldErrors);
  }

  // The tags in the address, or those the visitor arrived with on another page.
  const attribution = parseAttribution(String(formData.get("attribution") ?? ""));
  const enquiry = { ...parsed.data, utm: parsed.data.utm ?? utmString(attribution) };
  const result = await protectAndDeliver(formData, enquiry, { notSent: NOT_SENT, offline: OFFLINE }, (id) =>
    recordEnquiryInSheet(enquiry, { id, attribution }),
  );
  if (!result.ok) return fail(result.message);

  return { status: "success", firstName: enquiry.name.split(/\s+/)[0], category: enquiry.category };
}

/* ——— The landing page's form (components/landing/b/StepForm.tsx) ——— */

export type LeadState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<string, string>>;
  /** What was sent, to refill the form after an error (never the attribution field). */
  values?: Record<string, string>;
  /** The form could not take it from here: show the company's phone and email as links with the message. */
  contact?: boolean;
  firstName?: string;
  /** The stored enquiry's id, which the Ads conversion sends as its transaction id. */
  leadId?: string | null;
  /** The project answers on one line, repeated in the thank-you. */
  summary?: string;
  budget?: string;
  projectType?: string;
};

const LEAD_FIELDS = ["variant", "projectType", "propertyType", "budget", "location", "timeline", "name", "phone", "email", "details", "sourcePath"] as const;

/**
 * A landing page shows no contact details of its own. Its fallback messages point to them, and the
 * form shows the phone number and email as links beside the message (LeadState.contact).
 */
const LEAD_MESSAGES: Messages = {
  notSent: "Sorry, your enquiry didn’t go through. Please try again in a moment, or contact us directly.",
  offline: "Online enquiries aren’t switched on yet. Please contact us directly for now.",
};

/**
 * Receives the landing page's form: the same spam traps, rate limit, Turnstile and delivery as the
 * main form, with its own validation. The message is composed from the project answers when
 * "anything else" is left empty, and the campaign attribution is kept when it checks out.
 */
export async function submitLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  const values = Object.fromEntries(LEAD_FIELDS.map((f) => [f, String(formData.get(f) ?? "")]));
  const messages = LEAD_MESSAGES;
  // Anything but an answer to correct (spam check, rate limit, bot check, delivery) offers the direct contacts.
  const fail = (message: string, fieldErrors?: LeadState["fieldErrors"]): LeadState => ({
    status: "error",
    message,
    fieldErrors,
    values,
    contact: !fieldErrors,
  });

  const spam = spamCheck(formData, messages.notSent);
  if (spam) return fail(spam);

  const parsed = leadSchema.safeParse({ ...values, attribution: String(formData.get("attribution") ?? "") });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return fail("Please check the highlighted answers.", fieldErrors);
  }

  const lead = parsed.data;
  const attribution = parseAttribution(lead.attribution);
  const enquiry: StoredEnquiry = {
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    category: "residential",
    projectType: lead.projectType,
    location: lead.location,
    budget: lead.budget,
    timeline: lead.timeline,
    message: composeLeadMessage(lead),
    sourcePath: lead.sourcePath,
    utm: utmString(attribution),
    propertyType: lead.propertyType,
    attribution,
    landingVariant: lead.variant,
  };

  const result = await protectAndDeliver(formData, enquiry, messages, (id) => recordLeadInSheet(lead, { id, attribution }));
  if (!result.ok) return fail(result.message);

  return {
    status: "success",
    firstName: lead.name.split(/\s+/)[0],
    leadId: result.id,
    summary: leadSummary(lead),
    budget: lead.budget,
    projectType: lead.projectType,
  };
}
