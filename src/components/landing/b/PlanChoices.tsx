"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { trackLanding } from "@/lib/landing/events";
import { ENQUIRY_ANCHOR } from "@/lib/landing/routes";
import { Icon, type IconName } from "./Icons";
import { choosePlan, getPlan, getSent, getServerPlan, heroPlanAnchor, startOnce, subscribePlan } from "./plan";

const subscribeNever = () => () => {};

/**
 * An answer to "What are you planning?": the start of the form (enquiry_start, once) and the form's
 * first answer, handed over to it (plan.ts). With `glide` the form is brought on screen at its next
 * question; without, the answer is only kept. Also from a tap made before the page's script ran,
 * which the form picks up from the address (glide: the browser has already jumped there).
 */
export function answerPlan(value: string, variant: string, glide: boolean) {
  // The enquiry is already sent: nothing to answer, and nothing to count. The thank-you into view.
  if (getSent()) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelector(".lpb-card")?.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
    return;
  }
  if (startOnce()) trackLanding("enquiry_start", { location: `landing_${variant}`, variant, entry: "plan" });
  choosePlan(value, glide);
}

/**
 * The form's first question, straight after the hero (December 2026): five answers, each with an
 * icon and a line on what it covers (on a phone, tiles of the icon and the name, two by two). A tap marks the answer (aria-pressed) and
 * keeps it as the form's first; under the four, in a polite live region, two ways on: the next
 * question now, or the work first, which opens at the project nearest the answer (WorkTabs).
 *
 * Before the page's script has run (or without it) the four are plain links into the form, each to
 * its own fragment (#plan-0 to #plan-4), so a tap still lands there and the form takes it up.
 */
export function PlanChoices({
  options,
  labels = {},
  notes,
  icons,
  kept,
  next,
  explore,
  exploreHref,
  labelledBy,
  variant,
}: {
  options: readonly string[];
  /** How each answer is shown, where it differs from the value the form keeps (the page's language). */
  labels?: Record<string, string>;
  notes: Record<string, string>;
  icons: Record<string, IconName>;
  kept: string;
  next: string;
  explore: string;
  exploreHref: string;
  labelledBy: string;
  variant: string;
}) {
  const enhanced = useSyncExternalStore(subscribeNever, () => true, () => false);
  const plan = useSyncExternalStore(subscribePlan, getPlan, getServerPlan);
  // The answer shown as chosen: the store's (also when chosen again in the form), once one is given.
  const chosen = plan?.projectType ?? null;
  const [asked, setAsked] = useState(false);
  const id = useId();

  const pick = (o: string) => {
    trackLanding("cta_click", { location: "plan", variant });
    answerPlan(o, variant, false);
    setAsked(true);
  };

  return (
    // The sticky bar on phones steps aside while the four answers and their buttons are on screen: they
    // are the way to the form here, and the bar would cover the buttons under them.
    <div data-cta-location="plan" data-sticky-hide className="lpb-plan">
      <div role="group" aria-labelledby={labelledBy} className="lpb-plan-grid">
        {options.map((o, i) =>
          enhanced ? (
            <button key={o} type="button" aria-pressed={chosen === o} aria-describedby={`${id}-${i}`} className="lpb-plan-choice" onClick={() => pick(o)}>
              {icons[o] ? <Icon name={icons[o]} className="lpb-plan-icon" /> : null}
              <span className="lpb-plan-ring" aria-hidden="true" />
              <span className="lpb-plan-name">{labels[o] ?? o}</span>
              <span id={`${id}-${i}`} className="lpb-plan-note">
                {notes[o]}
              </span>
            </button>
          ) : (
            <a key={o} href={`#${heroPlanAnchor(i)}`} className="lpb-plan-choice">
              {icons[o] ? <Icon name={icons[o]} className="lpb-plan-icon" /> : null}
              <span className="lpb-plan-ring" aria-hidden="true" />
              <span className="lpb-plan-name">{labels[o] ?? o}</span>
              <span className="lpb-plan-note">{notes[o]}</span>
            </a>
          ),
        )}
      </div>
      {/* Present from the start (empty), so a screen reader announces what fills it. */}
      <div aria-live="polite" className="lpb-plan-next">
        {asked && chosen ? (
          <>
            <p>
              <span className="font-medium">{labels[chosen] ?? chosen}.</span> <span className="text-ink-soft">{kept}</span>
            </p>
            <div className="lpb-plan-actions">
              <ButtonLink
                href={`#${ENQUIRY_ANCHOR}`}
                variant="dark"
                data-cta-location="plan_next"
                onClick={(e) => {
                  e.preventDefault();
                  answerPlan(chosen, variant, true);
                }}
              >
                {next}
              </ButtonLink>
              <ButtonLink href={exploreHref} variant="outline">
                {explore}
              </ButtonLink>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
