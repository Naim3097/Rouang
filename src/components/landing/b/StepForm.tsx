"use client";

import Link from "next/link";
import { Fragment, startTransition, useActionState, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Mark } from "@/components/brand/Brand";
import { ContactLink } from "@/components/layout/ContactLink";
import { leadBudgets, leadProjectTypes, propertyTypes, timelines } from "@/config/enquiry";
import type { QuestionsCopy } from "@/config/landing-b";
import { submitLead, type LeadState } from "@/lib/enquiry/action";
import { attributionField } from "@/lib/landing/attribution";
import { reportAdsLead, trackLanding } from "@/lib/landing/events";
import { ENQUIRY_ANCHOR } from "@/lib/landing/routes";
import { EMPTY, ErrorText, TextField, check, send, validate, type Answers, type Errors, type Field, type LeadContact } from "../LeadFormParts";
import { Turnstile } from "../Turnstile";
import { answerPlan } from "./PlanChoices";
import { getPlan, getSent, getServerPlan, heroPlanFromHash, markSent, startOnce, subscribePlan } from "./plan";

/*
 * The six questions, one per screen, in this order. The answers and their lists are
 * config/enquiry.ts's, their checks LeadFormParts.tsx's (the server's own rules and words), and the
 * form posts to the landing page's server action (submitLead, lib/enquiry/action.ts).
 */
type StepKey = keyof QuestionsCopy;
const STEPS: { key: StepKey; fields: Field[]; options?: readonly string[] }[] = [
  { key: "projectType", fields: ["projectType"], options: leadProjectTypes },
  { key: "budget", fields: ["budget"], options: leadBudgets },
  { key: "timeline", fields: ["timeline"], options: timelines },
  { key: "propertyType", fields: ["propertyType"], options: propertyTypes },
  { key: "location", fields: ["location"] },
  { key: "contact", fields: ["name", "phone", "email", "details"] },
];
const LAST = STEPS.length - 1;

/** How long a tapped answer shows as chosen before the next question slides in. */
const PAUSE_MS = 320;
/** A change of answer this soon after a pointer press came from a tap or a click, not the keyboard. */
const POINTER_MS = 1000;

const initial: LeadState = { status: "idle" };
const subscribeNever = () => () => {};

type Summary = { text: string; contact: boolean };
/** Where focus goes next: the question's legend, the error summary, or the one field of a one-field question. */
type FocusRequest = { target: "step" | "summary" | "field"; glide: boolean; n: number };

/** The answers, in the order the WhatsApp message lists them. */
const MESSAGE_FIELDS: Field[] = ["projectType", "budget", "timeline", "propertyType", "location", "name", "phone", "email", "details"];

/** How the form sends while the enquiry goes by WhatsApp (config/landing-b.ts, enquiryB.sendBy). */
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

/** The message: a greeting, then one line per answer given ("Budget: RM200,000 to RM249,000"). */
function whatsappMessage(answers: Answers, copy: WhatsAppSend["copy"]) {
  const lines = MESSAGE_FIELDS.filter((f) => answers[f].trim()).map((f) => `${copy.labels[f]}: ${answers[f].trim()}`);
  return [copy.greeting, "", ...lines].join("\n");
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

/** The first question from `from` on that is not answered yet; the current one if all are. */
function firstOpen(answers: Answers, from: number, fallback: number) {
  for (let i = from; i <= LAST; i++) {
    if (Object.keys(validate(STEPS[i].fields, answers)).length) return i;
  }
  return fallback;
}

/**
 * Variant B's enquiry: one question per screen, with a progress line ("2 of 6") and Back.
 *
 * - Tapping an answer shows it chosen for a moment, then moves on by itself. From the keyboard the
 *   arrow keys only choose (a radio group); Enter or the Next button moves on, so nothing jumps
 *   ahead of a keyboard or screen reader user.
 * - The written answers (the area, the contact details) move on with Next, or Enter.
 * - Each new question slides in (instantly with reduced motion), and focus moves to its legend,
 *   which says where the visitor is ("Question 2 of 6").
 * - The hero's buttons answer the first question (plan.ts): the form then opens at the next one.
 *   Every other link to the form on the page (the header's, the sticky bar's, the close's) brings
 *   the card into view the same way, with focus on its current question.
 * - A question with one answer to give shows its error under it, with focus on the field; the boxed
 *   summary is kept for the contact details, where there can be several.
 *
 * The send, by WhatsApp for now (December 2026, the client's instruction; `whatsapp` set): the last
 * question's button (or Enter) opens WhatsApp with every answer written into the message, in a new
 * tab (the app, on a phone), once every answer passes the same checks. The button's link points at
 * the number alone and the message is added only as it opens, so the answers (a name, a phone
 * number) never sit in a link that analytics records as an outbound click. Whether the visitor then
 * presses send in WhatsApp the page cannot see: the hand-off itself is reported as generate_lead
 * (method "whatsapp") and as the Ads conversion, once per page view. The card then says the message
 * is ready, with a way to open it again and a way back to the answers.
 *
 * Where ROUANG's lead sheet is connected (`whatsapp.record`; lib/enquiry/sheet.ts), the same press
 * also posts the answers to app/api/lead-sheet in the background, so a visitor who never presses send
 * in WhatsApp is still on record. It holds nothing up and shows nothing: WhatsApp opens whatever
 * happens to it. Where it is not connected, nothing reaches ROUANG until the visitor sends.
 *
 * Otherwise (`whatsapp` null) the server: the action's spam traps, Turnstile and attribution, the
 * offline-safe send (LeadFormParts.tsx, send()), and generate_lead and the Ads conversion reported
 * once, only after the server confirms the enquiry was stored. Without JavaScript the six questions
 * show as one form and post to the server either way.
 */
export function StepForm({
  variant,
  copy,
  contact,
  turnstileSiteKey = null,
  whatsapp = null,
}: {
  variant: string;
  copy: QuestionsCopy;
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
  const requestFocus = (target: FocusRequest["target"], glide = false) => setFocusRequest((r) => ({ target, glide, n: (r?.n ?? 0) + 1 }));
  const handledFocus = useRef(0);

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
  const trackedSteps = useRef(new Set([0]));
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

  // "What are you planning?" answered the first question: keep the answer and open at the next open
  // question, brought on screen only when the visitor asked to go on (plan.glide); a tap alone keeps
  // the answer and moves nothing. Adjusted while rendering, as for any state that follows a changed value.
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

  // An answer tapped before the page's script ran (PlanChoices): the browser has jumped here by
  // its fragment (#plan-N). Taken up as if tapped now (the same events, the form opening at its next
  // question), and the address is left at #enquiry, so a reload does not answer it again.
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

  // The page's other links to the form (#enquiry: the header's button, the sticky bar, the close)
  // land on the current question with focus, as a hero answer does, rather than on the section's
  // heading. Without the script they are ordinary links to the section. Clicks are still counted
  // as cta_click by LandingRuntime. Once the enquiry is sent there is no question to land on: they are
  // ordinary links again, to the section and its thank-you.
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

  // form_step the first time the visitor reaches each question (not again on Back and Next), so a
  // funnel built on it counts visitors. Its `step` is this form's question number: 2 is the budget.
  useEffect(() => {
    if (trackedSteps.current.has(step)) return;
    trackedSteps.current.add(step);
    trackLanding("form_step", { step: step + 1, question: STEPS[step].key, variant });
  }, [step, variant]);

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
      target === "summary" ? summaryRef.current : target === "field" ? document.getElementById(`${uid}-${STEPS[step].fields[0]}`) : legends.current[step];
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

  // By WhatsApp only once the script runs: without it the form posts to the server.
  const byWhatsApp = whatsapp !== null && enhanced;

  /** WhatsApp, with the answers as they stand; in this tab where a new one is refused (some in-app browsers). */
  const openWhatsApp = () => {
    if (!whatsapp) return;
    const url = `${whatsapp.href}?text=${encodeURIComponent(whatsappMessage(answers, whatsapp.copy))}`;
    const opened = window.open(url, "_blank");
    if (opened) opened.opener = null;
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- wa.me, not a page of this site
    else window.location.assign(url);
  };

  if (handedOff && whatsapp && byWhatsApp) {
    const given = MESSAGE_FIELDS.slice(0, 5).map((f) => answers[f]).filter(Boolean);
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
        {given.length ? (
          <p className="t-caption mt-6 text-ink-muted lpb-balance">
            <span className="mb-1 block font-medium text-ink">What you told us</span>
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
        ) : null}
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
          <span className="block">Thank you.</span> Your enquiry is with ROUANG.
        </h3>
        <p className="mt-4 max-w-[34rem] text-ink-soft">
          We&rsquo;ll reply using the details you gave, to arrange a first conversation about your home.
        </p>
        {state.summary ? (
          <p className="t-caption mt-6 text-ink-muted lpb-balance">
            <span className="mb-1 block font-medium text-ink">What you told us</span>
            {/* Each answer kept whole; the lines break between them, after the dot. */}
            {state.summary.split(" · ").map((part, i, all) => (
              <Fragment key={i}>
                <span className="whitespace-nowrap">
                  {part}
                  {i < all.length - 1 ? <span aria-hidden="true"> ·</span> : null}
                </span>
                {i < all.length - 1 ? " " : null}
              </Fragment>
            ))}
          </p>
        ) : null}
      </div>
    );
  }

  const begin = () => {
    if (startOnce()) trackLanding("enquiry_start", { location: `landing_${variant}`, variant, entry: "form" });
  };

  const set = (field: Field) => (value: string) => {
    setAnswers((a) => ({ ...a, [field]: value }));
    if (errors[field] && !check(field, value)) {
      const rest = { ...errors, [field]: undefined };
      setErrors(rest);
      if (summary && !summary.contact && !STEPS[step].fields.some((f) => rest[f])) setSummary(null);
    }
  };

  /** Errors on question `at`: under a one-answer question only, with focus on it; boxed above the contact details. */
  const showErrors = (found: Errors, at = step) => {
    setErrors((e) => ({ ...e, ...found }));
    if (STEPS[at].fields.length === 1) {
      setSummary(null);
      requestFocus("field");
      return;
    }
    setSummary({ text: "Please check the answers marked below.", contact: false });
    requestFocus("summary");
  };

  const goTo = (i: number, how: "next" | "back") => {
    window.clearTimeout(advanceTimer.current);
    setDir(how);
    setStep(i);
    setSummary(null);
    requestFocus("step");
  };

  const onNext = () => {
    const found = validate(STEPS[step].fields, answers);
    if (Object.keys(found).length) return showErrors(found);
    if (attributionRef.current) attributionRef.current.value = attributionField();
    if (step < LAST) goTo(step + 1, "next");
  };

  /** A tapped answer moves on by itself, once it has shown as chosen. */
  const autoAdvance = (from: number) => {
    window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => {
      if (stepRef.current === from && from < LAST) goTo(from + 1, "next");
    }, PAUSE_MS);
  };

  /** Every answer checked, the first question with an error shown (with the script); true if all pass. */
  const allValid = () => {
    for (let i = 0; i <= LAST; i++) {
      const found = validate(STEPS[i].fields, answers);
      if (Object.keys(found).length) {
        if (enhanced && i !== step) {
          setDir("back");
          setStep(i);
        }
        // Without the script every question shows at once, so the summary lists what to fix.
        showErrors(found, enhanced ? i : LAST);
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
      // Enter on a question before the last moves on rather than sending half a form.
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

  const shownFields = enhanced ? STEPS[step].fields : STEPS.flatMap((s) => s.fields);
  const errorLinks = shownFields.filter((f) => errors[f]).map((f) => ({ id: `${uid}-${f}`, message: errors[f] as string }));
  const jump = (id: string) => (e: React.MouseEvent) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.focus();
    el.scrollIntoView({ block: "center" });
  };
  const visible = (i: number) => !enhanced || step === i;
  const progress = `${step + 1} of ${STEPS.length}`;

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
      >
        {enhanced ? (
          <div className="lpb-progress" aria-hidden="true">
            {/* The first answer kept in view from the second question on, beside the count: after a
                tap in the hero and the glide down, it says the tap was taken (Back changes it). */}
            <div className="flex items-baseline justify-between gap-4">
              <p className="t-caption tabular-nums text-ink-muted">{progress}</p>
              {step > 0 && answers.projectType ? <p className="lpb-echo t-caption text-right text-ink-muted">{answers.projectType}</p> : null}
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
                        Call {contact.phone}
                      </ContactLink>
                    </li>
                  ) : null}
                  {contact.email ? (
                    <li>
                      <ContactLink href={`mailto:${contact.email}`} kind="email" location={`landing_${variant}_error`} className="inline-flex min-h-11 items-center font-medium text-ink">
                        Email {contact.email}
                      </ContactLink>
                    </li>
                  ) : null}
                </ul>
              ) : null}
              {errorLinks.length > 1 || (errorLinks.length === 1 && summary.text !== errorLinks[0].message) ? (
                <ul className="mt-2 space-y-1">
                  {errorLinks.map((l) => (
                    <li key={l.id}>
                      <a href={`#${l.id}`} onClick={jump(l.id)} className="font-medium text-ink">
                        {l.message}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </div>

        {STEPS.map((s, i) => {
          const q = copy[s.key];
          const error = s.fields.length === 1 ? errors[s.fields[0]] : undefined;
          const hint = "hint" in q && s.options ? q.hint : undefined;
          const described = [hint ? `${uid}-${s.key}-hint` : null, error && s.options ? `${uid}-${s.key}-error` : null].filter(Boolean).join(" ") || undefined;
          return (
            <fieldset
              key={s.key}
              hidden={!visible(i)}
              className="lpb-step"
              {...(s.options ? { role: "radiogroup", "aria-required": true, "aria-invalid": error ? true : undefined, "aria-describedby": described } : {})}
            >
              <legend
                ref={(el) => {
                  legends.current[i] = el;
                }}
                tabIndex={-1}
                className="lpb-legend outline-none"
              >
                {enhanced ? (
                  <span className="visually-hidden">
                    Question {i + 1} of {STEPS.length}:{" "}
                  </span>
                ) : (
                  <span aria-hidden="true">{i + 1}. </span>
                )}
                {q.legend}
              </legend>
              {hint ? (
                <p id={`${uid}-${s.key}-hint`} className="t-caption -mt-2 mb-5 text-ink-muted">
                  {hint}
                </p>
              ) : null}

              {s.options ? (
                <div className="lpb-options" data-count={s.options.length}>
                  {s.options.map((o, n) => {
                    const field = s.fields[0];
                    return (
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
                              autoAdvance(i);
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
                        <span>{o}</span>
                        <span className="lpb-dot" aria-hidden="true" />
                      </label>
                    );
                  })}
                </div>
              ) : null}
              {error && s.options ? <ErrorText id={`${uid}-${s.key}-error`}>{error}</ErrorText> : null}

              {s.key === "location" ? (
                <TextField
                  uid={uid}
                  name="location"
                  label={copy.location.label}
                  hint={copy.location.hint}
                  value={answers.location}
                  onChange={set("location")}
                  error={errors.location}
                  autoComplete="address-level2"
                  maxLength={120}
                  enterKeyHint="next"
                  autoCapitalize="words"
                  autoCorrect="off"
                  spellCheck={false}
                />
              ) : null}

              {/* The contact details: closer together on a phone, so Send is on the first screen with
                  the fields (360x640 too). */}
              {s.key === "contact" ? (
                <div className="space-y-5 sm:space-y-7">
                  {/* Return on the name moves to the phone number; on the phone number it sends, as
                      the email and anything else are optional. */}
                  <TextField
                    uid={uid}
                    name="name"
                    label="Your name"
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
                    onKeyDown={(e) => {
                      if (e.key !== "Enter" || !enhanced) return;
                      e.preventDefault();
                      document.getElementById(`${uid}-phone`)?.focus();
                    }}
                  />
                  <TextField
                    uid={uid}
                    name="phone"
                    label="Phone or WhatsApp"
                    hint="So we can call or message you back"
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
                  <TextField
                    uid={uid}
                    name="email"
                    label="Email (optional)"
                    type="email"
                    inputMode="email"
                    value={answers.email}
                    onChange={set("email")}
                    error={errors.email}
                    autoComplete="email"
                    maxLength={254}
                    enterKeyHint="send"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                  />
                  <TextField
                    uid={uid}
                    name="details"
                    label="Anything else? (optional)"
                    value={answers.details}
                    onChange={set("details")}
                    error={errors.details}
                    maxLength={3000}
                    multiline
                  />
                  {/* Only on the question that sends, so the widget is never drawn into a hidden box. */}
                  {turnstileSiteKey && !byWhatsApp && visible(LAST) ? <Turnstile siteKey={turnstileSiteKey} resetOn={state.status === "error" ? state : null} /> : null}
                </div>
              ) : null}

            </fieldset>
          );
        })}

        {/* Back and Next, after the question rather than inside it, so on a phone they can sit at the
            card's foot, in one place on every question (landing-b.css), and stay still while the
            next question slides in. A chosen answer moves on by itself, so Next is quiet there; it
            is the way on from the keyboard, and back to an answer already given. */}
        {enhanced && step < LAST ? (
          <div className="lpb-nav lpb-step-nav">
            {step > 0 ? (
              <button type="button" onClick={() => goTo(step - 1, "back")} className="lpb-quiet t-meta">
                Back
              </button>
            ) : (
              <span />
            )}
            {STEPS[step].options ? (
              <button type="button" onClick={onNext} className="lpb-quiet t-meta">
                Next
              </button>
            ) : (
              <button type="button" onClick={onNext} className="btn btn-solid-dark">
                <span>Next</span>
                <span className="btn-ring" aria-hidden="true">
                  <Mark className="h-[1.85rem] w-[1.85rem]" />
                </span>
              </button>
            )}
          </div>
        ) : null}

        {/* The paid design stage, said once more just before sending: a visitor who answered in the
            hero came straight here, past the page's other mentions of it. */}
        <p hidden={!visible(LAST)} className="t-meta text-ink-soft">
          {copy.contact.note}
        </p>

        {/* Always in the form, hidden before the last question: Enter in a written answer then
            submits, and onSubmit turns that into Next until the last question. */}
        <div className="lpb-send lpb-nav" hidden={!visible(LAST)}>
          {enhanced ? (
            <button type="button" onClick={() => goTo(LAST - 1, "back")} className="lpb-quiet t-meta">
              Back
            </button>
          ) : null}
          {/* A submit button either way, so Enter works as it does on the other questions; by
              WhatsApp, onSubmit opens WhatsApp (handOff) rather than posting. */}
          <button type="submit" disabled={pending} aria-disabled={pending} className="btn btn-solid-dark disabled:cursor-wait disabled:opacity-70">
            <span>{byWhatsApp && whatsapp ? whatsapp.copy.action : pending ? "Sending…" : "Send enquiry"}</span>
            <span className="btn-ring" aria-hidden="true">
              <Mark className="h-[1.85rem] w-[1.85rem]" />
            </span>
          </button>
        </div>
        {/* As the privacy notice puts it (config/privacy.ts): not "only to reply", which left out
            the record kept of each enquiry. English, then Malay on its own line. */}
        <p id={`${uid}-privacy`} hidden={!visible(LAST)} className="t-caption text-ink-muted">
          {byWhatsApp && whatsapp ? whatsapp.copy.privacy.en : "We use these details to reply to your enquiry and to keep a record of it."} See our{" "}
          <Link href="/privacy#english" className="font-medium text-ink">
            privacy notice
          </Link>
          .{" "}
          <span lang="ms" className="mt-1 block">
            {byWhatsApp && whatsapp ? whatsapp.copy.privacy.ms : "Kami menggunakan maklumat ini untuk membalas dan merekodkan pertanyaan anda."} Rujuk{" "}
            <Link href="/privacy#bahasa-malaysia" className="font-medium text-ink">
              notis privasi
            </Link>{" "}
            kami.
          </span>
        </p>

        {/* Spam trap: not displayed at all, so neither people, assistive technology nor the
            browser's autofill reach it (a box moved off screen is still rendered, and Chrome fills
            a "company" field there from a saved address, which the server then turns away). Bots
            that fill every input by name still fill it. */}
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
