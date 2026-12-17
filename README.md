# ROUANG website

The website for ROUANG, a design-led construction company for homes and businesses in Malaysia.
Built with Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS v4 and Supabase.

> Status: **preview**. Content is in place and drafts are visible on preview builds, but the
> studio still has to confirm a number of facts before launch. Run `npm run launch-check` to see
> what is outstanding, and read [docs/CONFIRMATIONS.md](docs/CONFIRMATIONS.md).

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in what you have; everything is optional for local work
npm run dev                  # http://localhost:3000
```

Node 22 or newer. Without any environment variables the site runs fully, but the enquiry form will
politely refuse submissions (it never pretends to succeed).

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build. Runs the launch check first (strict on Vercel production) |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types and run `tsc` |
| `npm run launch-check` | List every blocker, warning and manual check before launch |

## How the site is organised

```
content/                 Editable content (Markdown + validated frontmatter)
  projects/*.md          Case studies. Images live in public/images/projects/<slug>/
  services/*.md          Service pages
  insights/*.md          Articles
src/config/
  studio.ts              Business facts. Unknown facts are null and are hidden on the site
  process-steps.json     The process steps (named after the brand-kit icons), read by process.ts
  enquiry.ts             Enquiry form options (budget brackets, project types)
  privacy.ts             Privacy notice text in English and Bahasa Malaysia
  media.ts               Provisional brand-kit imagery (dropped automatically in production)
src/lib/
  content/               Loader, Markdown renderer and zod schemas for /content
  enquiry/               Server action, validation and delivery (Supabase, Resend, Turnstile)
  env.ts                 Production vs preview detection
  seo.ts, schema.ts      Metadata and schema.org builders
src/components/          Brand, layout, home, projects, contact and UI components
  home/                  One file per home-page section (SelectedWork, FlagshipScene, Showcase, StudioName, ...)
src/app/globals.css      Design tokens, type scale, tones, buttons, links and shared motion
src/styles/home/*.css    One stylesheet per home-page section, imported by globals.css in page order
scripts/launch-check.mjs Launch gate
scripts/media/           Image curation list and export pipeline
supabase/migrations/     Database schema for enquiries
docs/                    Spec, keyword map, visual direction, confirmations, research, QA report
```

### Drafts, placeholders and the production gate

Every project, service and article has `status: draft | published`.

- **Preview builds** (local, `next start`, Vercel previews) show drafts, with a small preview bar
  linking to `/preview`, a live checklist of everything still owed. Every page is `noindex`, and
  `robots.txt` disallows crawling.
- **Production** (`VERCEL_ENV=production`, or `SITE_ENV=production` elsewhere) hides drafts, pending
  photographs, provisional brand-kit images, and any service offer, FAQ answer, process step or
  service area the studio has not confirmed, and becomes indexable. Sections with nothing confirmed
  are left out rather than shown empty.
- `npm run build` runs `scripts/launch-check.mjs --gate` first, reading the same env files as
  `next build` (`.env.production.local`, `.env.local`, `.env.production`, `.env`). For a production
  build it **fails the build** while blockers remain: unconfirmed services or process steps, missing
  photographs or permissions, unverified facts, missing studio details or enquiry delivery, or a
  half-configured Turnstile. Set `LAUNCH_CHECK=warn` to override deliberately, for example for an
  agreed soft launch. The production pages stay safe either way, because they never render
  unconfirmed material; the gate stops a launch that would look empty or incomplete.

### Editing content

Content files are Markdown with YAML frontmatter, validated by `src/lib/content/schema.ts` at build
time. An invalid field fails the build with the file name and field, so mistakes cannot ship. Edit
the files in GitHub's web editor or locally; a commit to `main` redeploys on Vercel.

- Put values containing `: ` in quotes.
- `todo:` lists are shown on `/preview` and block launch for published items. Empty the list when done.
- Facts in `facts:` need `verified: true` and a `source:` before a published project can launch.
- Projects marked `visualisation: true` are always labelled as design visualisations.

### Adding project photographs

1. Put the originals in a folder per project, e.g. `raw/rembayung/IMG_1234.heic`.
2. Add each chosen image to `scripts/media/curation.json` with its output name, alt text, span and role.
3. Run `node scripts/media/export.cjs <raw-folder>`. It converts HEIC (requires `ffmpeg` on the
   PATH), applies the ROUANG grade, resizes to at most 2400 px and **strips all metadata, including
   GPS**. Output goes to `public/images/projects/<slug>/` and `scripts/media/media-manifest.json`.
4. Reference the images in the project's frontmatter (`hero`, `card`, `gallery`).
5. For a portrait photograph that opens a page full screen, add `"wide": { "aspect": [3, 2], "focusY": 0.28 }`
   to its curation entry. The export also writes `<name>-wide.jpg`, a landscape crop around that line,
   which large screens load instead of the portrait. Add it to the image as `wide: { src, width, height }`.
   `--only <project>` re-exports a single project.

### Adding film loops

Real footage only. Each loop is listed in `scripts/media/films.json`, with:
- **The segment:** the source file, start and end, and optionally `speed` (0.5 plays a 50 fps film at
  half speed).
- **The shape:** `wide` 16:9, `narrow` 9:16 or `tile` 4:5, with an optional explicit `crop` box.
- **The grade.**

Run `node scripts/media/films.cjs <folder-with-originals> [<another-folder>]` (ffmpeg on the PATH).
It writes the MP4s and their first-frame posters to `public/films/projects/<slug>/`, with no audio
and no metadata. It also records what was made in `films-manifest.json`, so you can copy the values
from there into the project's `film` (the case-study opener, `wide` and/or `narrow`) or its `loops`
(the "In motion" band).

## Environment variables

See [.env.example](.env.example) for the full list with notes. In Vercel, set them per environment.

| Variable | Needed for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap, social cards (production) |
| `STUDIO_LEGAL_NAME`, `STUDIO_REGISTRATION_NO`, `STUDIO_CIDB_NO`, `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE` | Optional overrides. The company profile's values are the defaults in `src/config/studio.ts` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | WhatsApp links. Defaults to the profile's phone number, 60123477170, confirmed for WhatsApp in round 14 |
| `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `ENQUIRY_IP_SALT` | Storing enquiries (server only) |
| `LEAD_SHEET_URL`, `LEAD_SHEET_SECRET` | Every form's enquiries and the presses on contact links, saved to one Google Sheet (server only; [docs/LEAD-SHEET.md](docs/LEAD-SHEET.md)) |
| `RESEND_API_KEY`, `ENQUIRY_NOTIFY_TO`, `ENQUIRY_NOTIFY_FROM` | Email notification of new enquiries |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile spam check. Set both or neither. Required when enquiries go by email only (no Supabase rate limit) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | GA4 (the live deployment only). Defaults to ROUANG's property in `src/lib/env.ts`; set it to nothing to switch analytics off |
| `NEXT_PUBLIC_META_PIXEL_ID` | Meta Pixel for Facebook and Instagram ads (the live deployment only). Defaults to "ROUANG Website" in `src/lib/env.ts`; set it to nothing to switch it off |
| `GOOGLE_SITE_VERIFICATION` | Search Console HTML-tag verification |

Secrets are only read in server code (`server-only` modules). Nothing secret is prefixed `NEXT_PUBLIC_`.

## Enquiries (Supabase)

1. Create a Supabase project and run `supabase/migrations/20261029000000_enquiries.sql` (SQL editor or
   `supabase db push`). Row Level Security is on with **no** policies, so the public keys cannot read
   or write the table; only the server, using the secret key, can insert.
2. Set `SUPABASE_URL`, `SUPABASE_SECRET_KEY` and a long random `ENQUIRY_IP_SALT` in Vercel.
3. Optional: set the Resend variables to get an email for each enquiry. If Supabase is not configured,
   email alone is used, and the form only reports success once the email provider accepts it.
   With the Google Sheet connected (`LEAD_SHEET_*`) every enquiry also goes there, and without Supabase
   the forms deliver through it ([docs/LEAD-SHEET.md](docs/LEAD-SHEET.md)).
4. The studio updates each enquiry's `status` (new, contacted, qualified, proposal, won, lost, spam)
   in the Supabase dashboard, so marketing can be judged on real outcomes, not clicks.

The form validates on the server, blocks a honeypot field and sub-2.5-second submissions, and limits
each (hashed) IP to four enquiries per ten minutes. It works without JavaScript.

## Analytics and conversion tracking

GA4 loads only on the deployment behind the live domain (also while `SITE_ENV=preview` keeps it out of
search engines), never locally or on Vercel's preview deployments, and with advertising features
off. It runs from the first page with a notice and "Turn off"; visitors in Europe, and browsers that block
storage or send Global Privacy Control, are asked first (`asksFirst()` in `src/lib/analytics.ts`). One property covers the main site and the landing page: compare them by
page path. Page views come from GA4's own enhanced measurement. Events sent: `generate_lead` (enquiry stored),
`whatsapp_click`, `contact_click` (phone or email), `cta_click`, `enquiry_start`, `form_error`. Mark
`generate_lead`, `whatsapp_click` and `contact_click` as key events in GA4.

The Meta Pixel (`src/lib/pixel.ts`) loads under the same conditions and the same notice, but never for the
visitors who are asked first. It sends `PageView`, `Contact` (with `whatsapp_click` and `contact_click`) and
`Lead`, without parameters. `Lead` is what the ads are optimised for: the first enquiry of any kind in a
visit, whether a form or a press on a WhatsApp, phone or email link. Keep "Automatic advanced matching" off
in Meta's Events Manager: the privacy notice says Meta is not given names, numbers or email addresses.

## Deploy to Vercel

The repository is the Next.js project itself, so Vercel needs no build settings: framework Next.js,
root directory `./`, build command `npm run build`, Node 22 or later.

**Before launch: a review site on Vercel**

1. In Vercel, **Add New → Project**, import `Naim3097/Rouang` and, before the first deploy, add one
   environment variable for **Production**: `SITE_ENV=preview`.
2. Deploy. The production URL (`<project>.vercel.app`) then behaves like a preview:
   - drafts are visible, with the preview bar and the `/preview` checklist
   - every page is `noindex` and robots.txt disallows crawling
   - the launch gate only reports
3. Every other branch and pull request gets its own preview deployment automatically.

Without `SITE_ENV=preview`, a production deployment runs the launch gate strictly and **fails the
build** while blockers remain (currently 24). That is deliberate, so nothing unconfirmed goes live
by accident.

**At launch**

1. Clear the blockers (`npm run launch-check`).
2. Set the real environment variables for Production (see the table above), including
   `NEXT_PUBLIC_SITE_URL`.
3. Delete `SITE_ENV` and redeploy. The site becomes indexable and hides everything unconfirmed.
4. Point the domain at Vercel, verify it in Google Search Console and submit `/sitemap.xml`.

`SITE_ENV`, when set, takes precedence over Vercel's own `VERCEL_ENV`, in the site code
(`src/lib/env.ts`), the headers (`next.config.ts`) and the launch gate alike.

## Brand assets

The wordmark, mark and icons in `src/components/brand/paths.ts` and `public/brand/` were extracted as
vectors from the brand kit PDF (no master SVGs were supplied). Replace them with the studio's master
files (`ROUANG_wordmark_ink.svg` and so on) when available. Never redraw or retype the wordmark.
See [docs/VISUAL-DIRECTION.md](docs/VISUAL-DIRECTION.md).
