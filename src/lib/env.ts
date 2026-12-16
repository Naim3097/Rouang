/**
 * Environment detection.
 *
 * Production means the live site on its real domain. Everything else (local dev, `next start`
 * on a laptop, Vercel preview deployments) is treated as a preview: drafts are visible, a
 * preview bar is shown, and every page is `noindex` so nothing unfinished reaches search engines.
 *
 * On Vercel, VERCEL_ENV is set automatically. Elsewhere, set SITE_ENV=production explicitly.
 * SITE_ENV, when set, takes precedence: SITE_ENV=preview keeps a Vercel production deployment in
 * preview mode (drafts visible, noindex) until launch.
 */
type SiteEnv = "production" | "preview" | "development";

function resolveSiteEnv(): SiteEnv {
  const value = process.env.SITE_ENV ?? process.env.VERCEL_ENV;
  if (value === "production" || value === "preview" || value === "development") return value;
  return process.env.NODE_ENV === "production" ? "preview" : "development";
}

export const SITE_ENV: SiteEnv = resolveSiteEnv();
export const IS_PRODUCTION = SITE_ENV === "production";

/** Drafts and layout placeholders are only ever rendered outside production. */
export const SHOW_DRAFTS = !IS_PRODUCTION;

/**
 * The agency's working notes: "Draft" tags, the "Awaiting studio" boxes, empty chapter stubs and the
 * preview bar. Since 23 Nov 2026 (client round 7) they show on the local development server only,
 * never on a deployed site, preview or live: the client reviews the preview as a visitor would. The
 * open items themselves are still listed by /preview and by the launch check.
 */
export const SHOW_NOTES = SITE_ENV === "development";

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercelProd) return `https://${vercelProd}`;
  return "http://localhost:3000";
}

/** Canonical origin. Preview deployments still point canonicals at production. */
export const SITE_URL = resolveSiteUrl();

// A live site must never canonicalise to localhost, whatever the launch check is set to.
if (IS_PRODUCTION && SITE_URL.startsWith("http://localhost")) {
  throw new Error("Production build without a site URL: set NEXT_PUBLIC_SITE_URL to the live domain.");
}

/**
 * ROUANG's GA4 property, "Main website" (15 Dec 2026). Public by nature: it appears in the page. The
 * variable replaces it, or switches analytics off when set to nothing. Checked here because it is
 * written into the tag's inline script.
 */
const gaId = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "G-4XRS4HKPP5").trim();

/**
 * The property to measure with, only on the deployment behind the live domain, even while
 * SITE_ENV=preview keeps it out of search engines: ads and social links send people there before
 * launch. Null on a laptop and on Vercel's preview deployments, so testing is never counted.
 */
export const ANALYTICS_ID =
  (IS_PRODUCTION || process.env.VERCEL_ENV === "production") && /^G-[A-Z0-9]{6,14}$/.test(gaId) ? gaId : null;

/**
 * The Meta Pixel for ROUANG's Facebook and Instagram ads, "ROUANG Website" (16 Dec 2026), in the agency's
 * business beside the ad account that runs them: Meta does not yet let ROUANG's new business share its
 * own "Rouang's Pixel". Public by nature, like the GA4 one, and live under the same condition. The
 * variable replaces it, or switches the Pixel off when set to nothing.
 */
const pixelId = (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "1528028485856522").trim();
export const META_PIXEL_ID =
  (IS_PRODUCTION || process.env.VERCEL_ENV === "production") && /^\d{10,20}$/.test(pixelId) ? pixelId : null;
export const GOOGLE_SITE_VERIFICATION = process.env.GOOGLE_SITE_VERIFICATION || null;
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || null;
