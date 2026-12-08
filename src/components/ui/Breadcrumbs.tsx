import Link from "next/link";
import { breadcrumbSchema } from "@/lib/schema";
import { JsonLd } from "./JsonLd";

export type Crumb = { name: string; href: string };

/**
 * Visible breadcrumb trail plus matching BreadcrumbList structured data.
 * `photo` is for a trail set over a photograph, where Mouse Grey cannot hold its contrast.
 * On phones the trail is centred on every page (round 10, as the client asked), a page name long
 * enough to wrap included; from 768px it keeps to the left margin. Each link reaches 44px tall for a
 * finger, without changing how it looks.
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
      <nav aria-label="Breadcrumb" className={`t-caption max-md:text-center ${colour}`}>
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 max-md:justify-center">
          {trail.map((c, i) => {
            const last = i === trail.length - 1;
            return (
              <li key={c.href} className="flex items-center gap-2">
                {last ? (
                  <span aria-current="page" className={tone === "light" ? "text-ink" : "text-kapur"}>
                    {c.name}
                  </span>
                ) : (
                  <>
                    <Link href={c.href} className={link}>
                      {c.name}
                    </Link>
                    <span aria-hidden="true">/</span>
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
