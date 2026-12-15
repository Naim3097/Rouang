import "server-only";
import type { Attribution, Touch } from "@/lib/landing/attribution";
import { CLICK_ENTRY, FORM_ENTRY, formEntry, type ClickKind } from "./entry";
import type { Enquiry, Lead } from "./validate";

/**
 * Every enquiry the site can see, in one Google Sheet (December 2026, the client's request), labelled
 * by its entry point (entry.ts). The Sheet is shared with ROUANG and written by a small Apps Script
 * web app inside it (docs/lead-sheet/Code.gs, set up as docs/LEAD-SHEET.md describes).
 *
 * - The landing form: when the visitor presses "Send on WhatsApp", WhatsApp opens with their answers,
 *   and the form posts the same answers to app/api/lead-sheet/route.ts in the background, which
 *   checks them as the server form would (validate.ts, leadSchema). One row per lead: the same lead
 *   sent again (the visitor went back and changed an answer) updates its row.
 * - The home and Contact pages' form: from its server action (action.ts), as one of its deliveries.
 * - WhatsApp, phone and email links: that one was pressed, and where (components/layout/EntryPoints.tsx).
 *
 * Off until both are set, server-side only (never NEXT_PUBLIC):
 *   LEAD_SHEET_URL     the web app's address (https://script.google.com/macros/s/…/exec)
 *   LEAD_SHEET_SECRET  the key setup() shows in the script's log
 * While it is off the landing form sends nothing anywhere and says so ("Nothing is sent until you
 * press send there"); while it is on it says the answers go to ROUANG's records
 * (config/landing-b.ts, whatsappSend.privacy / privacyRecorded). The pages are static, so a change to
 * either value takes effect at the next deployment.
 */

/** Google can take several seconds to wake a script that has been idle. */
const TIMEOUT_MS = 12_000;
/** A second try is safe: the script updates a lead's row rather than adding another. */
const ATTEMPTS = 2;

type SheetConfig = { url: string; secret: string };

/**
 * Both values, with the address checked: Google's Apps Script host only, so a mistyped value can
 * never send the visitors' details anywhere else (a loopback address is allowed, for local tests).
 */
function sheetConfig(): SheetConfig | null {
  const url = process.env.LEAD_SHEET_URL?.trim() || "";
  const secret = process.env.LEAD_SHEET_SECRET?.trim() || "";
  if (!url || !secret) return null;
  try {
    const u = new URL(url);
    const google = u.protocol === "https:" && u.hostname === "script.google.com";
    const loopback = u.protocol === "http:" && (u.hostname === "127.0.0.1" || u.hostname === "localhost");
    if (google || loopback) return { url: u.toString(), secret };
  } catch {
    // reported below
  }
  console.error("[lead-sheet] LEAD_SHEET_URL must be the Apps Script web app's address, https://script.google.com/macros/s/…/exec. The lead sheet stays off.");
  return null;
}

/** Whether enquiries are recorded in the Sheet (read at build time by the static pages). */
export function leadSheetConfigured() {
  return sheetConfig() !== null;
}

/**
 * Where the visitor came from, in words the team reads: the campaign's own tags ("google / cpc"),
 * else the ad network a click ID names, else the site that linked here, else "Direct".
 */
function cameFrom(attribution: Attribution | null) {
  if (!attribution) return "Not recorded";
  const t: Touch | null = attribution.last ?? attribution.first;
  if (!t) return "Not recorded";
  if (t.utm_source) return t.utm_medium ? `${t.utm_source} / ${t.utm_medium}` : t.utm_source;
  if (t.gclid || t.gbraid || t.wbraid) return "Google Ads";
  if (t.fbclid) return "Facebook or Instagram";
  if (t.referrer) {
    try {
      return new URL(t.referrer).hostname.replace(/^www\./, "");
    } catch {
      // not a URL: fall through
    }
  }
  return "Direct";
}

/** Which row it is, how the visitor came in, and from where. */
type Source = { id: string; entry: string; page: string | null; attribution: Attribution | null };

/** The landing form's lead. */
export function recordLeadInSheet(lead: Lead, source: Omit<Source, "entry" | "page">) {
  return record(
    { ...source, entry: FORM_ENTRY.landing, page: lead.sourcePath },
    {
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      planning: lead.projectType,
      property: lead.propertyType,
      budget: lead.budget,
      start: lead.timeline,
      area: lead.location,
      details: lead.details,
    },
  );
}

/** The home or Contact page's form. */
export function recordEnquiryInSheet(enquiry: Enquiry, source: Omit<Source, "entry" | "page">) {
  return record(
    { ...source, entry: formEntry(enquiry.sourcePath), page: enquiry.sourcePath },
    {
      name: enquiry.name,
      phone: enquiry.phone,
      email: enquiry.email,
      planning: enquiry.projectType,
      property: enquiry.category === "residential" ? "Home" : "Business",
      budget: enquiry.budget,
      start: enquiry.timeline,
      area: enquiry.location,
      details: enquiry.message,
    },
  );
}

/** A press on a WhatsApp, phone or email link. `once`: the script leaves a row it already has alone, as the team may have filled it in. */
export function recordClickInSheet(kind: ClickKind, place: string, source: Omit<Source, "entry">) {
  return record({ ...source, entry: CLICK_ENTRY[kind].label }, { details: place ? `Button: ${place.replace(/_/g, " ")}` : "" }, true);
}

/**
 * One row to the Sheet. True once the script confirms it. Errors are logged without the visitor's
 * details.
 */
async function record(source: Source, answers: Record<string, string | null>, once = false): Promise<boolean> {
  const config = sheetConfig();
  if (!config) return false;
  const last = source.attribution?.last ?? null;
  const first = source.attribution?.first ?? null;
  const payload = {
    secret: config.secret,
    once,
    id: source.id,
    entry: source.entry,
    ...answers,
    cameFrom: cameFrom(source.attribution),
    campaign: last?.utm_campaign ?? first?.utm_campaign ?? "",
    content: last?.utm_content ?? first?.utm_content ?? "",
    // Kept so a lead that becomes a project can be reported back to Google Ads as a conversion.
    gclid: last?.gclid ?? first?.gclid ?? "",
    page: source.page ?? "",
  };
  let problem = "";
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      // Google answers a web app's POST with a redirect to the script's output, which fetch follows.
      const res = await fetch(config.url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
        redirect: "follow",
        cache: "no-store",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const answer = scriptAnswer(await res.text());
      if (answer?.ok === true) return true;
      if (typeof answer?.error === "string") {
        problem = `the script answered "${answer.error.slice(0, 80)}"`;
        // A refusal (a wrong secret, a missing column) would be the same again; a busy sheet may not be.
        if (answer.error !== "busy") break;
      } else {
        problem = `HTTP ${res.status}, not the script's answer (is the web app deployed with access for Anyone?)`;
      }
    } catch (err) {
      problem = `no answer (${err instanceof Error ? err.name : "error"})`;
    }
  }
  console.error(`[lead-sheet] ${source.entry} not recorded: ${problem}. See docs/LEAD-SHEET.md.`);
  return false;
}

/** The script's JSON, or null for anything else (most often Google's sign-in or error page). */
function scriptAnswer(text: string): { ok?: unknown; error?: unknown } | null {
  try {
    const answer: unknown = JSON.parse(text);
    return answer && typeof answer === "object" ? answer : null;
  } catch {
    return null;
  }
}
