"use client";

import type { ReactNode } from "react";
import { track } from "@/lib/analytics";
import { trackWhatsApp } from "@/lib/landing/events";

/** WhatsApp, phone and email links that report a conversion event when used (and, through EntryPoints.tsx, a row in the Sheet). */
export function ContactLink({
  href,
  kind,
  location,
  className = "",
  opens = " (opens WhatsApp)",
  children,
}: {
  href: string;
  kind: "whatsapp" | "phone" | "email";
  location: string;
  className?: string;
  /** For a screen reader, after a WhatsApp link's words: it opens WhatsApp. In the page's language. */
  opens?: string;
  children: ReactNode;
}) {
  const external = kind === "whatsapp";
  return (
    <a
      href={href}
      data-contact-location={location}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={() =>
        kind === "whatsapp" ? trackWhatsApp(location) : track("contact_click", { method: kind, location })
      }
    >
      {children}
      {external ? <span className="visually-hidden">{opens}</span> : null}
    </a>
  );
}
