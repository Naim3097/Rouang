import "server-only";
import { createHash } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Attribution, Touch } from "@/lib/landing/attribution";
import { leadSheetConfigured } from "./sheet";
import type { StoredEnquiry } from "./validate";

/**
 * Where enquiries go. Supabase, where it is set up, is the system of record; ROUANG's Google Sheet
 * (sheet.ts) has every enquiry from every entry point; email is a notification.
 * Secrets stay on the server: this module can never be imported by client code.
 */

let client: SupabaseClient | null | undefined;

function supabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  client = url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
  return client;
}

export function deliveryConfigured() {
  return { database: !!supabase(), sheet: leadSheetConfigured(), email: !!(process.env.RESEND_API_KEY && process.env.ENQUIRY_NOTIFY_TO && process.env.ENQUIRY_NOTIFY_FROM) };
}

/** IPs are never stored. A salted hash is kept only to rate-limit repeat submissions. */
export function hashIp(ip: string | null) {
  if (!ip) return null;
  const salt = process.env.ENQUIRY_IP_SALT ?? "rouang-default-salt-change-me";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

const WINDOW_MINUTES = 10;
const MAX_PER_WINDOW = 4;

export async function isRateLimited(ipHash: string | null) {
  const db = supabase();
  if (!db || !ipHash) return false;
  const since = new Date(Date.now() - WINDOW_MINUTES * 60_000).toISOString();
  const { count, error } = await db
    .from("enquiries")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);
  if (error) return false; // never block a genuine enquiry because the limiter failed
  return (count ?? 0) >= MAX_PER_WINDOW;
}

/**
 * The landing pages' own columns (supabase/migrations/20261201000000_landing_attribution.sql).
 * Sent only for a landing lead, so the main form's inserts are exactly what they were.
 */
function landingColumns(e: StoredEnquiry) {
  if (!e.landingVariant) return null;
  return { property_type: e.propertyType ?? null, attribution: e.attribution ?? null, landing_variant: e.landingVariant };
}

/** PostgREST's "column not in the schema cache" and Postgres's "undefined column". */
const MISSING_COLUMN = new Set(["PGRST204", "42703"]);
/** Postgres's check_violation: for a landing lead, most likely the attribution's size check. */
const CHECK_VIOLATION = "23514";

export async function storeEnquiry(e: StoredEnquiry, meta: { ipHash: string | null; userAgent: string | null }) {
  const db = supabase();
  if (!db) return { stored: false as const, reason: "not-configured" as const };
  const row = {
    name: e.name,
    email: e.email,
    phone: e.phone,
    category: e.category,
    project_type: e.projectType,
    location: e.location,
    budget: e.budget,
    timeline: e.timeline,
    message: e.message,
    source_path: e.sourcePath,
    utm: e.utm,
    ip_hash: meta.ipHash,
    user_agent: meta.userAgent?.slice(0, 300) ?? null,
  };
  const extra = landingColumns(e);
  let { data, error } = await db
    .from("enquiries")
    .insert(extra ? { ...row, ...extra } : row)
    .select("id")
    .single();
  // A landing lead sent before the migration has been applied: keep the enquiry, with the property
  // type and the campaign folded into its message, rather than lose it over the missing columns.
  if (error && extra && MISSING_COLUMN.has(error.code)) {
    console.error("[enquiry] landing columns missing: apply supabase/migrations/20261201000000_landing_attribution.sql", error.code, error.message);
    const fallback = [row.message, `Property: ${e.propertyType ?? "-"}`, `Landing page: ${e.landingVariant}`, `Source: ${sourceLine(e.attribution ?? null)}`]
      .join("\n")
      .slice(0, 3000);
    ({ data, error } = await db.from("enquiries").insert({ ...row, message: fallback }).select("id").single());
  } else if (error && extra?.attribution && error.code === CHECK_VIOLATION) {
    // A check the attribution failed (its size limit): keep the lead without it. The utm column still
    // holds the last touch's campaign tags. Attribution never costs a lead.
    console.error("[enquiry] landing lead refused by a check; storing it without attribution", error.code, error.message);
    ({ data, error } = await db
      .from("enquiries")
      .insert({ ...row, ...extra, attribution: null })
      .select("id")
      .single());
  }
  if (error || !data) {
    console.error("[enquiry] insert failed", error?.code, error?.message);
    return { stored: false as const, reason: "error" as const };
  }
  return { stored: true as const, id: data.id as string };
}

/** A touch as one line for the notification: source / medium · campaign · term · gclid: yes or no. */
function touchLine(t: Touch | null | undefined) {
  if (!t) return "-";
  const parts = [
    t.utm_source || t.utm_medium ? `${t.utm_source ?? "?"} / ${t.utm_medium ?? "?"}` : t.referrer ? `referral from ${t.referrer}` : "direct",
    t.utm_campaign ? `campaign ${t.utm_campaign}` : null,
    t.utm_term ? `keyword ${t.utm_term}` : null,
    `gclid: ${t.gclid || t.gbraid || t.wbraid ? "yes" : "no"}`,
    t.fbclid ? "fbclid: yes" : null,
    t.at ? t.at.slice(0, 10) : null,
  ];
  return parts.filter(Boolean).join(" · ");
}

function sourceLine(a: Attribution | null) {
  return touchLine(a?.last ?? a?.first);
}

export async function notifyByEmail(e: StoredEnquiry, id: string | null) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ENQUIRY_NOTIFY_TO;
  const from = process.env.ENQUIRY_NOTIFY_FROM;
  if (!key || !to || !from) return false;
  const { lines, subject } = e.landingVariant ? leadEmail(e, id) : enquiryEmail(e, id);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: to.split(",").map((s) => s.trim()),
        subject,
        text: lines.join("\n"),
        ...(e.email ? { reply_to: e.email } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("[enquiry] email failed", res.status);
    return res.ok;
  } catch (err) {
    console.error("[enquiry] email error", err);
    return false;
  }
}

/** The main form's notification, as it has always been. */
function enquiryEmail(e: StoredEnquiry, id: string | null) {
  const lines = [
    `New enquiry${id ? ` (${id})` : ""}`,
    "",
    `Name: ${e.name}`,
    `Email: ${e.email ?? "-"}`,
    `Phone: ${e.phone ?? "-"}`,
    `For: ${e.category === "residential" ? "A home" : "A business"}`,
    `Type: ${e.projectType ?? "-"}`,
    `Location: ${e.location ?? "-"}`,
    `Budget: ${e.budget ?? "-"}`,
    `Timeline: ${e.timeline ?? "-"}`,
    "",
    e.message,
    "",
    `Sent from: ${e.sourcePath ?? "-"}${e.utm ? `\nCampaign: ${e.utm}` : ""}`,
  ];
  const subject = `Enquiry: ${e.name} · ${e.category === "residential" ? "Home" : "Business"}${e.projectType ? ` · ${e.projectType}` : ""}`;
  return { lines, subject };
}

/** How the notification names the paid page ("the Google Ads landing page": there is one). Any other tag the server accepts is named as it is. */
const LANDING_NAMES: Record<string, string> = { "google-b": "Google Ads" };

/**
 * A landing lead: the qualifying answers first (budget band, property type), then the contact, the
 * message and where it came from (campaign, and whether a Google click ID came with it).
 */
function leadEmail(e: StoredEnquiry, id: string | null) {
  const a = e.attribution ?? null;
  const lines = [
    `New enquiry from the ${LANDING_NAMES[e.landingVariant ?? ""] ?? e.landingVariant} landing page${id ? ` (${id})` : ""}`,
    "",
    `Budget: ${e.budget ?? "-"}`,
    `Property: ${e.propertyType ?? "-"}`,
    `Planning: ${e.projectType ?? "-"}`,
    `Area: ${e.location ?? "-"}`,
    `Start: ${e.timeline ?? "-"}`,
    "",
    `Name: ${e.name}`,
    `Phone: ${e.phone ?? "-"}`,
    `Email: ${e.email ?? "-"}`,
    "",
    e.message,
    "",
    `Source: ${sourceLine(a)}`,
    // The first visit too, when the visitor first came from somewhere else.
    ...(a?.first && a?.last && a.first.at !== a.last.at ? [`First visit: ${touchLine(a.first)}`] : []),
    `Sent from: ${e.sourcePath ?? "-"}`,
  ];
  const subject = `Enquiry: ${e.name} · ${e.budget ?? "Budget not given"} · ${e.propertyType ?? "Home"}${e.projectType ? ` · ${e.projectType}` : ""}`;
  return { lines, subject };
}

export async function verifyTurnstile(token: string | null, ip: string | null) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // not enabled
  // Without the public key no widget is shown, so no visitor could ever pass. The launch check blocks
  // this pairing; if it ships anyway, enquiries keep arriving and the log says what to fix.
  if (!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) {
    console.error("[enquiry] TURNSTILE_SECRET_KEY is set without NEXT_PUBLIC_TURNSTILE_SITE_KEY; Turnstile is not being checked.");
    return true;
  }
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret, response: token, ...(ip ? { remoteip: ip } : {}) });
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(6000),
    });
    const json = (await res.json()) as { success?: boolean };
    return json.success === true;
  } catch {
    return false;
  }
}
