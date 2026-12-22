"use client";

import Link from "next/link";
import { Fragment, startTransition, useActionState, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Mark } from "@/components/brand/Brand";
import { ContactLink } from "@/components/layout/ContactLink";
import { leadBudgets, leadProjectTypes, timelines } from "@/config/enquiry";
import type { FormCopy, LandingLang, QuestionsCopy } from "@/config/landing-b";
import { submitLead, type LeadState } from "@/lib/enquiry/action";
import { forThisDevice } from "@/lib/enquiry/whatsapp";
import { attributionField } from "@/lib/landing/attribution";
import { reportAdsLead, trackLanding } from "@/lib/landing/events";
import { ENQUIRY_ANCHOR } from "@/lib/landing/routes";
import { EMPTY, ErrorText, TextField, check, send, validate, type Answers, type Errors, type Field, type LeadContact } from "../LeadFormParts";
import { Turnstile } from "../Turnstile";
import { answerPlan } from "./PlanChoices";
import { getPlan, getSent, getServerPlan, heroPlanFromHash, markSent, startOnce, subscribePlan } from "./plan";

/*
 * Three screens (22 Dec 2026, from six): what the visitor is planning; the budget and when to start,
 * together; and the area, a name and a phone number. The property type, the email and the notes are
 * no longer asked: the WhatsApp chat that follows takes the rest. The answers and their lists are
 * config/enquiry.ts's, their checks LeadFormParts.tsx's (the server's own rules, in the page's
 * language), and without the script the form posts to the landing page's server action (submitLead,
 * lib/enquiry/action.ts).
 */
type StepKey = keyof QuestionsCopy;
const STEPS: { key: StepKey; fields: Field[] }[] = [
  { key: "projectType", fields: ["projectType"] },
  { key: "budgetTiming", fields: ["budget", "timeline"] },
  { key: "contact", fields: ["location", "name", "phone"] },
];
const LAST = STEPS.length - 1;

/** The answers chosen from a list, and their lists. */
const OPTIONS: Partial<Record<Field, readonly string[]>> = { projectType: leadProjectTypes, budget: leadBudgets, timeline: timelines };

/** How long a tapped answer shows as chosen before the next question slides in. */
const PAUSE_MS = 320;
/** A change of answer this soon after a pointer press came from a tap or a click, not the keyboard. */
const POINTER_MS = 1000;

const initial: LeadState = { status: "idle" };
const subscribeNever = () => () => {};

type Summary = { text: string; contact: boolean };
/** Where focus goes next: the question's legend, the error summary, or a field with an error. */
type FocusRequest = { target: "step" | "summary" | "field"; field?: Field; glide: boolean; n: number };

/** The answers, in the order the WhatsApp message lists them. */
const MESSAGE_FIELDS: Field[] = ["projectType", "budget", "timeline", "location", "name", "phone"];

/** How the form sends while the enquiry goes by WhatsApp (config/landing-b.ts, enquiry.sendBy). */
export type WhatsAppSend = {
  /** wa.me and the studio's number, without a message (config/studio.ts, whatsappHref()). */
  href: string;
  /** The answers also go to ROUANG's lead sheet as WhatsApp opens (lib/enquiry/sheet.ts); `copy.privacy` then says so. */
  record: boolean;
  copy: {
    action: string;
    greeting: string;
    labels: Record<Field, string>;
    privacy: { en: string; ms: string };
    done: { title: string; body: string; again: string; edit: string };
  };
};

function fillCount(template: string, n: number, total: number) {
  return template.replace("{n}", String(n)).replace("{total}", String(total));
}

/** One page view's lead, in the sheet: the id Ads is given where there is one, else one of our own. */
function newLeadId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12).padEnd(10, "0")}`;
}

/**
 * A lead to app/api/lead-sheet, in the background; true once it is recorded. `keepalive` lets it
 * finish where WhatsApp opens in this tab, or over the browser. `startedAt` is when the form was
 * ready: the time taken is measured here, by one clock, as the visitor's and the server's may differ.
 */
async function postLead(lead: Record<string, string>, startedAt: number) {
  try {
    const res = await fetch("/api/lead-sheet", {
      method: "POST",
      headers: { "content-type": "application/json" },
      keepalive: true,
      body: JSON.stringify({ ...lead, elapsed_ms: Date.now() - startedAt }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Variant B's enquiry: one screen at a time, with a progress line ("2 of 3") and Back.
 *
 * - Tapping an answer shows it chosen for a moment, then moves on by itself once the screen's every
 *   list is answered (the budget and the start share a screen). From the keyboard the arrow keys only
 *   choose (a radio group); Enter or Next moves on, so nothing jumps ahead of a keyboard or screen
 *   reader user.
 * - The written answers (the area, the name, the number) move on with Enter, field to field, and send
 *   from the number.
 * - Each new screen slides in (instantly with reduced motion), and focus moves to its legend, which
 *   says where the visitor is ("Question 2 of 3").
 * - "What are you planning?" (PlanChoices) answers the first question: the form then opens at the next.
 *   Every other link to the form on the page brings the card into view the same way.
 * - An error shows under its answer, with focus on it; the boxed summary is kept for what the server
 *   or the network says.
 * - form_step is sent the first time each screen is on screen in front of the visitor, the first too:
 *   not when a tap further up the page moves the form on out of sight.
 *
 * The send, by WhatsApp for now (December 2026, the client's instruction; `whatsapp` set): the last
 * button (or Enter) opens WhatsApp with every answer written into the message, in the page's language,
 * in a new tab (the app, on a phone), once every answer passes the checks. The button's link points at
 * the number alone and the message is added only as it opens, so the answers never sit in a link that
 * analytics records as an outbound click. The hand-off is reported as generate_lead (method
 * "whatsapp") and as the Ads conversion, once per page view.
 *
 * Where ROUANG's lead sheet is connected (`whatsapp.record`), the same press also posts the answers
 * (the stored values, in English) to app/api/lead-sheet in the background, so a visitor who never
 * presses send in WhatsApp is still on record.
 *
 * Otherwise (`whatsapp` null) the server: spam traps, Turnstile and attribution, the offline-safe
 * send (LeadFormParts.tsx, send()), and generate_lead and the Ads conversion once the server confirms.
 * Without JavaScript the three screens show as one form and post to the server either way.
 */
export function StepForm({
  variant,
  lang,
  copy,
  form: words,
  contact,
  turnstileSiteKey = null,
  whatsapp = null,
}: {
  variant: string;
  lang: LandingLang;
  copy: QuestionsCopy;
  form: FormCopy;
  contact: LeadContact;
  turnstileSiteKey?: string | null;
  whatsapp?: WhatsAppSend | null;
}) {
  const [serverState, serverAction, serverPending] = useActionState(submitLead, initial);
  const [sentState, dispatch, sendPending] = useActionState(send, initial);
  const state = sentState !== initial ? sentState : serverState;
  const pending = serverPending || sendPending;
  const enhanced = useSyncExternalStore(subscribeNever, () => true, () => false);
  const sourcePath = useSyncExternalStore(subscribeNever, () => window.location.pathname, () => "");
  const plan = useSyncExternalStore(subscribePlan, getPlan, getServerPlan);

  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"next" | "back" | null>(null);
  const [answers, setAnswers] = useState<Answers>(() => ({ ...EMPTY, ...(state.values as Partial<Answers>) }));
  const [errors, setErrors] = useState<Errors>(() => (state.status === "error" ? ((state.fieldErrors ?? {}) as Errors) : {}));
  const [summary, setSummary] = useState<Summary | null>(() =>
    state.status === "error" && state.message ? { text: state.message, contact: !!state.contact } : null,
  );
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null);
  const requestFocus = (target: FocusRequest["target"], glide = false, field?: Field) =>
    setFocusRequest((r) => ({ target, field, glide, n: (r?.n ?? 0) + 1 }));
  const handledFocus = useRef(0);
  // Whether the card is in front of the visitor (form_step, below).
  const [inView, setInView] = useState(false);

  const uid = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const legends = useRef<(HTMLLegendElement | null)[]>([]);
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const timingRef = useRef<HTMLInputElement>(null);
  const jsRef = useRef<HTMLInputElement>(null);
  const attributionRef = useRef<HTMLInputElement>(null);
  const sending = useRef(false);
  const reported = useRef<LeadState | null>(null);
  const trackedSteps = useRef(new Set<number>());
  const stepRef = useRef(step);
  const pointerAt = useRef(-Infinity);
  const advanceTimer = useRef(0);
  // The WhatsApp hand-off: done (the card says so), its heading, and the id that lets Ads count the
  // conversion once however often WhatsApp is opened.
  const [handedOff, setHandedOff] = useState(false);
  const handedRef = useRef<HTMLHeadingElement>(null);
  const leadKey = useRef<string | null>(null);
  // The lead sheet: this page view's row, and the answers it already has.
  const sheetId = useRef<string | null>(null);
  const recorded = useRef<string | null>(null);

  /** An answer as the visitor reads it: the page's own words for a value from a list. */
  const shown = (value: string) => words.options[value] ?? value;
  const firstOpen = (given: Answers, from: number, fallback: number) => {
    for (let i = from; i <= LAST; i++) {
      if (Object.keys(validate(STEPS[i].fields, given, words.errors)).length) return i;
    }
    return fallback;
  };

  // "What are you planning?" answered the first question: keep the answer and open at the next open
  // question, brought on screen only when the visitor asked to go on (plan.glide); a tap alone keeps
  // the answer and moves nothing on screen. Adjusted while rendering, as for any state that follows a
  // changed value.
  const [seenPlan, setSeenPlan] = useState(plan);
  if (plan !== seenPlan) {
    setSeenPlan(plan);
    if (plan && state.status !== "success") {
      const next = { ...answers, projectType: plan.projectType };
      setAnswers(next);
      setErrors((e) => ({ ...e, projectType: undefined }));
      setSummary(null);
      setDir("next");
      setStep(firstOpen(next, 1, Math.max(step, 1)));
      if (plan.glide) requestFocus("step", true);
    }
  }

  // A new answer from the server: show its errors on the question they belong to.
  const [seen, setSeen] = useState(state);
  if (seen !== state) {
    setSeen(state);
    if (state.status === "error") {
      const fieldErrors = (state.fieldErrors ?? {}) as Errors;
      setErrors(fieldErrors);
      setSummary(state.message ? { text: state.message, contact: !!state.contact } : null);
      const at = STEPS.findIndex((s) => s.fields.some((f) => fieldErrors[f]));
      if (at >= 0) setStep(at);
      requestFocus("summary");
    }
  }

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  useEffect(() => {
    if (timingRef.current) timingRef.current.value = String(Date.now());
    if (jsRef.current) jsRef.current.value = "1";
    if (attributionRef.current) attributionRef.current.value = attributionField();
    return () => window.clearTimeout(advanceTimer.current);
  }, []);

  // The card is in front of the visitor while its top is above the lower third of the screen and its
  // foot below the top.
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "0px 0px -30% 0px" });
    io.observe(card);
    return () => io.disconnect();
  }, [handedOff, state.status]);

  // An answer tapped before the page's script ran (PlanChoices): the browser has jumped here by
  // its fragment (#plan-N). Taken up as if tapped now, and the address is left at #enquiry, so a
  // reload does not answer it again.
  useEffect(() => {
    const take = () => {
      const value = leadProjectTypes[heroPlanFromHash(window.location.hash)];
      if (!value) return;
      const url = `${window.location.pathname}${window.location.search}#${ENQUIRY_ANCHOR}`;
      // At once, so the answer is taken once; and again once Next's router has started (its own
      // effects run after this one), through its replaceState and with no state of our own, so the
      // router adopts the new address rather than restoring the old one.
      window.history.replaceState(window.history.state, "", url);
      window.setTimeout(() => window.history.replaceState(null, "", url), 0);
      answerPlan(value, variant, true);
    };
    take();
    window.addEventListener("hashchange", take);
    return () => window.removeEventListener("hashchange", take);
  }, [variant]);

  // The page's other links to the form (#enquiry: the header's button, the hero's, the sticky bar, the
  // close) land on the current question with focus, rather than on the section's heading. Without the
  // script they are ordinary links to the section. Clicks are still counted as cta_click by
  // LandingRuntime. Once the enquiry is sent they are ordinary links again.
  useEffect(() => {
    let taken: Event | null = null;
    // Before the page's own handlers (a Next Link would scroll to the section), so the browser's jump
    // to the section is cancelled and the card is glided to instead.
    const take = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!(e.target as Element | null)?.closest?.(`a[href="#${ENQUIRY_ANCHOR}"]`)) return;
      if (getSent()) return;
      e.preventDefault();
      taken = e;
      requestFocus("step", true);
    };
    // After them (LandingRuntime still counts the click), and before the window: the site's smooth
    // scrolling (Lenis, components/layout/SmoothScroll.tsx) glides to any in-page link from there,
    // and would take this one to the section's heading.
    const keep = (e: MouseEvent) => {
      if (e === taken) e.stopPropagation();
    };
    document.addEventListener("click", take, true);
    document.addEventListener("click", keep);
    return () => {
      document.removeEventListener("click", take, true);
      document.removeEventListener("click", keep);
    };
  }, []);

  // form_step the first time each screen is in front of the visitor (not again on Back and Next), so a
  // funnel built on it counts visitors who saw it. Its `step` is the screen's number: 1 is "What are
  // you planning?", 2 the budget and start, 3 the contact details.
  useEffect(() => {
    if (!enhanced || !inView || handedOff || state.status === "success" || trackedSteps.current.has(step)) return;
    trackedSteps.current.add(step);
    trackLanding("form_step", { step: step + 1, question: STEPS[step].key, variant });
  }, [enhanced, inView, step, variant, handedOff, state.status]);

  // Reported once per answer from the server (Next can show this page again from its cache, and
  // its effects run again then).
  useEffect(() => {
    if (reported.current === state) return;
    reported.current = state;
    if (state.status === "success") {
      trackLanding("generate_lead", { variant, budget_band: state.budget, project_type: state.projectType });
      reportAdsLead(state.leadId);
      markSent();
      successRef.current?.focus({ preventScroll: true });
      cardRef.current?.scrollIntoView({ block: "start" });
    } else if (state.status === "error") {
      sending.current = false;
      trackLanding("form_error", { location: `landing_${variant}`, variant });
    }
  }, [state, variant]);

  // Focus follows the visitor: to the new question's legend, or to what needs fixing. The card is
  // brought into view when it has moved out of it: glided to from the hero, otherwise at once.
  useEffect(() => {
    if (!focusRequest || focusRequest.n === handledFocus.current) return;
    handledFocus.current = focusRequest.n;
    const card = cardRef.current;
    const target = focusRequest.target;
    const el =
      target === "summary"
        ? summaryRef.current
        : target === "field"
          ? document.getElementById(`${uid}-${focusRequest.field ?? STEPS[step].fields[0]}`)
          : legends.current[step];
    if (!card) return;
    // No question to focus (the thank-you has replaced them): the card itself into view.
    if (!el) {
      card.scrollIntoView({ block: "start" });
      return;
    }
    el.focus({ preventScroll: true });
    if (target !== "step") {
      // The card's top into view (under the header where it shows), so the progress line and the
      // question stay on screen with the error. Not returned: scrollIntoView() now returns a
      // promise, and an effect may return only a cleanup.
      const top = card.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.5) card.scrollIntoView({ block: "start" });
      return;
    }
    const top = card.getBoundingClientRect().top;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (focusRequest.glide) card.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
    else if (top < 0 || top > window.innerHeight * 0.5) card.scrollIntoView({ block: "start" });
  }, [focusRequest, step, uid]);

  // The hand-off panel's heading takes focus once it shows.
  useEffect(() => {
    if (handedOff) handedRef.current?.focus({ preventScroll: true });
  }, [handedOff]);

  // While answers are being given, the cookie notice's "Turn off" does not reload the page
  // (components/layout/Analytics.tsx): it would lose them.
  const dirty = MESSAGE_FIELDS.some((f) => answers[f].trim()) && !handedOff && state.status !== "success";

  // By WhatsApp only once the script runs: without it the form posts to the server.
  const byWhatsApp = whatsapp !== null && enhanced;

  /** The WhatsApp message: a greeting, then one line per answer given ("Bajet: RM200k – RM249k"). */
  const whatsappMessage = (copy: WhatsAppSend["copy"]) => {
    const lines = MESSAGE_FIELDS.filter((f) => answers[f].trim()).map((f) => `${copy.labels[f]}: ${OPTIONS[f] ? shown(answers[f]) : answers[f].trim()}`);
    return [copy.greeting, "", ...lines].join("\n");
  };

  /** WhatsApp, with the answers as they stand; in this tab where a new one is refused (some in-app browsers). */
  const openWhatsApp = () => {
    if (!whatsapp) return;
    const url = forThisDevice(`${whatsapp.href}?text=${encodeURIComponent(whatsappMessage(whatsapp.copy))}`);
    const opened = window.open(url, "_blank");
    if (opened) opened.opener = null;
    else window.location.assign(url);
  };

  const toldUs = (given: string[]) =>
    given.length ? (
      <p className="t-caption mt-6 text-ink-muted lpb-balance">
        <span className="mb-1 block font-medium text-ink">{words.told}</span>
        {/* Each answer kept whole; the lines break between them, after the dot. */}
        {given.map((part, i) => (
          <Fragment key={i}>
            <span className="whitespace-nowrap">
              {part}
              {i < given.length - 1 ? <span aria-hidden="true"> ·</span> : null}
            </span>
            {i < given.length - 1 ? " " : null}
          </Fragment>
        ))}
      </p>
    ) : null;

  if (handedOff && whatsapp && byWhatsApp) {
    const given = (["projectType", "budget", "timeline", "location"] as Field[]).map((f) => answers[f] && shown(answers[f])).filter(Boolean);
    return (
      <div ref={cardRef} className="lpb-card" role="status">
        <Mark className="h-10 w-10 text-ink" />
        <h3 ref={handedRef} tabIndex={-1} className="t-title mt-6 outline-none">
          {whatsapp.copy.done.title}
        </h3>
        <p className="mt-4 max-w-[34rem] text-ink-soft">{whatsapp.copy.done.body}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a
            href={whatsapp.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.preventDefault();
              openWhatsApp();
            }}
            className="btn btn-solid-dark"
          >
            <span>{whatsapp.copy.done.again}</span>
            <span className="btn-ring" aria-hidden="true">
              <Mark className="h-[1.85rem] w-[1.85rem]" />
            </span>
          </a>
          <button
            type="button"
            className="lpb-quiet t-meta"
            onClick={() => {
              markSent(false);
              setHandedOff(false);
              setStep(LAST);
              requestFocus("step");
            }}
          >
            {whatsapp.copy.done.edit}
          </button>
        </div>
        {toldUs(given)}
      </div>
    );
  }

  if (state.status === "success") {
    return (
      <div ref={cardRef} className="lpb-card" role="status">
        <Mark className="h-10 w-10 text-ink" />
        {/* No first name: the first word of a name is often not one (Mohd, Abdul, a family name
            written first). */}
        <h3 ref={successRef} tabIndex={-1} className="t-title mt-6 outline-none">
          <span className="block">{words.thanks.title}</span> {words.thanks.follow}
        </h3>
        <p className="mt-4 max-w-[34rem] text-ink-soft">{words.thanks.body}</p>
        {state.summary ? toldUs(state.summary.split(" · ").filter(Boolean).map(shown)) : null}
      </div>
    );
  }

  const begin = () => {
    if (startOnce()) trackLanding("enquiry_start", { location: `landing_${variant}`, variant, entry: "form" });
  };

  const set = (field: Field) => (value: string) => {
    setAnswers((a) => ({ ...a, [field]: value }));
    if (errors[field] && !check(field, value, words.errors)) {
      setErrors((e) => ({ ...e, [field]: undefined }));
      if (summary && !summary.contact) setSummary(null);
    }
  };

  /** Errors on screen `at`: under each answer, with focus on the first. */
  const showErrors = (found: Errors, at = step) => {
    setErrors((e) => ({ ...e, ...found }));
    setSummary(null);
    const first = STEPS[at].fields.find((f) => found[f]) ?? (Object.keys(found)[0] as Field | undefined);
    requestFocus("field", false, first);
  };

  const goTo = (i: number, how: "next" | "back") => {
    window.clearTimeout(advanceTimer.current);
    setDir(how);
    setStep(i);
    setSummary(null);
    requestFocus("step");
  };

  const onNext = () => {
    const found = validate(STEPS[step].fields, answers, words.errors);
    if (Object.keys(found).length) return showErrors(found);
    if (attributionRef.current) attributionRef.current.value = attributionField();
    if (step < LAST) goTo(step + 1, "next");
  };

  /** A tapped answer moves on by itself, once it has shown as chosen and the screen's every list is answered. */
  const autoAdvance = (from: number, given: Answers) => {
    window.clearTimeout(advanceTimer.current);
    if (STEPS[from].fields.some((f) => OPTIONS[f] && !given[f])) return;
    advanceTimer.current = window.setTimeout(() => {
      if (stepRef.current === from && from < LAST) goTo(from + 1, "next");
    }, PAUSE_MS);
  };

  /** Every answer checked, the first screen with an error shown (with the script); true if all pass. */
  const allValid = () => {
    for (let i = 0; i <= LAST; i++) {
      const found = validate(STEPS[i].fields, answers, words.errors);
      if (Object.keys(found).length) {
        if (enhanced && i !== step) {
          setDir("back");
          setStep(i);
        }
        showErrors(found, i);
        return false;
      }
    }
    return true;
  };

  /** The answers to ROUANG's lead sheet: the same answers once, and changed ones to the same row. */
  const recordLead = (form: HTMLFormElement) => {
    if (!whatsapp?.record) return;
    const given = JSON.stringify(answers);
    if (recorded.current === given) return;
    recorded.current = given;
    sheetId.current ??= leadKey.current && leadKey.current !== "reported" ? leadKey.current : newLeadId();
    const trap = form.elements.namedItem("company_website");
    const lead = {
      ...answers,
      id: sheetId.current,
      variant,
      sourcePath,
      attribution: attributionField(),
      company_website: trap instanceof HTMLInputElement ? trap.value : "",
    };
    void postLead(lead, Number(timingRef.current?.value || 0)).then((ok) => {
      // Not recorded: the same answers may be tried again, if the visitor presses the button again.
      if (!ok && recorded.current === given) recorded.current = null;
    });
  };

  /**
   * The hand-off to WhatsApp, from its button or Enter: only once every answer passes, reported once
   * per page view. WhatsApp opens in the same click or key press, so the browser allows the new tab.
   */
  const handOff = (form: HTMLFormElement) => {
    if (!allValid()) return;
    if (!leadKey.current) {
      // A random id per hand-off, so Ads counts a repeat once; none where the browser has no randomUUID.
      const id = globalThis.crypto?.randomUUID?.() ?? null;
      leadKey.current = id ?? "reported";
      trackLanding("generate_lead", { variant, budget_band: answers.budget, project_type: answers.projectType, method: "whatsapp" });
      reportAdsLead(id);
    }
    recordLead(form);
    openWhatsApp();
    markSent();
    setHandedOff(true);
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    if (sending.current || pending) return e.preventDefault();
    if (enhanced && step < LAST) {
      // Enter on a screen before the last moves on rather than sending half a form.
      e.preventDefault();
      return onNext();
    }
    if (byWhatsApp) {
      e.preventDefault();
      return handOff(e.currentTarget);
    }
    if (!allValid()) return e.preventDefault();
    if (attributionRef.current) attributionRef.current.value = attributionField();
    sending.current = true;
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(() => dispatch(formData));
  };

  const visible = (i: number) => !enhanced || step === i;
  /** Enter in a written answer: on to the next field, or (on the number) send. */
  const onToField = (field: Field) => (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter" || !enhanced) return;
    e.preventDefault();
    document.getElementById(`${uid}-${field}`)?.focus();
  };

  /** One list of answers: a radio group, tapped to choose. `compact`: two to a row on a phone. */
  const choices = (field: Field, i: number, legend: string | null, hint?: string, compact = false) => {
    const options = OPTIONS[field] ?? [];
    const error = errors[field];
    const described = [hint ? `${uid}-${field}-hint` : null, error ? `${uid}-${field}-error` : null].filter(Boolean).join(" ") || undefined;
    const group = (
      <>
        {hint ? (
          <p id={`${uid}-${field}-hint`} className="t-caption -mt-1 mb-3 text-ink-muted">
            {hint}
          </p>
        ) : null}
        <div className="lpb-options" data-field={field} data-count={options.length} data-compact={compact ? "" : undefined}>
          {options.map((o, n) => (
            <label key={o} className="lpb-option" onPointerDown={() => (pointerAt.current = performance.now())}>
              <input
                type="radio"
                id={n === 0 ? `${uid}-${field}` : undefined}
                name={field}
                value={o}
                checked={answers[field] === o}
                onChange={() => set(field)(o)}
                onClick={() => {
                  // A tap or a click moves on; the arrow keys and Space only choose.
                  if (enhanced && performance.now() - pointerAt.current < POINTER_MS) {
                    pointerAt.current = -Infinity;
                    autoAdvance(i, { ...answers, [field]: o });
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && enhanced) {
                    e.preventDefault();
                    onNext();
                  }
                }}
                required
                className="sr-only"
              />
              <span>{shown(o)}</span>
              <span className="lpb-dot" aria-hidden="true" />
            </label>
          ))}
        </div>
        {error ? <ErrorText id={`${uid}-${field}-error`}>{error}</ErrorText> : null}
      </>
    );
    // A screen with one list: the screen's own fieldset is the group. With two: a group of its own each.
    return legend === null ? (
      <div role="radiogroup" aria-labelledby={`${uid}-legend-${i}`} aria-required aria-invalid={error ? true : undefined} aria-describedby={described}>
        {group}
      </div>
    ) : (
      <fieldset key={field} className="lpb-group" role="radiogroup" aria-required aria-invalid={error ? true : undefined} aria-describedby={described}>
        <legend className="lpb-sublegend">{legend}</legend>
        {group}
      </fieldset>
    );
  };

  const progress = fillCount(words.progress, step + 1, STEPS.length);
  const privacy = byWhatsApp && whatsapp ? whatsapp.copy.privacy : words.privacyServer;
  const english = (
    <>
      {privacy.en} {words.seePrivacy.en}{" "}
      <Link href="/privacy#english" className="font-medium text-ink">
        {words.seePrivacy.enLink}
      </Link>
      .
    </>
  );
  const malay = (
    <>
      {privacy.ms} {words.seePrivacy.ms}{" "}
      <Link href="/privacy#bahasa-malaysia" className="font-medium text-ink">
        {words.seePrivacy.msLink}
      </Link>{" "}
      {words.seePrivacy.msAfter}.
    </>
  );

  return (
    <div ref={cardRef} className="lpb-card">
      <form
        action={serverAction}
        noValidate
        onSubmit={onSubmit}
        onChange={begin}
        aria-describedby={`${uid}-privacy`}
        className="lpb-form"
        data-dir={dir ?? undefined}
        data-step={enhanced ? step : undefined}
        data-form-dirty={dirty ? "" : undefined}
      >
        {enhanced ? (
          <div className="lpb-progress" aria-hidden="true">
            {/* The first answer kept in view from the second screen on, beside the count: after a tap
                further up and the glide down, it says the tap was taken (Back changes it). */}
            <div className="flex items-baseline justify-between gap-4">
              <p className="t-caption tabular-nums text-ink-muted">{progress}</p>
              {step > 0 && answers.projectType ? <p className="lpb-echo t-caption text-right text-ink-muted">{shown(answers.projectType)}</p> : null}
            </div>
            <div className="lpb-progress-track">
              <span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
            </div>
          </div>
        ) : null}

        <div ref={summaryRef} tabIndex={-1} role={summary ? "alert" : undefined} className="outline-none empty:hidden">
          {summary ? (
            <div className="t-meta rounded-[2px] border border-ink/60 px-4 py-3">
              <p>{summary.text}</p>
              {summary.contact && (contact.tel || contact.email) ? (
                <ul className="mt-1 flex flex-wrap gap-x-6">
                  {contact.tel ? (
                    <li>
                      <ContactLink href={contact.tel} kind="phone" location={`landing_${variant}_error`} className="inline-flex min-h-11 items-center font-medium text-ink">
                        {words.call} {contact.phone}
                      </ContactLink>
                    </li>
                  ) : null}
                  {contact.email ? (
                    <li>
                      <ContactLink href={`mailto:${contact.email}`} kind="email" location={`landing_${variant}_error`} className="inline-flex min-h-11 items-center font-medium text-ink">
                        {words.email} {contact.email}
                      </ContactLink>
                    </li>
                  ) : null}
                </ul>
              ) : null}
            </div>
          ) : null}
        </div>

        {STEPS.map((s, i) => {
          const several = s.fields.filter((f) => OPTIONS[f]).length > 1;
          return (
            <fieldset key={s.key} hidden={!visible(i)} className="lpb-step" data-several={several ? "" : undefined}>
              <legend
                id={`${uid}-legend-${i}`}
                ref={(el) => {
                  legends.current[i] = el;
                }}
                tabIndex={-1}
                className={`lpb-legend outline-none${several && enhanced ? " visually-hidden" : ""}`}
              >
                {enhanced ? <span className="visually-hidden">{fillCount(words.question, i + 1, STEPS.length)}</span> : <span aria-hidden="true">{i + 1}. </span>}
                {copy[s.key].legend}
              </legend>

              {s.key === "projectType" ? choices("projectType", i, null) : null}

              {s.key === "budgetTiming" ? (
                <div className="lpb-groups">
                  {choices("budget", i, copy.budgetTiming.budget, copy.budgetTiming.budgetHint, true)}
                  {choices("timeline", i, copy.budgetTiming.timeline, undefined, true)}
                </div>
              ) : null}

              {/* The area, a name and a number: closer together on a phone, so Send is on the first
                  screen with the fields. Return moves on, field to field; on the number it sends. */}
              {s.key === "contact" ? (
                <div className="space-y-5 sm:space-y-7">
                  <TextField
                    uid={uid}
                    name="location"
                    label={copy.contact.location}
                    hint={copy.contact.locationHint}
                    value={answers.location}
                    onChange={set("location")}
                    error={errors.location}
                    autoComplete="address-level2"
                    maxLength={120}
                    required
                    enterKeyHint="next"
                    autoCapitalize="words"
                    autoCorrect="off"
                    spellCheck={false}
                    onKeyDown={onToField("name")}
                  />
                  <TextField
                    uid={uid}
                    name="name"
                    label={copy.contact.name}
                    value={answers.name}
                    onChange={set("name")}
                    error={errors.name}
                    autoComplete="name"
                    maxLength={120}
                    required
                    enterKeyHint="next"
                    autoCapitalize="words"
                    autoCorrect="off"
                    spellCheck={false}
                    onKeyDown={onToField("phone")}
                  />
                  <TextField
                    uid={uid}
                    name="phone"
                    label={copy.contact.phone}
                    hint={copy.contact.phoneHint}
                    type="tel"
                    inputMode="tel"
                    value={answers.phone}
                    onChange={set("phone")}
                    error={errors.phone}
                    autoComplete="tel"
                    maxLength={24}
                    required
                    enterKeyHint="send"
                  />
                  {/* Only on the screen that sends, so the widget is never drawn into a hidden box. */}
                  {turnstileSiteKey && !byWhatsApp && visible(LAST) ? <Turnstile siteKey={turnstileSiteKey} resetOn={state.status === "error" ? state : null} /> : null}
                </div>
              ) : null}
            </fieldset>
          );
        })}

        {/* Back and Next, after the question rather than inside it, so on a phone they can sit at the
            card's foot, in one place on every screen (landing-b.css). A chosen answer moves on by
            itself, so Next is quiet there; it is the way on from the keyboard. */}
        {enhanced && step < LAST ? (
          <div className="lpb-nav lpb-step-nav">
            {step > 0 ? (
              <button type="button" onClick={() => goTo(step - 1, "back")} className="lpb-quiet t-meta">
                {words.back}
              </button>
            ) : (
              <span />
            )}
            <button type="button" onClick={onNext} className="lpb-quiet t-meta">
              {words.next}
            </button>
          </div>
        ) : null}

        {/* The paid design stage, said once, as what the visitor gets, just before sending. */}
        <p hidden={!visible(LAST)} className="t-meta text-ink-soft">
          {copy.contact.note}
        </p>

        {/* Always in the form, hidden before the last screen: Enter in a written answer then submits,
            and onSubmit turns that into Next until the last screen. */}
        <div className="lpb-send lpb-nav" hidden={!visible(LAST)}>
          {enhanced ? (
            <button type="button" onClick={() => goTo(LAST - 1, "back")} className="lpb-quiet t-meta">
              {words.back}
            </button>
          ) : null}
          {/* A submit button either way, so Enter works; by WhatsApp, onSubmit opens WhatsApp (handOff). */}
          <button type="submit" disabled={pending} aria-disabled={pending} className="btn btn-solid-dark disabled:cursor-wait disabled:opacity-70">
            <span>{byWhatsApp && whatsapp ? whatsapp.copy.action : pending ? words.sending : words.send}</span>
            <span className="btn-ring" aria-hidden="true">
              <Mark className="h-[1.85rem] w-[1.85rem]" />
            </span>
          </button>
        </div>
        {/* As the privacy notice puts it (config/privacy.ts), in both languages, the page's own first. */}
        <p id={`${uid}-privacy`} hidden={!visible(LAST)} className="t-caption text-ink-muted">
          {lang === "ms" ? (
            <>
              <span>{malay}</span>
              <span lang="en" className="mt-1 block">
                {english}
              </span>
            </>
          ) : (
            <>
              {english}{" "}
              <span lang="ms" className="mt-1 block">
                {malay}
              </span>
            </>
          )}
        </p>

        {/* Spam trap: not displayed at all, so neither people, assistive technology nor the browser's
            autofill reach it. Bots that fill every input by name still fill it. */}
        <div hidden aria-hidden="true">
          <label>
            Company website
            <input type="text" name="company_website" tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>
        {/* No value props on the stamped fields: React would reset them on the next render. */}
        <input ref={timingRef} type="hidden" name="started_at" />
        <input ref={jsRef} type="hidden" name="js" />
        <input ref={attributionRef} type="hidden" name="attribution" />
        <input type="hidden" name="variant" value={variant} />
        <input type="hidden" name="sourcePath" value={sourcePath} />
      </form>
    </div>
  );
}
