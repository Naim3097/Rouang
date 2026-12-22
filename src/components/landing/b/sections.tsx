import Image from "next/image";
import { Fragment, type CSSProperties } from "react";
import { ContactLink } from "@/components/layout/ContactLink";
import { Reel } from "@/components/projects/Reel";
import { ButtonLink, ButtonRing } from "@/components/ui/Button";
import { FirstPaintScript } from "@/components/ui/FirstPaintScript";
import { RikyuField } from "@/components/ui/RikyuField";
import { TitlePair } from "@/components/ui/Typography";
import { WhatsAppGlyph } from "@/components/ui/WhatsAppGlyph";
import { leadProjectTypes } from "@/config/enquiry";
import { landingLines } from "@/config/landing";
import { PLAN_ICONS, SHOW_FIRST, type HeroFace, type LandingBVariant, type LandingCopy } from "@/config/landing-b";
import { processSteps } from "@/config/process";
import { studio, telHref, whatsappHref } from "@/config/studio";
import type { Project } from "@/lib/content";
import type { Image as ImageData } from "@/lib/content/schema";
import { leadSheetConfigured } from "@/lib/enquiry/sheet";
import { TURNSTILE_SITE_KEY } from "@/lib/env";
import { ENQUIRY_ANCHOR, FACE_SCRIPT } from "@/lib/landing/routes";
import { Gallery, type Slide } from "./Gallery";
import { Icon, type IconName } from "./Icons";
import { PlanChoices } from "./PlanChoices";
import { heroPlanAnchor } from "./plan";
import { StepForm } from "./StepForm";
import { WorkTabs } from "./WorkTabs";

/*
 * Variant B's sections, in the order of the page (LandingPage.tsx): the hero, What are you
 * planning?, the work, how a project runs, the questions and the form, each in the page's language
 * (config/landing-b.ts, landing-b-ms.ts). Built from the site's own parts (the t-* scale, TitlePair,
 * the pill buttons with their ring, RikyuField) on Milky White, its deeper step and Chinese Black. No
 * labels over the headings, no arrows and no underlined links: a heading says what the section is, a
 * button what happens next. Layout that utilities cannot say is in styles/pages/landing-b.css (lpb-*).
 *
 * The section anchors (#work, #how, #questions, #enquiry) are the header's in-page links on a wide
 * screen (lib/landing/routes.ts). Every section carries data-section, for section_view (LandingRuntime).
 */

const toEnquiry = `#${ENQUIRY_ANCHOR}`;
/** One anchor per answer to "What are you planning?", at the top of the enquiry (plan.ts). */
const HERO_PLAN_ANCHORS = leadProjectTypes.map((_, i) => heroPlanAnchor(i));

/** One face of the hero, as the page hands it over. */
export type HeroData = {
  face: HeroFace;
  picture: ImageData;
  /** "A home in Ampang, completed · Design & Construction by ROUANG". */
  caption: string;
  focus: string;
  ridge: number;
};

function Facts({ trust, label }: { trust: string[]; label: string }) {
  return trust.length ? (
    <ul className="lpb-trust t-caption" aria-label={label}>
      {trust.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  ) : null;
}

/**
 * The hero's two buttons, on the first screen: the form, and WhatsApp straight away (counted as
 * whatsapp_click, and as the Ads WhatsApp conversion). The sticky bar on phones waits until they have
 * scrolled away ([data-sticky-after], StickyCta).
 */
function HeroActions({ c, wa, variant }: { c: LandingCopy; wa: string | null; variant: LandingBVariant }) {
  return (
    <div className="lpb-hero-actions" data-sticky-after data-cta-location="hero">
      <ButtonLink href={toEnquiry} variant="light">
        {c.action}
      </ButtonLink>
      {wa ? (
        <ContactLink href={wa} kind="whatsapp" location={`landing_${variant}_hero`} opens={c.whatsapp.opens} className="btn btn-outline">
          <span>{c.whatsapp.action}</span>
          <span className="btn-ring" aria-hidden="true">
            <WhatsAppGlyph className="h-[1.3rem] w-[1.3rem]" />
          </span>
        </ContactLink>
      ) : null}
    </div>
  );
}

/* ——— 1. Hero ——— */

/**
 * The hero, in one or two faces (config/landing-b.ts, hero.faces): a finished home by default,
 * Rembayung for the shop and restaurant ads. Both are in the page, which stays static; the one that
 * does not apply is hidden before the first paint (FACE_SCRIPT, landing-b.css), so nothing swaps on
 * screen. The default face's picture is the page's LCP, loaded at once; the other's loads only if it
 * shows.
 */
export function HeroB({
  heroes,
  trust,
  c,
  wa,
  variant,
}: {
  heroes: HeroData[];
  trust: string[];
  c: LandingCopy;
  wa: string | null;
  variant: LandingBVariant;
}) {
  // Without either picture: the promise as the title, on the green.
  if (!heroes.length) {
    return (
      <RikyuField aria-labelledby="lpb-title" className="lpb-hero lpb-hero-green" data-section="hero">
        <div className="lpb-hero-body page-x">
          <div className="lpb-hero-copy">
            <TitlePair as="h1" size="hero" id="lpb-title" className="lpb-hero-title" lead={c.hero.fallback.lead} follow={c.hero.fallback.follow} followClassName="text-kapur" />
            <p className="lpb-hero-line">{c.hero.fallback.line}</p>
            <HeroActions c={c} wa={wa} variant={variant} />
            <Facts trust={trust} label={c.hero.factsLabel} />
          </div>
        </div>
      </RikyuField>
    );
  }

  const both = heroes.length > 1;
  return (
    <>
      {both ? <FirstPaintScript code={FACE_SCRIPT} /> : null}
      {heroes.map((h, i) => {
        const words = c.hero.faces[h.face];
        // Framed by landing-b.css: edge to edge behind the words on a wide screen, at its focus; a
        // band over the words on a phone, its centre of interest (ridge) in the middle.
        const frame = { "--focus": h.focus, "--ridge": h.ridge, "--ratio": h.picture.width / h.picture.height } as CSSProperties;
        const id = `lpb-title-${h.face}`;
        return (
          <section
            key={h.face}
            data-tone="dark"
            data-section="hero"
            aria-labelledby={id}
            className={`lpb-hero${both ? ` lpb-face lpb-face-${h.face}` : ""}`}
          >
            <div className="lpb-hero-picture" style={frame}>
              <Image
                src={h.picture.src}
                alt={words.alt ?? h.picture.alt}
                width={h.picture.width}
                height={h.picture.height}
                sizes="100vw"
                quality={85}
                {...(i === 0 ? { loading: "eager" as const, fetchPriority: "high" as const } : { loading: "lazy" as const })}
                className="lpb-hero-media"
              />
              <div className="lpb-scrim" aria-hidden="true" />
            </div>
            <div className="lpb-hero-body page-x">
              <div className="lpb-hero-copy">
                {/* The title, then its second part a moment later (landing-b.css, .lpb-did). */}
                <TitlePair
                  as="h1"
                  size="hero"
                  id={id}
                  className="lpb-hero-title"
                  lead={words.lead}
                  follow={<span className="lpb-did">{words.follow}</span>}
                  followClassName="text-kapur"
                />
                {/* What ROUANG is; then, from a tablet up, the promise (on a phone the next sections say it). */}
                <p className="lpb-hero-line">
                  {words.line} <span className="max-md:hidden">{words.more}</span>
                </p>
                <HeroActions c={c} wa={wa} variant={variant} />
                <Facts trust={trust} label={c.hero.factsLabel} />
              </div>
            </div>
            {/* After the words, so it is read after them: at the foot of the picture on a wide screen,
                the hero's last line on a phone. */}
            <p className="lpb-hero-caption t-caption">{h.caption}</p>
          </section>
        );
      })}
    </>
  );
}

/* ——— 2. What are you planning? ——— */

export function PlanB({ c, variant }: { c: LandingCopy; variant: LandingBVariant }) {
  return (
    <section id="plan" data-section="plan" data-tone="light" className="bg-kapur text-ink" aria-labelledby="lpb-plan-title">
      <div className="page-x lpb-plan-y">
        <TitlePair id="lpb-plan-title" className="lpb-head" lead={c.plan.lead} follow={c.plan.follow} />
        <p className="lpb-plan-when lpb-head-line t-meta text-ink-soft">{c.plan.when}</p>
        <PlanChoices
          options={leadProjectTypes}
          labels={c.form.options}
          notes={c.plan.notes}
          icons={PLAN_ICONS}
          kept={c.plan.kept}
          next={c.plan.next}
          explore={c.plan.explore}
          exploreHref="#work"
          labelledBy="lpb-plan-title"
          variant={variant}
        />
      </div>
    </section>
  );
}

/* ——— 3. Work ——— */

/** One project in the work section, as the page hands it over. */
export type WorkPanel = {
  slug: string;
  title: string;
  /** "Completed", "Under construction", "Design proposal", "Opened January 2026". */
  status: string;
  /** Under the name on the tab. */
  note: string;
  /** "Bangi, Selangor · Design & Construction". */
  meta: string;
  lead: string;
  /** On a phone, in place of the lead. */
  tagline: string;
  points: { title: string; body: string; icon: IconName }[];
  slides: Slide[];
  reel: NonNullable<Project["reel"]> | null;
};

function Panel({ p, c }: { p: WorkPanel; c: LandingCopy }) {
  return (
    <>
      <div className="page-x">
        <h3 className="t-headline lpb-panel-title">{p.title}</h3>
        <p className="t-meta lpb-panel-meta mt-3 text-mouse">
          {p.meta} · {p.status}
        </p>
      </div>
      <Gallery slides={p.slides} label={c.work.pictures.replace("{title}", p.title)} words={{ proposal: c.work.proposal, previous: c.work.previous, more: c.work.more }} />
      <div className="page-x lpb-panel-text">
        <div className="page-grid gap-y-8">
          <p className="col-span-12 max-w-[32rem] text-kapur/75 max-md:hidden lg:col-span-5">{p.lead}</p>
          <p className="lpb-panel-tagline col-span-12 text-kapur/75 md:hidden">{p.tagline}</p>
          {/* On a phone, three tiles: an icon and the point; the sentence from a tablet up. */}
          <ul className="lpb-work-points col-span-12 lg:col-span-6 lg:col-start-7">
            {p.points.map((pt) => (
              <li key={pt.title}>
                <Icon name={pt.icon} className="lpb-point-icon" />
                <span>
                  <strong className="font-normal text-kapur">{pt.title}</strong> <span className="text-kapur/70 max-md:hidden">{pt.body}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {/* The project's full film, with its sound, played here on request (nothing loads until then). */}
      {p.reel ? (
        <div className="page-x mt-12 lg:mt-16">
          <Reel
            src={p.reel.src}
            av1={p.reel.av1}
            poster={p.reel.poster}
            width={p.reel.width}
            height={p.reel.height}
            seconds={p.reel.seconds}
            title={p.reel.title}
            words={c.work.film}
          />
        </div>
      ) : null}
    </>
  );
}

export function WorkB({ panels, c }: { panels: WorkPanel[]; c: LandingCopy }) {
  if (!panels.length) return null;
  return (
    <section id="work" data-section="work" data-tone="dark" className="bg-ink text-kapur" aria-labelledby="lpb-work-title">
      <div className="lpb-work-y">
        <div className="page-x">
          <TitlePair id="lpb-work-title" className="lpb-head" lead={c.work.lead} follow={c.work.follow} />
        </div>
        {/* One project at a time, explored here: no link out to the case studies, as the page asks one thing. */}
        <WorkTabs
          label={c.work.tabsLabel}
          tabs={panels.map((p) => ({ id: p.slug, title: p.title, note: p.note }))}
          panels={panels.map((p) => (
            <Panel key={p.slug} p={p} c={c} />
          ))}
          prefer={SHOW_FIRST}
          action={c.work.action}
          actionHref={toEnquiry}
          next={c.work.next}
        />
      </div>
    </section>
  );
}

/* ——— 4. How a project runs, and who runs it ——— */

/** A founder, as the page hands them over: people.ts's name and role, the line, the portrait. */
export type FounderCard = { name: string; role: string; line: string; portrait: (ImageData & { focus: string }) | null };

export function HowB({ founders, c }: { founders: FounderCard[]; c: LandingCopy }) {
  return (
    <section id="how" data-section="how" data-tone="light" className="bg-kapur text-ink" aria-labelledby="lpb-how-title">
      <div className="page-x section-y">
        <div className="page-grid gap-y-5 lg:gap-y-8">
          <div className="col-span-12 lg:col-span-6">
            <TitlePair id="lpb-how-title" className="lpb-head" lead={c.how.lead} follow={c.how.follow} />
          </div>
          {/* The other way, said once, as a condition and quietly: beside the title on a wide screen. */}
          <p className="col-span-12 max-w-[30rem] text-ink-soft max-md:hidden lg:col-span-5 lg:col-start-8 lg:self-end">{c.how.usual}</p>
        </div>
        <ul className="lpb-points" aria-label={c.how.pointsLabel}>
          {c.how.points.map((p) => (
            <li key={p.title}>
              <Icon name={p.icon} className="lpb-point-icon" />
              <h3 className="t-title">{p.title}</h3>
              <p className="mt-2 max-w-[24rem] text-ink-soft max-md:hidden">{p.body}</p>
              <p className="mt-1.5 text-ink-soft md:hidden">{p.short}</p>
            </li>
          ))}
        </ul>
        {/* The company's six steps (config/process.ts, confirmed ones only in production), in small
            print, on the English page (their titles are in English). */}
        {processSteps.length && c.how.sixSteps ? (
          <p className="t-caption mt-8 max-w-[56rem] text-ink-muted lpb-balance max-md:hidden sm:mt-10">
            {c.how.sixSteps}{" "}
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
        {founders.length ? (
          <div className="lpb-founders">
            <h3 className="t-title">{c.how.founders.title}</h3>
            <ul className="lpb-founder-list">
              {founders.map((f) => (
                <li key={f.name}>
                  {f.portrait ? (
                    <div className="lpb-founder-photo">
                      <Image
                        src={f.portrait.src}
                        alt={f.portrait.alt}
                        fill
                        sizes="(min-width: 64rem) 11rem, 40vw"
                        quality={78}
                        className="object-cover"
                        style={{ objectPosition: f.portrait.focus }}
                      />
                    </div>
                  ) : null}
                  <div>
                    <p className="font-medium">{f.name}</p>
                    <p className="t-caption mt-1 text-ink-muted">{f.role}</p>
                    <p className="mt-3 max-w-[24rem] text-ink-soft max-md:hidden">{f.line}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="lpb-how-action mt-12 sm:mt-16" data-cta-location="how">
          <ButtonLink href={toEnquiry} variant="dark">
            {c.action}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

/* ——— 5. Questions, just before the form ——— */

export function QuestionsB({ c }: { c: LandingCopy }) {
  const items = landingLines(c.faq.items);
  if (!items.length) return null;
  return (
    <section id="questions" data-section="questions" data-tone="light" className="bg-kapur text-ink" aria-labelledby="lpb-questions-title">
      <div className="page-x lpb-questions-y">
        <div className="page-grid gap-y-8">
          <div className="col-span-12 lg:col-span-4">
            <h2 id="lpb-questions-title" className="t-headline lpb-head">
              {c.faq.title}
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

/* ——— 6. Enquiry: the page's last section ——— */

function WhatsApp({ href, c, variant, className }: { href: string; c: LandingCopy; variant: LandingBVariant; className: string }) {
  return (
    <div className={className}>
      <p className="t-meta text-ink-soft">{c.enquiry.whatsappLine}</p>
      <ContactLink href={href} kind="whatsapp" location={`landing_${variant}`} opens={c.whatsapp.opens} className="btn btn-outline mt-4">
        <span>{c.whatsapp.action}</span>
        <ButtonRing />
      </ContactLink>
    </div>
  );
}

export function EnquiryB({ c, variant, wa }: { c: LandingCopy; variant: LandingBVariant; wa: string | null }) {
  // The form's own send, by WhatsApp for now (enquiry.sendBy), to the same number.
  const waBase = c.enquiry.sendBy === "whatsapp" ? whatsappHref() : null;
  // Where ROUANG's lead sheet is connected the answers go there too, and the line under the button says so.
  const record = leadSheetConfigured();
  const { privacy, privacyRecorded, ...sendCopy } = c.enquiry.whatsappSend;
  const waSend = waBase
    ? { href: waBase, record, copy: { ...sendCopy, labels: { ...sendCopy.labels }, privacy: record ? privacyRecorded : privacy } }
    : null;
  return (
    <section id={ENQUIRY_ANCHOR} data-section="enquiry" data-tone="light" className="bg-kapur-deep text-ink" aria-labelledby="lpb-enquiry-title">
      {/* Where the answers to "What are you planning?" lead before the page's script has run
          (PlanChoices): the browser jumps here as it would to #enquiry, and the form, once running,
          reads which answer it was from the address (StepForm). */}
      {HERO_PLAN_ANCHORS.map((id) => (
        <span key={id} id={id} aria-hidden="true" className="block h-0" />
      ))}
      <div className="page-x lpb-enquiry-y">
        <div className="page-grid gap-y-8">
          <div className="col-span-12 lg:col-span-5">
            <TitlePair id="lpb-enquiry-title" className="lpb-head" lead={c.enquiry.lead} follow={c.enquiry.follow} followClassName="lpb-follow-deep" />
            <p className="lpb-head-line mt-5 max-w-[30rem] text-ink-soft">
              {c.enquiry.intro} <span className="text-ink">{c.plan.when}</span>
            </p>
            {/* Direct contact, counted as whatsapp_click and never as a lead: beside the form on a wide
                screen, under it on a phone (below). */}
            {wa ? <WhatsApp href={wa} c={c} variant={variant} className="mt-8 max-lg:hidden" /> : null}
          </div>
          {/* While any of the form is on screen the sticky bar and the WhatsApp logo step aside, so
              they never cover a field. */}
          <div data-sticky-hide data-float-hide className="col-span-12 lg:col-span-7 xl:col-span-6 xl:col-start-7">
            <StepForm
              variant={variant}
              lang={c.lang}
              copy={c.questions}
              form={c.form}
              contact={{ phone: studio.contact.phone, tel: telHref(), email: studio.contact.email }}
              turnstileSiteKey={TURNSTILE_SITE_KEY}
              whatsapp={waSend}
            />
            {wa ? <WhatsApp href={wa} c={c} variant={variant} className="lpb-wa-alt mt-8 lg:hidden" /> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
