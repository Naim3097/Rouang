/**
 * Variant B's shared state between "What are you planning?" (PlanChoices), the work section's tabs
 * and the enquiry form, client components far apart on the page with server-rendered sections
 * between them. The four answers are the form's first question: a tap records the answer here, the
 * form (StepForm), which subscribes, takes it up and opens at its next question, and the work section
 * opens at the project nearest it. No reload, no URL change, no context provider around the page.
 *
 * `glide` says whether the form should also be brought on screen: yes for "Continue my enquiry" (and
 * a tap made before the script ran), no for the tap itself, which only keeps the answer.
 *
 * `n` counts the taps, so the form acts once per tap, even when the same answer is tapped twice.
 * `started` makes enquiry_start fire once per page view, whichever of the two the visitor begins in.
 * `sent` is set once the server has stored the enquiry: the page then stops asking the visitor to
 * start (the sticky bar and the closing panel step away).
 */

export type Plan = { projectType: string; n: number; glide: boolean };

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

/** The first answer, handed to the form; with `glide`, the form brought on screen too. */
export function choosePlan(projectType: string, glide: boolean) {
  plan = { projectType, n: (plan?.n ?? 0) + 1, glide };
  for (const l of listeners) l();
}

export function getSent() {
  return sent;
}

/**
 * The enquiry was stored (StepForm's success), or handed to WhatsApp; `false` when the visitor goes
 * back to change the answers they handed over.
 */
export function markSent(value = true) {
  if (sent === value) return;
  sent = value;
  for (const l of listeners) l();
}

/** True the first time it is called on this page view: the moment the visitor starts the form. */
export function startOnce() {
  if (started) return false;
  started = true;
  return true;
}

/**
 * Before the page's script has run, the four answers are plain links into the form, one fragment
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
