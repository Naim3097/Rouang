"use client";

import { useEffect } from "react";
import { captureAttribution, attributionField } from "@/lib/landing/attribution";
import { CLICK_ENTRY, CODE_LETTERS, type ClickKind } from "@/lib/enquiry/entry";
import { forThisDevice } from "@/lib/enquiry/whatsapp";

const KINDS = Object.keys(CLICK_ENTRY) as ClickKind[];
const STORE_KEY = "rouang-contact-clicks";

/** This visit's code for each kind of link, and whether the Sheet has it. */
type Clicks = Partial<Record<ClickKind, { id: string; sent: boolean }>>;
// For the page view, where storage is unavailable.
let memory: Clicks = {};

function read(): Clicks {
  try {
    const raw = window.sessionStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as Clicks) : memory;
  } catch {
    return memory;
  }
}

function write(clicks: Clicks) {
  memory = clicks;
  try {
    window.sessionStorage.setItem(STORE_KEY, JSON.stringify(clicks));
  } catch {
    /* storage unavailable: kept for this page view */
  }
}

function newCode(kind: ClickKind) {
  const bytes = window.crypto.getRandomValues(new Uint8Array(6));
  return `${kind}-${[...bytes].map((b) => CODE_LETTERS[b % CODE_LETTERS.length]).join("")}`;
}

/** The link's message with the code on a line of its own, once. */
function withCode(href: string, id: string) {
  const url = new URL(href);
  const text = url.searchParams.get("text");
  if (!text || text.includes("(Ref: ")) return href;
  // encodeURIComponent, not searchParams.set(): WhatsApp can show the + it writes for a space.
  return `${url.origin}${url.pathname}?text=${encodeURIComponent(`${text}\n\n(Ref: ${id})`)}`;
}

/**
 * The whole site's enquiry sources. Renders nothing.
 * - On arrival it keeps the address bar's campaign tags (lib/landing/attribution.ts), so an enquiry
 *   sent from another page, or on another day, still says which link brought the visitor.
 * - Where ROUANG's Google Sheet is connected (`record`), a press on any WhatsApp, phone or email link
 *   adds a row saying which, on which page and from which campaign: one row per kind of link per
 *   visit, with no name or number, as the page knows neither. WhatsApp's message gains the row's code.
 * - On a computer, a WhatsApp link opens WhatsApp Web directly (lib/enquiry/whatsapp.ts).
 *
 * One listener for every such link, so none can be missed. It runs after the links' own handlers: a
 * link that only looks like one of these and opens WhatsApp itself (the landing form's, whose lead
 * is already recorded) has cancelled its click by then, and is left alone. It sits on the window, so
 * it also runs after Google Analytics' own listener, which reports the link's address: the code is in
 * the address only for the press itself, so Google is never given what matches a visit to a row.
 */
export function EntryPoints({ record }: { record: boolean }) {
  useEffect(() => {
    captureAttribution();
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented) return;
      const link = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]");
      const kind = link && KINDS.find((k) => link.href.startsWith(CLICK_ENTRY[k].href));
      if (!link || !kind) return;

      // Only a visitor's own press is recorded.
      const counted = record && e.isTrusted;
      const clicks = read();
      const click = clicks[kind] ?? { id: newCode(kind), sent: false };
      if (kind === "WA") {
        const plain = link.href;
        link.href = forThisDevice(counted ? withCode(plain, click.id) : plain);
        // Once the press has been followed.
        window.setTimeout(() => {
          link.href = plain;
        }, 0);
      }
      if (!counted || click.sent) return;
      // Marked at once, so a double press posts once; unmarked if it did not arrive.
      write({ ...clicks, [kind]: { ...click, sent: true } });
      const failed = () => write({ ...read(), [kind]: { ...click, sent: false } });
      fetch("/api/lead-sheet", {
        method: "POST",
        headers: { "content-type": "application/json" },
        // Lets it finish where WhatsApp opens over the browser, or in this tab.
        keepalive: true,
        body: JSON.stringify({
          click: click.id,
          place: link.dataset.contactLocation ?? "",
          sourcePath: window.location.pathname,
          attribution: attributionField(),
        }),
      }).then((res) => (res.ok ? undefined : failed()), failed);
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, [record]);

  return null;
}
