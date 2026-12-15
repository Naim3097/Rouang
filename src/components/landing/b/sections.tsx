import Image from "next/image";
import { Fragment, Suspense, type CSSProperties } from "react";
import { ContactLink } from "@/components/layout/ContactLink";
import { Reel } from "@/components/projects/Reel";
import { ButtonLink, ButtonRing } from "@/components/ui/Button";
import { RikyuField } from "@/components/ui/RikyuField";
import { TitlePair } from "@/components/ui/Typography";
import { leadProjectTypes } from "@/config/enquiry";
import { landingLines } from "@/config/landing";
import { enquiryB, faqB, heroB, howB, planB, questionsCopy, workB, type LandingBVariant } from "@/config/landing-b";
import { processSteps } from "@/config/process";
import { studio, telHref, whatsappHref } from "@/config/studio";
import type { Project } from "@/lib/content";
import type { Image as ImageData } from "@/lib/content/schema";
import { leadSheetConfigured } from "@/lib/enquiry/sheet";
import { TURNSTILE_SITE_KEY } from "@/lib/env";
import { ENQUIRY_ANCHOR } from "@/lib/landing/routes";
import { AdMatch, AdMatchFallback } from "./AdMatch";
import { Gallery, type Slide } from "./Gallery";
import { Icon, type IconName } from "./Icons";
import { PlanChoices } from "./PlanChoices";
import { heroPlanAnchor } from "./plan";
import { StepForm } from "./StepForm";
import { WorkTabs } from "./WorkTabs";

/*
 * Variant B's sections, in the order of the page (app/home-renovation-klang-valley): the hero
 * (Rembayung), What are you planning?, the work, how a project runs, the questions and the form.
 * Built from the site's own parts (the t-* scale, TitlePair, the pill buttons with their ring,
 * RikyuField) on Milky White, its deeper step and Chinese Black. No labels over the headings, no
 * arrows and no underlined links: a heading says what the section is, a button what happens next.
 * Layout that utilities cannot say is in styles/pages/landing-b.css (lpb-*).
 *
 * The section anchors (#work, #how, #questions, #enquiry) are the header's in-page links on a wide
 * screen (lib/landing/routes.ts).
 */

const toEnquiry = `#${ENQUIRY_ANCHOR}`;
/** One anchor per answer to "What are you planning?", at the top of the enquiry (plan.ts). */
const HERO_PLAN_ANCHORS = leadProjectTypes.map((_, i) => heroPlanAnchor(i));

/** The hero's picture, as the page hands it over. */
export type HeroData = {
  picture: ImageData;
  /** "Rembayung restaurant, Kampung Baru · Interior design by ROUANG". */
  caption: string;
};

function Facts({ trust }: { trust: string[] }) {
  return trust.length ? (
    <ul className="lpb-trust t-caption" aria-label="About ROUANG">
      {trust.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  ) : null;
}

/** Who ROUANG works for, at a glance: an icon and a word each, the first the ad's own service (?ag=). */
function Sectors() {
  return (
    <ul className="lpb-sectors" aria-label="Who we work for">
      {heroB.sectors.map((s) => (
        <li key={s.icon}>
          <Icon name={s.icon} className="lpb-sector-icon" />
          {typeof s.label === "string" ? (
            s.label
          ) : (
            <Suspense fallback={<AdMatchFallback copy={s.label} />}>
              <AdMatch copy={s.label} />
            </Suspense>
          )}
        </li>
      ))}
    </ul>
  );
}

/** The hero's two buttons. The sticky bar on phones waits until they have scrolled away ([data-sticky-after], StickyCta). */
function HeroActions() {
  return (
    <div className="lpb-hero-actions" data-sticky-after data-cta-location="hero">
      <ButtonLink href={toEnquiry} variant="light">
        {heroB.action}
      </ButtonLink>
      <ButtonLink href="#work" variant="outline">
        {heroB.secondary}
      </ButtonLink>
    </div>
  );
}

/* ——— 1. Hero: Rembayung ——— */

export function HeroB({ hero, trust }: { hero: HeroData | null; trust: string[] }) {
  // Without Rembayung (production while it is unpublished): the promise as the title, on the green.
  if (!hero) {
    return (
      <RikyuField aria-labelledby="lpb-title" className="lpb-hero lpb-hero-green">
        <div className="lpb-hero-body page-x">
          <div className="lpb-hero-copy">
            <TitlePair as="h1" size="hero" id="lpb-title" className="lpb-hero-title" lead={heroB.fallback.lead} follow={heroB.fallback.follow} followClassName="text-kapur" />
            <p className="lpb-hero-line">{heroB.line}</p>
            <Sectors />
            <HeroActions />
            <Facts trust={trust} />
          </div>
        </div>
      </RikyuField>
    );
  }

  // The picture is the page's first paint and its LCP: loaded at once and first. Framed by
  // landing-b.css: edge to edge behind the words on a wide screen, its focus keeping the pavilion and
  // its name in frame; a band over the words on a phone, the roof's ridge in the middle (heroB.picture).
  const focus = {
    "--focus": heroB.picture.focus,
    "--ridge": heroB.picture.ridge,
    "--ratio": hero.picture.width / hero.picture.height,
  } as CSSProperties;
  return (
    <section data-tone="dark" aria-labelledby="lpb-title" className="lpb-hero">
      <div className="lpb-hero-picture" style={focus}>
        {/* Sized and placed by landing-b.css rather than filled: on a phone it is set by the roof's ridge. */}
        <Image
          src={hero.picture.src}
          alt={hero.picture.alt}
          width={hero.picture.width}
          height={hero.picture.height}
          sizes="100vw"
          quality={85}
          loading="eager"
          fetchPriority="high"
          className="lpb-hero-media"
        />
        <div className="lpb-scrim" aria-hidden="true" />
      </div>
      <div className="lpb-hero-body page-x">
        <div className="lpb-hero-copy">
          {/* The question, then its answer a moment later (landing-b.css, .lpb-did). */}
          <TitlePair
            as="h1"
            size="hero"
            id="lpb-title"
            className="lpb-hero-title"
            lead={heroB.lead}
            follow={<span className="lpb-did">{heroB.follow}</span>}
            followClassName="text-kapur"
          />
          {/* What ROUANG is; then, from a tablet up, the promise (on a phone the next sections say it). */}
          <p className="lpb-hero-line">
            {heroB.line} <span className="max-md:hidden">{heroB.more}</span>
          </p>
          <Sectors />
          <HeroActions />
          <Facts trust={trust} />
        </div>
      </div>
      {/* After the words, so it is read after them: at the foot of the picture on a wide screen, and
          as the hero's last line on a phone, where the picture fades into the words. */}
      <p className="lpb-hero-caption t-caption">{hero.caption}</p>
    </section>
  );
}

/* ——— 2. What are you planning? ——— */

export function PlanB({ variant }: { variant: LandingBVariant }) {
  return (
    <section id="plan" data-tone="light" className="bg-kapur text-ink" aria-labelledby="lpb-plan-title">
      <div className="page-x lpb-plan-y">
        <TitlePair id="lpb-plan-title" className="lpb-head" lead={planB.lead} follow={planB.follow} />
        <PlanChoices
          options={leadProjectTypes}
          notes={planB.notes}
          icons={planB.icons}
          kept={planB.kept}
          next={planB.next}
          explore={planB.explore}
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

function Panel({ p }: { p: WorkPanel }) {
  return (
    <>
      <div className="page-x">
        <h3 className="t-headline lpb-panel-title">{p.title}</h3>
        <p className="t-meta lpb-panel-meta mt-3 text-mouse">
          {p.meta} · {p.status}
        </p>
      </div>
      <Gallery slides={p.slides} label={`${p.title}: pictures`} />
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
          <Reel src={p.reel.src} av1={p.reel.av1} poster={p.reel.poster} width={p.reel.width} height={p.reel.height} seconds={p.reel.seconds} title={p.reel.title} />
        </div>
      ) : null}
    </>
  );
}

export function WorkB({ panels }: { panels: WorkPanel[] }) {
  if (!panels.length) return null;
  return (
    <section id="work" data-tone="dark" className="bg-ink text-kapur" aria-labelledby="lpb-work-title">
      <div className="lpb-work-y">
        <div className="page-x">
          <TitlePair id="lpb-work-title" className="lpb-head" lead={workB.lead} follow={workB.follow} />
        </div>
        {/* One project at a time, explored here: no link out to the case studies, as the page asks one thing. */}
        <WorkTabs
          label={workB.tabsLabel}
          tabs={panels.map((p) => ({ id: p.slug, title: p.title, note: p.note }))}
          panels={panels.map((p) => (
            <Panel key={p.slug} p={p} />
          ))}
          prefer={planB.showFirst}
          action={workB.action}
          actionHref={toEnquiry}
          next={workB.next}
        />
      </div>
    </section>
  );
}

/* ——— 4. How a project runs, and who runs it ——— */

/** A founder, as the page hands them over: people.ts's name and role, the line, the portrait. */
export type FounderCard = { name: string; role: string; line: string; portrait: (ImageData & { focus: string }) | null };

export function HowB({ founders }: { founders: FounderCard[] }) {
  return (
    <section id="how" data-tone="light" className="bg-kapur text-ink" aria-labelledby="lpb-how-title">
      <div className="page-x section-y">
        <div className="page-grid gap-y-5 lg:gap-y-8">
          <div className="col-span-12 lg:col-span-6">
            <TitlePair id="lpb-how-title" className="lpb-head" lead={howB.lead} follow={howB.follow} />
          </div>
          {/* The other way, said once, as a condition and quietly: the title's lead on a phone, beside
              it on a wide screen. */}
          <p className="col-span-12 max-w-[30rem] text-ink-soft max-md:hidden lg:col-span-5 lg:col-start-8 lg:self-end">{howB.usual}</p>
        </div>
        <ul className="lpb-points" aria-label={howB.pointsLabel}>
          {howB.points.map((p) => (
            <li key={p.title}>
              <Icon name={p.icon} className="lpb-point-icon" />
              <h3 className="t-title">{p.title}</h3>
              <p className="mt-2 max-w-[24rem] text-ink-soft max-md:hidden">{p.body}</p>
              <p className="mt-1.5 text-ink-soft md:hidden">{p.short}</p>
            </li>
          ))}
        </ul>
        {/* The company's six steps (config/process.ts, confirmed ones only in production), in small print. */}
        {processSteps.length ? (
          <p className="t-caption mt-8 max-w-[56rem] text-ink-muted lpb-balance max-md:hidden sm:mt-10">
            {howB.sixSteps}{" "}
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
            <h3 className="t-title">{howB.founders.title}</h3>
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
            {howB.action}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

/* ——— 5. Questions, just before the form ——— */

export function QuestionsB() {
  const items = landingLines(faqB.items);
  if (!items.length) return null;
  return (
    <section id="questions" data-tone="light" className="bg-kapur text-ink" aria-labelledby="lpb-questions-title">
      <div className="page-x lpb-questions-y">
        <div className="page-grid gap-y-8">
          <div className="col-span-12 lg:col-span-4">
            <h2 id="lpb-questions-title" className="t-headline lpb-head">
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

/* ——— 6. Enquiry: the page's last section ——— */

function WhatsApp({ href, variant, className }: { href: string; variant: LandingBVariant; className: string }) {
  return (
    <div className={className}>
      <p className="t-meta text-ink-soft">{enquiryB.whatsapp}</p>
      <ContactLink href={href} kind="whatsapp" location={`landing_${variant}`} className="btn btn-outline mt-4">
        <span>{enquiryB.whatsappAction}</span>
        <ButtonRing />
      </ContactLink>
    </div>
  );
}

export function EnquiryB({ variant }: { variant: LandingBVariant }) {
  const wa = whatsappHref("Hello ROUANG, I'd like to discuss a project.");
  // The form's own send, by WhatsApp for now (enquiryB.sendBy), to the same number.
  const waBase = enquiryB.sendBy === "whatsapp" ? whatsappHref() : null;
  // Where ROUANG's lead sheet is connected the answers go there too, and the line under the button says so.
  const record = leadSheetConfigured();
  const { privacy, privacyRecorded, ...sendCopy } = enquiryB.whatsappSend;
  const waSend = waBase
    ? { href: waBase, record, copy: { ...sendCopy, labels: { ...sendCopy.labels }, privacy: record ? privacyRecorded : privacy } }
    : null;
  return (
    <section id={ENQUIRY_ANCHOR} data-tone="light" className="bg-kapur-deep text-ink" aria-labelledby="lpb-enquiry-title">
      {/* Where the four answers lead before the page's script has run (PlanChoices): the browser
          jumps here as it would to #enquiry, and the form, once running, reads which answer it was
          from the address (StepForm). */}
      {HERO_PLAN_ANCHORS.map((id) => (
        <span key={id} id={id} aria-hidden="true" className="block h-0" />
      ))}
      <div className="page-x lpb-enquiry-y">
        <div className="page-grid gap-y-8">
          <div className="col-span-12 lg:col-span-5">
            <TitlePair id="lpb-enquiry-title" className="lpb-head" lead={enquiryB.lead} follow={enquiryB.follow} followClassName="lpb-follow-deep" />
            <p className="lpb-head-line mt-5 max-w-[30rem] text-ink-soft">{enquiryB.intro}</p>
            {/* Direct contact, counted as whatsapp_click and never as a lead, once the number is
                confirmed: beside the form on a wide screen, under it on a phone (WhatsApp below). */}
            {wa ? <WhatsApp href={wa} variant={variant} className="mt-8 max-lg:hidden" /> : null}
          </div>
          {/* While any of the form is on screen the sticky bar and the WhatsApp logo step aside, so
              they never cover a field; over the section's heading the bar still shows, so a way to the
              form is always on screen. */}
          <div data-sticky-hide data-float-hide className="col-span-12 lg:col-span-7 xl:col-span-6 xl:col-start-7">
            <StepForm
              variant={variant}
              copy={questionsCopy}
              contact={{ phone: studio.contact.phone, tel: telHref(), email: studio.contact.email }}
              turnstileSiteKey={TURNSTILE_SITE_KEY}
              whatsapp={waSend}
            />
            {wa ? <WhatsApp href={wa} variant={variant} className="lpb-wa-alt mt-8 lg:hidden" /> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
