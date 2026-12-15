import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LandingRuntime } from "@/components/landing/LandingRuntime";
import { StickyCta } from "@/components/landing/StickyCta";
import type { Slide } from "@/components/landing/b/Gallery";
import { EnquiryB, HeroB, HowB, PlanB, QuestionsB, WorkB, type FounderCard, type HeroData, type WorkPanel } from "@/components/landing/b/sections";
import { LANDING_AREAS, landingFactsConfirmed } from "@/config/landing";
import { heroB, howB, LANDING_B_VARIANT, landingBMeta, trustLine, workB, type SlidePick } from "@/config/landing-b";
import { studioImagery } from "@/config/media";
import { whatsappHref } from "@/config/studio";
import { founders } from "@/config/people";
import { getProjects, projectImage, projectRole, publicImage, type Project } from "@/lib/content";
import { IS_PRODUCTION } from "@/lib/env";
import { pageMetadata } from "@/lib/seo";

export const ensureStatic = "navigation";

/*
 * The Google Ads landing page, variant B (December 2026): the only one since variant A
 * (/renovation-contractor-klang-valley) was retired on 2 Dec 2026. Since 14 Dec 2026 (the client's
 * second brief that day) it runs as one journey for a visitor arriving from an ad:
 * 1. hooked and trusting at once: Rembayung, a restaurant many visitors know, as the title ("Ever
 *    wondered who designed Rembayung's interior? We did."), then the promise, matched to the ad;
 * 2. committed by one tap: "What are you planning?", the form's first question, which keeps the
 *    answer and offers the next question or the work first;
 * 3. impressed: four projects explored here, the homes first, with their tabs held on screen and a
 *    way on to the next project and to the form at the end of each;
 * 4. confident: how a project runs (the quotation from a design) and the two founders;
 * 5. reassured: four short answers; and then
 * 6. enquiring: the one-question-at-a-time form, already at its second question for a visitor who
 *    answered the first.
 * A way to the form is always on screen: the header's button on a wide screen (with the page's
 * section links), the sticky bar on a phone. Every lead and event is tagged google-b
 * (config/landing-b.ts).
 *
 * A paid page: noindex (followed in production), out of the sitemap (app/sitemap.ts lists pages by
 * name), open to AdsBot (robots.txt names no rule for it), and the minimal landing chrome
 * (lib/landing/routes.ts). The page stays fully static: the one thing read from the address, the ad
 * group that names the service under the hero's title (?ag=…), is read in the browser inside its
 * own Suspense boundary (components/landing/b/AdMatch.tsx).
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

/** "Seri Wirani, Bangi": the project and its town, once. */
function place(p: Project) {
  const town = p.location?.split(",")[0]?.trim();
  return town && !p.title.includes(town) ? `${p.title}, ${town}` : p.title;
}

/**
 * A project's frames, in the order config/landing-b.ts gives them: each captioned with what it
 * shows. Photographs go through projectImage(), which drops anything provisional or pending, and a
 * render carries "Design proposal" on the picture. Loops are always real footage (a finished room,
 * or the works on site), never a proposal.
 */
function slidesFor(p: Project, picks: SlidePick[]): Slide[] {
  const slides: Slide[] = [];
  for (const pick of picks) {
    if ("loop" in pick) {
      const l = p.loops[pick.loop];
      if (l) slides.push({ kind: "loop", key: l.src, src: l.src, poster: l.poster, alt: l.alt, caption: pick.room });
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
          caption: pick.room,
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

  // The hero: Rembayung's pavilion, only while Rembayung is visible here (a draft is not, in
  // production). Otherwise the hero is the green, with the promise as its title.
  const remb = projects.find((p) => p.slug === heroB.picture.project && !p.placeholder) ?? null;
  const rembPicture = projectImage(remb, heroB.picture.photo);
  const hero: HeroData | null =
    // "Rembayung restaurant, Kampung Baru": what kind of place it is, so no one takes it for a home.
    remb && rembPicture
      ? { picture: rembPicture, caption: `${place(remb).replace(remb.title, `${remb.title} ${heroB.picture.kind}`)} · ${remb.scope.join(", ")} by ROUANG` }
      : null;

  // The work: one panel per visible project, in the config's order.
  const panels: WorkPanel[] = [];
  for (const pick of workB.projects) {
    const p = projects.find((x) => x.slug === pick.project && !x.placeholder);
    if (!p) continue;
    const slides = slidesFor(p, pick.slides);
    if (!slides.length) continue;
    const count = p.collection?.items.length ?? 0;
    const points = pick.points
      .filter((pt) => !pt.body.includes("{n}") || count > 0)
      .map((pt) => ({ title: pt.title, icon: pt.icon, body: pt.body.replace("{n}", String(count)) }));
    panels.push({
      slug: p.slug,
      title: p.title,
      status: pick.status,
      note: pick.note ?? pick.status,
      // The place, unless it is the project's name ("Ampang"), then the role (or the scope).
      meta: [p.location && p.location !== p.title ? p.location : null, pick.scopeOnly ? p.scope.join(", ") : projectRole(p)].filter(Boolean).join(" · "),
      lead: p.standfirst ?? p.summary,
      tagline: pick.tagline,
      points,
      slides,
      reel: pick.reel && p.reel && !p.visualisation ? p.reel : null,
    });
  }

  // The founders, in people.ts's order, each with the portrait the About page shows (and its focus).
  const portraits: Record<string, { image: ReturnType<typeof publicImage>; focus: string }> = {
    "Zhafiri Zainol": { image: publicImage(studioImagery.founderZhafiri), focus: "50% 30%" },
    "Shaidee Hafizi Khalid": { image: publicImage(studioImagery.founderShaidee), focus: "50% 20%" },
  };
  const founderCards: FounderCard[] = founders
    .filter((f) => howB.founders.lines[f.name])
    .map((f) => {
      const img = portraits[f.name]?.image;
      return {
        name: f.name,
        role: f.role,
        line: howB.founders.lines[f.name],
        portrait: img && !("pending" in img) && !img.provisional ? { ...img, focus: portraits[f.name].focus } : null,
      };
    });

  if (IS_PRODUCTION && (!hero || !panels.length)) {
    console.warn(`[landing] ${landingBMeta.path}: ${hero ? "" : "no Rembayung hero (unpublished), "}${panels.length ? "" : "no Work section, "}publish the projects before the campaign starts.`);
  }

  return (
    <>
      <LandingRuntime variant={LANDING_B_VARIANT} />
      <HeroB hero={hero} trust={trustLine()} />
      <PlanB variant={LANDING_B_VARIANT} />
      <WorkB panels={panels} />
      <HowB founders={founderCards} />
      <QuestionsB />
      <EnquiryB variant={LANDING_B_VARIANT} />
      <StickyCta
        label={heroB.action}
        whatsapp={whatsappHref("Hello ROUANG, I'd like to discuss a project.")}
        location={`landing_${LANDING_B_VARIANT}_float`}
      />
    </>
  );
}
