# What the company needs to confirm or supply

`npm run launch-check` and the `/preview` page on any preview build show the live version of this
list. This document groups it for a conversation with ROUANG. Items marked **(blocker)** stop a
production build until they are resolved.

## Approved for launch (17 December 2026)

The agency confirmed that these are approved, so the five projects are published:

- The owners of Ampang, Seri Wirani, Kota Warisan, Rembayung and Warung Soho agree to their projects
  being shown on the site.
- The photographs of the projects may be used. The names to credit are still to come.
- Khairul Aming is not named anywhere on the site (the agency's decision, 17 December 2026).
- The Unsplash photographs stay for now (`STOCK_PHOTOS_ACCEPTED`, `src/config/media.ts`).

Where an item below still asks for one of these, this section answers it. Keep the written consents
on file. The LAM registration is a separate question and is still open.

## Confirmed by the company profile (November 2026)

ROUANG's company profile ("ROUANG for Marketing & Branding", 9 pages) is the company's own,
current description of the business. It settled the following, which the site now uses:

- **Positioning.** ROUANG is "a design-led construction company" integrating design thinking,
  functionality, planning, project management and construction delivery, from renovation and
  interior enhancement to new-build projects. Line: "Spaces Designed with Purpose. Delivered with
  Precision." Vision and mission (pp.2–3). `src/config/studio.ts` (`descriptor`, `line`,
  `positioning`) and the About page.
- **Scope.** Design and build is offered: the `renovationAndBuild` and `projectManagement`
  capabilities are on, and the Construction step shows in the process. Architecture is not offered
  as a service. Rembayung is still described as interior design only (see Projects).
- **Services.** Three capabilities (p.4): Design & Build, Renovation & Interior, New Build &
  Construction. They replace the residential, restaurant and commercial interior design pages,
  which redirect permanently to `/services/renovation-and-interior` (`next.config.ts`).
- **Process.** Six steps (p.5): Initial Discussion, Paid Design Engagement, Design Development,
  Project Proposal & Quotation, Construction, Handover. The one-line description of each step was
  written by the agency from the profile's overall description: please check the wording.
  The first discussion is free (confirmed to the agency, 15 Dec 2026); the ads and the landing page
  say so. Still to confirm: whether it can include a site visit. The page does not say either way.
- **Business details** (p.9). Registered name ROUANG GLOBAL; SSM SA0626323-U; CIDB
  0120250108-SL148929; email hi.rouang@gmail.com; phone +6012-347 7170; office No. 52-1, Jalan
  Aman Sinaria 4, Bandar Tropicana, 42500 Telok Panglima Garang, Selangor; Instagram
  rouang_official; Facebook "Rouang". These are now the defaults in `src/config/studio.ts`
  (environment variables can still override them).
- **People** (pp.6–8). Co-founders Zhafiri Zainol and Shaidee Hafizi Khalid, with condensed
  biographies, and the team: Husna (Head of Design; the profile says "Head of Designer"), Qaesya
  (Designer), Arif Safuan (Head of Operation), Nurul Syazana (Project Executive), Najihah (Quantity
  Surveyor), Ainul Shahira (HR & Finance). `src/config/people.ts`.

## 1. Scope and positioning

- **LAM registration.** "Interior Designer" is a protected title under the Architects Act 1967
  (s.27A). The site does not use it. If the company or its people are LAM-registered, give the
  registration numbers so they can be shown, and the copy can say "interior designers".
- **CIDB grade.** The registration number is on the site; the grade is not stated and the site
  makes no claim about it.
- **Wording to approve.** The service pages, the process step lines, the founders' biographies and
  the About page are condensed from the profile. Shaidee's track record figures (design fees in
  2023, combined project value) were left out of his biography because they belong to his earlier
  business; add them back if the company wants them published.
- **Service questions.** Each service page has questions awaiting the company's own answers (fees,
  design-only engagements, single rooms, building to another architect's drawings). They are hidden
  on the live site until answered.
- **Projects for Design & Build and New Build & Construction.** No published project is tagged with
  either capability yet, so those pages show no work. Say which projects were delivered as design
  and build or as new builds.
- **Service areas** (confirmed 1 Dec 2026, by the agency for ROUANG): mainly Kuala Lumpur and
  Selangor, the Klang Valley; projects elsewhere are considered case by case.
- **Single rooms**: whether the company takes on one room or area, not only whole homes. The
  enquiry form still offers "One room or area" as a type of space.
- **Budget brackets** in the enquiry form (`src/config/enquiry.ts`): keep, change or remove.

**Google Ads landing page (`/home-renovation-klang-valley`)**
- **C4, "Designed and built by one company" and "One company sees it through".** Did ROUANG carry
  out the works at Ampang, whose film opens the page and whose recorded scope is interior design?
  Does ROUANG build with its own team or with subcontractors? Until confirmed, the page says "one
  company" and the film's caption says "Interior design by ROUANG". If ROUANG did not build Ampang,
  change the follow line to "Design and construction, managed by one company." (launch item)
- **C8.** Does paying for the design stage commit a client to building with ROUANG, and who keeps
  the design? The page does not say either way.
- **C6.** Is the CIDB registration current, and in which category? The page says only
  "CIDB-registered contractor".
- **C2.** Approve the trust line "Co-founder with 13+ years in design, project coordination and
  construction" (from Zhafiri Zainol's biography in `src/config/people.ts`).
- **Room names in the work strip's captions:** confirm "Living room" (the foyer-to-living loop),
  "Arched doors" and "Velvet seat".

## 2. Business details

- **WhatsApp (resolved 8 Dec 2026).** The agency confirmed the profile's phone number,
  +6012-347 7170, for WhatsApp, when the client asked for the phone's floating button to open a
  WhatsApp conversation (round 14). It is now the default in `src/config/studio.ts`, so the
  WhatsApp links show everywhere they were built for:
  - the floating button (on every screen size since round 17, 14 Dec 2026);
  - the phone menu;
  - the home enquiry panel;
  - the contact page;
  - the footer;
  - the Ads landing page.

  Set `NEXT_PUBLIC_WHATSAPP_NUMBER` only to use a different number.
- **Opening hours** for Google Business Profile and LocalBusiness data (warning).
- **Website domain.** `rouang.com.my` is registered to "ROUANG GLOBAL" in Selangor, the registered
  name in the profile. Confirm it is the domain to launch on.
- **Social links.** The profile names Instagram (rouang_official) and Facebook ("Rouang") without
  addresses. Confirm the TikTok account (`@rouang_official`), which is linked although the profile
  does not name it, and the Facebook page address the site uses
  (`facebook.com/profile.php?id=61571364632150`); LinkedIn, if any.
- **Founding year.** Still needed.
- **Founders' portraits (round 17, 14 Dec 2026).** Supplied by the client and shown on About in
  place of the stand-ins, named in their alt text. The brief spells the first founder "Zhafri"; the
  site keeps "Zhafiri Zainol", as in the company profile. Confirm which is right.
- **Team photograph (About, Our team).** Since 7 Dec 2026 the About page shows the team photo
  supplied by the agency (MR5_8678) in place of the stock stand-in; it is shown in
  production. Still to confirm: the photographer's name, for a credit (none is shown until then), and
  that each of the seven people in it agrees to appear on the website. The alt text describes the
  picture without naming anyone.
- **Team consent.** Everyone named on the About page should be happy to be named.
- **New team members (round 17, 14 Dec 2026).** Sofia (Designer), Sarah (Quantity Surveyor; "QS" in
  the brief) and Zulkarnain (Project Executive) were added beside the colleagues with the same
  roles, so the list now has nine names. If they replace Qaesya, Najihah and Nurul Syazana rather
  than join them, say so and those three come off. Their full names, if they want them shown.
- **Qaesya and Najihah taken off (15 Dec 2026)**, as the client asked: the About page now lists
  seven people. Nurul Syazana stays. If either of them is in the team photograph, say so: the
  photograph would need to change too.

## 3. Projects

**Rembayung**
- **ROUANG's role (round 17, 14 Dec 2026).** The client set Rembayung's details for Selected work as
  Food & Beverage (F&B), "Our role: Design & Fit-Out", completed 2025. Until then the site described
  ROUANG's part as interior design only, and the year as 2026. The new role and year now show on
  the home page, the case study and the listings. The home page film's caption still reads
  "Interior design · Visualisation" (it names the kind of work shown, a generated view of the
  hall). Confirm that "Design & Fit-Out" is right, that ROUANG carried out the fit-out, and the
  year. (warning)
- Owners' consent to name, photograph and publish the project. (blocker)
- Permission and credit for the photographs (iPhone, October 2025 to January 2026). (blocker)
- The Rembayung photographs on the site are now the client's own edited set (the ZIP supplied on
  7 Dec 2026), used at the agency's request in place of the original iPhone photographs. The ZIP's
  index says each image was generated by AI from an original, and some details differ from the room
  (for example, in the gable dining room an air-conditioning unit and a speaker are gone and the
  sunlight on the floor is redrawn). ROUANG to confirm the set shows the finished interior
  faithfully enough to publish as photographs of its work, and that the owners' consent covers the
  edited versions. (blocker) The ZIP has no edit of the stained-glass name screen, the counters or
  the sunlit table, so those photographs are no longer shown. The original photographs stay,
  unchanged and no longer shown, in public/images/projects/rembayung/; the edited set is in its
  edited/ folder; the colour-graded versions made earlier that day are kept outside the repo.
  Anything in public/ is served at its own address even when no page shows it: before launch,
  decide whether the 17 originals stay there (warning).
  The supplied files are 1086 px wide (941 px for two), smaller than the 1350 to 1800 px
  originals; full-size exports would look sharper on large screens (the home page's full-screen
  rooms and the wide work frame are drawn 1.3 to 1.5 times their size on a 1440 px screen, about
  three times on a sharp laptop screen). The case study's "In motion" loops are real footage, not
  edited, so their colour is cooler than the edited stills beside them.
- **Two further supplied images (8 Dec 2026).** The listing card (Projects, the service pages, the
  "More projects" row at the foot of every case study, and the picture shown when the page is
  shared) is now "rembayung 4", the timber pavilion under the A-frame roof; the home page's flagship
  picture (01 Work) is "rambayung thumbnail", the banquette under the pitched roof. Both look
  AI-edited like the ZIP set, so the same confirmation applies. (blocker) "rembayung 4" shows a
  ladder, an "LED DOWNLIGHT" carton and wrapped items at its right edge: the card's crop leaves them
  out, but a full-size export without them would be safer (warning). Both are 1671 to 1672 px wide,
  soft where they are drawn full-screen on a sharp laptop. The previous card (the upper dining room)
  is still in the case study's gallery.
- **The case study opens on the card's picture (8 Dec 2026, round 12).** At the agency's request the
  Rembayung page now opens full-screen on "rembayung 4", cropped at its right edge (1340 px wide) so
  the ladder, the carton and the wrapped furniture are out of frame at every screen shape. The
  glazed gable that opened the page before is now the gallery's last photograph. At 1340 px the
  opening is soft on large, sharp screens; a full-size export would help (warning).
- **Two more "In motion" loops (8 Dec 2026).** Cut from IMG_0708, filmed at night on 20 Nov 2025 in
  the finished, empty dining room before opening: the planted banquette, and the glazed gable at
  night. Checked frame by frame: no people, crew, tools, wrapping, table numbers or prices. Confirm
  the clip may be published under the same consent as the photographs. (blocker, with the above)
- The studio's account of the brief, the design idea, the plan, and two or three constraints with
  the response. These are the most valuable words on the site.
- Confirm the "Inside" description, and which elements were ROUANG's design and which the building's.
- Year and floor area, if publishable.
- Footage of the open restaurant, if any exists: of the 59 clips on Drive, 57 were filmed during
  fit-out and cannot be used; the other two (IMG_2216, and IMG_0708 since 8 Dec 2026) give the
  three "In motion" loops. No further Rembayung footage was found on Drive or in the agency's
  downloads on 8 Dec 2026. A few slow, steady shots of the finished rooms (lights on, no people)
  would give Rembayung an opening film like Ampang's.

**Ampang (Beverly Heights)**
- Project name to publish, owners' consent, photographer's name and permission. (blocker)
- **The card photograph shows the house number and the estate's name.** Since 7 Dec 2026 the
  project's card (home page, Projects, About and service pages) is the white front gate (MR5_7685),
  used as supplied, uncropped and unblurred: the agency approved it for use on 7 Dec 2026. The
  number and the estate's name are never written in alt text, captions or copy. The owners' consent
  to publish must cover this photograph, number and estate name included.
- Videographer's name and permission to use clips from the film `ROUANG_1.mp4` on the website: the
  case study now opens with one and shows three more. (blocker)
- Full-size photographs: covered by the AMPANG ZIP of 14 Dec 2026 (56 originals, up to 8192 px).
- The brief, concept and main design decisions.
- **Round 17 (14 Dec 2026): new opening, the full film, the whole shoot.**
  - **Opening.** The case study now opens on the front of the house ("Ampang Work Page Hero
    Section", MR5_7686), which shows the house number and part of the estate's name, like the card.
    The owners' consent must cover it. (blocker, with the above)
  - **Home page picture.** Selected work, the "More projects" row and the Projects page ("Work")
    now show "Ampang Homepage Thumbnail" (MR5_7679), a corner of the facade. The service pages,
    About's project list and the picture shown when the page is shared keep the gate.
  - **The highlight film** ("Ruoang highlight_2.mp4", 4:44, with sound) plays in full after the
    opening, on request. It opens and closes on the front of the house, gates and number included.
    It shows a person in the kitchen and another in a bedroom, and has a music track. Confirm the
    people agree to appear, that the music is licensed for use on the website, and the
    videographer's name and permission. (blocker)
  - **Compressed for the web** from 1.1 GB to two files, at 50 fps with sound: AV1 1080p (46.8 MB)
    for browsers that play it, H.264 720p (48.3 MB) for the rest. Both are under GitHub's 50 MB
    warning, and add about 95 MB to the repository. A smaller H.264 (lower bit rate, or 25 fps) is
    possible if the size matters more than the motion.
  - **All 56 photographs** from the AMPANG ZIP are under "Photographs" after Materials and finishes,
    seven at first and the rest behind "View more". One (MR5_8589) shows a person in the foyer;
    confirm they agree to appear. The ZIP's files are the originals (up to 8192 px), exported at
    2400 px.
- **Re-cut the Ampang films from `ROUANG_1.mp4`.** The opening film and the three loops on the site
  were re-looped in December 2026 from the previous cuts' frames (a second-generation encode), as
  the source was not on hand. Put the file in `ROUANG/drive-large/` and run
  `node scripts/media/films.cjs <that folder>` for first-generation files of the same spans. A
  square or 4:5 phone cut of the opening film, framed on the headboard and the bed, would show more
  of the room on short phones.

**Seri Wirani, Bangi** (round 17: now under construction)
- **Details (14 Dec 2026).** Residential, Bangi, Selangor; "Our role: Design & Construction"; stage:
  under construction; scope of work: renovation and extension. The renders stay labelled as design
  visualisations. Still to confirm: who the architect of record is for the extension.
- **Site clips.** The three "In motion" clips are construction footage from the client's iPhone
  (filmed in HDR, with GPS coordinates, which were removed). The first shows a worker from behind,
  standing on a trestle in sandals with no helmet; the second a worker far off. Confirm they may be
  published, and that showing work without safety gear is acceptable to ROUANG. (warning)
- **All 26 renders** from the EXTERIOR and INTERIOR ZIPs are under "Problems worth solving", seven
  at first and the rest behind "View more", at full size (the request for full-size renders is
  covered). "RO (2)" now follows the opening, and "Seri Wirani Outdoor 3, 1, 2" (RO 3, RO 6 and
  RO 5) sit beside "How the space was arranged", which describes the side garden as an extension of
  the interior.
- Owners' consent to publish, without names. Spelling of Seri or Sri Wirani.
- Confirm the concept and constraint notes paraphrased from the decks.

**Kota Warisan, Sepang** (design proposal)
- Not in the round-17 brief, so its details are unchanged ("Interior design", design proposal).
  Give its role and stage in the same terms if it should match the others.
- Owners' consent to publish, without names.
- Confirm the concept and constraint notes paraphrased from the decks.
- **Full-size renders received (14 Dec 2026)**, the PERSPECTIVES ZIP: all 53 visualisations are now
  on the case study, near the foot of the page, the first eight shown and the rest behind "View
  more". The room names in the files ("girls", "boys") are not used in any description.
- **Opening picture.** The case study now opens full-bleed on the front of the house (EXTERIOR
  FACADE (3)) instead of the upstairs family hall, which exists only as a 1469 px preview, too small
  to fill a screen. Confirm, or send the family hall at full size.
- **Street views.** Two renders show the house from the street, gates and fence included; neither
  shows a house number. The owners' consent should cover them.

**Warung Soho**
- **Details (14 Dec 2026).** Food & Beverage (F&B), Hartamas, Kuala Lumpur; "Our role: Design
  Development"; stage: design proposal; proposed scope: interior fit-out.
- **Spelling.** The brief writes "Warong Soho"; the site keeps "Warung Soho", as the Drive folder
  spells it. Confirm which.
- Full-resolution renders. Since 14 Dec 2026 the case study opens full-bleed like the others, so its
  1080 px opening render is enlarged on large screens and looks soft there.

**Services before-and-after (14 Dec 2026)**
- The client supplied a real pair: one living room during construction and finished. It replaces
  the two stand-in kitchens, so the comparison now also shows in production. It carries no caption.
- **Which project?** Confirm the house, so the pair can be captioned or linked to its case study.
- **Consent.** Confirm the owners agree to their finished living room being shown. Neither photo
  shows a name or an address.

### The landing page (14 Dec 2026)

- **Rembayung as the page's opening.** The paid page opens on Rembayung: "Ever wondered who
  designed Rembayung's interior? We did.", over the picture of its pavilion with the restaurant's
  name, and Rembayung is the fourth project to explore. It says only that ROUANG designed the
  interior. Please confirm the restaurant is happy to be named and pictured on an advertising page.
  Its founder is deliberately not named, so the page implies no endorsement.
- **Testimonials.** None is shown: none has been supplied with the client's consent. Two or three
  real ones (the client's words, name or initials as they agree, and the project) would sit under
  How it works, beside the founders.
- **Everything shown is still a draft.** Ampang, Seri Wirani, Kota Warisan and Rembayung are all
  `status: draft`, so in production the hero falls back to the green and the work section does
  not appear. Publish them before the campaign runs on the production domain.
- **The landing page speaks to businesses too (15 Dec 2026).** Its hero calls ROUANG "a design-led
  construction company for homes and businesses", as the main site does. The form also gained the
  answer "Restaurant or commercial space" and the property "Shop lot or commercial unit". The only
  commercial work shown is Rembayung (interior design) and Warung Soho (a proposal); please confirm
  ROUANG takes on commercial construction as well as design, as the main site's services page says.
- **Enquiries go by WhatsApp for now.** The landing form opens WhatsApp with the answers written
  in. Once ROUANG's lead sheet is connected ([LEAD-SHEET.md](LEAD-SHEET.md), 15 Dec 2026) the same
  press also saves the answers as a row in a Google Sheet; until then nothing is stored or emailed
  by the site. Three consequences:
  - The Google Ads conversion and generate_lead count the moment WhatsApp is opened with valid
    answers, not a message actually sent: the page cannot see WhatsApp. Expect a few more
    conversions than chats; compare with the chats received, or with the lead sheet.
  - The line under the form's button depends on the lead sheet: without it, "Nothing is sent until
    you press send there"; with it, that the answers are saved in ROUANG's enquiry records. The
    privacy notice names both Google Sheets and WhatsApp (see section 5).
  - The home and Contact pages' form posts to the server, which delivers to the same Google Sheet
    (15 Dec 2026); SUPABASE_* and RESEND_API_KEY with ENQUIRY_NOTIFY_* remain optional on top. Nothing
    tells ROUANG that a row has arrived: someone has to look at the sheet, or turn on its
    notifications (Tools > Notification settings).
- **Every entry point is in the sheet, labelled** (15 Dec 2026, the client's request): the three
  forms, and presses on WhatsApp, phone and email links, which have no name or number. WhatsApp
  messages from those links end in a short code, "(Ref: WA-…)", to match the chat to its row; please
  tell whoever answers WhatsApp what it is for.
- **On a computer, WhatsApp links open WhatsApp Web directly** (16 Dec 2026, the client's request),
  without WhatsApp's own page between. A visitor not signed in there sees its QR code, and the desktop
  app is not offered. Phones and tablets open the app as before.
- **The ads count every way of enquiring as a Lead** (16 Dec 2026, the client's request): a form sent,
  or a WhatsApp, phone or email link pressed, once per visit. A press is not yet a conversation, so
  compare Meta's Leads with the Google Sheet and the WhatsApp chats.
- **Ampang's full film plays on the page**, as on the case study: people appear in it briefly, and
  it opens and closes on the front of the house.

## 4. Articles (drafts)

- Restaurant decisions: review, and add one or two examples from ROUANG's own work.
- What shapes cost: add how ROUANG charges; confirm whether to publish typical ranges.
- How to choose a designer: publish only once ROUANG's own LAM and CIDB position holds up to the advice.

## 5. Legal and accounts

- Privacy notice (English and Bahasa Malaysia) reviewed by the studio's adviser. Data retention period (two years is drafted).
- **Privacy notice changes of 2-3 December 2026** (`src/config/privacy.ts`): "What we collect" and
  "What you have to give us" now say which answers each form requires, checked against the forms'
  own rules; the date is 3 December 2026. Approve in English and Malay, with the landing form's line
  ("We use these details to reply to your enquiry and to keep a record of it", and its Malay).
  Still to add for the adviser's review: Cloudflare Turnstile as a processor; and that the generate_lead analytics event carries the budget range and the kind of project.
  **15 December 2026:** "Who else handles it" now names Google Sheets (the landing page's lead
  sheet) and WhatsApp (Meta), and "Keeping it safe" says a spreadsheet as well as a database; the
  date is 15 December 2026. Approve in English and Malay, with the line under the landing form's
  button (`src/config/landing-b.ts`, `privacyRecorded`). The two-year retention applies to the sheet
  too: someone needs to delete old rows. The sheet is held in the website agency's Google account and
  shared with ROUANG, so both sections now name the agency as well (not by name); confirm ROUANG
  agrees to the agency holding its enquiries, in writing.
  "What we collect" now also covers the referrer, the 90-day storage of campaign tags in the visitor's
  browser on every page, and the record of presses on contact links with WhatsApp's reference code.
  The line under the home and Contact forms changed from "only to reply to your enquiry" to "to reply
  to your enquiry and to keep a record of it" (and its Malay), as the landing form's already said.
  Also for the adviser: on the landing form the privacy line sits directly under "Send enquiry"
  (and is tied to the form for screen readers); on the shortest phones it is just below the first
  screen. Moving it above the button would push the button off the first screen there. Confirm the
  placement is acceptable.
- Supabase project, Resend account and verified sending domain, GA4 property (done 15 Dec 2026: one
  property for the main site and the landing page, on the live domain only; in GA4,
  mark generate_lead, whatsapp_click and contact_click as key events, and leave Google signals and
  user-provided data off, as the privacy notice says advertising features are. **For the adviser:** since later that day it
  runs from the first page with a notice and "Turn off", at the client's request, instead of waiting
  for "Allow". The notice appears after a short scroll, so someone who leaves before that is counted
  without having seen it. Malaysian practice guides say there is no specific rule on cookie consent or
  opt-outs, but that the PDPA applies where tracking data is personal data. Visitors in Europe are still
  asked first, as Google's policy requires. Please confirm), Meta Pixel (added 16 Dec 2026 for the
  Facebook and Instagram ads, with the same notice and "Turn off"; never loaded for the visitors who are
  asked first. The privacy notice's cookies section, "Why we use it" and "Who else handles it" changed in
  both languages, and "No advertising" is gone from the notice on the site. Keep "Automatic advanced
  matching" off in Events Manager and upload no customer lists, or the notice is untrue. **For the
  adviser:** confirm that a notice with an opt-out is enough for advertising cookies under the PDPA,
  and approve the wording. The Pixel belongs to the agency's business, beside the ad account that runs
  the ads, because Meta does not yet let ROUANG's new business share its own. ROUANG to agree in
  writing to the agency owning it and any audiences built from it), Search Console,
  Cloudflare Turnstile (both keys, or neither; required if enquiries go by email without Supabase),
  Vercel project and GitHub repository. Credentials are entered in
  Vercel, never in the code.

## 6. Brand assets

- Master SVG files named in the kit (`ROUANG_wordmark_ink.svg`, `ROUANG_wordmark_kapur.svg`,
  `ROUANG_mark_ink.svg`, `ROUANG_seal_kunyit.svg`) and the tagline lockup. The site uses vectors
  extracted from the PDF until then.
- Licence status of the atmosphere images in the brand kit (the concrete facade, the horizon wall).
  They are used in previews only and are removed automatically in production.
