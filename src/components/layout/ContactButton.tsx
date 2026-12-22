"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Mark } from "@/components/brand/Brand";
import { track } from "@/lib/analytics";
import { trackWhatsApp } from "@/lib/landing/events";

/**
 * The way to start a conversation stays one tap away once the visitor is past the first screen: the
 * mark alone, in a black circle in the bottom-right corner (round 14, as the client asked, so it
 * covers as little of the page as it can). A tap or click on the mark opens it sideways to "WhatsApp
 * ROUANG", which opens the WhatsApp conversation (round 17; "Discuss your project", to the enquiry
 * page, where no WhatsApp number is set); a second one on the mark closes it again. Phones and tablets from round 14; every screen
 * size from round 17, with the same look and behaviour on desktop. Hidden on the contact page, where
 * the form is already in view, and on the landing pages, which have their own (layout.tsx).
 */
export function ContactButton({ whatsapp }: { whatsapp: string | null }) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  // Open only on the page where it was opened: a new page starts with the mark alone.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = visible && openOn === pathname;
  const toggle = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    // Out of the way while the footer or an enquiry form is on screen: it would cover their links
    // and fields, and a form in view is already the next step. It closes as it goes.
    const blocking = new Set<Element>();
    let pastHero = false;
    let frame = 0;
    const sync = () => {
      const next = pastHero && blocking.size === 0;
      setVisible(next);
      if (!next) setOpenOn(null);
    };
    // Past the first screen (80% of it). On a page too short for that before the footer comes into
    // view (Insights, Projects on a laptop), halfway to the footer instead, so it shows on every
    // page (round 17).
    const footer = document.querySelector("footer");
    const isPastHero = () => {
      const vh = window.innerHeight;
      const beforeFooter = footer ? footer.getBoundingClientRect().top + window.scrollY - vh : Infinity;
      return window.scrollY > Math.min(vh * 0.8, Math.max(0, beforeFooter) * 0.5);
    };
    const measure = () => {
      frame = 0;
      const next = isPastHero();
      if (next !== pastHero) {
        pastHero = next;
        sync();
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) blocking.add(e.target);
        else blocking.delete(e.target);
      }
      sync();
    });
    document.querySelectorAll("footer, form").forEach((el) => io.observe(el));
    pastHero = isPastHero();
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  if (pathname.startsWith("/contact")) return null;

  const close = () => setOpenOn(null);
  // Round 17 (14 Dec 2026, the client's follow-up): it names where it goes, "WhatsApp ROUANG".
  // Without a WhatsApp number it leads to the enquiry form, so it keeps "Discuss your project".
  const label = whatsapp ? "WhatsApp ROUANG" : "Discuss your project";
  const linkClass =
    "t-meta flex min-h-13 items-center whitespace-nowrap pl-5 pr-1 text-kapur outline-offset-[-3px]";

  return (
    <aside
      data-action-bar
      aria-label="Contact ROUANG"
      // With reduced motion it fades in and out where it stands instead of sliding up.
      className={`fixed bottom-[calc(0.75rem+var(--consent-lift,0px))] right-3 z-40 transition-[translate,opacity] duration-500 ease-[var(--ease-brand)] motion-reduce:translate-y-0 motion-reduce:transition-opacity lg:bottom-6 lg:right-6 ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[130%] opacity-0"
      }`}
      aria-hidden={!visible}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          close();
          toggle.current?.focus();
        }
      }}
    >
      {/* One black pill: the words on the left, opening sideways from nothing to their full width
          (a grid track from 0fr to 1fr), and the mark in its circle on the right, where it stays. */}
      <div className="flex items-center rounded-full bg-ink shadow-[0_12px_30px_-12px_rgb(0_0_0/0.55)] ring-1 ring-kapur/25">
        <div
          id={panelId}
          inert={!open}
          className={`grid transition-[grid-template-columns] duration-500 ease-[var(--ease-brand)] motion-reduce:transition-none ${
            open ? "grid-cols-[1fr]" : "grid-cols-[0fr]"
          }`}
        >
          <div
            className={`min-w-0 overflow-hidden transition-opacity motion-reduce:transition-none ${
              open ? "opacity-100 delay-150 duration-300" : "opacity-0 duration-150"
            }`}
          >
            {whatsapp ? (
              <a
                href={whatsapp}
                data-contact-location="contact_button"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackWhatsApp("contact_button");
                  close();
                }}
                className={linkClass}
              >
                {label}
                <span className="visually-hidden"> (opens WhatsApp)</span>
              </a>
            ) : (
              <Link
                href="/contact"
                onClick={() => {
                  track("cta_click", { location: "contact_button" });
                  close();
                }}
                className={linkClass}
              >
                {label}
              </Link>
            )}
          </div>
        </div>
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label="Contact options"
          tabIndex={visible ? 0 : -1}
          onClick={() => setOpenOn(open ? null : pathname)}
          className="grid size-13 shrink-0 place-items-center rounded-full text-kapur"
        >
          <Mark className="size-8" />
        </button>
      </div>
    </aside>
  );
}
