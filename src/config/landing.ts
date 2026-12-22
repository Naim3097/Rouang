/**
 * The Google Ads landing page's shared facts and rule (the page itself: config/landing-b.ts and, in
 * Malay, config/landing-b-ms.ts; app/home-renovation-klang-valley and app/renovasi-klang-valley). Variant A (/renovation-contractor-klang-valley) was retired on
 * 2 Dec 2026; its words are archived outside the website, in ROUANG/snapshots/landing-ab-2026-12-02.
 *
 * Rule, as for the services' offers: a line that depends on something the company has not
 * confirmed carries `confirmed: false`. It shows only where SHOW_DRAFTS is true (previews), never
 * in production (landingLines() below).
 *
 * The service area. The page exists to answer a Klang Valley search, so it names Kuala Lumpur and
 * Selangor as fact (LANDING_AREAS): ROUANG's main areas, confirmed in studio.ts on 1 Dec 2026 (it
 * also considers projects elsewhere, as the page's areas answer says). In production the page is
 * served only while studio.ts confirms every area named here and the construction capabilities the
 * page describes (landingFactsConfirmed(), checked in the page): until then the route is a 404 that
 * points to the company's direct contacts, whatever the launch check is set to.
 */

import { SHOW_DRAFTS } from "@/lib/env";
import { studio } from "./studio";

export type Line<T> = T & { confirmed: boolean };

/** Only what may be shown here: everything confirmed, and in previews the rest too. */
export function landingLines<T extends { confirmed: boolean }>(lines: T[]): T[] {
  return lines.filter((l) => l.confirmed || SHOW_DRAFTS);
}

/** The places the page states as fact: in the title tag, the description, the eyebrow and the questions. */
export const LANDING_AREAS = ["Kuala Lumpur", "Selangor"] as const;

/** Every area the page names is confirmed in studio.ts. */
export function landingAreasConfirmed() {
  return LANDING_AREAS.every((name) => studio.serviceAreas.some((a) => a.name === name && a.confirmed));
}

/**
 * What the page states as fact is confirmed in studio.ts: its areas, and the renovation, construction
 * and project management it describes (studio.capabilities). Production serves the page only then.
 */
export function landingFactsConfirmed() {
  return landingAreasConfirmed() && studio.capabilities.renovationAndBuild && studio.capabilities.projectManagement;
}
