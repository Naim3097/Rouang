/**
 * Campaign attribution: which ad, post or site brought a visitor, kept with the enquiry they send
 * (ROUANG's Google Sheet, lib/enquiry/sheet.ts; a landing lead's enquiries.attribution,
 * supabase/migrations/20261201000000_*.sql). First for the paid landing page; since 15 Dec 2026 for
 * every page, so social links to the main site are told apart too.
 *
 * On arrival (components/layout/EntryPoints.tsx, and LandingRuntime) the address bar's campaign tags
 * and click IDs are read and kept in this browser's localStorage, never in a cookie and never sent
 * anywhere until the visitor sends a form or presses a contact link:
 * - first touch: written once, on the first arrival, and kept for 90 days;
 * - last touch: replaced on each later arrival that carries campaign tags or a click ID.
 * The form sends both as one hidden JSON field, which the server checks against its own limits
 * (lib/enquiry/validate.ts, parseAttribution) and drops, rather than refusing the enquiry, when it
 * is malformed. Without storage (a private window, blocked site data) it lasts for the page view.
 *
 * Plain data and browser code only: no names, numbers or addresses, and nothing from the query
 * string beyond the keys below.
 */

export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
export const CLICK_ID_KEYS = ["gclid", "gbraid", "wbraid", "fbclid"] as const;
export const ATTRIBUTION_KEYS = [...UTM_KEYS, ...CLICK_ID_KEYS] as const;
export type AttributionKey = (typeof ATTRIBUTION_KEYS)[number];

export type Touch = Partial<Record<AttributionKey, string>> & {
  /** The page arrived on: origin and path only (the tags above are kept separately). */
  landing_url: string;
  /** Where the visitor came from: origin and path only, or null for a direct visit. */
  referrer: string | null;
  /** When, as an ISO timestamp. */
  at: string;
};

export type Attribution = { first: Touch | null; last: Touch | null };

/** Limits shared with the server's check. */
export const ATTRIBUTION_LIMITS = {
  utm: 150,
  clickId: 300,
  url: 300,
  /** The whole hidden field, in characters. */
  field: 6000,
} as const;

const STORE_KEY = "rouang-attribution";
const KEEP_MS = 90 * 24 * 60 * 60 * 1000;
// Used when storage is unavailable: the touches then last for this page view only.
let memory: Attribution | null = null;

/** Control characters and surrounding space removed, cut to a length. */
function clean(value: string | null, max: number) {
  if (!value) return undefined;
  const v = value.replace(/\p{Cc}/gu, "").trim().slice(0, max);
  return v || undefined;
}

/** Origin and path of a URL, without its query or fragment (which can carry anything). */
function bare(url: string | null | undefined) {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return `${u.origin}${u.pathname}`.slice(0, ATTRIBUTION_LIMITS.url);
  } catch {
    return null;
  }
}

/** This arrival, read from the address bar and the referrer. */
export function readTouch(href: string, referrer: string, now = new Date()): Touch {
  const url = new URL(href);
  const touch: Touch = { landing_url: bare(href) ?? url.pathname, referrer: bare(referrer), at: now.toISOString() };
  for (const key of UTM_KEYS) {
    const v = clean(url.searchParams.get(key), ATTRIBUTION_LIMITS.utm);
    if (v) touch[key] = v;
  }
  for (const key of CLICK_ID_KEYS) {
    const v = clean(url.searchParams.get(key), ATTRIBUTION_LIMITS.clickId);
    // Click IDs are opaque tokens: letters, digits and a few separators. Anything else is not one.
    if (v && /^[\w.~-]+$/.test(v)) touch[key] = v;
  }
  return touch;
}

/** Whether an arrival carries campaign tags or a click ID (a paid arrival). */
export function isCampaignTouch(t: Touch) {
  return ATTRIBUTION_KEYS.some((k) => !!t[k]);
}

function sameCampaign(a: Touch, b: Touch) {
  return ATTRIBUTION_KEYS.every((k) => (a[k] ?? "") === (b[k] ?? ""));
}

function isTouch(v: unknown): v is Touch {
  return !!v && typeof v === "object" && typeof (v as Touch).at === "string" && typeof (v as Touch).landing_url === "string";
}

function readStore(): Attribution | null {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return memory;
    const v = JSON.parse(raw) as Partial<Attribution>;
    return { first: isTouch(v.first) ? v.first : null, last: isTouch(v.last) ? v.last : null };
  } catch {
    return memory;
  }
}

function writeStore(a: Attribution) {
  memory = a;
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(a));
  } catch {
    /* storage unavailable: the touches last for this page view */
  }
}

/**
 * Records this arrival and returns both touches. Safe to call more than once on a page: the same
 * campaign arriving again (a reload) keeps the first time it was seen.
 */
export function captureAttribution(): Attribution {
  if (typeof window === "undefined") return { first: null, last: null };
  const now = Date.now();
  const stored = readStore();
  const fresh = (t: Touch | null | undefined) => (t && now - Date.parse(t.at) < KEEP_MS ? t : null);
  let first = fresh(stored?.first);
  let last = fresh(stored?.last);
  const touch = readTouch(window.location.href, document.referrer);
  if (!first) first = touch;
  if (!last || (isCampaignTouch(touch) && !sameCampaign(last, touch))) last = touch;
  const next = { first, last };
  writeStore(next);
  return next;
}

/** Both touches as the form's hidden field, within the server's size limit. */
export function attributionField(): string {
  const a = captureAttribution();
  const json = JSON.stringify(a);
  if (json.length <= ATTRIBUTION_LIMITS.field) return json;
  // Cannot happen within the per-value limits; if it ever did, the last touch is the one that counts.
  const lastOnly = JSON.stringify({ first: null, last: a.last });
  return lastOnly.length <= ATTRIBUTION_LIMITS.field ? lastOnly : "";
}
