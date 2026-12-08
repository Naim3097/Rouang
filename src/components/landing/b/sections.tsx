import { getImageProps } from "next/image";
import { Fragment, Suspense } from "react";
import { ContactLink } from "@/components/layout/ContactLink";
import { CtaPanel, RikyuField } from "@/components/ui/RikyuField";
import { Label, TitlePair } from "@/components/ui/Typography";
import { leadProjectTypes } from "@/config/enquiry";
import { landingLines } from "@/config/landing";
import { closeB, difference, enquiryB, eyebrows, faqB, heroB, questionsCopy, workB, type LandingBVariant } from "@/config/landing-b";
import { processSteps } from "@/config/process";
import { studio, telHref, whatsappHref } from "@/config/studio";
import { TURNSTILE_SITE_KEY } from "@/lib/env";
import { ENQUIRY_ANCHOR } from "@/lib/landing/routes";
import { Eyebrow, EyebrowFallback } from "./Eyebrow";
import { Gallery, type Slide } from "./Gallery";
import { HeroChoices } from "./HeroChoices";
import { HeroFilm } from "./HeroFilm";
import { HideWhenSent } from "./HideWhenSent";
import { PHONE_UPRIGHT } from "./motion";
import { heroPlanAnchor } from "./plan";
import { StepForm } from "./StepForm";

/*
 * Variant B's sections, in the order of the page (app/home-renovation-klang-valley). Built from the
 * site's own parts (the t-* scale, TitlePair, the Label pill, RikyuField and CtaPanel) on Milky
 * White, its deeper step and Chinese Black. Layout that utilities cannot say is in
 * styles/pages/landing-b.css (lpb-*).
 */

const toEnquiry = `#${ENQUIRY_ANCHOR}`;
/** One anchor per hero answer, at the top of the enquiry (plan.ts). */
const HERO_PLAN_ANCHORS = leadProjectTypes.map((_, i) => heroPlanAnchor(i));

/** The hero's film, as the page hands it over: both cuts and their first frames, and what it shows. */
export type HeroFilmData = {
  narrow: { src: string; poster: string; width: number; height: number };
  wide: { src: string; poster: string; width: number; height: number };
  /** What the still and the film show (the project's film caption). */
  alt: string;
  /** "Ampang · Interior design by ROUANG". */
  caption: string;
};

/* ——— 1. Hero ——— */

export function HeroB({ film, trust, variant }: { film: HeroFilmData | null; trust: string[]; variant: LandingBVariant }) {
  const facts = (className: string) =>
    trust.length ? (
      <ul className={`${className} t-caption`} aria-label="About ROUANG">
        {trust.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    ) : null;

  const copy = (
    <div className="lpb-hero-copy">
      <TitlePair
        as="h1"
        size="hero"
        id="lpb-title"
        className="lpb-hero-title"
        eyebrow={
          <Suspense fallback={<EyebrowFallback copy={eyebrows} />}>
            <Eyebrow copy={eyebrows} />
          </Suspense>
        }
        eyebrowClassName="text-kapur"
        lead={heroB.lead}
        follow={heroB.follow}
        followClassName="text-kapur"
      />
      <HeroChoices question={heroB.question} options={leadProjectTypes} variant={variant} tone={film ? "film" : "green"} />
      {facts("lpb-trust")}
    </div>
  );

  // Without the film (production while Ampang is unpublished): the words alone on the Rikyū green,
  // the three facts with them at every size (there is no film to keep clear).
  if (!film) {
    return (
      <RikyuField aria-labelledby="lpb-title" className="lpb-hero lpb-hero-green">
        <div className="lpb-hero-body page-x">{copy}</div>
      </RikyuField>
    );
  }

  // The film's first frame is the page's first paint and its LCP: the upright cut's on a phone held
  // upright, the wide cut's everywhere else, each the film's own size (608 or 1920 wide), served
  // once in a modern format at that size. One file per cut and no width list: a list would tell the
  // browser the file is wider than it is (the optimiser never enlarges), and the browser would then
  // count the still as a small, enlarged image, so the film's first frame, seconds later, would
  // become the page's LCP. Sized and framed by landing-b.css (.lpb-hero-media).
  const narrow = getImageProps({ src: film.narrow.poster, alt: "", width: film.narrow.width, height: film.narrow.height, quality: 78 }).props;
  const wide = getImageProps({ src: film.wide.poster, alt: "", width: film.wide.width, height: film.wide.height, quality: 78 }).props;

  return (
    <>
      <section data-tone="dark" aria-labelledby="lpb-title" className="lpb-hero">
        <picture>
          <source media={PHONE_UPRIGHT} srcSet={narrow.src} width={film.narrow.width} height={film.narrow.height} />
          <img
            src={wide.src}
            width={film.wide.width}
            height={film.wide.height}
            alt={film.alt}
            fetchPriority="high"
            loading="eager"
            decoding="async"
            className="lpb-hero-media"
          />
        </picture>
        <div className="lpb-scrim" aria-hidden="true" />
        <div className="lpb-hero-body page-x">{copy}</div>
        {/* After the words, so the caption and the film's pause control come after the buttons when
            read or tabbed through: below them on a wide screen. On a phone held upright they sit at
            the foot of the film, above the words, and coming after the answers is still intended:
            the answers are the page's first step, the caption and the control supplementary. */}
        <HeroFilm narrow={film.narrow.src} wide={film.wide.src} caption={film.caption} />
      </section>
      {/* On a phone the three facts leave the hero, which keeps the room clear, for a slim strip
          directly under it (landing-b.css); the copy inside the hero is then not displayed, so a
          screen reader meets the list once. On a narrow phone held sideways the film's caption is
          shown here too, as the strip's first line (the film has no room for it beside the answers);
          a screen reader reads it in the hero, as everywhere else. */}
      <div data-tone="dark" className="lpb-trust-strip page-x">
        <p aria-hidden="true" className="lpb-strip-caption t-caption">
          {film.caption}
        </p>
        {facts("lpb-trust-list")}
      </div>
    </>
  );
}

/* ——— 2. A quotation from a design, not a guess ——— */

export function Difference() {
  return (
    <section data-tone="light" className="bg-kapur text-ink" aria-labelledby="lpb-difference-title">
      <div className="page-x section-y">
        <div className="page-grid gap-y-5 lg:gap-y-8">
          <div className="col-span-12 lg:col-span-6">
            <Label pill className="text-ink-muted">
              {difference.label}
            </Label>
            <TitlePair id="lpb-difference-title" lead={difference.lead} follow={difference.follow} className="mt-6" />
          </div>
          {/* The other way, said once, as a condition and quietly: the title's lead on a phone, beside
              it on a wide screen. */}
          <p className="col-span-12 max-w-[30rem] text-ink-soft lg:col-span-5 lg:col-start-8 lg:self-end">{difference.usual}</p>
        </div>
        {/* Names the list; on a phone only for a screen reader, where the title already says it and
            one caps label (the pill) is enough. */}
        <p id="lpb-ours" className="t-label mt-14 text-ink-muted max-md:sr-only sm:mt-16">
          {difference.ours.label}
        </p>
        <ol className="lpb-points" aria-labelledby="lpb-ours">
          {difference.ours.points.map((p, i) => (
            <li key={p.title}>
              <span className="t-label tabular-nums text-ink-muted" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="t-title mt-4">{p.title}</h3>
              <p className="mt-2 max-w-[24rem] text-ink-soft">{p.body}</p>
            </li>
          ))}
        </ol>
        {/* The company's six steps (config/process.ts, confirmed ones only in production), in small print. */}
        {processSteps.length ? (
          <p className="t-caption mt-8 max-w-[56rem] text-ink-muted lpb-balance sm:mt-12">
            {difference.sixSteps}{" "}
            {/* Each step kept whole on its line; the lines break between them, after the dot. */}
            {processSteps.map((s, i) => (
              <Fragment key={s.title}>
                <span className="whitespace-nowrap">
                  {s.title}
                  {i < processSteps.length - 1 ? <span aria-hidden="true"> ·</span> : null}
                </span>
                {i < processSteps.length - 1 ? " " : null}
              </Fragment>
            ))}
          </p>
        ) : null}
      </div>
    </section>
  );
}

/* ——— 3. Work ——— */

export function WorkB({ slides, real, proposals }: { slides: Slide[]; real: boolean; proposals: boolean }) {
  if (!slides.length) return null;
  return (
    <section id="work" data-tone="dark" className="bg-ink text-kapur" aria-labelledby="lpb-work-title">
      <div className="lpb-work-y">
        <div className="page-x">
          <Label pill className="text-mouse">
            {workB.label}
          </Label>
          <TitlePair id="lpb-work-title" lead={workB.lead} follow={workB.follow(real, proposals)} className="mt-6" />
        </div>
        {/* No link out to the projects: the page asks one thing, and the strip already shows the work. */}
        <Gallery slides={slides} label={workB.lead.replace(/\.$/, "")} />
      </div>
    </section>
  );
}

/* ——— 4. Enquiry ——— */

export function EnquiryB({ variant }: { variant: LandingBVariant }) {
  const wa = whatsappHref("Hello ROUANG, I'd like to talk about renovating my home.");
  return (
    <section id={ENQUIRY_ANCHOR} data-tone="light" className="bg-kapur-deep text-ink" aria-labelledby="lpb-enquiry-title">
      {/* Where the hero's answers lead before the page's script has run (HeroChoices): the browser
          jumps here as it would to #enquiry, and the form, once running, reads which answer it was
          from the address (StepForm). */}
      {HERO_PLAN_ANCHORS.map((id) => (
        <span key={id} id={id} aria-hidden="true" className="block h-0" />
      ))}
      <div className="page-x lpb-enquiry-y">
        <div className="page-grid gap-y-8">
          <div className="col-span-12 lg:col-span-5">
            <Label pill className="text-ink-muted">
              {enquiryB.label}
            </Label>
            <TitlePair id="lpb-enquiry-title" lead={enquiryB.lead} follow={enquiryB.follow} followClassName="lpb-follow-deep" className="mt-6" />
            <p className="mt-5 max-w-[30rem] text-ink-soft">{enquiryB.intro}</p>
          </div>
          {/* While any of the form is on screen the sticky bar steps aside, so it never covers a field;
              over the section's heading it still shows, so a way to the form is always on screen. */}
          <div data-sticky-hide className="col-span-12 lg:col-span-7 xl:col-span-6 xl:col-start-7">
            <StepForm
              variant={variant}
              copy={questionsCopy}
              contact={{ phone: studio.contact.phone, tel: telHref(), email: studio.contact.email }}
              turnstileSiteKey={TURNSTILE_SITE_KEY}
            />
            {/* Direct contact, counted as whatsapp_click and never as a lead. Only once the number is confirmed. */}
            {wa ? (
              <p className="t-meta mt-6 text-ink-soft">
                Or{" "}
                <ContactLink href={wa} kind="whatsapp" location={`landing_${variant}`} className="underline underline-offset-2">
                  message us on WhatsApp
                </ContactLink>
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ——— 5. Questions and close ——— */

export function QuestionsB() {
  const items = landingLines(faqB.items);
  if (!items.length) return null;
  return (
    <section data-tone="light" className="bg-kapur text-ink" aria-labelledby="lpb-questions-title">
      <div className="page-x section-y">
        <div className="page-grid gap-y-8">
          <div className="col-span-12 lg:col-span-4">
            <Label pill className="text-ink-muted">
              {faqB.label}
            </Label>
            <h2 id="lpb-questions-title" className="t-headline mt-6">
              {faqB.title}
            </h2>
          </div>
          <div className="col-span-12 border-t border-ink/15 lg:col-span-7 lg:col-start-6">
            {items.map((f) => (
              <details key={f.q} className="group border-b border-ink/15">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                  <span className="t-title">{f.q}</span>
                  <span className="relative block h-3.5 w-3.5 shrink-0" aria-hidden="true">
                    <span className="absolute left-0 top-1/2 h-px w-full bg-current" />
                    <span className="absolute left-1/2 top-0 h-full w-px bg-current transition-transform duration-300 group-open:scale-y-0" />
                  </span>
                </summary>
                <p className="max-w-[40rem] pb-7 text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CloseB() {
  return (
    // The panel has its own button, so the sticky bar steps aside while that button is on screen
    // ("link": not while only the panel's heading shows, which would leave no way to the form on
    // screen). Once the enquiry is sent it goes (HideWhenSent).
    <HideWhenSent>
      <div data-cta-location="close" data-sticky-hide="link">
        <CtaPanel id="lpb-close-title" lead={closeB.lead} follow={closeB.follow} href={toEnquiry} action={closeB.action} surface="kapur" />
      </div>
    </HideWhenSent>
  );
}
