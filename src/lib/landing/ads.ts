import { asksFirst, storedChoice } from "@/lib/analytics";

/**
 * Google Ads conversion measurement: the conversion "ROUANG | Enquiry form | rouang.com" (Submit lead
 * form), created 18 Dec 2026 in the agency's Google Ads account that runs ROUANG's Search ads. The
 * variables replace these values, or switch Ads measurement off when either is set to nothing:
 *
 *   NEXT_PUBLIC_GOOGLE_ADS_ID              the account's conversion ID (AW-…)
 *   NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL      the conversion's label
 *   NEXT_PUBLIC_GOOGLE_ADS_WHATSAPP_LABEL  the second conversion's: "ROUANG | WhatsApp click | rouang.com"
 *                                          (Contact), created 22 Dec 2026; a press on any WhatsApp link.
 *                                          Set to nothing, WhatsApp presses are not sent to Ads.
 *
 * Both are public by nature (they appear in the page), and both are checked here because they are
 * written into the tag's inline script. With either missing or malformed, no Ads tag loads at all.
 * Even when set, the tag loads only in production, and only where analytics runs and the visitor has
 * not turned ads measurement off (components/layout/Analytics.tsx, app/layout.tsx).
 */

/**
 * The privacy notice must describe Google Ads conversion measurement before the Ads tag may load.
 * Since 18 Dec 2026 it does, in English and Bahasa Malaysia (src/config/privacy.ts, approved by the
 * client that day). Should the notice ever stop describing it, set this back to false: the
 * environment variables alone then cannot switch Ads on.
 */
export const PRIVACY_NOTICE_COVERS_ADS = true;

/**
 * The WhatsApp conversion's label, from Google Ads (Goals > Conversions > the action > Tag setup).
 * A secondary action: reported in "All conv." only, so it changes no bidding, and the shared account's
 * Contacts goal, which other clients' campaigns use, is left as it was.
 */
const WHATSAPP_LABEL = "9ILZCLrn99EdEOKw64w-";

function adsConfig() {
  const id = (process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "AW-16669923426").trim();
  const leadLabel = (process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL ?? "sx-QCJbjkM8dEOKw64w-").trim();
  const whatsappLabel = (process.env.NEXT_PUBLIC_GOOGLE_ADS_WHATSAPP_LABEL ?? WHATSAPP_LABEL).trim();
  if (!id || !leadLabel) return null;
  // Said on the server only (the build log and the server's own log), never in a visitor's console.
  const say = typeof window === "undefined" ? console.warn : () => {};
  if (!/^AW-\d{6,15}$/.test(id) || !/^[\w-]{4,64}$/.test(leadLabel)) {
    say("[ads] NEXT_PUBLIC_GOOGLE_ADS_ID or NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL is malformed; Ads measurement stays off.");
    return null;
  }
  if (!PRIVACY_NOTICE_COVERS_ADS) {
    say(
      "[ads] The Google Ads IDs are set, but the privacy notice does not yet describe Ads measurement (PRIVACY_NOTICE_COVERS_ADS in src/lib/landing/ads.ts); Ads measurement stays off.",
    );
    return null;
  }
  // A malformed WhatsApp label only switches that conversion off.
  return { id, leadLabel, whatsappLabel: /^[\w-]{4,64}$/.test(whatsappLabel) ? whatsappLabel : null };
}

export const GOOGLE_ADS: { id: string; leadLabel: string; whatsappLabel: string | null } | null = adsConfig();

/**
 * The ads-measurement choice, kept apart from the analytics choice (lib/analytics.ts, CONSENT_KEY):
 * "granted", "denied", or nothing yet.
 *
 * Since 18 Dec 2026 (the client's request) it runs as the Meta Pixel does: from the first page, with
 * the notice and its "Turn off", wherever analytics runs without asking first. Where the visitor has to
 * be asked first (lib/analytics.ts, asksFirst()), it runs only once they press "Allow" under the wording
 * that names it. Remarketing and ad personalisation stay off either way.
 */
export const ADS_CONSENT_KEY = "rouang-ads-consent";

type Choice = "granted" | "denied" | null;

/** Whether ads measurement runs, from the two choices: the one rule for the tag and the conversion. */
export function adsMeasurementOn(choice: Choice, adsChoice: Choice, asks: boolean) {
  if (asks) return choice === "granted" && adsChoice === "granted";
  return choice !== "denied" && adsChoice !== "denied";
}

function storedAdsChoice(): Choice {
  const v = window.localStorage.getItem(ADS_CONSENT_KEY);
  return v === "granted" || v === "denied" ? v : null;
}

export function hasAdsConsent() {
  try {
    return adsMeasurementOn(storedChoice(), storedAdsChoice(), asksFirst());
  } catch {
    return false;
  }
}
