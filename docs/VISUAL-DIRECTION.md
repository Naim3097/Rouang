# Visual direction and image curation

## The signature (four elements, used with restraint)

1. **The drawing sheet.** The brand kit says its patterns are "taken from how the work is drawn".
   Sections meet on hairlines with registration crosses at the page margins; project facts sit in a
   title block like an architectural sheet.
2. **The aperture.** The circle of the mark is a window onto the work. Project index rows reveal
   their photograph in a circle. (The home page's project cards no longer do: since round 4 they
   fade, at the client's request. The homepage no longer opens on a circular crop: since round 2
   it opens full bleed on the Rembayung film, which still tells "the moment an empty space becomes
   one that is lived in", kit p.3, as the visitor scrolls.)
3. **The curve as a rule.** The curve is lifted out of the mark and drawn as a hairline divider. It
   keeps its direction: high on the left, settling to the right. Never flipped. It draws itself left
   to right as it rises into view, on its own 24 px of entry rather than a share of the screen, so
   it is finished the moment all of it is on screen and whole wherever it comes to rest, on a short
   phone too.
4. **The title pair.** An Outfit Regular headline over a second line in Outfit Light, in Rikyū Grey,
   at the same size. Weight and colour together carry the contrast. Project titles are Outfit
   Regular, at the card-title level.

Calls to action are the kit's pills with the open ring (the mark) at the end: solid for the main
action, outline for the next step out of a section ("About ROUANG", "Read the case study", "All
projects"). On hover or focus a pill floods with the Rikyū gradient; the ring stays still. Round 2
removed every arrow and every underline from buttons and calls to action. Everything else is a text
link with no line and no arrow: navigation, footer, contact details and index rows. On hover its
words fade a step quieter (in a card or a row, only the name does); links set in a muted grey come up
to the full text colour instead. Keyboard focus is the outline ring; form fields, which draw a line
under the answer rather than a box, mark focus by doubling that line at full strength. Underlines remain only on links
inside running text (articles, case studies, the form's consent line), where they are the cue that
does not rely on colour.

## Colour, as built

Four colours: Chinese Black #141414, Milky White #F3F3F3, Mouse Grey #949495, Rikyū Grey #888E7E
(with the kit's gradient end #404732). Tints of black are used for small text on Milky White, where
Mouse Grey would fail contrast. Rikyū Grey is the ground of a section only where the page turns to
the studio itself: on the home page, 02 Studio (a field from #636957 to #393F2E, with a soft light
that drifts with its pinned pan and a fine grain) and the enquiry panel at the end, which closes the
page on the green it turned to at 02. Elsewhere it is an accent: the lit line and rings of the
process, the centre line of What we do, the flood of a pill on hover, the second line of a title.
Over a green section the header, once solid, is a bar of the deep green (#404732), not black.

Milky White on Rikyū Grey itself is only 3:1, so a green ground runs from an even mix of the kit's
two Rikyū stops (#888E7E and #404732) to the deep end: text and form fields measure 5.1:1 to 8.7:1
across it. Small text never sits on Rikyū Grey at full strength. Rikyū Grey text on Milky White
measures 3.0:1, so there it is used only at 24 px and up, the WCAG large-text size: in practice the
Light line of a title pair, and every title level starts above that (26 px). On Chinese Black it
measures 5.5:1.

## Type, as built (round 3)

One typeface, Outfit, loaded as a variable font. Round 3 answered "too heavy and oversized": every
level came down in size and weight, and each level now has one job. Size carries the hierarchy;
weight stays light. Regular 400 is the default, Light 300 sets leads, quotes and the second line of a
title pair, and Medium 500 is kept for emphasis at small sizes (an `em`, a `strong`, the current page
in the navigation, a name heading a short list row, a heading inside an article). Nothing is set in
SemiBold or heavier, and nothing in italic: Outfit has none, and emphasis is set in Medium.

Each level is one utility in `src/app/globals.css`, with its size in a `--fs-*` variable in `:root`
for section stylesheets that need it. Sizes grow evenly from a 360 px phone to a 1920 px screen
(a `clamp()`) and hold outside that range. The middle column gives the size at 360 px, 1440 px and
1920 px.

| Level | Utility | Size (360 / 1440 / 1920 px) | Weight | Use |
| --- | --- | --- | --- | --- |
| Display | `t-display` | 36 / 55 / 64 px | 400, second line 300 (`t-follow`) | The home page's statement, and nothing else. |
| Page title | `t-headline-hero` | 32 / 46 / 52 px | 400, follow 300 in Rikyū | The h1 that opens every other page, the case-study name included. `TitlePair size="hero"`. |
| Section title | `t-headline` | 26 / 34 / 38 px | 400, follow 300 in Rikyū | Every h2 and both lines of a title pair (`TitlePair`); also the flagship project's name and the menu's links. |
| Quote | `t-quote` | 20 / 25 / 28 px | 300 | Quotes, the Malay lines, a case study's client quote. |
| Card and project title | `t-title` | 20 / 23 / 24 px | 400 | Every h3: a project, service, step, person or article named in a card or a list; FAQ questions. |
| Lead and sub-heading | `t-sub` | 18 / 19.4 / 20 px | 300 | The paragraph under a title, a standfirst, a summary. Kept to about 38–40 rem wide. |
| Body | `t-body` (and `body`) | 16 / 16.7 / 17 px, line height 1.65 | 400 | Running text and form fields (never under 16 px, so phones do not zoom into a field). |
| Supporting information | `t-meta` | 14 / 14.7 / 15 px | 400 | Facts in the title block, the line under a name in a list or a card, process steps, interface text (navigation, pills, buttons). |
| Small and caption | `t-caption` | 13 px | 400 | Photograph captions, hints, notes, the reading time, the legal line. |
| Label and eyebrow | `t-label` | 11 / 11.7 / 12 px, caps, tracked 0.12em | 400 | Section labels ("01 Work"), eyebrows, the field labels of a form and a title block. |

Body text stays Regular, after a measurement. At 16 px Outfit Light's stems render about 1.1 px wide
on Milky White against 1.45 px for Regular (Chrome, 1x screen), one device pixel, and in the softer
greys body text is set in (ink-soft, 8.4:1) it reads faint. APCA, which accounts for weight, also
rules out Light 300 for 16 px body text. Light starts at the lead, 18 px and up, where its strokes
hold.

Inside running text (`.prose-rouang`: articles, case-study narratives, the privacy notice) headings
sit a step down so they divide the text without competing with the page title: h2 at the quote size
in Regular, h3 at the lead size in Medium.

The pieces that are drawn rather than set stay outside the scale: the room numbers of the Inside a
project walk (Light, at the display size), the wordmark, the footer lockup
("Ruang tanpa batas" set to the wordmark's width) and the large word *built* (no full stop, at the client's request) that ends the sentence
in 02 Studio, which keeps its size as a graphic, at Regular.

**The label pill.** Any section label can be set in a small pill: `<Label index="01" pill>Work</Label>`
renders "01 / Work" in label type inside a 28 px rounded pill, sized to its words, with a hairline
ring in the label's own colour (40%). It has no fill, so the label keeps the contrast it has on Milky
White, Chinese Black and the Rikyū green; even a 5% tint would take ink-muted on kapur-deep under
4.5:1. It is a block that shrinks to its text, so `mx-auto` centres it. As the client asked, it
stands centred above the Selected work headline ("01 / Work", Mouse Grey on Chinese Black), and every
section of the home page now carries one, numbered in page order (01 Work to 07 Start a conversation;
the numbers count only the sections that show, so they close up if one is left out), 1.5 rem above
its title. The other pages set their numbered section labels in the same pill, kept in the margin of
the grid beside the title, like the title block of a drawing; a page's own kicker beside its h1
("About", "Services") stays plain. On a case study every label in that margin is a pill: the story's
chapters are numbered (01 The brief to 04 Light), the sections around them are not (Project, In
motion, Materials and finishes, Problems worth solving). Where a section has no title of its own
(every section of a service page; In motion and Materials and finishes on a case study) its pill is
its h2; where it has one, the pill is a label and the title is the h2. On a service page the
service's own text runs on under 02 What we do, so its headings are set one level down, as h3s.

## Motion

Purposeful and quiet: on a first visit ROUANG is spelled out on white and fades onto the page; the
hero film and the pinned home scenes are driven by the visitor's own scrolling, never by a clock, and
the scroll itself glides (Lenis); the walk inside a project is the one exception since round 6: the
scroll picks its stage and each change is a short crossfade in time; photographs settle as they come
into view; project images morph between the index and the case study (View Transitions). There is no
page-wide crossfade: it ran after every load and held back the first paint. With reduced motion
everything is static, and nothing depends on animation to be read: the hero is one still of the
finished room, the walk becomes the rooms held still, each its own stack of discs, and screen readers always get every
frame and caption as a list. Nor do the header and the phone's contact bar slide as the page
scrolls: the header goes and comes back at once, and the bar fades in and out where it stands.

**The opening, as built (round 3).** One continuous passage from the hero into 01 Work, and nothing
in it slides vertically:

- **Hero.** The statement and the descriptor stand centred on the film's own axis (the gable, the
  pavilion), below the middle so they sit on the hall's brick back wall under the bright glass and
  the mezzanine rail (lower still on an upright phone, the roof's apex pointing down to them). They
  carry their own soft pool of shade, centred on them at any size and gone with them once they fade,
  so the film runs undimmed; measured over the first frame, every pixel behind them keeps at least
  8:1 on a phone and 10:1 on desktop. The caption ("Rembayung, Kampung Baru · Interior design ·
  Visualisation") is centred at the foot, on a band of shade that never lightens. The scroll runs the
  film over 180svh; the finished room holds for 20svh.
- **Fade, not a slide.** Over the next 40svh the whole film, caption included, fades to the dark
  ground (a dip to black, as in a film edit), and only then does "Selected work" fade in, centred, in
  the same place, with "01 / Work" in its pill above it. The caption is visible for exactly as long as
  the film is, and never alongside the title. Under the hood 01 Work's scene is already pinned over the
  hero's last screen with its ground clear (styles/home/work.css), so when the hero then lets go, dark
  meets dark. Both fades are on scroll timelines that start at the top of the page, so they meet at the
  same scroll position on every screen.
- **The flagship run.** Rembayung's photograph comes in from the right over the title, the picture
  travelling at about half the speed of its frame, so it is drawn open rather than slid in; its name,
  summary, facts and "Read the case study" gather at its foot and hold. Then the whole strip moves on,
  right to left, steadily (about 1.4 times as far as the page scrolls), and four tall photographs
  of the same project come in after it, each the full height of the screen with a thin dark gap
  between, each picture drifting slowly inside its frame, each numbered (02 / 05 to 05 / 05) and
  captioned at its foot. The run ends on a composed frame: two photographs edge to edge on a 16:10 or
  4:3 screen, three on 16:9 and wider, one with a glimpse of its neighbour on an upright screen. It
  holds briefly, and the page hands over to the other projects with no gap. There are no arrows, dots
  or buttons: the scroll is the only control. Keyboard focus on the flagship's links always lands where
  its panel holds still (FlagshipRun).
- **Reduced motion, or no scroll timelines:** the hero is the still of the finished room with the same
  centred words. The still is drawn a fifth larger from its top edge (a third on an upright screen),
  so the pavilion's lit sign falls below the words rather than between the statement and the line
  under it, and their pool of shade is a fifth deeper over the rail and lamps behind them. Then the
  title, the full photograph with its facts, and the four photographs as a contact sheet with their
  captions beneath: four across on large screens, two by two on tablets and phones.

**The rest of the home page, as built (round 3).**

- **Other projects (01 Work).** Round 5, after the client's reference (the Ftech Lighting home page,
  for its motion only): the four other projects as a row of photographs the full height of the
  screen, ruled apart by hairlines on the flagship's ink ground. At rest every photograph shows, grey
  and at four tenths of its light, with the project's name set sideways in Light in the middle of
  the card and, on proposals, "Design proposal" beside it, so the label is there in every state.
  Hover or keyboard focus opens a card: it widens to twice the width of each of the others (40% of
  the row; the reference's 3:1 squeezed the others to slivers, 1.6:1 hardly singled the card out),
  its photograph comes up to full colour, the sideways words fade, and after 0.3s the write-up (the
  name, type and place, and "Design proposal" on proposals) rises 35px into the same middle, its
  lines centred on one another. The words stand in the same place on every card, at rest and open,
  as the client asked on 19 November (the reference's bottom-left place was dropped). The pointer
  leaving the row closes it. The widening is done with transforms alone, so nothing reflows and the
  photographs, already sized for the open card, are never fetched again. No shade, panel or
  gradient sits behind the words; each photograph is cropped so that its middle carries them as well
  as it can (Showcase.tsx, SPOTS), measured line by line at every card size against the brightest
  pixel behind white words (the darkest behind ink). The resting words read on every picture, 5.3:1
  or better, because the veil holds the picture down. Open, Kota Warisan (ink, on the patterned
  panel above the bed) reads at 6.3:1 or better everywhere. The other three fall short at the middle
  of any crop of their present photographs: Seri Wirani (ink, the pale wall under the garden fence)
  by a few dark pixels, its label at 3.9–4.2:1 at some sizes of the row and, on tablets and phones,
  its name down to 2.7:1 and its label to 3.5:1;
  Warung Soho (white, the left of the room) its name at 2.3–3.2:1 and its label at 2.4–4.1:1; Ampang,
  whose middle is the lit glass of its doors, its name at 1.3–1.7:1, with ink no better. Other
  photographs of the same projects would carry the words at the middle on every screen (Ampang's
  velvet seat, Seri Wirani's living room, both in white); none of Warung Soho's does. Which
  photograph leads each card is for the client to choose. A pointer resting while the cards move
  under it does not open them; turning the wheel while the row holds still keeps an opened card
  open, and without the script hover simply works. On large landscape screens the row rises out of
  the flagship's dark ground as a staircase, left to right. Touch: stacked cards on phones and
  upright tablets, where the card at the middle of the screen opens as it passes; on a tablet on its
  side the row holds and its cards open in turn, left to right; on a phone on its side the cards stay
  at rest. Wherever the scroll stops a card is closed or open, never on its way. Reduced motion: the
  same states without travel, the width changing at once and the colour and words cross-fading in a
  moment. The All projects button was removed; the header's Work link and "See our projects" lead to
  /projects.
- **02 Studio.** The section the client liked, kept as it moved (the stage pins, the sentence pans
  left at three rates, the studio arrives from the right), with new words and a green ground: the
  conviction co-founder Zhafiri Zainol brought to the company, credited to him as the profile gives
  it, set as one sentence ending in the large word *built* (no full stop), then what the company is, who
  leads it, and its vision and mission, all from the company profile. The profile states no values
  of its own, so the section gives none; "transparency, integrity and accountability" stays in the
  Mission, where p.3 puts it. The field drifts at half the pace of the type, so the light leaves
  with the sentence. Round 5: the empty room to the right of *built* holds the client's exploded
  drawing of a house, in Milky White line on the green: a generic drawing, decorative and
  uncaptioned, never presented as a ROUANG project. It is placed and sized as in the client's
  mockup: its lines run from 11.4% of the screen's height, just under the header, to 2.6% above the
  foot (86% of the height), centred 70.9% across, with the drawing's own proportions. The mockup's
  house is a redrawn copy about a quarter wider for its height; ours keeps the PDF's proportions, so
  it matches the mockup's height and centre and is narrower. As the stage pins, the house comes
  together in the middle (the client's direction of 19 Nov): the ground floor and its garden rise
  onto the upper floor first, then the roof comes down as the floors rise a little to meet it, and
  the guides shorten with the gaps until they are gone. The finished house stands on the middle of
  the stage. It is complete before the sentence leaves, and leaves with it. A higher layer hides
  what lies behind it by cutting it away, so the field and its grain show through and no flat patch
  appears. The coming together is drawn on a canvas, from the line work, as the page scrolls: the
  floors move in whole pixels and the roof is drawn from its outline at each step, so the lines stay
  as sharp as the still drawing throughout. Round 5's first version moved masked layers in CSS
  instead, which left the lines soft while the roof came down and then sharpened them with a jolt.
  The rest of the scene's moves are set up only once the section is within a screen of the window,
  so Chrome runs them on the compositor. Tablets and phones: the panels follow each other, and the
  house follows *built* (beside it on a phone on its side, below it otherwise), whole by the time it
  reaches the middle of the screen. Reduced motion and no JavaScript: the exploded drawing, still.
  Without scroll-driven animation: the finished house, still.
  Round 6 (the client's mockup, 23 Nov): three dotted rings in Milky White stand behind the house,
  centred where the finished house stands (the middle of its width, halfway from the ridge to the
  lowest corner of the garden), so the hanging layers come together at their centre. The outer ring
  is 0.96 of the drawing's height across (in the mockup, about the house's height), the others 0.865
  and 0.70 of it, so they scale with the house, and the house is sized so the outer ring stays whole
  on the screen (on a phone the rings run off both sides alike). Each ring is a row of round dots,
  fainter towards the middle (46%, 22% and 9% of full strength), so the middle stays clean behind the
  house. Wherever a floor or the roof stands in front of them the rings are cut away, as in the mockup.
  Where the screen is too narrow for the outer ring to clear the sentence (under about 1400 px wide)
  they fade out on the left before its longest line. The still picture's rings are an SVG masked by
  the layers' outlines; where the house comes together the canvas draws them too, to the SVG's own
  measure, beneath the house and cut away by each layer as it moves, rising with the drawing as the
  roof lands. The still states keep their rings: behind the exploded drawing, or behind the finished
  house, which is too compact to stand in front of any but the inner ring.
- **03 What we do.** Two doors, for homes and for businesses, either side of the three capabilities,
  which sit on one centre line in Rikyū Grey that runs the height of the composition. The door
  photographs are seen the same way, straight down a long room to its end (the Ampang corridor and
  its arched door; the Rembayung hall). Round 4 brought the doors in from the screen's edges: nothing
  bleeds. From a tablet up, each door's photograph and words keep a second page margin inside the
  first (twice `--page-gutter`: 132 px from the edge at 1440, 160 px at 1920, 75 px on an 820
  tablet). On a wide screen that space matches the space between each door and the words on the
  centre line (132 px at 1440), and each capability sets its line in two to keep it so. On phones,
  photographs and words keep to the page margin, like every other section. As the composition enters
  on wide screens the doors draw apart by about 3vw, finished before it is fully on screen. Still on
  tablets and phones. Round 6: both door photographs keep one 4:5 frame (each had been stretched to
  the composition's height at a shape of its own); the homes door hangs from the top, the business
  door stands on the foot, so the two still meet the composition's top and foot on a diagonal.
- **04 Inside a project.** A walk in depth, never sideways, taken in stages, from the dining room
  under the glazed gable to the grain of the timber. Each room is a stack of five discs, like terraces
  seen from above (round 5: the client asked for the rings to feel stacked, stair-like, and to carry
  the photographs): the photograph's own disc on top and four rings stepping down and out beneath it.
  Every disc is a print of the room's photograph at its own size, so the picture steps at each edge
  like a terrace; each ring is a shade darker than the one it carries (ink at 13% a step), has a fine
  Milky White lip and casts a soft shadow on the ring below. A photograph printed on five discs is one
  download. Round 6 replaced round 5's transitions, as the client asked for conventional, natural
  ones: the discs no longer sweep out past the corners of the screen one at a time, scrubbed to the
  scroll, until a room fills it. Every room now stays at the plate's size: its stack is centred
  between the title and the words at the foot and as large as that room allows (on laptops and
  desktops about 57% of the screen's height), so nothing grows past the plate and nothing is clipped,
  masked or laid out again. While the plate is pinned the scroll only picks the stage: the plate, then
  one per room, each 45svh of scroll (under three screens for five rooms). The change between two
  stages is a short transition in time (0.9 s, the house easing) of opacity and scale only: going
  in, the next room crossfades in over the last as one piece, settling from 3% larger onto the stack,
  while its caption crossfades in at the foot, rising a little; coming back, the room lifts off the
  same way. A room's discs never fade on their own, so there is no dim double exposure between two
  rooms, and the walk looks the same whether the page is scrolled slowly, quickly or stopped. The
  stage is counted by the section's one scroll-driven animation, a whole number read by style
  queries, so no script runs and only the room arriving or leaving moves (inside.css). A short
  landscape screen keeps the label and gives the lead's room to the stack. The lead and captions
  stay clear of the corner where the preview pill sits and of the contact bar on phones.
  With reduced motion, or without scroll-driven animation or style queries, the opening plate and
  then the five rooms held still, each its own stack and its caption beneath: the two spaces side by
  side, then the three materials (one column on phones).
- **05 Process.** One line runs through the six steps, from the first numbered ring to the last,
  horizontal from 1360 px and vertical below. The whole line is always there as a faint hairline; a
  Rikyū deep line travels along it with the scroll and each ring fills as the line reaches it. The
  section is one composition on the centre line (round 4): the heading (pill, title pair, summary)
  is centred, and so is the flow. Side by side, each step stands centred under its ring (icon, title,
  text), so the line runs from the middle of the first column to the middle of the last and the row
  is symmetrical about the centre of the page. Running down (tablets and laptops under 1360 px) the
  list is one centred block, at most 58 rem wide, ring, icon and title on the left of the centre line
  and the text on the right; on phones the line keeps to the left and the block fills the page between
  its margins. Since round 6 the About page sets its process the same way: the label, title pair and
  summary on the centre line and the same steps centred under them (`ProcessSteps centred`).
- **06 Insights** is still, laid out after the client's mockup (round 6): the latest article on the
  left, a little over half the width, with a wide picture over its words (16:9, then the mockup's
  long 21:9 from 1280 px, where the rows beside it no longer run to four or five lines), and the next
  two as rows on the right, a 2:1 thumbnail beside each title, parted by hairlines, then the button.
  Tablets and phones stack them: the lead full width, then the two rows. Without pictures (the live
  site, while they are temporary) the cards are words alone.
- **07 Start a conversation** is still; the page ends on the green it turned to at 02.

**One page, one language.** What holds the sections together:

- **Grounds.** Dark for the work (the film, the flagship, the walk inside a project), Milky White for
  reading (the project cards, What we do, Process, Insights), the green where the studio speaks for
  itself (02 Studio, the enquiry). They alternate, so each section begins on a change of ground, and
  two light sections in a row (Process, then Insights) meet on a hairline with registration crosses.
- **Section openings.** Every section opens the same way: the label pill, then 1.5 rem, then the title
  pair. It is centred where the section is a composition on the centre line (01 Work, 03 What we do,
  04 Inside a project, 05 Process) and on the left edge of the grid where it reads left to right
  (02 Studio, 06 Insights, 07 Start a conversation). On phones, since round 10, 02 Studio and 03 What
  we do are centred whole, words and pictures, as the hero above them is.
- **Spacing.** One space above and below a section, `--section-space`: 80 px on phones and tablets,
  130 px at 1440, 144 px at most. It came down with the type, so the room around a title stays in
  proportion. Pinned scenes are a screen high and set their own space inside it.
- **Motion.** Each moving section has one movement of its own, and none repeats another's: the film
  runs, the flagship strip travels right to left, the cards rise, the studio pans, the doors draw
  apart, the walk goes into depth, the process line is drawn. All of it is scroll-driven (CSS scroll
  timelines, the hero's film and the studio's canvas), so it stops when the scroll stops and runs
  back with it, except the walk (round 6): the scroll picks its stage and the change runs in time
  (a 1.2 s crossfade; on phones, since round 10, a dip through the dark ground, 0.7 s out and then
  1.4 s in, so only one room is ever seen), so it looks the same at any speed of scrolling. Only transforms,
  opacity and clip-paths change. Nothing is read from the layout while scrolling except by the
  studio's canvas, which measures the drawing and its rings on each frame while the section is within
  a screen and a half of the window, and redraws only when the house has moved.
- **Phones and touch.** Every hover has a touch counterpart that needs no tap: the cards open as they
  pass the middle of the screen, or in turn across the row on a tablet held on its side; links simply
  follow on a tap. Horizontal runs keep to the scroll
  (nothing captures a swipe), full-height panels keep their words within the small viewport so the
  browser's bar never hides them, and every caption stands clear of the floating contact bar.
- **Performance.** A few things are drawn the cheap way on purpose: the grain on the green is a small
  bitmap tile (an SVG noise filter held a frame up for 150 ms as the section came near), the enquiry
  form's message box grows with its text instead of carrying a drag handle (which cost the same), and
  the hero's film stops following the scroll once the hero is off screen.

## Inner pages, as built (round 6)

The client's brief of 23 November put proportion first: no picture may dominate the screen or push
the words out of balance. Every in-flow picture now sits in a frame of set shape inside the page
margins and covers it around its focus point. The shapes are few (3:2, 4:3, 4:5, 16:9, 21:9 for bands
only, 2:1 for thumbnails), and no frame stands taller than min(80svh, 760 px) on a desktop
(portraits min(72svh, 720 px)) or 75svh on a phone. Only heroes and bands meant to bleed go edge to
edge. Each page's rules are in its own stylesheet (src/styles/pages).

- **Services.** The opening words are centred, and under them stands a before-and-after comparison,
  after the client's reference video (its behaviour, not its look): two photographs in one frame,
  parted by a line carrying a small Milky White pill. The frame is 4:3 on phones, 3:2 on tablets and
  16:9 from 1024 px, at most 68 rem wide and 60% of the screen high, so its handle is on a laptop's
  first screen. The line follows a drag on the photographs or the handle, and the keys on the handle
  (a slider); a vertical swipe still scrolls the page. Once both photographs are in and half the
  frame is in view, the line makes one slow sweep to show that it moves, never with reduced motion.
  Since 14 Dec 2026 the pair is the studio's own: one living room during construction and finished,
  the finished shot fitted onto the first and both cut to one 3:2 frame, so the line parts one room.
  01 Capabilities follows the client's reference: on wide screens a photograph the full height of the
  band on the left (40%, 46% from 1280 px) carries the label and its line in light type, and on the
  right, on the quiet grey, the three capabilities are numbered rows parted by hairlines, each with
  its summary and a 2:1 picture, each a link to its page. Narrower, the photograph is a band across
  the screen (4:3, then 16:9) and the rows follow. 02 Who we work with sets a 4:3 picture over each of
  its two columns. A service page opens on a band under its words (21:9 wide, 16:9 on tablets, 3:2 on
  phones) and sets a 4:5 picture in the margin beside its own text, held in view as the text runs on
  (above the text, landscape, on narrower screens).
- **About.** 01 Approach sets a 3:2 picture of drawing by hand beside its two paragraphs, framed on
  the hands and the drawing, with no face in it. 03 Capabilities heads each column with a 3:2
  picture, the same size in every column. 04 Process is set as the home page sets it (above). The
  name's photograph is a band of set shape on phones and tablets (4:3, then 3:2) and exactly as tall
  as the words beside it on wide screens; the mark is sized to the words beside it, never the larger
  of the two. In previews only, each founder has an empty 4:5 frame beside the name until the studio
  supplies real portraits.
- **Insights.** Every article has a picture, in one language: the frame, the category line, then the
  title. The index keeps one row per article with a 2:1 picture in the margin column (3:2 at full
  width on phones), the shape of the home page's rows and of Read next, so an article's card keeps
  one shape across the site. An article opens on a picture from the title's edge to the page margin:
  4:3 on phones, 16:9 wider, at most 60% of a desktop screen's height.
- **Case studies.** The opener is 80svh high, no longer the full screen. The gallery is laid in
  rows: one wide view, or two or three photographs side by side, built from the gallery's order and
  each photograph's span
  (content/projects). Every frame is one of three shapes, portrait 4:5, landscape 3:2 or wide 16:9,
  and the photographs in a row share one height, each taking a share of the width in proportion to
  its shape, so tops and feet line up. No row is taller than min(72svh, 720 px); a row that would be
  is drawn narrower and centred, keeping its shapes rather than cropping flatter. Phones: one
  photograph after another at full width, portraits 4:5 and landscapes 3:2.
- **Projects.** Every plate is the same 4:3. A group of exactly three or six sits three across on large
  screens, so no plate stands alone beside an empty half.

**Temporary photographs.** Where the studio has no photograph of its own yet, the client allowed
photographs from Unsplash as stand-ins, so the new layouts can be judged with real pictures in place
(`placeholderImagery` and `insightImagery` in src/config/media.ts). They are temporary: none shows a
ROUANG project, none is captioned or described as one, and their alt text is generic. (The
before-and-after pair was two different kitchens until the studio supplied its own on 14 Dec 2026.)
`publicImage()` drops every one of them from production, where each layout takes its form without
the picture (an Insights card is words alone, the Capabilities panel is dark), and the launch check
blocks a production build while any is still referenced. Replace each with the studio's own photograph, then delete its entry.

## Photography: what was chosen and why

The studio's Drive held about 400 images across five projects. The selection follows the kit's three
kinds of picture, **Space** (a room with light moving through it), **Material** (timber, stone,
plaster and the joints) and **Whole** (the finished space, straight on), and builds a flow across the
site, not just good single frames:

- **Rembayung leads.** It is the best-known project and its photos carry the brand's warmth: timber,
  rattan, batik and daylight. The home hero is a film of its hall going from the empty shell to the
  finished dining room, run by the scroll; it is a generated visualisation, not footage (see below),
  and is captioned as one. On the case study the glazed gable leads, with the city skyline in the
  glass, which places the project in Kuala Lumpur. 14 frames were chosen from about 88 usable
  ones, and each placement on the home page uses its own frames (01 Work's flagship run, What we
  do and the walk inside the project never repeat a photograph between them; the case study's
  gallery holds them all). The flagship run's four were picked for range, in this order: the
  space (the hall's timber roof, looking up), a material (batik on its timber frames), colour (red
  batik beside a woven tray, under a rattan pendant), and light (a table by the window under its
  pendants), which ends the run quietly before the white of the other projects. Since round 10
  every Rembayung still on the site is the client's own edited version of the photograph (below). Construction and installation shots (people on site, wrapped furniture) were left out.
- **Ampang balances it.** Professional photography of a white house drawn in black and brass: crisp
  where Rembayung is warm. Frames with the house number and street name were left out for the owners'
  privacy. Since round 10 the project's card is the white front gate (MR5_7685), used as supplied
  with its house number and estate name, at the agency's decision of 7 Dec 2026
  (docs/CONFIRMATIONS.md); neither is written anywhere on the site.
- **Proposals sit after built work.** Seri Wirani and Kota Warisan are renders from September 2026
  design presentations. They are labelled "Design visualisation" everywhere and listed after finished
  projects. Their palettes (textured white and timber; white, arches and black frames) echo the built
  work, so the site reads as one body of thinking.
- **Warung Soho** renders are low resolution (1080 px) and more saturated than the brand, so they are
  used small and last until better files arrive.

One gentle grade is applied to every photograph (slightly warm, calmer saturation, softened contrast,
as the kit asks: "grade slightly warm"), and a lighter version to renders, so phone photos, a
professional shoot and renders sit together. All metadata (including GPS on the iPhone originals) is
stripped.

**Rembayung's stills since round 10 are the client's edited set.** On 7 Dec 2026 the client
supplied a ZIP of edited Rembayung images, warmer and more saturated than the photographs. Its own
index says each was generated by AI from an original, and some details differ from the rooms (an
air-conditioning unit and a speaker gone, light redrawn). After seeing them side by side with the
photographs, and being told this, the agency's user asked for them to be used as supplied, so they
replace the photographs wherever the ZIP has the same or a near-identical shot (18 files, at the
ZIP's own 1086 or 941 px width, metadata removed, in public/images/projects/rembayung/edited/). The
photographs the ZIP has no edit of (the stained-glass name screen, the counters, the sunlit table)
are no longer shown; the originals stay unchanged beside the edited folder. ROUANG is to confirm the
set shows the finished interior faithfully enough to publish, and that the owners' consent covers it
(docs/CONFIRMATIONS.md, Rembayung, a blocker). The case study's "In motion" loop stays real footage.
Every other photograph on the site is unaltered beyond grading, resizing and cropping.

## Round 10 (7 Dec 2026): refinements

The client asked for refinements, not a redesign; every change reuses the site's tokens, type scale
and motion curves.

- **Intro.** Each letter's drawing is now drawn at its full size, with 32 units of room either side
  (it had been squeezed to the word's width by the rule that caps every svg at its container, which
  set the word up to 26 px left of centre and cut the blur of the R and the G off in a straight edge).
- **Hero.** A scroll cue under the caption: "Scroll to watch" in small, widely spaced capitals
  (Milky White at 72%, 22 px under the caption), over a hairline on the centre line that runs down
  to the screen's edge, with a light passing down it every 2.8 s (twice --dur-slow, on the settle
  curve). Made a little more noticeable than the first, bare hairline at the agency's request. It
  shows only while the scroll runs the film (never with reduced motion, Data Saver, or a phone on
  its side) and fades with the statement. On wide screens the room under the caption grows for it
  and comes out of the space below the statement alone, so the statement stays where it stood,
  clear of the mezzanine's beam.
- **01 Work, phones.** The strip is given 1.6 times its travel in scroll instead of 0.7: it moves at
  about 0.6 of the page's speed instead of 1.4, each photograph passing over two-thirds of a screen
  of scroll instead of a quarter. Tablets and desktops unchanged.
- **02 Studio.** The attribution is an eyebrow (label type, 1.5 rem above), the sentence one
  headline in Regular and Milky White, like *built*; the dark pool behind the house is gone. The
  studio's paragraphs open with the wordmark at the header's size. Phones centre the whole section.
- **03 What we do, phones.** Each door is one centred column, its photograph 60% of the column (210
  px on a 390 px phone, from 165) over its label, name and words. The business door's photograph is
  the client's edited image of Rembayung's dining room under its woven rattan pendants
  (ROUANG_09), as the client asked.
- **04 Inside a project, phones.** 70 svh of scroll per stage (45 elsewhere) and a short dip instead
  of a crossfade, so the rooms come one at a time: the room on top fades over 0.7 s and the next
  starts to come up 0.35 s in, over 1.4 s (--dur-slow). The two are never both above a fifteenth of
  their strength, and the screen is near dark for under 0.2 s.
- **01 Work, Ampang's card.** The white front gate (G2). Its middle has no clear ground (lantern,
  lattice, gate and house plate all round it), so this one card carries a soft pool of Milky White
  behind its write-up, the hero statement's pool turned light, and each crop puts the middle of the
  card on the strip of plain wall between the plate and the gate, where the resting card's
  sideways name stands.
- **Menu.** The dialog takes focus itself on opening (no ring drawn round the wordmark after a tap);
  the line in Malay at its foot is gone.
- **Breadcrumbs.** Centred on phones on every page, a page name that wraps included; each link
  reaches 44 px for a finger.
- **About.** The team's own photograph replaces the stock stand-in, shown whole at its own 3:2.

## Round 12 (8 Dec 2026): Inside a project, the footer, the Rembayung opening

- **04 Inside a project: the rooms come up as cards** (InsideProject.tsx, styles/home/inside.css), in
  place of the crossfade the agency found underwhelming. The plate is unchanged: the title over its
  head, the lead and then each caption at its foot, the project and its case study on the right.
  Each room after the first comes up from the foot of the stage as a full-bleed card, moving with
  the scroll (60svh of each 70svh stage on larger screens, 75 of 90 on phones), its top corners
  rounded until it lands and its photograph drawn open at half its speed; the room beneath steps
  back as it is covered (scaled to 0.9, corners rounded, darkened to 62% ink), so the rooms pile up.
  Each caption fades up as its room lands. With reduced motion each room cuts in as it lands.
  01 Work is unchanged (an interim round-12 build that turned it into a stack of project cards was
  a misreading of the brief and was undone the same day).
- **The footer is solid Chinese Black on every page.** The provisional photograph of a sunlit room
  is gone; Chinese Black (#141414) is the brand's black, the same as every dark section.
- **More projects keeps the photographs' own colours**: the black and white of round 11 is gone.
- **Rembayung opens full-screen on its listing card's picture** ("rembayung 4", cropped at the right
  edge), the project's `heroBleed` overriding the rule that opens a file under 1800 px inset. (Since
  14 Dec 2026 every case study opens full-bleed and the flag is gone.)

## Round 13 (8 Dec 2026): Inside a project redesigned

The agency asked for the whole of 04 Inside a project to be reworked: no dark shade over the top of
the section, every word at its foot on a wide screen, and an editorial layout with only the words it
needs. The rooms still come up over each other as cards (round 12).

- **Nothing over the head of the photographs.** The shade under the title is gone, and so is the
  title there. The header hides as the visitor scrolls down and comes back as a solid bar.
- **One band at the foot, hung from a ruled line** (InsideProject.tsx, styles/home/inside.css), like
  the title block of a drawing. The line is the walk: a length for each room, each drawn in from its
  left end as its room comes up, at the card's own pace. The band carries its own shade, Chinese
  Black under the words easing to nothing a little above the line, so the shade is always as tall
  as the words and the rest of the photograph is clear.
- **Wide screens (1024 px and up):** under the line, on the page's twelve columns, the label pill,
  the title pair and Read the case study across the first six; the room on top from the eighth to
  the edge: its number, set large and Light (outside the type scale, as a drawn piece), then its
  name in the card-title size over one line. Both hang from the line.
- **Phones and tablets:** the title stands on the dark ground before the walk, centred like the
  other sections, so nothing is set over a photograph's head; the band holds only the line and the
  room; Read the case study follows the walk.
- **Fewer words.** The lead ("Five steps in, each one closer…") and the "Scroll to step inside" hint
  are gone, and so are the project's name and scope beside the button: the title already names the
  project. Each room has a short name and one line: The dining room, The brick wall, The batik, The
  screens, The grain. Screen readers still hear each room's count, name, line and description.
- **The walk's timing:** the first room is held while the band is read (40svh on larger screens,
  30svh on phones), then one stage per room as before; a room's number and name fade up as it lands.
  With reduced motion each room and its length of the line cut in as it lands.

## Round 14 (8 Dec 2026): three adjustments

- **04 Inside a project, no button.** Read the case study is gone from the band on wide screens and
  from after the walk on phones and tablets, as the client asked, so the words sit lower: on a
  1440 × 900 screen the line now starts 667 px down (about the last quarter of the photograph). The
  case study is still one tap away from 01 Work.
- **The floating contact button on phones and tablets** (MobileActionBar.tsx), below 1024 px as
  before. It is now the mark alone in a Chinese Black circle (52 px) in the bottom right corner, in
  place of the WhatsApp and Discuss your project pills side by side. A tap on the mark opens the
  pill sideways to the left to show "Discuss your project"; a second tap closes it again, and so does
  Escape, leaving the page, or the button hiding itself (the footer or a form in view). Discuss your
  project opens the WhatsApp conversation in a new tab, with a first line already written, on
  +6012-347 7170: the profile's number, confirmed for WhatsApp by the agency the same day, and now
  the default (CONFIRMATIONS). With no number it would go to the contact page instead. With reduced
  motion it opens and closes at once.
- **Insights opening on phones (under 768 px):** the label, the title and the line under it are
  centred, lines balanced, as the other openings and home sections are there. Tablets and desktops
  keep the margin column.

## Round 15 (8 Dec 2026): openings and the trail

- **Insights opening on phones:** the margin label ("Insights") is gone below 768 px, and the title
  starts 40 px under the trail, as on the Services, Projects, About and Contact openings, so the
  words sit higher. Tablets and desktops are unchanged.
- **The three service pages** (Design & Build, Renovation & Interior, New Build & Construction):
  the opening is centred at every size, as on the Services page above them. The kicker sits over the
  title like an eyebrow, kept out of the h1, then the line under the title, then the buttons, all on
  the centre line.
- **The breadcrumb trail on phones** (Breadcrumbs.tsx, every inner page, below 768 px) is set like
  the section labels ("01 / Work"): small tracked capitals in a hairline pill, 28 px tall, the
  slashes at 60%, centred.
  - The pill holds two names: the page and the one above it. That is "Home / Services" on a
    section's own page, and "Services / New Build & Construction" or "Projects / Rembayung" a step
    further in. With "Home" in front, the longest service name would not fit a phone under 394 px.
    The logo is the way home, and the structured data keeps the whole trail.
  - An article's title, longer than any phone, ends in an ellipsis; its heading follows.
  - From 768 px the trail is the plain caption on the left margin, as before.

## Round 16 (8 Dec 2026): the intro, centred on a phone

- **Intro.** ROUANG is now centred on the screen the visitor actually sees, with equal space above
  and below the letters.
  - **The cause:** the white overlay is the large viewport high (100lvh), so it still covers the page
    if a phone's toolbar slides away. The word sat at half of that height. A phone opens the page
    with its toolbar showing, so the visible screen is shorter (100svh), and the word sat lower than
    the middle by half the toolbar. With a 90 px toolbar on a 390 × 844 phone that was 442 px above
    the letters and 352 px below.
  - **The fix:** the word is placed at 50svh. The same phone now has 397 px above and 397 px below,
    whether the toolbar shows or not.
  - Desktops and tablets have no sliding toolbar, so nothing changes there. A browser's phone
    emulation has none either, which is why it looked centred in testing.

## Round 17 (14 Dec 2026): project details, a full film, complete sets

- **Selected work (home).** Each open card now carries the client's details for it: name; type and
  place; ROUANG's role; the scope of work, where given; then the stage, or "Completed" and the year,
  as the label. Rembayung, the flagship, shows the same through its facts block. The write-ups run
  to four or five lines, long enough to cross the busier parts of the pictures (the fence slats on
  Seri Wirani, the shelves on Warung Soho). So every card now has the soft pool that only Ampang's
  gate had: Milky White behind ink words, a lighter ink behind Milky White ones, flat across the
  words and fading beyond them. Ampang's home picture is now the corner of its facade, and the
  "More projects" row at the foot of the other case studies and the Projects page ("Work") show it
  too (`featureIn`), the Projects plate on the band with the eave, window and balcony.
- **The full film (Ampang).** After the opening, in place of the first row of photographs: the
  videographer's film at 16:9, no wider than 1280 px or 128% of the screen's height. Until it is
  asked for it is a still (the dining room at 1:10) under a dim veil, with "Play the film · 4:45" in
  the site's own pill. The whole frame is the button. Nothing of the film loads before then. Pressed,
  it plays with sound and the browser's controls. The still stays over it until the first frame is
  showing, so it never flashes black. The caption: the title on the left, "Film with sound · 4:45"
  on the right.
- **Complete sets with "View more".** Ampang's 56 photographs (after Materials and finishes, on
  kapur) and Seri Wirani's 26 renders (inside Problems worth solving, on ink) use the gallery's own
  rows. The first rows, at least seven pictures, are shown; "View more (N)" in the outline pill
  brings the rest. They are not in the page until then, then load as they near the screen. Focus
  moves to the first new row. A project with a set no longer repeats its leftover rows as "More
  photographs" at the end.
- **Seri Wirani.** "RO (2)", the house from the street corner, follows the opening at 16:9. The
  three garden views sit beside "How the space was arranged": portrait, wide, portrait in one row,
  each in its own frame. The set opens on renders not shown higher on the page. In motion has three
  site clips, cut and graded like the other loops (HDR tone-mapped to standard range).
- **About.** The founders' own portraits replace the stand-ins: the same 4:5 frame and grade, the
  eyes on one line a fifth of the way down. The team list has nine names.
- **The floating button** now shows on desktops and laptops too, 24 px from the bottom-right
  corner, with the same look and behaviour as on phones: the mark in a black circle, opening
  sideways to "WhatsApp ROUANG" (the client's follow-up; it read "Discuss your project" before, and
  still does where no WhatsApp number is set, as it then leads to the enquiry form). On pages too short to scroll past the first screen
  before the footer comes into view (Insights, Projects on a laptop), it appears halfway to the
  footer instead, so it shows on every page but Contact.

## 14 Dec 2026: every case study opens full-bleed; Kota Warisan's complete set

- **One opener for every case study.** The rule that opened a render under 1800 px inset (Kota
  Warisan, Warung Soho) is gone, and so is Rembayung's `heroBleed` exception to it: every case
  study opens on its picture across the full width, four-fifths of the screen high, with the title
  set on it. Kota Warisan opens on the front of the house from its full-size set (a 3:4 cut for
  phones, the whole 2:1 view on large screens); Warung Soho's render is 1080 px wide and is enlarged.
- **Kota Warisan's complete set**: 53 design visualisations (`collection`, after the materials),
  the first eight shown (living, dining, kitchen, family hall, bath, corridor, master bedroom,
  wardrobe, none repeating the page above) and 45 behind "View more", room by room from the
  street. Exported like Seri Wirani's: the light render grade, 2400 px on the long edge, metadata
  removed. Black bands baked into seven renders are cut away from the originals first, and a crop's
  `focus` keeps each bath and roofline in its frame.

## 14 Dec 2026: the landing page, rebuilt as one journey

The client's two briefs that day: the landing page (/home-renovation-klang-valley) was not
impactful enough; feature Rembayung ("Ever wondered who's behind Rembayung's interior design?");
show the projects on the page, explorable without leaving it; put "What are you planning?" straight
after the hero; never make a visitor scroll back up to change project; calls to action throughout;
and no AI clichés (labels over headings, arrows, underlined links, emojis). Conversion before looks.

The order, each step earning the next:

1. **Hero: Rembayung.** The title is the question, "Ever wondered who designed Rembayung's
   interior?", and its answer, "We did.", fades up a moment later. Under it the promise, with the
   service the ad named (?ag=, AdMatch.tsx): "Home renovation in Kuala Lumpur and Selangor: see your
   home designed and quoted before construction begins, then built by one company." Two buttons
   (Discuss your project; See our work) and the three facts. The picture is the pavilion with the
   restaurant's name (the case study's hero crop, clear of a stepladder): on a wide screen it fills
   the right 72% of the hero, top to bottom, fading into Chinese Black under the words, so the name
   is never under them; on a phone it is a band at the top and the words follow. It is the page's
   LCP at every size checked. Only "interior design"; the founder is not named.
2. **What are you planning?** The form's first question as four cards, each with a line on what it
   covers. A tap marks the card and keeps the answer, and does not move the page; two buttons appear:
   Continue my enquiry (the form, at its second question) and See our work first (the work, opened at
   the project nearest the answer: Seri Wirani for a full renovation, Ampang for interiors or not
   sure, Kota Warisan for a new build, as a whole house designed room by room).
3. **Explore our work.** Four projects in tabs: Ampang, Seri Wirani, Kota Warisan, then Rembayung.
   The row of tabs sticks to the top of the screen while any project is in view, under the header
   (or at the very top while a phone's header is away); choosing a tab deep in a project brings the
   new one's top under the row. Each project ends with "Discuss a project like this" and the next
   project's name, which opens it at its top. Pictures first, then the standfirst and three points,
   then Ampang's full film.
4. **How it works.** "A quotation from a design, not a sketch", the three stages, the six steps in
   small print, then the two founders with their portraits, role and one line each, and a button.
5. **Before you enquire.** The four questions, now just before the form.
6. **The form**, sent by WhatsApp for now (the client's instruction, 14 Dec): after the six
   questions, "Send on WhatsApp" opens WhatsApp to the studio's number with every answer written
   into the message (project, budget, start, property, area, name, phone, email, notes, each on its
   own line); the card then says the message is ready, with Open WhatsApp and Change my answers.
   A WhatsApp button beside it (under it on a phone) is for writing the message yourself.
   `enquiryB.sendBy` in config/landing-b.ts switches back to the server. The closing panel is
   gone: the page ends on the form.

**15 Dec 2026, round 3 (the client's feedback).**

- **The hero, at every size.** Rembayung is a restaurant and ROUANG works for homes and businesses,
  so the page must not read as a home renovation specialist's. The title stays ("Ever wondered who
  designed Rembayung's interior? We did."). Under it is the main site's own description: "A
  design-led construction company for homes and businesses in Kuala Lumpur and Selangor". The
  promise follows on a wide screen. Then three sectors with icons: the ad's own service
  (Home renovation, Full home renovation or Renovation and interior works), Restaurants and cafés,
  and Commercial spaces. The caption reads "Rembayung restaurant, Kampung Baru · Interior design by
  ROUANG". Nothing says ROUANG built Rembayung.
- **A fifth answer**, "Restaurant or commercial space" ("A restaurant, café or another business."):
  it opens the work at Rembayung, and the form's property question gained "Shop lot or commercial
  unit". The form's heading now reads "Tell us about your project."
- **Phones only:**
  - The picture fills the top 60% of the screen and fades into Chinese Black; the title rises into
    the fade, and the caption is the hero's last line.
  - Every section's heading is centred, and so is the hero.
  - The answers are tiles, two by two, of an icon and a name.
  - Each project shows a one-line standfirst and its three points as icon tiles; the sentences are
    for wider screens.
  - How it works shows its three stages as an icon, a title and a short line; the lead paragraph
    and the six steps are for wider screens.
  - The founders appear side by side, with name and role.
  - The questions and the form stay ranged left.
- **Round 4, the same day:**
  - The phone hero is set by Rembayung's roof: its ridge stands exactly in the middle of the screen
    on every upright phone and tablet. Where the screen is too wide for the photo to allow that, the
    photo is enlarged by a fifth at most.
  - "What are you planning?" has no icons on phones: the answer's name alone, centred in its tile.
  - A floating WhatsApp button: WhatsApp's logo in a black circle with a thin Milky White ring, in
    the bottom-right corner, at every size. On phones it sits beside the "Discuss your project" bar.
    It appears once the hero's buttons have scrolled away, and steps aside over the form and the
    footer. It opens the chat with a greeting, and its click is counted as whatsapp_click
    (location landing_google-b_float), never as a lead.
- **The icons** are the page's own line drawings (components/landing/b/Icons.tsx), in the weight
  of the site's marks, always beside words that say the same.

Navigation: on a wide screen the header carries the page's own sections (Our work, How it works,
Questions), the one being read set in Medium, beside its button. On a phone the sticky bar keeps a
way to the form on screen, stepping aside over the four answers and the form.

Removed: the room-by-room Ampang film in the hero (scripts/media/landing-film.cjs can cut it again
from ROUANG_1.mp4), the Rembayung section (now the hero and the fourth tab), every label over a
heading (the message-matched eyebrow became the promise line), the 01/02/03 numbers, the arrows (the
picture strip's buttons are plain chevrons) and the underlined links (the form's inline links are
set in Medium instead).

## Motion from real footage

The site's project films are short silent loops cut from real footage of the finished rooms, never
AI-generated. A generated "cinematic" interior would show details that do not exist in the built
room and misrepresent the project.

**The one exception: the home hero.** At the client's request the hero is a generated film of
Rembayung's hall being fitted out, from the empty shell to the finished dining room (it differs from
the real building: its gable looks onto trees, the real one onto the city towers). It is shown only
as a visualisation: its caption, "Rembayung, Kampung Baru · Interior design · Visualisation", stays
on screen for the whole film and names ROUANG's part (interior design only), and the film never
appears on the case study or as evidence of the finished room. The launch check's manual list asks
for this to be confirmed.

**Where the loops play**
- **Case-study opener:** a loop plays over its own first frame, so the still is the first paint and
  the film fades in once it is playing.
- **"In motion" band:** short loops sit together lower down the case study.
- **When they stop:** loops pause off screen, have a pause control, and never play with reduced
  motion.

**Ampang.** The videographer's edited film (`ROUANG_1.mp4`) gives the opener and three loops:
- **Opener:** the master bedroom, slowed to half speed. It has a 16:9 version for desktop and a 9:16
  crop for phones.
- **Loops:** the foyer into the living room, the walk-in wardrobe, and the master dressing alcove.

Left out: every exterior shot (the house number and the development name are legible), the stretches
with people in them, the children's bedroom and the home cinema.

**Rembayung.** Of the 59 phone clips, 58 were filmed during fit-out (October and November 2025), with
shrink-wrapped chairs, crew at work or recognisable faces, and cannot be shown under "interior
design only". One clip from the open restaurant (IMG_2216, 9 January 2026) gives a single loop,
cropped to keep the table-number cards out of frame.

**Specification.**
- **Format:** H.264 MP4 with fast start, graded with the ROUANG grade (lighter on the already-graded
  Ampang film).
- **The loop point:** the last half second to one second crossfades into the opening, so the loop
  has no jump.
- **Audio and metadata:** none. The iPhone clips carried GPS coordinates; the web files do not.
- **Sizes:** the desktop opener is 1.5 MB; the phone opener and the band loops are 350–700 KB each.

Footage reviewed: 59 Rembayung clips and the whole 5-minute Ampang film.
