import { hashIp } from "@/lib/enquiry/deliver";
import { CLICK_ID, type ClickKind } from "@/lib/enquiry/entry";
import { limitedInMemory } from "@/lib/enquiry/limit";
import { leadSheetConfigured, recordClickInSheet, recordLeadInSheet } from "@/lib/enquiry/sheet";
import { leadSchema, parseAttribution } from "@/lib/enquiry/validate";

/*
 * What the browser adds to ROUANG's Google Sheet in the background (lib/enquiry/sheet.ts):
 * - the landing form's answers as its WhatsApp opens, checked as the server form checks them;
 * - a press on a WhatsApp, phone or email link (components/layout/EntryPoints.tsx): which link, the
 *   page and the campaign, never a name or a number.
 * The visitor's WhatsApp, call or email opens whatever this answers, so nothing here is ever shown to
 * them.
 *
 * Guards: same-site requests only, a small body, a limit per address (clicks and leads counted
 * apart, so one never uses up the other), and for the form its spam traps (the hidden field a person
 * never fills; a form finished in under 2.5 seconds).
 */

const MAX_BODY = 16_000;
const MAX_LEADS = 6;
const MAX_CLICKS = 10;

const FIELDS = ["variant", "projectType", "propertyType", "budget", "location", "timeline", "name", "phone", "email", "details", "sourcePath"] as const;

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

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || null;
  const address = hashIp(ip) ?? "unknown";

  const click = str("click");
  if (click) {
    const kind = CLICK_ID.exec(click)?.[1] as ClickKind | undefined;
    const page = str("sourcePath");
    const place = str("place");
    if (!kind || !/^\/[^\s?#]{0,299}$/.test(page) || !/^\w{0,60}$/.test(place.replace(/-/g, "_"))) return done(400);
    if (limitedInMemory(`click:${address}`, MAX_CLICKS)) return done(429);
    const recorded = await recordClickInSheet(kind, place, { id: click, page, attribution: parseAttribution(str("attribution")) });
    return done(recorded ? 200 : 502, recorded);
  }

  // The spam traps: answered as if recorded, so a script learns nothing.
  if (str("company_website") !== "") return done(200, true);
  const elapsed = Number(data.elapsed_ms);
  if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < 2500) return done(200, true);

  if (limitedInMemory(`lead:${address}`, MAX_LEADS)) return done(429);

  // The lead's id: one per page view, made in the browser (StepForm).
  const id = str("id");
  if (!/^[\w-]{8,64}$/.test(id)) return done(400);

  const parsed = leadSchema.safeParse({ ...Object.fromEntries(FIELDS.map((f) => [f, str(f)])), attribution: str("attribution") });
  if (!parsed.success) return done(400);

  const ok = await recordLeadInSheet(parsed.data, { id, attribution: parseAttribution(parsed.data.attribution) });
  return done(ok ? 200 : 502, ok);
}
