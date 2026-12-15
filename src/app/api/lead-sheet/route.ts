import { hashIp } from "@/lib/enquiry/deliver";
import { leadSheetConfigured, recordLeadInSheet } from "@/lib/enquiry/sheet";
import { leadSchema, parseAttribution } from "@/lib/enquiry/validate";

/*
 * The landing form's background record of a WhatsApp enquiry (lib/enquiry/sheet.ts): the answers
 * are checked as the server form checks them, then written to ROUANG's Google Sheet. The visitor's
 * WhatsApp opens whatever this answers, so nothing here is ever shown to them.
 *
 * Guards: same-site requests only, a small body, the form's spam traps (the hidden field a person
 * never fills; a form finished in under 2.5 seconds), and a per-address limit. The limit is kept in
 * the server's memory, so it is per instance: a brake on a script, not a guarantee. The Sheet updates
 * a lead's row rather than adding one when the same lead is sent again.
 */

const MAX_BODY = 16_000;
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 6;
const recent = new Map<string, number[]>();

const FIELDS = ["variant", "projectType", "propertyType", "budget", "location", "timeline", "name", "phone", "email", "details", "sourcePath"] as const;

/** True when this address has sent too many in the window; counts this one otherwise. */
function limited(key: string | null) {
  if (!key) return false;
  const now = Date.now();
  if (recent.size > 1000) {
    for (const [k, times] of recent) if (!times.some((t) => now - t < WINDOW_MS)) recent.delete(k);
  }
  const times = (recent.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (times.length >= MAX_PER_WINDOW) {
    recent.set(key, times);
    return true;
  }
  times.push(now);
  recent.set(key, times);
  return false;
}

const done = (status: number, ok = false) => Response.json({ ok }, { status, headers: { "cache-control": "no-store" } });

export async function POST(request: Request) {
  if (!leadSheetConfigured()) return new Response(null, { status: 204 });

  // From this site's own pages only.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  let sameSite = false;
  try {
    sameSite = !!origin && !!host && new URL(origin).host === host;
  } catch {
    sameSite = false;
  }
  if (!sameSite) return done(403);
  if (!(request.headers.get("content-type") ?? "").startsWith("application/json")) return done(415);

  const text = await request.text();
  if (text.length > MAX_BODY) return done(413);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return done(400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return done(400);
  const data = body as Record<string, unknown>;
  const str = (key: string) => (typeof data[key] === "string" ? (data[key] as string) : "");

  // The spam traps: answered as if recorded, so a script learns nothing.
  if (str("company_website") !== "") return done(200, true);
  const elapsed = Number(data.elapsed_ms);
  if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < 2500) return done(200, true);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || null;
  if (limited(hashIp(ip))) return done(429);

  // The lead's id: one per page view, made in the browser (StepForm).
  const id = str("id");
  if (!/^[\w-]{8,64}$/.test(id)) return done(400);

  const parsed = leadSchema.safeParse({ ...Object.fromEntries(FIELDS.map((f) => [f, str(f)])), attribution: str("attribution") });
  if (!parsed.success) return done(400);

  const ok = await recordLeadInSheet(parsed.data, parseAttribution(parsed.data.attribution), id);
  return done(ok ? 200 : 502, ok);
}
