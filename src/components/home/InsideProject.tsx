import Image from "next/image";
import type { CSSProperties } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Crosses, Pending, Section } from "@/components/ui/Section";
import { Label, TitlePair } from "@/components/ui/Typography";
import type { Project } from "@/lib/content";
import { publicImage } from "@/lib/content";
import { SHOW_DRAFTS } from "@/lib/env";

/* ——— 04 Inside a project: a walk into the flagship, each room a full-bleed card coming up over the
   last, the words gathered in one band at its foot (round 13) ——— */

/**
 * The walk, in the order it is taken: from the dining room in to the grain of the timber, so each
 * step forward is also a step closer. Photographs of the finished interior only (the client's edited
 * versions, round 10), and not the ones 01 Work and What we do already show. Each room has a short
 * name and one line, saying only what its photograph shows. Five rooms at most:
 * styles/home/inside.css lists a stage for each.
 *
 * Every photograph is a portrait (the first space 9:16, the rest 3:4) and fills the
 * whole section, so `focus` (object-position) carries both crops at once. On a landscape screen
 * the photograph runs the full width and its height is cut: the second number picks the band kept.
 * On a phone the photograph runs the full height and its width is cut: the first number picks the
 * strip kept. Each keeps its subject in the open part of the screen, above the band of words at its
 * foot.
 */
const WALK = [
  {
    file: "rembayung-gable-dining",
    name: "The dining room",
    caption: "Rattan-backed chairs beneath the glazed gable.",
    focus: "46% 51%",
  },
  {
    file: "rembayung-brick-wall",
    name: "The brick wall",
    caption: "Batik set into timber screens, beside stained glass in green and blue.",
    focus: "50% 34%",
  },
  {
    file: "rembayung-batik-shelves",
    name: "The batik",
    caption: "Folded on open timber shelves, within a louvred screen.",
    focus: "26% 42%",
  },
  {
    file: "rembayung-screen-frames",
    name: "The screens",
    caption: "Slatted timber on posts and braced arms, hung with rattan pendants.",
    focus: "44% 40%",
  },
  {
    file: "rembayung-timber-bracket",
    name: "The grain",
    caption: "A braced timber arm, carrying a rattan lamp.",
    focus: "44% 46%",
  },
] as const;

type Frame = {
  src: string;
  alt: string;
  name: string;
  caption: string;
  focus: string;
  /** How wide the photograph is drawn when it fills the stage (cover). */
  sizes: string;
};

/**
 * A photograph filling the stage is drawn the screen's width, except on a screen narrower than the
 * photograph itself (a phone, upright), where it is drawn the screen's height and so wider than the
 * screen: a 3:4 photograph on a phone is 75vh across, half as wide again as the phone.
 */
const coverSizes = (w: number, h: number) => `(max-aspect-ratio: ${w}/${h}) ${Math.ceil((w / h) * 100)}vh, 100vw`;

const pad = (i: number) => String(i).padStart(2, "0");
const count = (i: number, n: number) => `${pad(i + 1)} / ${pad(n)}`;

/** The rooms held still (no scroll-driven animation): the two spaces side by side, then the three materials. */
const stillSizes = (i: number) => (i < 2 ? "(min-width: 40rem) min(30rem, 44vw), 88vw" : "(min-width: 40rem) min(22rem, 29vw), 88vw");

/** The walk's photographs that the project shows. */
function walkFrames(project: Project): Frame[] {
  return WALK.flatMap((w) => {
    const item = project.gallery.find((g) => !("pending" in g) && g.src.endsWith(`/${w.file}.jpg`));
    const img = item ? publicImage(item) : null;
    if (!img || "pending" in img) return [];
    return [
      {
        src: img.src,
        alt: img.alt,
        name: w.name,
        caption: w.caption,
        focus: w.focus,
        sizes: coverSizes(img.width, img.height),
      },
    ];
  });
}

/** Whether the section shows for this project: the walk needs three rooms at least. */
export const hasInsideWalk = (project: Project | null) => !!project && walkFrames(project).length >= 3;

export function InsideProject({ project, index }: { project: Project | null; index: string }) {
  if (!project || !hasInsideWalk(project)) return null;
  const frames = walkFrames(project);

  const n = frames.length;
  // One stage per room. The scroll each is given is set in styles/home/inside.css, per screen.
  const scene: CSSProperties = {
    ["--inside-stages" as string]: n,
    ["--inside-last" as string]: n - 1,
  };
  const lead = `A walk through ${project.title}`;
  const follow = "from the room to the grain";

  return (
    <section data-tone="dark" aria-labelledby="inside-title" className="inside relative border-t border-kapur/10">
      <Crosses className="z-10" />

      {/* Phones and tablets: the title on the dark ground, before the walk, so nothing is set over the
          top of a photograph. (On a wide screen it is in the band at the foot of the walk instead;
          one of the two is shown at a time, so a screen reader meets one heading.) */}
      <div className="inside-head page-x lg:hidden">
        <Label index={index} pill className="mx-auto text-mouse">
          Inside a project
        </Label>
        <TitlePair id="inside-title" lead={lead} follow={follow} className="mt-6 text-center" />
      </div>

      <div className="inside-scene" style={scene}>
        <div className="inside-stage">
          {/* The rooms, each photograph filling the stage, each coming up over the last as a card
              (--k is its place in the walk, from 0, for styles/home/inside.css). Decoration for
              sighted visitors: the list below gives screen readers every photograph and caption. */}
          <div className="inside-rooms" aria-hidden="true">
            {frames.map((f, i) => (
              <div key={f.src} className="inside-room" style={{ ["--k" as string]: i } as CSSProperties}>
                <div className="inside-drift">
                  <Image
                    src={f.src}
                    alt=""
                    fill
                    sizes={f.sizes}
                    quality={78}
                    className="inside-photo"
                    style={{ objectPosition: f.focus }}
                  />
                </div>
              </div>
            ))}
          </div>

          <ol className="visually-hidden">
            {frames.map((f, i) => (
              <li key={f.src}>
                <figure>
                  {/* The photograph itself fills the stage; here it only needs its description. */}
                  <span role="img" aria-label={f.alt} />
                  <figcaption>
                    {count(i, n)} · {f.name}: {f.caption}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ol>

          {/* The band at the foot, like the title block of a drawing, hung from one ruled line: the
              line is the walk, a length for each room, drawn in as the room comes up. Beneath it, on
              a wide screen, the section's title on the left and the room on top, by number and name,
              on the right. No button (round 14, as the client asked, so the words sit lower): the
              case study is one tap away in 01 Work. */}
          <div className="inside-band page-x">
            <div className="inside-ruler" aria-hidden="true">
              {frames.map((f, i) => (
                <span key={f.src} className="inside-tick" style={{ ["--k" as string]: i } as CSSProperties}>
                  <span className="inside-tick-fill" />
                </span>
              ))}
            </div>

            <div className="inside-title hidden lg:block">
              <Label index={index} pill className="text-kapur/80">
                Inside a project
              </Label>
              <TitlePair lead={lead} follow={follow} followClassName="text-kapur" className="mt-6" />
            </div>

            <div className="inside-caps" aria-hidden="true">
              {frames.map((f, i) => (
                <div key={f.src} className="inside-cap">
                  <div className="inside-cap-in">
                    <p className="inside-num tabular-nums">{pad(i + 1)}</p>
                    <div>
                      <p className="t-title">{f.name}</p>
                      <p className="t-meta mt-1.5 text-kapur/80">{f.caption}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Where scroll-driven animation is missing: after the plate, the same rooms held still, each
          captioned beneath: the two spaces side by side, then the three materials. */}
      <div className="inside-stills page-x" aria-hidden="true">
        {frames.map((f, i) => (
          <figure key={f.src} className="inside-still">
            <div className="inside-still-frame">
              <Image
                src={f.src}
                alt=""
                fill
                sizes={stillSizes(i)}
                quality={78}
                className="object-cover"
                style={{ objectPosition: f.focus }}
              />
            </div>
            <figcaption className="mt-5 max-w-[26rem]">
              <p className="t-label tabular-nums text-kapur/80">
                {count(i, n)} · {f.name}
              </p>
              <p className="t-meta mt-2 text-kapur">{f.caption}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}


/* ——— A project, told through its constraints (used once the studio supplies them) ——— */

/** Only told when the studio has supplied real constraints; the walk carries the section until then. */
export const hasProjectStory = (project: Project | null) => !!project && project.challenges.length > 0;

export function ProjectStory({ project, index }: { project: Project | null; index: string }) {
  if (!project || !hasProjectStory(project)) return null;
  const quote = project.quote && (project.quote.approved || SHOW_DRAFTS) ? project.quote : null;

  return (
    <Section tone="dark" labelledBy="story-title" className="section-y">
      <div className="page-x">
        {/* The same section as the walk above it, so the same label. */}
        <Label index={index} pill className="text-mouse">
          Inside a project
        </Label>
        <TitlePair id="story-title" lead={`How ${project.title} came together`} follow="constraint, then response" className="mt-6" />

        <div className="page-grid mt-16 gap-y-12">
          <div className="col-span-12 lg:col-span-4 lg:col-start-4">
            {project.concept ? (
              <p className="t-quote text-kapur">{project.concept}</p>
            ) : (
              <Pending title="Design concept" tone="dark">
                Two or three sentences in ROUANG&rsquo;s words: the idea that organised the interior.
              </Pending>
            )}
            {quote ? (
              <blockquote className="mt-10 border-l border-rikyu pl-5">
                <p className="t-quote text-kapur">&ldquo;{quote.text}&rdquo;</p>
                <footer className="t-caption mt-3 text-mouse">{quote.attribution}</footer>
              </blockquote>
            ) : null}
          </div>

          <div className="col-span-12 lg:col-span-5">
            {project.challenges.length > 0 ? (
              <ol className="border-t border-kapur/15">
                {project.challenges.slice(0, 3).map((c, i) => (
                  <li key={i} className="grid gap-4 border-b border-kapur/15 py-7 sm:grid-cols-2 sm:gap-8">
                    <div>
                      <p className="t-label text-mouse">Constraint</p>
                      <p className="mt-2">{c.constraint}</p>
                    </div>
                    <div>
                      <p className="t-label text-rikyu">Response</p>
                      <p className="mt-2 text-kapur/85">{c.response}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <Pending title="Constraints and responses" tone="dark">
                Two or three real design problems on this project (site, kitchen, seating, budget, programme) and what the
                studio decided in response.
              </Pending>
            )}
            <ButtonLink href={`/projects/${project.slug}`} variant="outline" className="mt-10">
              Read the full case study
            </ButtonLink>
          </div>
        </div>
      </div>
    </Section>
  );
}
