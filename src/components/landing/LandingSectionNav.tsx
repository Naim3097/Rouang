"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { LANDING_CHROME, LANDING_SECTIONS, type LandingLang } from "@/lib/landing/routes";

const subscribeNever = () => () => {};
/** The ids of the sections present on the page, as one string (a stable snapshot). */
const presentNow = () =>
  LANDING_SECTIONS.filter((id) => document.getElementById(id)).join(" ");

/**
 * The landing page's sections, as links in the header on a wide screen (1024px and up, where the
 * header stays on screen): any part of the page is one click away, wherever the visitor is reading.
 * The section being read is marked (aria-current, set in Medium, as the site's own navigation marks
 * the page you are on). In-page links only: nothing here leaves the page.
 */
export function LandingSectionNav({ lang }: { lang: LandingLang }) {
  const present = useSyncExternalStore(subscribeNever, presentNow, () => "");
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const els = present
      .split(" ")
      .filter(Boolean)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    if (!els.length) return;
    const on = new Map<string, boolean>();
    // A section is current while it crosses a line two-fifths down the screen.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) on.set(e.target.id, e.isIntersecting);
        setCurrent(els.find((el) => on.get(el.id))?.id ?? null);
      },
      { rootMargin: "-40% 0px -59% 0px" },
    );
    for (const el of els) io.observe(el);
    return () => io.disconnect();
  }, [present]);

  const links = LANDING_SECTIONS.filter((id) => present.split(" ").includes(id)).map((id) => ({ id, label: LANDING_CHROME[lang].sections[id] }));
  if (!links.length) return null;
  return (
    <nav aria-label="On this page" className="hidden lg:block">
      <ul className="flex items-center gap-7 xl:gap-9">
        {links.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} className="link-fade t-meta aria-[current=location]:font-medium" aria-current={current === s.id ? "location" : undefined}>
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
