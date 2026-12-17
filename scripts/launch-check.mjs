#!/usr/bin/env node
/**
 * Launch readiness check.
 *
 *   npm run launch-check            report everything outstanding (never fails)
 *   npm run launch-check -- --strict  exit 1 if any blocker remains
 *
 * It also runs before every build (prebuild) in "gate" mode: strict on Vercel production
 * deployments, report-only everywhere else. Set LAUNCH_CHECK=warn to deploy production anyway
 * (for example a soft launch agreed with the studio). The point is that nothing unconfirmed
 * reaches the live site by accident.
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Load env files exactly as `next build` does (.env.production.local, .env.local, .env.production,
// .env), using Next's own loader, so the gate sees the same values as the build it guards.
const requireFromNext = createRequire(createRequire(import.meta.url).resolve("next/package.json"));
const { loadEnvConfig } = requireFromNext("@next/env");
loadEnvConfig(root, false, { info: () => {}, error: console.error });

const args = new Set(process.argv.slice(2));
// The same precedence as src/lib/env.ts: SITE_ENV=preview keeps a Vercel production deploy in preview.
const env = process.env.SITE_ENV ?? process.env.VERCEL_ENV ?? "development";
const strict = args.has("--strict") || (args.has("--gate") && env === "production" && process.env.LAUNCH_CHECK !== "warn");

const blockers = [];
const warnings = [];
const block = (area, msg) => blockers.push(`${area}: ${msg}`);
const warn = (area, msg) => warnings.push(`${area}: ${msg}`);

function read(dir) {
  const folder = path.join(root, "content", dir);
  return fs
    .readdirSync(folder)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .map((f) => ({ slug: f.replace(/\.md$/, ""), ...matter(fs.readFileSync(path.join(folder, f), "utf8")).data }));
}

const isPending = (img) => img && typeof img === "object" && "pending" in img;

// ——— Projects ———
for (const p of read("projects")) {
  const area = `Project "${p.title}"`;
  if (p.placeholder) {
    warn(area, "layout placeholder: delete it or replace it with a real project");
    continue;
  }
  if (p.status !== "published") {
    warn(area, "draft: will not appear on the live site");
    continue;
  }
  if (!p.photography?.permissionConfirmed) block(area, "permission to publish the photographs is not confirmed");
  if (isPending(p.hero) || !p.hero) block(area, "no hero photograph");
  const pending = (p.gallery ?? []).filter(isPending).length;
  if (pending) block(area, `${pending} gallery photograph(s) still to come`);
  const provisional = [p.hero, ...(p.gallery ?? [])].filter((g) => g && g.provisional).length;
  if (provisional) block(area, `${provisional} provisional image(s) with unconfirmed licence`);
  for (const f of p.facts ?? []) if (!f.verified) block(area, `unverified fact: ${f.label}: ${f.value}`);
  if (p.quote && !p.quote.approved) warn(area, "quote is not approved and will be hidden");
  for (const t of p.todo ?? []) block(area, `open item: ${t}`);
}

// ——— Services ———
for (const s of read("services")) {
  const area = `Service "${s.navLabel ?? s.title}"`;
  if (s.status !== "published") {
    warn(area, "draft: will not appear on the live site");
    continue;
  }
  for (const o of s.offers ?? []) if (!o.confirmed) block(area, `offer not confirmed: ${o.title}`);
  for (const f of s.faqs ?? []) if (!f.confirmed) warn(area, `question hidden until answered: ${f.q}`);
  for (const t of s.todo ?? []) block(area, `open item: ${t}`);
}

// ——— Articles ———
for (const a of read("insights")) {
  const area = `Article "${a.title}"`;
  if (a.status !== "published") {
    warn(area, "draft: will not appear on the live site");
    continue;
  }
  for (const t of a.todo ?? []) block(area, `open item: ${t}`);
}

// ——— Cross-checks across collections ———
const allProjects = read("projects");
const liveProjects = new Set(allProjects.filter((p) => p.status === "published" && !p.placeholder).map((p) => p.slug));
if (liveProjects.size === 0) block("Projects", "no project is published, so the portfolio and the home page Work section would be empty");
// Published pages must not link to case studies that are still drafts.
for (const dir of ["projects", "services", "insights"]) {
  const folder = path.join(root, "content", dir);
  for (const f of fs.readdirSync(folder).filter((x) => x.endsWith(".md"))) {
    const parsed = matter(fs.readFileSync(path.join(folder, f), "utf8"));
    if (parsed.data.status !== "published") continue;
    for (const m of parsed.content.matchAll(/\]\(\/projects\/([a-z0-9-]+)\)/g)) {
      if (!liveProjects.has(m[1])) block(`${dir}/${f}`, `links to the draft project /projects/${m[1]}`);
    }
    for (const rel of parsed.data.relatedProjects ?? []) {
      if (!liveProjects.has(rel)) warn(`${dir}/${f}`, `related project ${rel} is a draft and will not be shown`);
    }
  }
}

// ——— Temporary Unsplash photographs (src/config/media.ts, placeholderImagery) ———
{
  const walk = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const p = path.join(dir, e.name);
      return e.isDirectory() ? walk(p) : /\.(tsx?|mdx?)$/.test(e.name) ? [p] : [];
    });
  const used = new Set();
  for (const file of walk(path.join(root, "src"))) {
    if (file.endsWith(path.join("config", "media.ts"))) continue;
    const text = fs.readFileSync(file, "utf8");
    for (const m of text.matchAll(/placeholderImagery\.(\w+)/g)) used.add(m[1]);
    if (/\binsightImagery\b/.test(text)) used.add("insightImagery (one per article)");
  }
  // Kept for now at the client's choice (STOCK_PHOTOS_ACCEPTED): a warning, not a blocker.
  const accepted = /STOCK_PHOTOS_ACCEPTED = true/.test(fs.readFileSync(path.join(root, "src/config/media.ts"), "utf8"));
  if (used.size) (accepted ? warn : block)("Images", `${used.size} temporary Unsplash photograph(s) still in use: ${[...used].join(", ")}. Replace them with the studio's own`);
  // The image optimiser's leave to fetch them (images.remotePatterns) goes with the last of them.
  else if (fs.readFileSync(path.join(root, "next.config.ts"), "utf8").includes("images.unsplash.com"))
    warn("Images", "no temporary Unsplash photograph is in use, but next.config.ts still lets the image optimiser fetch from images.unsplash.com: delete that remotePatterns entry");
}

// ——— Studio facts and process (read from the config source) ———
const studioSrc = fs.readFileSync(path.join(root, "src/config/studio.ts"), "utf8");
for (const m of studioSrc.matchAll(/\{\s*name:\s*"([^"]+)",\s*confirmed:\s*false\s*\}/g)) block("Studio", `service area not confirmed: ${m[1]}`);
if (/address:\s*null/.test(studioSrc)) warn("Studio", "no office address (needed for Google Business Profile and LocalBusiness data)");
if (/openingHours:\s*null/.test(studioSrc)) warn("Studio", "no opening hours (recommended for Google Business Profile and LocalBusiness data)");
if (/foundingYear:\s*null/.test(studioSrc)) warn("Studio", "founding year not set");
// Only steps that render count: one that needs a capability the company does not offer is hidden.
const capability = (name) => new RegExp(`\\b${name}:\\s*true\\b`).test(studioSrc);
const steps = JSON.parse(fs.readFileSync(path.join(root, "src/config/process-steps.json"), "utf8"));
const unconfirmedSteps = steps.filter((s) => (!s.requires || capability(s.requires)) && !s.confirmed).map((s) => s.title);
if (unconfirmedSteps.length) block("Process", `steps not confirmed by the studio (hidden on the live site until they are): ${unconfirmedSteps.join(", ")}`);

// ——— Environment ———
const need = (key, area, why) => !process.env[key] && block(area, `${key} is not set (${why})`);
const want = (key, area, why) => !process.env[key] && warn(area, `${key} is not set (${why})`);
need("NEXT_PUBLIC_SITE_URL", "Environment", "canonical URLs, sitemap and social cards");
// Company facts come from the environment or from a default in studio.ts, written env("KEY") ?? "value".
const hasDefault = (key) => new RegExp(`env\\("${key}"\\)\\s*\\?\\?\\s*"[^"]+"`).test(studioSrc);
const fact = (key, why) => !process.env[key] && !hasDefault(key) && block("Studio", `${key} is not set and src/config/studio.ts has no default (${why})`);
fact("STUDIO_LEGAL_NAME", "footer and privacy notice need the registered business name");
fact("NEXT_PUBLIC_CONTACT_EMAIL", "privacy notice requires a contact for data requests");
const hasDb = process.env.SUPABASE_URL && (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY);
const hasMail = process.env.RESEND_API_KEY && process.env.ENQUIRY_NOTIFY_TO && process.env.ENQUIRY_NOTIFY_FROM;
const hasSheet = process.env.LEAD_SHEET_URL && process.env.LEAD_SHEET_SECRET;
if (!hasDb && !hasSheet && !hasMail) block("Enquiries", "neither Supabase, the Google Sheet nor email delivery is configured, so the form cannot accept enquiries");
if (hasDb) need("ENQUIRY_IP_SALT", "Enquiries", "rate limiting needs a private salt");
if (hasDb && !hasMail) warn("Enquiries", "no email notification: enquiries will only appear in Supabase");
// The profile's phone number is the default since round 14 (confirmed for WhatsApp by the agency).
if (!process.env.NEXT_PUBLIC_WHATSAPP_NUMBER && !hasDefault("NEXT_PUBLIC_WHATSAPP_NUMBER"))
  warn("Contact", "NEXT_PUBLIC_WHATSAPP_NUMBER is not set and studio.ts has no default (WhatsApp buttons are hidden without it)");
// ROUANG's property is the default (src/lib/env.ts) since 15 Dec 2026; an empty value switches it off.
if (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() === "") warn("Analytics", "NEXT_PUBLIC_GA_MEASUREMENT_ID is set to nothing: no conversion tracking");
want("GOOGLE_SITE_VERIFICATION", "Search Console", "verify the domain in Search Console (or use DNS verification)");
const turnstile = { secret: !!process.env.TURNSTILE_SECRET_KEY, site: !!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY };
if (turnstile.secret !== turnstile.site) {
  const [set, missing] = turnstile.secret ? ["TURNSTILE_SECRET_KEY", "NEXT_PUBLIC_TURNSTILE_SITE_KEY"] : ["NEXT_PUBLIC_TURNSTILE_SITE_KEY", "TURNSTILE_SECRET_KEY"];
  block("Enquiries", `${set} is set without ${missing}: Turnstile needs both keys or neither`);
} else if (!hasDb && !hasSheet && hasMail && !turnstile.secret) {
  block("Enquiries", "email-only delivery has no rate limit: add Supabase, or both Turnstile keys, before going live");
} else if (!turnstile.secret) {
  warn("Enquiries", "TURNSTILE_SECRET_KEY and NEXT_PUBLIC_TURNSTILE_SITE_KEY are not set (spam protection is honeypot plus rate limit only)");
}

// ——— Manual checks that code cannot verify ———
const manual = [
  "Privacy notice (English and Bahasa Malaysia) reviewed by the company's legal adviser",
  "LAM registration confirmed before any page describes the company or its people as \"Interior Designers\"",
  `CIDB registration ${process.env.STUDIO_CIDB_NO || studioSrc.match(/env\("STUDIO_CIDB_NO"\)\s*\?\?\s*"([^"]+)"/)?.[1] || "(not supplied)"} checked on the CIDB public register; the site states no grade`,
  "Company approves the copy condensed from its profile: About, founders' biographies, service pages, process step lines, home page",
  "Team members named on the About page are happy to be named",
  "Rembayung: owners' consent to publish the project; ROUANG's role as the client gave it in round 17 (Design & Fit-Out, where the site said interior design only until then) confirmed",
  "Home page as reviewed needs Rembayung published: until it is, the hero shows a still photograph instead of the film, the flagship is the first published built project with no run of photographs after it, and Inside a project is left out (the section numbers close up)",
  "Google Business Profile created and verified with the same name, address and phone as the site",
  "Every project film is real footage of that project. The one exception, the home hero's generated film of Rembayung's hall, is captioned \"Interior design · Visualisation\" wherever it shows and is never presented as footage",
];

const print = (title, list) => {
  if (!list.length) return;
  console.log(`\n${title} (${list.length})`);
  for (const l of list) console.log(`  - ${l}`);
};
console.log(`ROUANG launch check · environment: ${env}${strict ? " · strict" : ""}`);
print("Blockers", blockers);
print("Warnings", warnings);
print("Manual checks", manual);
console.log("");

if (strict && blockers.length) {
  console.error(`Launch check failed with ${blockers.length} blocker(s). Set LAUNCH_CHECK=warn to override deliberately.`);
  process.exit(1);
}
