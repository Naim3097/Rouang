import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { CurveRule } from "@/components/brand/Brand";
import { Collection, GalleryRow, planGallery } from "@/components/projects/Gallery";
import { shownImage } from "@/components/projects/images";
import { TitleBlock } from "@/components/projects/TitleBlock";
import { MoreProjects, otherProjects } from "@/components/projects/MoreProjects";
import { DraftTag } from "@/components/projects/ProjectIndex";
import { Reel } from "@/components/projects/Reel";
import { ButtonLink } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Figure } from "@/components/ui/Figure";
import { Film, type FilmSource } from "@/components/ui/Film";
import { HeroImage } from "@/components/ui/HeroImage";
import { Pending } from "@/components/ui/Section";
import { Label } from "@/components/ui/Typography";
import { getProject, getProjects, getServices, type Project, projectRole, projectStage, staticSlugs } from "@/lib/content";
import type { Image as ImageData } from "@/lib/content/schema";
import { SHOW_DRAFTS, SHOW_NOTES } from "@/lib/env";
import { pageMetadata } from "@/lib/seo";

export const ensureStatic = "navigation";
// Every slug is prerendered and quick to fetch, so a navigation that waits for the static
// payload is acceptable. Content stays in the HTML instead of a hidden Suspense segment.
export const instant = false;

export async function generateStaticParams() {
  return staticSlugs(await getProjects());
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) return {};
  return pageMetadata({
    title: p.seo.title ?? `${p.title}: ${p.type} interior design${p.location ? `, ${p.location}` : ""}`,
    description: p.seo.description ?? p.summary,
    path: `/projects/${p.slug}`,
    noindex: p.placeholder,
  });
}

type Chapter = { key: string; label: string; title: string; body: string | null; hint: string };

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  const [projects, services] = await Promise.all([getProjects(), getServices()]);
  // The foot of the page: the other projects, starting with the one after this (round 11).
  const others = otherProjects(projects, project.slug);
  const related = services.filter((s) => project.services.includes(s.slug));

  const hero = shownImage(project.hero);
  const gallery = project.gallery.map((g) => shownImage(g)).filter((g) => g !== null);
  const showStubs = SHOW_NOTES && !project.placeholder;

  const chapters: Chapter[] = [
    { key: "brief", label: "The brief", title: "What the space had to do", body: project.brief, hint: "The client's brief in a few sentences: who uses the space, what was wrong with it, what had to change." },
    { key: "concept", label: "The idea", title: "The thought that organised it", body: project.concept, hint: "The design concept in ROUANG's own words." },
    { key: "planning", label: "The plan", title: "How the space was arranged", body: project.planning, hint: "Spatial planning decisions: circulation, zoning, seating or storage, and why." },
    { key: "lighting", label: "Light", title: "Day and evening", body: project.lighting, hint: "How natural and artificial light were handled." },
  ];
  const visibleChapters = chapters.filter((c) => c.body || showStubs);

  // Photographs are threaded through the story rather than parked at the end, a row at a time: the
  // first row opens the case study, each chapter with its own words gets the next, and the rest close
  // it. A chapter still awaiting the studio's words (a stub, shown on the development server only)
  // takes none, so the rows fall the same way there as on every deployed site. Chapters are numbered
  // in the order they show, so a missing one leaves no gap in the numbering.
  // A project with a film of its own opens the case study with it instead of the first row (round 17),
  // and the rows start with the first chapter. One with a complete set (`collection`) shows the
  // rest of its photographs there, so the rows left over are not shown again at the end.
  const rows = planGallery(gallery);
  const lead = project.reel ? null : (rows[0] ?? null);
  let cursor = project.reel ? 0 : 1;
  const threaded = visibleChapters.map((c) => (c.body ? (rows[cursor++] ?? null) : null));
  const remainder = project.collection ? [] : rows.slice(cursor);
  const collection = project.collection
    ? { ...project.collection, items: project.collection.items.map((g) => shownImage(g)).filter((g) => g !== null) }
    : null;
  const collectionNoun = project.visualisation ? "visualisations" : "photographs";

  // The ground the closing section follows: the last section rendered above it (the sections run
  // facts, chapters, In motion, materials, constraints, more photographs). On the same Milky White,
  // a curve rule divides the two and the section above gives the space; after a change of ground
  // (the grey materials band, or a dark one), the change itself divides them, as on /projects, so
  // the closing section takes a section's full space above its heading and draws no rule.
  const groundAbove = remainder.length
    ? "kapur"
    : project.challenges.length || showStubs
      ? "dark"
      : collection?.after === "materials"
        ? "kapur"
        : project.materials.length
          ? "deep"
          : project.loops.length
            ? "dark"
            : "kapur";

  // The sector, unless the type already says it ("Residential", round 17), then the stage.
  const sector = project.sector === "commercial" ? "Commercial" : "Residential";
  const facts = [project.type === sector ? null : sector, project.type, project.location, projectStage(project)]
    .filter(Boolean)
    .join(" · ");

  // Images too small to fill a large screen open inset, at a size they can hold, unless the project
  // asks for its opener full-bleed (heroBleed: Rembayung opens on its listing card, round 12).
  const insetHero = !!hero && !("pending" in hero) && hero.width < 1800 && !project.film && !project.heroBleed;
  const single = project.loops.length === 1;

  return (
    <article>
      {insetHero && hero && !("pending" in hero) ? (
        <header data-tone="dark" className="relative">
          <div className="page-x pb-16 pt-[calc(var(--header-h)+1.5rem)] sm:pb-24">
            <Breadcrumbs tone="dark" items={[{ name: "Projects", href: "/projects" }, { name: project.title, href: `/projects/${project.slug}` }]} />
            <div className="page-grid mt-16 gap-y-8 sm:mt-24">
              <div className="col-span-12 lg:col-span-8">
                <h1 className="flex flex-col">
                  <span className="t-headline-hero mt-4 block">
                    {project.title}
                    {project.isDraft ? <DraftTag placeholder={project.placeholder} /> : null}
                  </span>
                  <span className="t-label order-first block text-kapur">{facts}</span>
                </h1>
              </div>
              <p className="t-sub col-span-12 max-w-[40rem] self-end text-kapur/85 lg:col-span-4">{project.standfirst ?? project.summary}</p>
            </div>
            {/* A render keeps its own proportions, uncropped. It is never wider than its file, nor
                taller than min(75svh, 760px), so a landscape phone still sees all of it. */}
            <ViewTransition name={`project-${project.slug}`} share="project-image" default="none">
              <div
                className="relative mx-auto mt-14 w-full sm:mt-20"
                style={{
                  maxWidth: `min(${hero.width}px, min(75svh, 760px) * ${(hero.width / hero.height).toFixed(4)})`,
                  aspectRatio: `${hero.width}/${hero.height}`,
                }}
              >
                <Image
                  src={hero.src}
                  alt={hero.alt}
                  fill
                  loading="eager"
                  fetchPriority="high"
                  sizes={`min(${hero.width}px, 92vw, ${Math.ceil((75 * hero.width) / hero.height)}vh, ${Math.ceil((760 * hero.width) / hero.height)}px)`}
                  quality={85}
                  className="object-cover"
                />
              </div>
            </ViewTransition>
          </div>
        </header>
      ) : (
      /* ——— Opening: the photograph with the title set on it. Four-fifths of the screen, not all of
         it, so the first line of the case study already shows beneath it. ——— */
      <header data-tone="dark" className="relative min-h-[80svh] overflow-hidden">
        <div className="absolute inset-0">
          {hero ? (
            <ViewTransition name={`project-${project.slug}`} share="project-image" default="none">
              <div className="absolute inset-0">
                {"pending" in hero ? (
                  <Figure image={hero} sizes="100vw" aspect="auto" tone="dark" reveal={false} className="h-full" />
                ) : (
                  // With a film, the still is the film's own first frame, so the loop takes over seamlessly.
                  <HeroImage image={openerStill(hero, project.film)} narrowSizes="100vw" />
                )}
              </div>
            </ViewTransition>
          ) : null}
          {project.film ? <Film sources={filmSources(project.film)} label={project.film.caption ?? `Film of ${project.title}`} /> : null}
          <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/35 to-ink/10" aria-hidden="true" />
          {/* A second scrim under the header, so navigation stays legible over bright ceilings. */}
          <div className="absolute inset-x-0 top-0 h-64 bg-linear-to-b from-ink/85 via-ink/60 to-transparent" aria-hidden="true" />
        </div>

        <div className="page-x relative flex min-h-[80svh] flex-col justify-between pb-12 pt-[calc(var(--header-h)+1.5rem)] sm:pb-16">
          <Breadcrumbs tone="photo" items={[{ name: "Projects", href: "/projects" }, { name: project.title, href: `/projects/${project.slug}` }]} />
          <div>
            {/* The name comes first in the heading; the facts line is shown above it. */}
            <h1 className="flex flex-col">
              <span className="t-headline-hero mt-4 block">
              {project.title}
              {project.isDraft ? <DraftTag placeholder={project.placeholder} /> : null}
              </span>
              <span className="t-label order-first block text-kapur">{facts}</span>
            </h1>
            <p className="t-sub mt-7 max-w-[40rem] text-kapur/85">{project.standfirst ?? project.summary}</p>
          </div>
        </div>
      </header>
      )}

      {/* ——— Facts and scope ——— */}
      <section data-tone="light" className="bg-kapur text-ink">
        <div className="page-x section-y">
          <div className="page-grid gap-y-12">
            <div className="col-span-12 lg:col-span-4">
              {/* Every section label in the page's margin is a pill: the story's chapters are
                  numbered, the sections around them are not. */}
              <Label pill className="text-ink-muted">
                Project
              </Label>
              <TitleBlock project={project} className="mt-6" />
              {project.photography.credit ? (
                <p className="t-caption mt-4 text-ink-muted">Photography: {project.photography.credit}</p>
              ) : null}
              {project.visualisation ? (
                <p className="t-caption mt-4 border-l border-rikyu pl-3 text-ink-muted">
                  The images on this page are design visualisations prepared by ROUANG, not photographs of the
                  finished space.
                  {/* Round 17: a proposal now being built can show real footage from the site. */}
                  {project.loops.length ? " The clips under In motion were filmed on site." : ""}
                </p>
              ) : null}
            </div>
            <div className="col-span-12 lg:col-span-7 lg:col-start-6">
              <p className="t-sub max-w-[40rem]">{project.summary}</p>
              {project.html ? <div className="prose-rouang mt-8 text-ink-soft" dangerouslySetInnerHTML={{ __html: project.html }} /> : null}
              {showStubs && project.todo.length ? (
                <div className="mt-10">
                  <Pending title="Open items for this case study">
                    <ul className="list-disc space-y-1 pl-4">
                      {project.todo.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </Pending>
                </div>
              ) : null}
            </div>
          </div>
          {project.reel ? (
            <Reel {...project.reel} className="mt-20 sm:mt-28" />
          ) : lead ? (
            <GalleryRow row={lead} className="mt-20 sm:mt-28" />
          ) : null}
        </div>
      </section>

      {/* ——— The story, in chapters, with photographs between them ——— */}
      {visibleChapters.length ? (
        <section data-tone="light" className="bg-kapur pb-[var(--section-space)] text-ink" aria-label="Case study">
          <div className="page-x space-y-24 sm:space-y-36">
            {visibleChapters.map((c, i) => (
              <div key={c.key}>
                <div className="page-grid gap-y-6">
                  <div className="col-span-12 lg:col-span-3">
                    <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
                      <Label pill index={String(i + 1).padStart(2, "0")} className="text-ink-muted">
                        {c.label}
                      </Label>
                    </div>
                  </div>
                  <div className="col-span-12 lg:col-span-7 lg:col-start-5">
                    <h2 className="t-headline">{c.title}</h2>
                    {c.body ? (
                      <div className="mt-6 space-y-5 text-ink-soft">
                        {c.body.split(/\n\s*\n/).map((para, k) => (
                          <p key={k}>{para}</p>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-6">
                        <Pending title={c.label}>{c.hint}</Pending>
                      </div>
                    )}
                  </div>
                </div>
                {threaded[i] ? <GalleryRow row={threaded[i]} className="mt-16 sm:mt-24" /> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* ——— Short loops of real footage ——— */}
      {project.loops.length ? (
        <section data-tone="dark" aria-labelledby="motion-title">
          <div className="page-x section-y">
            <div className="page-grid gap-y-10">
              <div className="col-span-12 lg:col-span-3">
                <Label as="h2" pill className="text-mouse">
                  <span id="motion-title">In motion</span>
                </Label>
              </div>
              {/* One loop is shown at a readable size with its caption set beside it, so the band is
                  not left half empty; more sit in a row. Three on a phone: the first across the width
                  and two under it, rather than one left on its own. */}
              <ul
                className={`col-span-12 grid gap-[var(--grid-gap)] lg:col-span-9 ${
                  single
                    ? "grid-cols-1"
                    : project.loops.length === 2
                      ? "grid-cols-2"
                      : `grid-cols-2 sm:grid-cols-3 ${project.loops.length === 3 ? "[&>li:first-child]:col-span-2 sm:[&>li:first-child]:col-span-1" : ""}`
                }`}
              >
                {project.loops.map((l, i) => (
                  <li key={l.src}>
                    {/* A lone portrait loop: never wider than 26rem, nor taller than 75svh (a 4:5 frame
                        60svh wide), so it fits a landscape phone; its caption sits beside it from md. */}
                    <figure
                      className={
                        single
                          ? "md:grid md:grid-cols-[min(26rem,60svh)_minmax(0,24rem)] md:items-end md:gap-x-[var(--grid-gap)]"
                          : undefined
                      }
                    >
                      <div className={`relative aspect-[4/5] overflow-hidden bg-ink-raised ${single ? "max-w-[min(26rem,60svh)]" : ""}`}>
                        <Image src={l.poster} alt={l.alt} fill sizes={loopSizes(project.loops.length, i)} quality={78} className="object-cover" />
                        <Film sources={[{ src: l.src }]} label={l.alt} compact />
                      </div>
                      {single ? (
                        <figcaption className="mt-3 md:mt-0 md:pb-1">
                          <span className="t-label block text-mouse">Filmed at {project.title}</span>
                          {l.caption ? <span className="t-caption mt-2 block text-kapur/80 md:t-sub md:mt-4">{l.caption}</span> : null}
                        </figcaption>
                      ) : l.caption ? (
                        <figcaption className="t-caption mt-3 text-mouse">{l.caption}</figcaption>
                      ) : null}
                    </figure>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ) : null}

      {/* ——— Materials ——— */}
      {project.materials.length || showStubs ? (
        <section data-tone="light" className="bg-kapur-deep text-ink" aria-labelledby="materials-title">
          <div className="page-x section-y">
            <div className="page-grid gap-y-10">
              <div className="col-span-12 lg:col-span-3">
                {/* The section has no title of its own, so its label is its heading (as In motion). */}
                <Label as="h2" pill className="text-ink-muted">
                  <span id="materials-title">Materials and finishes</span>
                </Label>
              </div>
              <div className="col-span-12 lg:col-span-8 lg:col-start-5">
                {project.materials.length ? (
                  <dl className="grid border-t border-ink/15 sm:grid-cols-2 sm:gap-x-[var(--grid-gap)]">
                    {project.materials.map((m) => (
                      <div key={m.name} className="border-b border-ink/15 py-5">
                        <dt className="t-title">{m.name}</dt>
                        <dd className="t-meta mt-2 text-ink-soft">{m.note}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <Pending title="Material palette">The main materials and finishes, each with a line on why it was chosen.</Pending>
                )}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* ——— The complete set of photographs, after the materials (round 17) ——— */}
      {collection?.after === "materials" && collection.items.length ? (
        <section data-tone="light" className="bg-kapur text-ink" aria-labelledby="collection-title">
          <div className="page-x section-y">
            <Label as="h2" pill className="text-ink-muted">
              <span id="collection-title">{collection.label}</span>
            </Label>
            <div className="mt-10 sm:mt-14">
              <Collection items={collection.items} show={collection.show} noun={collectionNoun} />
            </div>
          </div>
        </section>
      ) : null}

      {/* ——— Constraints and responses ——— */}
      {project.challenges.length || showStubs ? (
        <section data-tone="dark" className="relative">
          <div className="page-x section-y">
            <div className="page-grid gap-y-10">
              <div className="col-span-12 lg:col-span-3">
                <Label pill className="text-mouse">
                  Problems worth solving
                </Label>
              </div>
              <div className="col-span-12 lg:col-span-8 lg:col-start-5">
                <h2 className="t-headline">
                  <span className="block">Constraint,</span>
                  <span className="t-follow block text-rikyu">then response.</span>
                </h2>
                {project.challenges.length ? (
                  <ol className="mt-12 border-t border-kapur/15">
                    {project.challenges.map((c, i) => (
                      <li key={i} className="grid gap-5 border-b border-kapur/15 py-8 sm:grid-cols-[3rem_1fr_1fr] sm:gap-8">
                        <span className="t-label tabular-nums text-mouse">{String(i + 1).padStart(2, "0")}</span>
                        <p>{c.constraint}</p>
                        <p className="text-kapur/80">
                          <span className="t-label mb-2 block text-rikyu">Response</span>
                          {c.response}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <div className="mt-10">
                    <Pending title="Constraints and responses" tone="dark">
                      Two to four real problems on this project and what was decided in response.
                    </Pending>
                  </div>
                )}
                {project.quote && (project.quote.approved || SHOW_DRAFTS) ? (
                  <blockquote className="mt-16 max-w-[38rem]">
                    <p className="t-quote">&ldquo;{project.quote.text}&rdquo;</p>
                    <footer className="t-caption mt-4 text-mouse">{project.quote.attribution}</footer>
                  </blockquote>
                ) : null}
              </div>
            </div>
            {/* The complete set, under the constraints it answers (round 17). */}
            {collection?.after === "challenges" && collection.items.length ? (
              <div className="mt-20 sm:mt-28">
                <Label as="h3" pill className="text-mouse">
                  {collection.label}
                </Label>
                <div className="mt-10 sm:mt-14">
                  <Collection items={collection.items} show={collection.show} noun={collectionNoun} tone="dark" />
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* ——— The rest of the photographs ——— */}
      {remainder.length ? (
        <section data-tone="light" className="bg-kapur text-ink" aria-label="More photographs">
          <div className="page-x section-y space-y-[var(--grid-gap)]">
            {remainder.map((row, i) => (
              <GalleryRow key={i} row={row} />
            ))}
          </div>
        </section>
      ) : null}

      {/* ——— Related services and the next step ——— */}
      <section data-tone="light" className="bg-kapur text-ink">
        <div className={`page-x ${groundAbove === "kapur" ? "pb-[var(--section-space)]" : "section-y"}`}>
          {groundAbove === "kapur" ? <CurveRule className="mb-16 text-ink/25" at="30%" /> : null}
          <div className="page-grid gap-y-10">
            <div className="col-span-12 lg:col-span-6">
              <h2 className="t-headline">
                <span className="block">Planning something similar?</span>
                <span className="t-follow block text-rikyu">Start with a conversation.</span>
              </h2>
              <div className="mt-10 flex flex-wrap gap-3">
                {/* An ink focus ring: in the button's own Milky White it would vanish into the page. */}
                <ButtonLink href={`/contact?project=${project.sector}`} variant="dark" className="focus-visible:outline-ink">
                  Discuss your project
                </ButtonLink>
              </div>
            </div>
            {related.length ? (
              <div className="col-span-12 lg:col-span-4 lg:col-start-9">
                {/* "Related", not "on this project": ROUANG's part (below) can be narrower than the service. */}
                <p className="t-label text-ink-muted">Related service</p>
                <ul className="mt-5 border-t border-ink/15">
                  {related.map((s) => (
                    <li key={s.slug} className="border-b border-ink/15">
                      <Link href={`/services/${s.slug}`} className="link-fade flex min-h-14 items-center py-4 font-medium">
                        {s.navLabel}
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="t-caption mt-4 text-ink-muted">
                  ROUANG&rsquo;s role on this project: {projectRole(project).toLowerCase()}.
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <MoreProjects projects={others} />
    </article>
  );
}

/**
 * The poster's `sizes`, matching the In motion band: one loop at most 416px wide and 60vh (its cap);
 * two side by side; three or more in threes from 640px (in the band's nine columns from 1024px), and
 * in twos on a phone, where the first of exactly three runs the full width.
 */
function loopSizes(count: number, i: number) {
  if (count === 1) return "min(92vw, 416px, 60vh)";
  if (count === 2) return "(min-width: 1024px) 35vw, 46vw";
  return `(min-width: 1024px) 24vw, (min-width: 640px) 31vw, ${count === 3 && i === 0 ? "92vw" : "46vw"}`;
}

/** Phones get the narrow clip and larger screens the wide one; a missing one leaves those screens the still. */
function filmSources(film: NonNullable<Project["film"]>): FilmSource[] {
  // The first source whose media query matches is the one played, so the wide clip is the fallback.
  return [
    ...(film.narrow ? [{ src: film.narrow.src, media: "(max-width: 1023px)" }] : []),
    ...(film.wide ? [{ src: film.wide.src, media: film.narrow ? undefined : "(min-width: 1024px)" }] : []),
  ];
}

/**
 * The opening still. With a film it is the film's own first frame on the screens the film plays on,
 * and the case study's photograph everywhere else.
 */
function openerStill(hero: ImageData, film: Project["film"]): ImageData {
  if (!film) return hero;
  const heroWide = hero.wide ?? { src: hero.src, width: hero.width, height: hero.height };
  const narrow = film.narrow
    ? { src: film.narrow.poster, width: film.narrow.width, height: film.narrow.height, focus: "50% 50%" }
    : { src: hero.src, width: hero.width, height: hero.height, focus: hero.focus };
  const wide = film.wide ? { src: film.wide.poster, width: film.wide.width, height: film.wide.height } : heroWide;
  // When the film covers every screen, the still is always its first frame, so it takes the film's description.
  const alt = film.wide && film.narrow && film.caption ? film.caption : hero.alt;
  return { ...hero, ...narrow, wide, alt };
}
