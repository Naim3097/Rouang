import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LandingRuntime } from "@/components/landing/LandingRuntime";
import { StickyCta } from "@/components/landing/StickyCta";
import { LANDING_AREAS, landingFactsConfirmed } from "@/config/landing";
import { HERO_PICTURES, LANDING_B_VARIANT, WORK_PICKS, landingCopy, landingMeta, trustLine, type HeroFace, type LandingLang, type SlidePick } from "@/config/landing-b";
import { studioImagery } from "@/config/media";
import { founders } from "@/config/people";
import { whatsappHref } from "@/config/studio";
import { getProjects, projectImage, projectRole, publicImage, type Project } from "@/lib/content";
import { IS_PRODUCTION } from "@/lib/env";
import { pageMetadata } from "@/lib/seo";
import type { Slide } from "./Gallery";
import { EnquiryB, HeroB, HowB, PlanB, QuestionsB, WorkB, type FounderCard, type HeroData, type WorkPanel } from "./sections";

/*
 * The paid landing page, variant B, in either language: English at /home-renovation-klang-valley,
 * Malay at /renovasi-klang-valley (since 22 Dec 2026; the routes are app/home-renovation-klang-valley
 * and app/renovasi-klang-valley). One journey for a visitor arriving from an ad:
 * 1. the first screen matched to the ad: a finished home (Ampang) for the home ads, Rembayung for
 *    the shop and restaurant ads (?ag=commercial, ?ag=kedai), with "Free consultation" and "WhatsApp
 *    us" on it;
 * 2. committed by one tap: "What are you planning?", the form's first question;
 * 3. impressed: four projects explored here, the homes first;
 * 4. confident: how a project runs (the quotation from a design) and the two founders;
 * 5. reassured: four short answers; and then
 * 6. enquiring: the three-screen form, sent by WhatsApp.
 * A way to the form is always on screen: the header's button on a wide screen, the sticky bar on a
 * phone. Every lead and event is tagged google-b; the page's address says which language.
 *
 * A paid page: noindex (followed in production), out of the sitemap, open to AdsBot, and the minimal
 * landing chrome (lib/landing/routes.ts). The page stays fully static: the ad group (?ag=…) is read in
 * the browser, before the first paint (lib/landing/routes.ts, FACE_SCRIPT).
 */

// The production gate: the page states its areas and its construction as fact, so production serves
// it only once studio.ts confirms them (config/landing.ts). Until then it is a 404 with the direct
// contacts (not-found.tsx), whatever the launch check is set to.
const served = !IS_PRODUCTION || landingFactsConfirmed();

/** The page's metadata, with the other language named as its alternate. */
export function landingMetadata(lang: LandingLang): Metadata {
  const meta = landingMeta(lang);
  if (!served) return { title: { absolute: "Page not available · ROUANG" }, robots: { index: false, follow: false } };
  const base = pageMetadata({ title: meta.title, absoluteTitle: true, description: meta.description, path: meta.path, noindex: true });
  return {
    ...base,
    robots: IS_PRODUCTION ? { index: false, follow: true } : base.robots,
    alternates: {
      ...base.alternates,
      languages: { "en-MY": landingMeta("en").path, "ms-MY": landingMeta("ms").path },
    },
  };
}

/** A caption from the copy's tokens: {location}, {role}, {title}, {town}, {scope}. */
function fill(template: string, p: Project) {
  const values: Record<string, string> = {
    location: p.location ?? "",
    role: projectRole(p),
    title: p.title,
    town: p.location?.split(",")[0]?.trim() ?? "",
    scope: p.scope.join(", "),
  };
  return template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");
}

/**
 * A project's frames, in the order config/landing-b.ts gives them, each captioned with what it shows.
 * Photographs go through projectImage(), which drops anything provisional or pending, and a render
 * carries "Design proposal" on the picture. Loops are always real footage, never a proposal.
 */
function slidesFor(p: Project, picks: SlidePick[], rooms: string[]): Slide[] {
  const slides: Slide[] = [];
  picks.forEach((pick, i) => {
    const caption = rooms[i] ?? "";
    if ("loop" in pick) {
      const l = p.loops[pick.loop];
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
  });
  return slides;
}

export async function LandingPage({ lang }: { lang: LandingLang }) {
  const c = landingCopy(lang);
  if (!served) {
    console.error(
      `[landing] ${landingMeta(lang).path} is not served: src/config/studio.ts must confirm the service areas it names (${LANDING_AREAS.join(", ")}) and the renovation and project management capabilities. The route is a 404 until then.`,
    );
    notFound();
  }

  const projects = await getProjects();
  const visible = (slug: string) => projects.find((p) => p.slug === slug && !p.placeholder) ?? null;

  // The hero's faces, the home first (the default and the LCP): each only while its project and
  // picture are visible here (a draft is not, in production).
  const heroes: HeroData[] = [];
  for (const face of ["home", "commercial"] as HeroFace[]) {
    const pick = HERO_PICTURES[face];
    const p = visible(pick.project);
    const picture = projectImage(p, pick.photo);
    if (p && picture) heroes.push({ face, picture, caption: fill(c.hero.faces[face].caption, p), focus: pick.focus, ridge: pick.ridge });
  }

  // The work: one panel per visible project, in WORK_PICKS's order.
  const panels: WorkPanel[] = [];
  for (const pick of WORK_PICKS) {
    const p = visible(pick.project);
    const words = c.work.projects[pick.project];
    if (!p || !words) continue;
    const slides = slidesFor(p, pick.slides, words.rooms);
    if (!slides.length) continue;
    const count = p.collection?.items.length ?? 0;
    const points = words.points
      .map((pt, i) => ({ ...pt, icon: pick.icons[i] }))
      .filter((pt) => pt.icon && (!pt.body.includes("{n}") || count > 0))
      .map((pt) => ({ title: pt.title, icon: pt.icon, body: pt.body.replace("{n}", String(count)) }));
    panels.push({
      slug: p.slug,
      title: p.title,
      status: words.status,
      note: words.note ?? words.status,
      // The place, unless it is the project's name ("Ampang"), then the role (or the scope).
      meta: [p.location && p.location !== p.title ? p.location : null, pick.scopeOnly ? p.scope.join(", ") : projectRole(p)].filter(Boolean).join(" · "),
      // The case study's standfirst is in English: the English page uses it, the Malay page its own line.
      lead: lang === "en" ? (p.standfirst ?? p.summary) : (words.lead ?? words.tagline),
      tagline: words.tagline,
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
    .filter((f) => c.how.founders.lines[f.name])
    .map((f) => {
      const img = portraits[f.name]?.image;
      return {
        name: f.name,
        role: f.role,
        line: c.how.founders.lines[f.name],
        portrait: img && !("pending" in img) && !img.provisional ? { ...img, focus: portraits[f.name].focus } : null,
      };
    });

  if (IS_PRODUCTION && (!heroes.length || !panels.length)) {
    console.warn(`[landing] ${landingMeta(lang).path}: ${heroes.length ? "" : "no hero picture (unpublished), "}${panels.length ? "" : "no Work section, "}publish the projects before the campaign starts.`);
  }

  // WhatsApp with a greeting in the page's language; null until the studio's number is confirmed.
  const wa = whatsappHref(c.whatsapp.greeting);

  return (
    <div lang={lang === "ms" ? "ms-MY" : undefined}>
      <LandingRuntime variant={LANDING_B_VARIANT} />
      <HeroB heroes={heroes} trust={trustLine(lang)} c={c} wa={wa} variant={LANDING_B_VARIANT} />
      <PlanB c={c} variant={LANDING_B_VARIANT} />
      <WorkB panels={panels} c={c} />
      <HowB founders={founderCards} c={c} />
      <QuestionsB c={c} />
      <EnquiryB c={c} variant={LANDING_B_VARIANT} wa={wa} />
      <StickyCta label={c.action} whatsapp={wa} whatsappLabel={c.whatsapp.float} location={`landing_${LANDING_B_VARIANT}_float`} />
    </div>
  );
}
