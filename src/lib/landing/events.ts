import { analyticsAllowed, track, type AnalyticsEvent } from "@/lib/analytics";
import { GOOGLE_ADS, hasAdsConsent } from "./ads";

/**
 * The landing pages' events, through the site's own track() helper (lib/analytics.ts), so they
 * share its gate: nothing is sent while analytics is off for the visitor, and nothing is queued.
 *
 * - cta_click {location, variant}: a call to action leading to the enquiry form;
 * - enquiry_start {location, variant}: the first answer in the form;
 * - form_step {step, question, variant}: a screen of the form (1 to 3) was first in front of the
 *   visitor, once each per page view;
 * - generate_lead {variant, budget_band, project_type}: only once the server confirms the enquiry
 *   was stored (or, without a database, that the notification was accepted); while the form sends
 *   by WhatsApp (config/landing-b.ts, enquiry.sendBy), once the answers pass and WhatsApp is
 *   opened with them, with method "whatsapp": the message itself is sent in WhatsApp, unseen here;
 * - whatsapp_click {location}: direct-contact intent, never a lead in GA4; in Google Ads its own
 *   conversion (Contact), so the Search campaign sees presses on WhatsApp too (trackWhatsApp());
 * - section_view {section, variant}: a section of the landing page came on screen, once per page view;
 * - scroll_depth {percent, variant}: how far down the page the visitor read, at 25, 50, 75 and 100;
 * - lang_switch {from, to}: the link to the page in its other language.
 *
 * Parameters are option values and places on the page only: never a name, a number or an address.
 */
type LandingEvent = AnalyticsEvent | "form_step" | "section_view" | "scroll_depth" | "lang_switch";
type Params = Record<string, string | number | boolean | undefined>;

export function trackLanding(name: LandingEvent, params: Params = {}) {
  // track() sends any event name to GA4; its union lists the main site's events, and these are the
  // landing page's own. The cast stays here rather than widening the shared type.
  track(name as AnalyticsEvent, params);
}

type Gtag = (command: "event", name: string, params?: Record<string, unknown>) => void;

/**
 * The Google Ads lead conversion, fired once per stored enquiry, by the same rule as the Ads tag
 * (lib/landing/ads.ts, adsMeasurementOn): wherever analytics runs and ads measurement has not been
 * turned off, and where the visitor is asked first, only once they allowed it. Only in production with
 * both NEXT_PUBLIC_GOOGLE_ADS_ID and NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL set.
 * `transactionId` (the stored enquiry's id) lets Google count a repeated send once.
 */
export function reportAdsLead(transactionId?: string | null) {
  if (typeof window === "undefined" || !GOOGLE_ADS) return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  if (!gtag || !analyticsAllowed() || !hasAdsConsent()) return;
  gtag("event", "conversion", {
    send_to: `${GOOGLE_ADS.id}/${GOOGLE_ADS.leadLabel}`,
    ...(transactionId ? { transaction_id: transactionId } : {}),
  });
}

/**
 * The Google Ads WhatsApp conversion (lib/landing/ads.ts, whatsappLabel), by the same rule as the
 * lead conversion. Any page: a visitor from an ad may press WhatsApp anywhere on the site.
 */
export function reportAdsWhatsApp() {
  if (typeof window === "undefined" || !GOOGLE_ADS?.whatsappLabel) return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  if (!gtag || !analyticsAllowed() || !hasAdsConsent()) return;
  gtag("event", "conversion", { send_to: `${GOOGLE_ADS.id}/${GOOGLE_ADS.whatsappLabel}` });
}

/** A press on a WhatsApp link: whatsapp_click to GA4 and the Pixel (track()), and the Ads conversion. */
export function trackWhatsApp(location: string) {
  track("whatsapp_click", { location });
  reportAdsWhatsApp();
}
