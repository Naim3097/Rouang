import Image from "next/image";
import Link from "next/link";
import { type CSSProperties, ViewTransition } from "react";
import { Label } from "@/components/ui/Typography";
import type { Project } from "@/lib/content";
import { projectStage, publicImage } from "@/lib/content";

/**
 * The foot of every case study, just before the footer (round 11): the other projects, so a visitor
 * goes on to another one rather than leaving. It replaces the single "Next project", whose photograph
 * opened out of a circle on hover.
 *
 * Every other visible project, up to four, starting with the one after this in the site's order, so
 * each case study leads on in turn. Each card is its photograph at 4:5 (the listing card, or the home
 * page's picture where the project asks for it: `featureIn`), the name and the facts under it, and
 * the stage where there is one. The photographs keep their own colours (round 12) and
 * push in slightly under the pointer (styles/pages/case-study.css, "More projects").
 *
 * Phones and tablets: one row that is swiped sideways, the next card showing at its edge. From 64rem:
 * four across.
 */
export function MoreProjects({ projects }: { projects: Project[] }) {
  if (!projects.length) return null;
  return (
    <section data-tone="light" className="bg-kapur-deep text-ink" aria-labelledby="more-projects-title">
      <div className="page-x section-y">
        <div className="more-head">
          <Label as="h2" pill className="text-ink-muted">
            <span id="more-projects-title">More projects</span>
          </Label>
          <Link href="/projects" className="t-label link-fade text-ink">
            All projects
          </Link>
        </div>
        <ul className="more-list" style={{ "--n": projects.length } as CSSProperties}>
          {projects.map((p) => {
            const img = publicImage((p.featureIn.includes("more-projects") ? p.feature : null) ?? p.card ?? p.hero);
            const photo = img && !("pending" in img) ? img : null;
            // "House: refurbishment and extension" reads as "House" on a card; the case study has the rest.
            const facts = [p.type.split(":")[0].trim(), p.location?.split(",")[0].trim()].filter(Boolean).join(" · ");
            return (
              <li key={p.slug} className="more-item">
                <Link href={`/projects/${p.slug}`} className="more-card">
                  <div className="more-photo" aria-hidden="true">
                    {photo ? (
                      <ViewTransition name={`project-${p.slug}`} share="project-image" default="none">
                        <Image
                          src={photo.src}
                          alt=""
                          fill
                          sizes={cardSizes(photo.width / photo.height)}
                          quality={78}
                          className="object-cover"
                          style={photo.focus ? { objectPosition: photo.focus } : undefined}
                        />
                      </ViewTransition>
                    ) : null}
                  </div>
                  <h3 className="t-title mt-5">{p.title}</h3>
                  {facts ? <p className="t-caption mt-1 text-ink-muted">{facts}</p> : null}
                  {projectStage(p) ? <p className="t-label mt-3 text-ink-muted">{projectStage(p)}</p> : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** The other projects for a case study: those after it in the site's order, then those before it, at most four. */
export function otherProjects(projects: Project[], current: string, max = 4) {
  const at = projects.findIndex((p) => p.slug === current);
  return [...projects.slice(at + 1), ...projects.slice(0, Math.max(at, 0))].filter((p) => p.slug !== current).slice(0, max);
}

/**
 * `sizes` for a card's photograph, as wide as it is drawn covering its 4:5 frame: a quarter of the
 * page from 64rem (about 22vw inside the margins and gaps), 42vw on a tablet and 76vw on a phone,
 * widened for a landscape photograph, which the frame shows by its height.
 */
function cardSizes(aspect: number) {
  const cover = Math.max(1, aspect / (4 / 5));
  const vw = (w: number) => `${Math.ceil(w * cover)}vw`;
  return [`(min-width: 64rem) ${vw(22)}`, `(min-width: 40rem) ${vw(42)}`, vw(76)].join(", ");
}
