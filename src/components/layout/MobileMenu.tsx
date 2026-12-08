"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Mark, Wordmark } from "@/components/brand/Brand";
import type { NavItem } from "@/lib/nav";
import { ContactLink } from "./ContactLink";

/**
 * Full-screen menu on a native modal <dialog>: focus is trapped, Escape closes it and the page
 * behind becomes inert without extra code. The page behind is also kept from scrolling (globals.css). Wordmark top left, mark in the opposite corner (kit p.8).
 * On opening, focus goes to the dialog itself, not to its first link: the browser would otherwise
 * put it on the wordmark, and some (Safari after a tap) then draw the focus ring around the wordmark,
 * a square the client saw as a border (round 10). The dialog is not a tab stop of its own: the first
 * Tab lands on the wordmark, with its ring, as before.
 */
export function MobileMenu({ pathname, whatsapp, nav }: { pathname: string; whatsapp: string | null; nav: NavItem[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  const open = () => {
    dialog.current?.showModal();
    dialog.current?.focus();
    setExpanded(true);
  };
  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="t-meta -mr-2 inline-flex min-h-11 items-center gap-3 px-2 lg:hidden"
        aria-haspopup="dialog"
        aria-expanded={expanded}
        aria-controls={id}
      >
        <span>Menu</span>
        <span className="flex w-6 flex-col gap-[5px]" aria-hidden="true">
          <span className="h-px w-full bg-current" />
          <span className="h-px w-4/6 self-end bg-current" />
        </span>
      </button>

      <dialog
        ref={dialog}
        id={id}
        aria-label="Menu"
        tabIndex={-1}
        onClose={() => setExpanded(false)}
        className="mobile-menu m-0 h-dvh max-h-none w-screen max-w-none bg-ink p-0 text-kapur backdrop:bg-ink"
        data-tone="dark"
      >
        <div className="page-x relative flex min-h-full flex-col">
          <div className="flex h-[var(--header-h)] items-center justify-between">
            <Link href="/" onClick={close} className="flex min-h-11 items-center" aria-label="ROUANG, home">
              <Wordmark className="h-auto w-[8.75rem]" />
            </Link>
            <button type="button" onClick={close} className="t-meta -mr-2 inline-flex min-h-11 items-center gap-3 px-2">
              <span>Close</span>
              <span className="relative block h-4 w-4" aria-hidden="true">
                <span className="absolute left-0 top-1/2 h-px w-full rotate-45 bg-current" />
                <span className="absolute left-0 top-1/2 h-px w-full -rotate-45 bg-current" />
              </span>
            </button>
          </div>

          <nav aria-label="Primary" className="mt-[8vh]">
            <ul className="border-t border-kapur/15">
              {nav.map((item, i) => (
                <li key={item.href} className="border-b border-kapur/15">
                  <Link
                    href={item.href}
                    onClick={close}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className="link-fade flex items-baseline justify-between gap-4 py-4"
                  >
                    <span className="t-headline">{item.label}</span>
                    <span className="t-label tabular-nums text-mouse" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* The foot: the WhatsApp link where there is one, and the mark in the corner. (The line in
              Malay that stood here was taken out in round 10, at the client's request.) */}
          <div className="mt-auto flex items-end justify-between gap-6 pb-8 pt-12">
            {whatsapp ? (
              <ContactLink href={whatsapp} kind="whatsapp" location="menu" className="link-fade inline-flex min-h-11 items-center">
                Message us on WhatsApp
              </ContactLink>
            ) : null}
            <Mark className="ml-auto h-6 w-6 shrink-0 text-kapur" />
          </div>
        </div>
      </dialog>
    </>
  );
}
