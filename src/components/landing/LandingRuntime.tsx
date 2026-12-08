"use client";

import { useEffect, useRef } from "react";
import type { AnyLandingVariant } from "@/config/landing-b";
import { captureAttribution } from "@/lib/landing/attribution";
import { trackLanding } from "@/lib/landing/events";
import { ENQUIRY_ANCHOR } from "@/lib/landing/routes";

/**
 * A landing page's behind-the-scenes work. Renders nothing.
 * - On arrival, records the campaign tags and click IDs in the address bar (lib/landing/attribution.ts).
 * - Reports every click on a link to the enquiry form as cta_click, with the place it was clicked:
 *   the nearest data-cta-location (the header's button, the hero, the sticky bar, the close). One
 *   listener for all of them, so the server-rendered sections and the shared CtaPanel need no
 *   client code of their own.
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
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.(`a[href$="#${ENQUIRY_ANCHOR}"]`);
      if (!link) return;
      const location = link.closest<HTMLElement>("[data-cta-location]")?.dataset.ctaLocation ?? "page";
      trackLanding("cta_click", { location, variant });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [variant]);

  return null;
}
