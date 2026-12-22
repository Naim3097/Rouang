"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Mark, Wordmark } from "@/components/brand/Brand";
import { LandingLangSwitch } from "@/components/landing/LandingLangSwitch";
import { LandingSectionNav } from "@/components/landing/LandingSectionNav";
import { ENQUIRY_ANCHOR, LANDING_CHROME, isLandingPath, landingLang } from "@/lib/landing/routes";
import type { NavItem } from "@/lib/nav";
import { MobileMenu } from "./MobileMenu";

type Tone = "light" | "dark" | "rikyu";

/**
 * Wordmark top left on the margin, like the title block on a drawing (kit p.8).
 * The header takes the tone of whatever section sits beneath it, hides while reading
 * downwards and returns on the way back up.
 */
export function SiteHeader({ whatsapp, nav }: { whatsapp: string | null; nav: NavItem[] }) {
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);
  const [tone, setTone] = useState<Tone | null>(null);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  // A new page always starts with the header showing.
  const [shownFor, setShownFor] = useState(pathname);
  if (shownFor !== pathname) {
    setShownFor(pathname);
    setHidden(false);
  }

  // Tone: whichever [data-tone] section crosses a one-pixel line at the header's middle, found by
  // an IntersectionObserver so scrolling never forces a layout read. A nested section wins over
  // the one containing it, as the topmost layer does on screen. A section marked data-header-skip (a
  // rounded panel inside the page margins, RikyuField) is passed over: the band around it sets the tone.
  useEffect(() => {
    const header = ref.current;
    if (!header) return;
    const hits = new Map<HTMLElement, DOMRectReadOnly>();
    let io: IntersectionObserver | null = null;
    let rebuild = 0;

    const pick = () => {
      const x = window.innerWidth / 2;
      let best: HTMLElement | null = null;
      for (const [el, rect] of hits) {
        if (rect.left > x || rect.right < x) continue;
        if (!best || best.contains(el)) best = el;
      }
      const t = best?.dataset.tone;
      setTone(t === "dark" || t === "rikyu" ? t : "light");
    };

    const build = () => {
      rebuild = 0;
      io?.disconnect();
      hits.clear();
      const mid = Math.round(header.offsetHeight / 2);
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            const el = e.target as HTMLElement;
            if (e.isIntersecting) hits.set(el, e.boundingClientRect);
            else hits.delete(el);
          }
          pick();
        },
        { rootMargin: `-${mid}px 0px -${Math.max(0, window.innerHeight - mid - 1)}px 0px` },
      );
      for (const el of document.querySelectorAll<HTMLElement>("[data-tone]:not([data-header-skip])")) {
        if (!header.contains(el)) io.observe(el);
      }
    };
    const schedule = () => {
      if (!rebuild) rebuild = requestAnimationFrame(build);
    };

    build();
    // Sections that mount after this effect (client-only content) are picked up as they appear.
    const mo = new MutationObserver((records) => {
      for (const r of records) {
        for (const n of r.addedNodes) {
          if (n instanceof HTMLElement && (n.matches("[data-tone]") || n.querySelector("[data-tone]"))) return schedule();
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", schedule);
    return () => {
      io?.disconnect();
      mo.disconnect();
      window.removeEventListener("resize", schedule);
      if (rebuild) cancelAnimationFrame(rebuild);
    };
  }, [pathname]);

  // A paid landing page keeps only the wordmark (still a link home), the link to the page in its other
  // language, one button to its form and, on a wide screen, links to its own sections
  // (LandingSectionNav), all in the page's language.
  const landing = isLandingPath(pathname);
  const lang = landingLang(pathname) ?? "en";

  // Solid background and hide-on-scroll come from the scroll position alone. On a landing page's
  // wide screens (1024px and up, where it has no sticky bar) the header stays: its button is then
  // the only way to the form while the visitor reads. On a landing page's narrower screens it stays
  // away while the enquiry card is on screen: its button would only repeat the form, and it would
  // cover the question's progress and a fifth of a screen the keyboard has already halved.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    let lastY = window.scrollY;
    let frame = 0;
    let formOn = false;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setSolid(y > 24);
      const delta = y - lastY;
      // Never while the keyboard is in the header itself.
      const hold = landing && formOn && !wide.matches && !ref.current?.contains(document.activeElement);
      if (Math.abs(delta) > 6 || hold) {
        setHidden((delta > 0 && y > 240 && !(landing && wide.matches)) || hold);
        if (Math.abs(delta) > 6) lastY = y;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const card = landing ? document.querySelector(".lpb-card") : null;
    const io = card
      ? new IntersectionObserver(([entry]) => {
          formOn = entry.isIntersecting;
          onScroll();
        })
      : null;
    if (card) io?.observe(card);
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      io?.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [landing]);

  // Over the green the header is light text too; once solid, it is a bar of the deep green rather
  // than a black band across it.
  const dark = tone === "dark" || tone === "rikyu";
  const bar = tone === "rikyu" ? "bg-rikyu-deep/95 text-kapur" : dark ? "bg-ink/95 text-kapur" : "bg-kapur/95 text-ink";

  return (
    <header
      ref={ref}
      data-site-header
      data-header-tone={tone ?? undefined}
      // Read by landing-b.css: the work section's tabs rise to the top of the screen while the header is away.
      data-hidden={hidden ? "" : undefined}
      onFocusCapture={() => setHidden(false)}
      // With reduced motion the header no longer slides: it goes and comes back at once, and only
      // its colours ease.
      className={`site-header fixed inset-x-0 top-0 z-50 transition-[translate,background-color,color] duration-500 ease-[var(--ease-brand)] motion-reduce:transition-[background-color,color] ${
        hidden ? "-translate-y-full" : "translate-y-0"
      } ${solid ? bar : dark ? "text-kapur" : "text-ink"}`}
    >
      <div className="page-x flex h-[var(--header-h)] items-center justify-between gap-6">
        {/* The wordmark sits in a full 44px target on every page (round 10: was landing pages only). */}
        <Link href="/" className="flex min-h-11 shrink-0 items-center" aria-label="ROUANG, home">
          <Wordmark className={`h-auto ${landing ? "w-[7.5rem] sm:w-[9.5rem]" : "w-[8.75rem] sm:w-[9.5rem]"}`} title="ROUANG" />
        </Link>

        {landing ? (
          <div lang={lang === "ms" ? "ms-MY" : undefined} className="flex items-center gap-3 sm:gap-6 xl:gap-10">
          <LandingSectionNav lang={lang} />
          <LandingLangSwitch lang={lang} />
          <a
            href={`#${ENQUIRY_ANCHOR}`}
            data-cta-location="header"
            className={`sweep t-meta inline-flex min-h-11 items-center gap-3 rounded-full border py-2 pl-4 pr-4 sm:pr-2.5 ${
              dark ? "border-kapur/60" : "border-ink/45"
            }`}
          >
            <span className="whitespace-nowrap">{LANDING_CHROME[lang].action}</span>
            <Mark className="hidden h-5 w-5 sm:block" />
          </a>
          </div>
        ) : (
          <>
          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-6 xl:gap-9">
              {nav.map((item) => {
                const current = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    {/* The page you are on is set in Medium, the rest in Regular. */}
                    <Link
                      href={item.href}
                      className="link-fade t-meta aria-[current=page]:font-medium"
                      aria-current={current ? "page" : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Two ways forward, in order of weight: look at the work, then start a conversation. The hero has
              no buttons of its own, so these are the primary calls to action. */}
          <div className="hidden items-center gap-3 lg:flex">
            <Link
              href="/projects"
              className={`sweep t-meta inline-flex items-center gap-3 rounded-full border py-2 pl-4 pr-2.5 ${
                dark ? "border-kapur/25" : "border-ink/20"
              }`}
            >
              <span className="whitespace-nowrap">See our projects</span>
              <Mark className="h-5 w-5" />
            </Link>
            <Link
              href="/contact"
              className={`sweep t-meta inline-flex items-center gap-3 rounded-full border py-2 pl-4 pr-2.5 ${
                dark ? "border-kapur/60" : "border-ink/45"
              }`}
            >
              <span className="whitespace-nowrap">Discuss your project</span>
              <Mark className="h-5 w-5" />
            </Link>
          </div>

          <MobileMenu pathname={pathname} whatsapp={whatsapp} nav={nav} />
          </>
        )}
      </div>
      <div className={`h-px w-full transition-opacity duration-500 ${solid ? "opacity-100" : "opacity-0"} ${dark ? "bg-kapur/10" : "bg-ink/10"}`} />
    </header>
  );
}
