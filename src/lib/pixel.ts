import type { AnalyticsEvent } from "./analytics";

/**
 * The Meta Pixel (Facebook and Instagram ads), started by components/layout/Analytics.tsx only where
 * it may run. It sends three things: PageView, Lead and Contact, with no parameters, so Meta is told
 * that an enquiry was sent and on which page, never what was written in it.
 *
 * Lead is what the ads are optimised for, and counts every way into an enquiry (16 Dec 2026, the
 * client's request): a form sent, or a WhatsApp, phone or email link pressed, once per visit, so one
 * person is one Lead. Contact is each of those presses on its own.
 */
type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
  disablePushState: boolean;
};
type PixelWindow = { fbq?: Fbq; _fbq?: Fbq };

const pixelWindow = () => window as unknown as PixelWindow;

const PRESSES: AnalyticsEvent[] = ["whatsapp_click", "contact_click"];

const LEAD_KEY = "rouang-lead-counted";
// For the page view, where session storage is unavailable.
let leadCounted = false;

/** True the first time in this visit (this browser tab). */
function firstLead() {
  if (leadCounted) return false;
  leadCounted = true;
  try {
    if (window.sessionStorage.getItem(LEAD_KEY)) return false;
    window.sessionStorage.setItem(LEAD_KEY, "1");
  } catch {
    /* kept for this page view */
  }
  return true;
}

/** Meta's own loader, once per page; after a "Turn off" it picks up where it stopped. */
export function startPixel(id: string) {
  const w = pixelWindow();
  if (w.fbq) {
    w.fbq("consent", "grant");
    return;
  }
  const fbq = ((...args: unknown[]) => {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  }) as Fbq;
  fbq.queue = [];
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  // Page views are sent by pixelPageView(), once per page, not by the Pixel's own watch on the address.
  fbq.disablePushState = true;
  w.fbq = fbq;
  w._fbq ??= fbq;
  // No automatic events: those report the text and address of every button pressed, and a WhatsApp
  // link's address carries the visitor's reference code.
  fbq("set", "autoConfig", false, id);
  fbq("init", id);
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
}

/** "trackSingle", as Meta's script ignores every "track" PageView after the first until a full reload. */
export function pixelPageView(id: string) {
  pixelWindow().fbq?.("trackSingle", id, "PageView");
}

/** Called by track() (lib/analytics.ts), which has already checked the visitor's choice. */
export function pixelEvent(name: AnalyticsEvent) {
  const { fbq } = pixelWindow();
  const press = PRESSES.includes(name);
  if (!fbq || (!press && name !== "generate_lead")) return;
  if (press) fbq("track", "Contact");
  if (firstLead()) fbq("track", "Lead");
}

/** "Turn off": nothing more is sent, and what the Pixel kept in the browser is removed. */
export function stopPixel() {
  pixelWindow().fbq?.("consent", "revoke");
  const domain = location.hostname.replace(/^www\./, "");
  for (const name of ["_fbp", "_fbc"]) {
    document.cookie = `${name}=; Max-Age=0; path=/`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=.${domain}`;
  }
  try {
    window.localStorage.removeItem("lastExternalReferrer");
    window.localStorage.removeItem("lastExternalReferrerTime");
  } catch {
    /* storage unavailable: the Pixel never ran there (lib/analytics.ts, asksFirst) */
  }
}
