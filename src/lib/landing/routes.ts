/**
 * The paid landing pages. On these routes the site's chrome steps back (SiteHeader shows the
 * wordmark and one button; HideOnLanding removes the footer and the mobile action bar) and the
 * page brings its own compact footer and sticky call to action.
 *
 * Plain data, safe to import from client components. The pages are noindex and out of the sitemap.
 * Variant A (/renovation-contractor-klang-valley) was retired on 2 Dec 2026, never deployed: its
 * address is a plain 404.
 */
export const LANDING_PATHS = [
  "/home-renovation-klang-valley", // variant B (config/landing-b.ts)
] as const;

export function isLandingPath(pathname: string | null | undefined) {
  if (!pathname) return false;
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return (LANDING_PATHS as readonly string[]).includes(path);
}

/** The enquiry section's id on every landing page: every call to action leads there. */
export const ENQUIRY_ANCHOR = "enquiry";

/**
 * The landing page's own sections, linked from the header on a wide screen (LandingSectionNav), in
 * the page's order. Only those present on the page are shown (a section with nothing to show, such
 * as the work while its projects are drafts in production, is not rendered).
 */
export const LANDING_SECTIONS = [
  { id: "work", label: "Our work" },
  { id: "how", label: "How it works" },
  { id: "questions", label: "Questions" },
] as const;
