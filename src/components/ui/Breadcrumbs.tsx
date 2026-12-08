import Link from "next/link";
import { breadcrumbSchema } from "@/lib/schema";
import { JsonLd } from "./JsonLd";

export type Crumb = { name: string; href: string };

/**
 * Visible breadcrumb trail plus matching BreadcrumbList structured data.
 * `photo` is for a trail set over a photograph, where Mouse Grey cannot hold its contrast.
 * On phones the trail is centred on every page (round 10, as the client asked) and, since round 15,
 * set like the section labels ("01 / Work"): small tracked capitals in a hairline pill, the slashes
 * at the pill's 60%. The pill holds two names, the page and the one above it: "Home / Services" on
 * a section's own page, "Services / New Build & Construction" a step further in (the logo is the way
 * home, and the structured data keeps the whole trail), so even the longest service name fits a
 * 360px phone. It keeps to one line: where an article's title is longer than the screen, the title
 * ends in an ellipsis; the heading under it gives it whole.
 * From 768px it keeps to the left margin in the caption style, as before. Each link reaches 44px tall
 * for a finger, without changing how it looks.
 */
export function Breadcrumbs({ items, tone = "light" }: { items: Crumb[]; tone?: "light" | "dark" | "photo" }) {
  const trail: Crumb[] = [{ name: "Home", href: "/" }, ...items];
  const colour = tone === "photo" ? "text-kapur" : tone === "dark" ? "text-mouse" : "text-ink-muted";
  // The links are set in a muted grey, so on hover they come up to the full text colour. Over a
  // photograph they are already full strength, and fade a step like any other link.
  const link = `relative after:absolute after:-inset-x-1.5 after:-inset-y-3 ${
    tone === "photo" ? "link-fade" : `transition-colors duration-300 ${tone === "dark" ? "hover:text-kapur" : "hover:text-ink"}`
  }`;
  return (
    <>
      <nav aria-label="Breadcrumb" className={`t-caption max-md:t-label max-md:flex max-md:justify-center ${colour}`}>
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 max-md:label-pill max-md:max-w-full max-md:flex-nowrap">
          {trail.map((c, i) => {
            const last = i === trail.length - 1;
            return (
              <li
                key={c.href}
                className={`flex items-center gap-2 ${last ? "max-md:min-w-0" : "max-md:shrink-0"} ${i === 0 && trail.length > 2 ? "max-md:hidden" : ""}`}
              >
                {last ? (
                  <span aria-current="page" className={`max-md:truncate ${tone === "light" ? "text-ink" : "text-kapur"}`}>
                    {c.name}
                  </span>
                ) : (
                  <>
                    <Link href={c.href} className={link}>
                      {c.name}
                    </Link>
                    <span aria-hidden="true" className="max-md:opacity-60">
                      /
                    </span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd data={breadcrumbSchema(trail)} />
    </>
  );
}
