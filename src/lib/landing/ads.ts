/**
 * Google Ads conversion measurement. Off until the agency supplies both values, in the
 * environment of the deployment that runs the ads:
 *
 *   NEXT_PUBLIC_GOOGLE_ADS_ID=AW-123456789
 *   NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL=AbCdEfGhIjKlMnOp   (the "Submit lead form" conversion's label)
 *
 * Both are public by nature (they appear in the page), and both are checked here because they are
 * written into the tag's inline script. With either missing or malformed, no Ads tag loads at all.
 * Even when set, the tag loads only in production and only after the visitor's consent
 * (components/layout/Analytics.tsx, app/layout.tsx).
 */

/**
 * The privacy notice must describe Google Ads conversion measurement before the Ads tag may load.
 * Today src/config/privacy.ts says, in English and Bahasa Malaysia, that Google Analytics'
 * "advertising features are switched off" (and "Ciri pengiklanannya dimatikan") and names only the
 * Meta Pixel for advertising, which would be untrue with Google Ads on.
 *
 * Set this to true in the same change that updates both languages of the notice, never before.
 * Until then the environment variables alone cannot switch Ads on: no Ads tag, no ads wording in the
 * banner and no conversion. (It belongs beside the notice, in privacy.ts: move it there when the
 * notice is next revised for Ads.)
 */
export const PRIVACY_NOTICE_COVERS_ADS = false;

function adsConfig() {
  const id = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID?.trim() || "";
  const leadLabel = process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL?.trim() || "";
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
  return { id, leadLabel };
}

export const GOOGLE_ADS: { id: string; leadLabel: string } | null = adsConfig();

/**
 * Consent for ads measurement is kept apart from the analytics choice (lib/analytics.ts,
 * CONSENT_KEY): "granted", "denied", or nothing yet. A visitor who allowed analytics under the
 * wording that does not name Google Ads has not agreed to its measurement: once the Ads tag is switched
 * on they are asked again, and until they allow it the Ads tag does not load and no conversion is sent.
 */
export const ADS_CONSENT_KEY = "rouang-ads-consent";

export function hasAdsConsent() {
  try {
    return window.localStorage.getItem(ADS_CONSENT_KEY) === "granted";
  } catch {
    return false;
  }
}
