/**
 * The paid landing pages. On these routes the site's chrome steps back (SiteHeader shows the
 * wordmark, a link to the page in the other language and one button; HideOnLanding removes the
 * footer and the mobile action bar) and the page brings its own compact footer and sticky call to
 * action.
 *
 * Plain data, safe to import from client components. The pages are noindex and out of the sitemap.
 * Variant A (/renovation-contractor-klang-valley) was retired on 2 Dec 2026, never deployed: its
 * address is a plain 404.
 */

/** Variant B, in English and (since 22 Dec 2026, for the Malay ads) in Malay (config/landing-b.ts). */
export type LandingLang = "en" | "ms";

export const LANDING_LANG_PATHS: Record<LandingLang, string> = {
  en: "/home-renovation-klang-valley",
  ms: "/renovasi-klang-valley",
};

export const LANDING_PATHS = Object.values(LANDING_LANG_PATHS);

function clean(pathname: string) {
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
}

export function isLandingPath(pathname: string | null | undefined) {
  if (!pathname) return false;
  return LANDING_PATHS.includes(clean(pathname));
}

/** The landing page's language, from its address; null off the landing pages. */
export function landingLang(pathname: string | null | undefined): LandingLang | null {
  if (!pathname) return null;
  const path = clean(pathname);
  return (Object.keys(LANDING_LANG_PATHS) as LandingLang[]).find((l) => LANDING_LANG_PATHS[l] === path) ?? null;
}

/** The enquiry section's id on every landing page: every call to action leads there. */
export const ENQUIRY_ANCHOR = "enquiry";

/**
 * The landing page's own sections, linked from the header on a wide screen (LandingSectionNav), in
 * the page's order. Only those present on the page are shown (a section with nothing to show, such
 * as the work while its projects are drafts in production, is not rendered).
 */
export const LANDING_SECTIONS = ["work", "how", "questions"] as const;

/**
 * The header's words on a landing page, per language: the button to the form (the page's own
 * buttons say the same, config/landing-b.ts), the section links, and the link to the other language.
 */
export const LANDING_CHROME: Record<
  LandingLang,
  { action: string; sections: Record<(typeof LANDING_SECTIONS)[number], string>; switchTo: { short: string; label: string } }
> = {
  en: {
    action: "Free consultation",
    sections: { work: "Our work", how: "How it works", questions: "Questions" },
    switchTo: { short: "BM", label: "Baca dalam Bahasa Melayu" },
  },
  ms: {
    action: "Konsultasi percuma",
    sections: { work: "Projek kami", how: "Cara kami bekerja", questions: "Soalan" },
    switchTo: { short: "EN", label: "Read in English" },
  },
};

/**
 * The hero's face, from the ad group in the final URL (?ag=…): Rembayung for the shop and restaurant
 * ads, a finished home for everything else. Written into the Google Ads final URLs (commercial ad
 * groups: ?ag=commercial, or ?ag=kedai for the Malay one).
 */
export const COMMERCIAL_AD_GROUPS = ["commercial", "kedai"] as const;

/** The attribute on <html> that shows the commercial face (landing-b.css). */
export const FACE_ATTRIBUTE = "data-lp-face";

/**
 * Run as the page's HTML is read, before the hero is painted (FirstPaintScript), so the face that
 * shows is the right one from the first frame. LandingRuntime makes the same decision after a
 * navigation within the site, where this does not run.
 */
export const FACE_SCRIPT = `(function(){try{var a=new URLSearchParams(location.search).get("ag");if(${JSON.stringify(COMMERCIAL_AD_GROUPS)}.indexOf(a)>-1)document.documentElement.setAttribute(${JSON.stringify(FACE_ATTRIBUTE)},"commercial")}catch(e){}})()`;

export function faceFromSearch(search: string): "home" | "commercial" {
  const ag = new URLSearchParams(search).get("ag");
  return ag && (COMMERCIAL_AD_GROUPS as readonly string[]).includes(ag) ? "commercial" : "home";
}
