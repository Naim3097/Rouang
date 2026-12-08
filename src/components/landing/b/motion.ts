/**
 * Whether variant B may play footage: the hero film (HeroFilm) and the work strip's loops (Gallery).
 * Browser only. With reduced motion, or with Data Saver on, the stills stay and no film downloads.
 */

const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * A phone held upright: where the hero shows the film's upright cut (its <picture> source and
 * HeroFilm), as landing-b.css frames it. A tablet, held either way, has the wide cut.
 */
export const PHONE_UPRIGHT = "(orientation: portrait) and (max-width: 47.99rem)";

/** Data Saver (the Save-Data hint), where the browser exposes it. */
export function saveData() {
  try {
    return !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  } catch {
    return false;
  }
}

/** Motion allowed and no Data Saver. */
export function filmAllowed() {
  try {
    return !window.matchMedia(REDUCED).matches && !saveData();
  } catch {
    return false;
  }
}
