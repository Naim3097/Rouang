"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Mark } from "@/components/brand/Brand";
import { ENQUIRY_ANCHOR } from "@/lib/landing/routes";
import { getSent, subscribePlan } from "./b/plan";

/**
 * The landing page's call to action, held at the foot of the screen on phones and tablets (under
 * 1024px, where the header's own button is the only other way to the form). It appears once the
 * hero's buttons have scrolled away ([data-sticky-after]) and steps aside while anything marked
 * [data-sticky-hide] is on screen: the four answers to "What are you planning?" and the buttons
 * under them (themselves the way to the form), the enquiry section, so it never covers a field of
 * the form, an element's own link where it is marked data-sticky-hide="link", and the footer. Hidden, it is inert: out of the tab order and
 * of the accessibility tree. Once the enquiry is sent it does not come back.
 *
 * It keeps the page's side margins, so its ends line up with the form card and the panels; on a
 * tablet it is a pill of its own width, centred, rather than a bar across the screen.
 */
export function StickyCta({ label }: { label: string }) {
  const [visible, setVisible] = useState(false);
  const sent = useSyncExternalStore(subscribePlan, getSent, () => false);
  const shown = visible && !sent;

  useEffect(() => {
    const narrow = window.matchMedia("(max-width: 1023px)");
    let stop: (() => void) | null = null;

    const start = () => {
      let past = false;
      const blocking = new Set<Element>();
      const sync = () => setVisible(past && blocking.size === 0);

      const after = document.querySelector("[data-sticky-after]");
      const pastHero = new IntersectionObserver(([entry]) => {
        // Past it only once it has left by the top, not while it is still below the screen.
        past = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        sync();
      });
      if (after) pastHero.observe(after);
      else past = true;

      const blockers = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (e.isIntersecting) blocking.add(e.target);
          else blocking.delete(e.target);
        }
        sync();
      });
      // data-sticky-hide="link": only while the element's own link is on screen, not all of it.
      document.querySelectorAll<HTMLElement>("[data-sticky-hide]").forEach((el) => {
        blockers.observe((el.dataset.stickyHide === "link" && el.querySelector("a[href]")) || el);
      });

      return () => {
        pastHero.disconnect();
        blockers.disconnect();
      };
    };

    const apply = () => {
      stop?.();
      stop = narrow.matches ? start() : null;
      if (!narrow.matches) setVisible(false);
    };
    apply();
    narrow.addEventListener("change", apply);
    return () => {
      narrow.removeEventListener("change", apply);
      stop?.();
    };
  }, []);

  // With reduced motion it fades where it stands instead of sliding up.
  return (
    <div
      data-sticky-cta
      data-cta-location="sticky"
      inert={!shown}
      aria-hidden={!shown}
      className={`lp-sticky fixed inset-x-0 bottom-0 z-40 px-[var(--page-gutter)] transition-[translate,opacity] duration-500 ease-[var(--ease-brand)] motion-reduce:translate-y-0 motion-reduce:transition-opacity lg:hidden ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[130%] opacity-0"
      }`}
    >
      <a
        href={`#${ENQUIRY_ANCHOR}`}
        className="btn btn-solid-dark w-full justify-between shadow-[0_14px_34px_-14px_rgb(0_0_0/0.6)] ring-1 ring-kapur/45 sm:mx-auto sm:flex sm:max-w-[24rem]"
      >
        <span>{label}</span>
        <span className="btn-ring" aria-hidden="true">
          <Mark className="h-[1.85rem] w-[1.85rem]" />
        </span>
      </a>
    </div>
  );
}
