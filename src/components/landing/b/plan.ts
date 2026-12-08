/**
 * Variant B's shared state between the hero and the enquiry form, two client components far apart
 * on the page with server-rendered sections between them. The hero's four buttons answer the form's
 * first question: a tap records the answer here, and the form (StepForm), which subscribes, takes it
 * up and opens at its next question. No reload, no URL change, no context provider around the page.
 *
 * `n` counts the taps, so the form acts once per tap, even when the same answer is tapped twice.
 * `started` makes form_start fire once per page view, whichever of the two the visitor begins in.
 * `sent` is set once the server has stored the enquiry: the page then stops asking the visitor to
 * start (the sticky bar and the closing panel step away).
 */

export type Plan = { projectType: string; n: number };

let plan: Plan | null = null;
let started = false;
let sent = false;
const listeners = new Set<() => void>();

export function subscribePlan(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getPlan() {
  return plan;
}

export function getServerPlan() {
  return null;
}

/** The hero's tap: the first answer, handed to the form. */
export function choosePlan(projectType: string) {
  plan = { projectType, n: (plan?.n ?? 0) + 1 };
  for (const l of listeners) l();
}

export function getSent() {
  return sent;
}

/** The enquiry was stored (StepForm's success). */
export function markSent() {
  if (sent) return;
  sent = true;
  for (const l of listeners) l();
}

/** True the first time it is called on this page view: the moment the visitor starts the form. */
export function startOnce() {
  if (started) return false;
  started = true;
  return true;
}

/**
 * Before the page's script has run, the hero's answers are plain links into the form, one fragment
 * per answer (`#plan-0` for the first), so that a tap made then is not lost: the form reads the
 * fragment once it runs (StepForm, heroPlanFromHash()). The anchors sit at the top of the enquiry.
 */
export function heroPlanAnchor(i: number) {
  return `plan-${i}`;
}

/** The answer's index in a `#plan-N` fragment, or -1. */
export function heroPlanFromHash(hash: string) {
  const m = /^#plan-(\d)$/.exec(hash);
  return m ? Number(m[1]) : -1;
}
