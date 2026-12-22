"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Mark } from "@/components/brand/Brand";
import { WhatsAppGlyph } from "@/components/ui/WhatsAppGlyph";
import { trackWhatsApp } from "@/lib/landing/events";
import { ENQUIRY_ANCHOR } from "@/lib/landing/routes";
import { getSent, subscribePlan } from "./b/plan";

/**
 * What the landing page holds at the foot of the screen once the hero's buttons have scrolled away
 * ([data-sticky-after]).
 *
 * - The call to action, on phones and tablets (under 1024px, where the header's own button is the
 *   only other way to the form). It steps aside while anything marked [data-sticky-hide] is on
 *   screen: the answers to "What are you planning?" and the buttons under them (themselves the way
 *   to the form), the form, so it never covers a field, an element's own link where it is marked
 *   data-sticky-hide="link", and the footer. Once the enquiry is sent it does not come back.
 * - WhatsApp's logo in a black circle, in the bottom-right corner at every size, straight to the
 *   chat (15 Dec 2026, the client). Out of the way while anything marked [data-float-hide] is on
 *   screen: the form, which sends by WhatsApp itself, and the footer.
 *
 * Hidden, each is inert: out of the tab order and of the accessibility tree. The bar keeps the
 * page's side margins, so its ends line up with the form card and the panels; on a tablet it is a
 * pill of its own width, centred, rather than a bar across the screen.
 */
/** Phones and tablets: under 1024px. */
const NARROW = "(max-width: 1023px)";
const subscribeNarrow = (onChange: () => void) => {
  const query = window.matchMedia(NARROW);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

export function StickyCta({
  label,
  whatsapp,
  whatsappLabel = "Message ROUANG on WhatsApp (opens WhatsApp)",
  location,
}: {
  label: string;
  whatsapp: string | null;
  /** The WhatsApp logo's name, for a screen reader, in the page's language. */
  whatsappLabel?: string;
  location: string;
}) {
  const [past, setPast] = useState(false);
  const narrow = useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW).matches, () => false);
  const [barBlocked, setBarBlocked] = useState(false);
  const [floatBlocked, setFloatBlocked] = useState(false);
  const sent = useSyncExternalStore(subscribePlan, getSent, () => false);
  const bar = narrow && past && !barBlocked && !sent;
  const float = past && !floatBlocked;

  useEffect(() => {
    // Past it only once it has left by the top, not while it is still below the screen. Without it
    // (no hero buttons), from the start: the body's first report says so.
    // The one on screen: the hero has two faces, one hidden (config/landing-b.ts, hero.faces).
    const after = [...document.querySelectorAll("[data-sticky-after]")].find((el) => el.getClientRects().length > 0) ?? null;
    const pastHero = new IntersectionObserver(([entry]) => {
      setPast(after ? !entry.isIntersecting && entry.boundingClientRect.top < 0 : true);
    });
    pastHero.observe(after ?? document.body);

    // Whether any of the elements is on screen.
    const watch = (elements: Element[], set: (on: boolean) => void) => {
      const showing = new Set<Element>();
      const io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (e.isIntersecting) showing.add(e.target);
          else showing.delete(e.target);
        }
        set(showing.size > 0);
      });
      elements.forEach((el) => io.observe(el));
      return io;
    };
    // data-sticky-hide="link": only while the element's own link is on screen, not all of it.
    const barBlockers = watch(
      [...document.querySelectorAll<HTMLElement>("[data-sticky-hide]")].map(
        (el) => (el.dataset.stickyHide === "link" && el.querySelector("a[href]")) || el,
      ),
      setBarBlocked,
    );
    const floatBlockers = watch([...document.querySelectorAll("[data-float-hide]")], setFloatBlocked);

    return () => {
      pastHero.disconnect();
      barBlockers.disconnect();
      floatBlockers.disconnect();
    };
  }, []);

  // With reduced motion each fades where it stands instead of sliding up.
  const motion =
    "transition-[translate,opacity] duration-500 ease-[var(--ease-brand)] motion-reduce:translate-y-0 motion-reduce:transition-opacity";
  const shown = (on: boolean) => (on ? "pointer-events-auto translate-y-0 opacity-100" : "translate-y-[130%] opacity-0");

  return (
    <div
      data-sticky-cta
      className="lp-sticky pointer-events-none fixed inset-x-0 bottom-[var(--consent-lift,0px)] z-40 flex lg:bottom-0 items-end gap-2.5 px-[var(--page-gutter)]"
    >
      {/* On a tablet the bar is centred on the screen: as wide a space on its left as the logo takes on its right. */}
      {whatsapp ? <span aria-hidden="true" className="hidden size-[3.375rem] shrink-0 sm:block lg:hidden" /> : null}
      <div data-cta-location="sticky" inert={!bar} aria-hidden={!bar} className={`flex min-w-0 flex-1 justify-center lg:hidden ${motion} ${shown(bar)}`}>
        <a
          href={`#${ENQUIRY_ANCHOR}`}
          className="btn btn-solid-dark w-full justify-between shadow-[0_14px_34px_-14px_rgb(0_0_0/0.6)] ring-1 ring-kapur/45 sm:max-w-[24rem]"
        >
          <span>{label}</span>
          <span className="btn-ring" aria-hidden="true">
            <Mark className="h-[1.85rem] w-[1.85rem]" />
          </span>
        </a>
      </div>
      {whatsapp ? (
        <a
          href={whatsapp}
          data-contact-location="floating_logo"
          target="_blank"
          rel="noopener noreferrer"
          inert={!float}
          aria-hidden={!float}
          aria-label={whatsappLabel}
          onClick={() => trackWhatsApp(location)}
          className={`ml-auto grid size-[3.375rem] shrink-0 place-items-center rounded-full bg-ink text-kapur shadow-[0_14px_34px_-14px_rgb(0_0_0/0.6)] ring-1 ring-kapur/45 lg:mb-3 ${motion} ${shown(float)}`}
        >
          <WhatsAppGlyph className="size-[1.625rem]" />
        </a>
      ) : null}
    </div>
  );
}
