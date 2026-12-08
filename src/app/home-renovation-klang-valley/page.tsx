import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LandingRuntime } from "@/components/landing/LandingRuntime";
import { StickyCta } from "@/components/landing/StickyCta";
import type { Slide } from "@/components/landing/b/Gallery";
import { CloseB, Difference, EnquiryB, HeroB, QuestionsB, WorkB, type HeroFilmData } from "@/components/landing/b/sections";
import { LANDING_AREAS, landingFactsConfirmed } from "@/config/landing";
import { closeB, heroB, LANDING_B_VARIANT, landingBMeta, trustLine, workB } from "@/config/landing-b";
import { getProjects, projectImage, type Project } from "@/lib/content";
import { IS_PRODUCTION } from "@/lib/env";
import { pageMetadata } from "@/lib/seo";

export const ensureStatic = "navigation";

/*
 * The Google Ads landing page, variant B (December 2026): the only one since variant A
 * (/renovation-contractor-klang-valley) was retired on 2 Dec 2026. Film-led: one promise (the home
 * designed and quoted before construction begins) and the three stages behind it, the work, and a
 * one-question-at-a-time form, which starts in the hero. Every lead and event is tagged google-b
 * (config/landing-b.ts).
 *
 * A paid page: noindex (followed in production), out of the sitemap (app/sitemap.ts lists pages by
 * name), open to AdsBot (robots.txt names no rule for it), and the minimal landing chrome
 * (lib/landing/routes.ts). The page stays fully static: the one thing read from the address, the ad
 * group that sets the eyebrow (?ag=…), is read in the browser inside its own Suspense boundary
 * (components/landing/b/Eyebrow.tsx).
 */
const base = pageMetadata({
  title: landingBMeta.title,
  absoluteTitle: true,
  description: landingBMeta.description,
  path: landingBMeta.path,
  noindex: true,
});

// The production gate: the page states its areas and its construction as fact, so production serves
// it only once studio.ts confirms them (config/landing.ts). Until then it is a 404 with the direct
// contacts (not-found.tsx), whatever the launch check is set to.
const served = !IS_PRODUCTION || landingFactsConfirmed();

export const metadata: Metadata = served
  ? { ...base, robots: IS_PRODUCTION ? { index: false, follow: true } : base.robots }
  : { title: { absolute: "Page not available · ROUANG" }, robots: { index: false, follow: false } };

/** What the project's role is called on a picture: "Interior design", or "Interior design proposal" on a render. */
function role(p: Project) {
  return `${p.scope.join(", ")}${p.visualisation ? " proposal" : ""}`;
}

/** "Seri Wirani, Bangi": the project and its town, once. */
function place(p: Project) {
  const town = p.location?.split(",")[0]?.trim();
  return town && !p.title.includes(town) ? `${p.title}, ${town}` : p.title;
}

/**
 * The work strip's frames, in the order config/landing-b.ts gives them, from the projects visible
 * here: residential only, never a placeholder, and in production never a draft (getProjects()).
 * Photographs go through projectImage(), which also drops provisional and pending pictures.
 */
function workSlides(projects: Project[]): Slide[] {
  const slides: Slide[] = [];
  for (const pick of workB.slides) {
    const p = projects.find((x) => x.slug === pick.project && x.sector === "residential" && !x.placeholder);
    if (!p) continue;
    // "Ampang · Walk-in wardrobe · Interior design": the project, what the frame shows when the page
    // names it (config/landing-b.ts), and ROUANG's role.
    const caption = [place(p), pick.room, role(p)].filter(Boolean).join(" · ");
    if ("loop" in pick) {
      // Footage of a finished room is never a proposal.
      const l = !p.visualisation ? p.loops[pick.loop] : undefined;
      if (l) slides.push({ kind: "loop", key: l.src, src: l.src, poster: l.poster, alt: l.alt, caption });
    } else {
      const img = projectImage(p, pick.photo);
      if (img) {
        slides.push({
          kind: "photo",
          key: img.src,
          src: img.src,
          width: img.width,
          height: img.height,
          alt: img.alt,
          focus: pick.focus ?? img.focus ?? "50% 50%",
          caption,
          proposal: p.visualisation,
        });
      }
    }
  }
  return slides;
}

export default async function HomeRenovationLandingPage() {
  if (!served) {
    console.error(
      `[landing] ${landingBMeta.path} is not served: src/config/studio.ts must confirm the service areas it names (${LANDING_AREAS.join(", ")}) and the renovation and project management capabilities. The route is a 404 until then.`,
    );
    notFound();
  }

  const projects = await getProjects();

  // The hero film: Ampang's own footage, only while Ampang is visible here (a draft is not, in
  // production), and only with both cuts. Otherwise the hero is the green, with words alone.
  const ampang = projects.find((p) => p.slug === heroB.filmProject && !p.visualisation && !p.placeholder) ?? null;
  const f = ampang?.film;
  // The still is what a screen reader meets (the moving film is hidden from it), so its description
  // names the room, not the camera's move: "A slow move onto the master bedroom's backlit headboard
  // wall" becomes "Ampang: the master bedroom's backlit headboard wall".
  const shows = f?.caption?.replace(/^an? (?:slow |gentle )?(?:move|push|pan|glide|drift|walk)(?: in)? (?:onto|into|across|through|over|along|to) /i, "");
  const film: HeroFilmData | null =
    ampang && f?.narrow && f.wide
      ? {
          narrow: { src: f.narrow.src, poster: f.narrow.poster, width: f.narrow.width, height: f.narrow.height },
          wide: { src: f.wide.src, poster: f.wide.poster, width: f.wide.width, height: f.wide.height },
          alt: shows ? `${ampang.title}: ${shows.charAt(0).toLowerCase()}${shows.slice(1)}` : `${ampang.title}, filmed by ROUANG`,
          caption: `${ampang.title} · ${ampang.scope.join(", ")} by ROUANG`,
        }
      : null;

  const slides = workSlides(projects);
  const real = slides.some((s) => s.kind === "loop" || !s.proposal);
  const proposals = slides.some((s) => s.kind === "photo" && s.proposal);
  if (IS_PRODUCTION && (!film || !slides.length)) {
    console.warn(`[landing] ${landingBMeta.path}: ${film ? "" : "no hero film (Ampang unpublished), "}${slides.length ? "" : "no Work section, "}publish Ampang before the campaign starts.`);
  }

  return (
    <>
      <LandingRuntime variant={LANDING_B_VARIANT} />
      <HeroB film={film} trust={trustLine()} variant={LANDING_B_VARIANT} />
      <Difference />
      <WorkB slides={slides} real={real} proposals={proposals} />
      <EnquiryB variant={LANDING_B_VARIANT} />
      <QuestionsB />
      <CloseB />
      <StickyCta label={closeB.action} />
    </>
  );
}
