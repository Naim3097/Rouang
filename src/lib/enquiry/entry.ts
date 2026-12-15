/**
 * The ways into an enquiry, as ROUANG's Google Sheet labels them ("Entry point",
 * docs/LEAD-SHEET.md). Plain values, shared by the browser and the server.
 */

export const FORM_ENTRY = { landing: "Landing page form", home: "Home page form", contact: "Contact page form" } as const;

/**
 * The contact links that leave the site. Each click has a short code (its Lead ID in the Sheet);
 * WhatsApp's also goes in the visitor's message, so the team can match the chat to the row.
 */
export const CLICK_ENTRY = {
  WA: { label: "WhatsApp button", href: "https://wa.me/" },
  TEL: { label: "Phone link", href: "tel:" },
  EM: { label: "Email link", href: "mailto:" },
} as const;
export type ClickKind = keyof typeof CLICK_ENTRY;

/** Letters and digits that cannot be mistaken for one another when read out or retyped. */
export const CODE_LETTERS = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const CLICK_ID = /^(WA|TEL|EM)-[2-9A-HJKMNP-Z]{6}$/;

/** The main form's label, by the page it was sent from. */
export function formEntry(sourcePath: string | null) {
  if (sourcePath === "/") return FORM_ENTRY.home;
  if (sourcePath === "/contact") return FORM_ENTRY.contact;
  return "Website form";
}
