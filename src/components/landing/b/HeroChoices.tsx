"use client";

import { useId, useSyncExternalStore } from "react";
import { trackLanding } from "@/lib/landing/events";
import { choosePlan, getSent, heroPlanAnchor, startOnce } from "./plan";

const subscribeNever = () => () => {};

/**
 * A hero answer: the hero's call to action (cta_click, location "hero"), the start of the form
 * (form_start, once), and the form's first answer, handed over to it (plan.ts). From a tap here, or
 * from a tap made before the page's script ran, which the form picks up from the address.
 */
export function answerFromHero(value: string, variant: string) {
  // The enquiry is already sent: nothing to answer, and nothing to count. The thank-you into view.
  if (getSent()) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelector(".lpb-card")?.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
    return;
  }
  trackLanding("cta_click", { location: "hero", variant });
  if (startOnce()) trackLanding("form_start", { location: `landing_${variant}`, variant, entry: "hero" });
  choosePlan(value);
}

/**
 * The form's first question, asked in the hero: four large buttons, two by two on a phone. A tap is
 * the visitor's first answer. It is handed to the enquiry form (plan.ts), which opens at its next
 * question with the answer kept, glides there and moves focus to that question.
 *
 * Before the page's script has run (or without it) the four are plain links into the form, each to
 * its own fragment (#plan-0 to #plan-3), so a tap still lands there. Once the script runs the form
 * reads the fragment and takes the answer as if it had been tapped now; without the script the form
 * simply asks the question itself.
 *
 * The sticky bar on phones waits until this block has scrolled away ([data-sticky-after], StickyCta).
 */
export function HeroChoices({
  question,
  options,
  variant,
  tone = "film",
}: {
  question: string;
  options: readonly string[];
  variant: string;
  /** Over the film (a dark scrim) or on the green: the same light buttons either way. */
  tone?: "film" | "green";
}) {
  const enhanced = useSyncExternalStore(subscribeNever, () => true, () => false);
  const id = useId();

  return (
    <div data-sticky-after data-cta-location="hero" className="lpb-start" data-tone-variant={tone}>
      <p id={id} className="t-sub">
        {question}
      </p>
      <div role="group" aria-labelledby={id} className="lpb-start-grid">
        {options.map((o, i) =>
          enhanced ? (
            <button key={o} type="button" className="lpb-start-choice" onClick={() => answerFromHero(o, variant)}>
              {o}
            </button>
          ) : (
            <a key={o} href={`#${heroPlanAnchor(i)}`} className="lpb-start-choice">
              {o}
            </a>
          ),
        )}
      </div>
    </div>
  );
}
