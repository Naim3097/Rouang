import { pixelEvent } from "./pixel";

/**
 * Conversion events. GA4 only receives them while analytics is on for the visitor; otherwise (or
 * with no GA4 property configured) calls are dropped, never queued. Enquiries and presses on contact
 * links also go to the Meta Pixel, where it runs (lib/pixel.ts).
 *
 * Mark these as key events in GA4: generate_lead, whatsapp_click, contact_click.
 */
export type AnalyticsEvent =
  | "generate_lead" // enquiry stored successfully; or, with method "whatsapp", the landing form handed to WhatsApp
  | "whatsapp_click"
  | "contact_click" // tel: or mailto:
  | "cta_click" // primary calls to action that lead to the enquiry page
  | "enquiry_start" // not "form_start": GA4's enhanced measurement sends that itself, for every form
  | "form_error";

type Gtag = (command: "event", name: string, params?: Record<string, unknown>) => void;

/** The visitor's own choice, "granted" or "denied"; nothing until they make one. */
export const CONSENT_KEY = "rouang-cookie-consent";

/**
 * The same choice as made before the Meta Pixel, under a notice that said "No advertising". A "Turn
 * off" from then still stands; an "OK" does not cover the Pixel, so those visitors see the new notice.
 */
const OLD_CONSENT_KEY = "rouang-analytics-consent";

/** Reads the stored choice. Throws where storage is unavailable. */
export function storedChoice(): "granted" | "denied" | null {
  const v = window.localStorage.getItem(CONSENT_KEY);
  if (v === "granted" || v === "denied") return v;
  return window.localStorage.getItem(OLD_CONSENT_KEY) === "denied" ? "denied" : null;
}

/** Time zones of the EEA, the UK and Switzerland (and the rest of Europe, where asking does no harm). */
const EUROPE =
  /^(Europe|Arctic)\/|^Atlantic\/(Azores|Canary|Faeroe|Faroe|Madeira|Reykjavik)$|^Asia\/(Nicosia|Famagusta)$|^Africa\/Ceuta$|^America\/(Cayenne|Guadeloupe|Marigot|Martinique)$|^Indian\/(Mayotte|Reunion)$/;

let asks: boolean | null = null;

/**
 * Whether analytics waits for this visitor's permission. Since 15 Dec 2026 (the client's request) it
 * runs from the first page, with a notice and a way to turn it off: Malaysia sets no specific rule on
 * consent for cookies. The Meta Pixel runs the same way. Analytics still waits, and the Pixel never
 * loads at all, for:
 * - visitors in Europe, as Google's EU user consent policy requires;
 * - browsers that ask not to be tracked across sites (Global Privacy Control);
 * - browsers with storage switched off, where "Turn off" could not be remembered.
 */
export function asksFirst(): boolean {
  if (asks !== null) return asks;
  try {
    window.localStorage.setItem("rouang-storage", "1");
    window.localStorage.removeItem("rouang-storage");
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    asks = EUROPE.test(zone) || (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
  } catch {
    asks = true;
  }
  return asks;
}

/** Whether analytics is on: the visitor's own choice, or without one, unless they must be asked first. */
export function analyticsAllowed() {
  try {
    const choice = storedChoice();
    return choice === "granted" || (choice !== "denied" && !asksFirst());
  } catch {
    return false;
  }
}

export function track(name: AnalyticsEvent, params: Record<string, string | number | boolean | undefined> = {}) {
  if (typeof window === "undefined" || !analyticsAllowed()) return;
  (window as unknown as { gtag?: Gtag }).gtag?.("event", name, params);
  pixelEvent(name);
}
