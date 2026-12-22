"use client";

import { useEffect, useRef } from "react";
import type { AnyLandingVariant } from "@/config/landing-b";
import { captureAttribution } from "@/lib/landing/attribution";
import { trackLanding } from "@/lib/landing/events";
import { ENQUIRY_ANCHOR, FACE_ATTRIBUTE, faceFromSearch } from "@/lib/landing/routes";

/** The scroll depths reported, in percent of the page. */
const DEPTHS = [25, 50, 75, 100] as const;

/**
 * A landing page's behind-the-scenes work. Renders nothing.
 * - On arrival, records the campaign tags and click IDs in the address bar (lib/landing/attribution.ts).
 * - The hero's face (lib/landing/routes.ts): set before the first paint by FACE_SCRIPT on a full page
 *   load; here too, for a page reached by a navigation within the site, where that does not run.
 * - Reports every click on a link to the enquiry form as cta_click, with the place it was clicked:
 *   the nearest data-cta-location (the header's button, the hero, the sticky bar, the close).
 * - Where the visitor reads (22 Dec 2026): section_view the first time each section ([data-section])
 *   comes on screen, and scroll_depth at a quarter, half, three quarters and the end of the page,
 *   each once per page view, so the drop-off between the hero and the form can be seen in GA4.
 */
export function LandingRuntime({ variant }: { variant: AnyLandingVariant }) {
  // Once per arrival. Next keeps a page it has left alive but hidden and runs its effects again when
  // Back reveals it; that return is not a new arrival from a campaign.
  const captured = useRef(false);
  useEffect(() => {
    if (!captured.current) {
      captured.current = true;
      captureAttribution();
    }
    const root = document.documentElement;
    if (faceFromSearch(window.location.search) === "commercial") root.setAttribute(FACE_ATTRIBUTE, "commercial");
    else root.removeAttribute(FACE_ATTRIBUTE);

    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.(`a[href$="#${ENQUIRY_ANCHOR}"]`);
      if (!link) return;
      const location = link.closest<HTMLElement>("[data-cta-location]")?.dataset.ctaLocation ?? "page";
      trackLanding("cta_click", { location, variant });
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      root.removeAttribute(FACE_ATTRIBUTE);
    };
  }, [variant]);

  // Sections seen and depth reached, once each per page view.
  useEffect(() => {
    const seen = new Set<string>();
    // On screen: a third of it, or (a section taller than the screen) half the screen's height.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const name = (e.target as HTMLElement).dataset.section;
          if (!name || seen.has(name) || !e.isIntersecting) continue;
          if (e.intersectionRatio < 0.33 && e.intersectionRect.height < window.innerHeight * 0.5) continue;
          seen.add(name);
          trackLanding("section_view", { section: name, variant });
        }
      },
      { threshold: [0, 0.33, 0.5] },
    );
    // Only the one shown of the hero's two faces is ever on screen.
    document.querySelectorAll("[data-section]").forEach((el) => io.observe(el));

    const reached = new Set<number>();
    let frame = 0;
    const measure = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const percent = max > 0 ? ((window.scrollY + 1) / max) * 100 : 100;
      for (const d of DEPTHS) {
        if (percent >= d - 1 && !reached.has(d)) {
          reached.add(d);
          trackLanding("scroll_depth", { percent: d, variant });
        }
      }
      if (reached.size === DEPTHS.length) window.removeEventListener("scroll", onScroll);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [variant]);

  return null;
}
