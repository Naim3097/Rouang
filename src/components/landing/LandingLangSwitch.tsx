"use client";

import { useSyncExternalStore } from "react";
import { trackLanding } from "@/lib/landing/events";
import { LANDING_CHROME, LANDING_LANG_PATHS, type LandingLang } from "@/lib/landing/routes";

const subscribeNever = () => () => {};

/**
 * The landing page in its other language, in the header: "BM" on the English page, "EN" on the Malay
 * one. The address keeps its query (the ad group, the campaign tags, the click IDs), so the other page
 * shows the same face and the visit keeps its source. A full page load, so the hero's face is set
 * before it is painted (lib/landing/routes.ts, FACE_SCRIPT).
 */
export function LandingLangSwitch({ lang }: { lang: LandingLang }) {
  const other: LandingLang = lang === "en" ? "ms" : "en";
  const search = useSyncExternalStore(subscribeNever, () => window.location.search, () => "");
  const words = LANDING_CHROME[lang].switchTo;
  return (
    <a
      href={`${LANDING_LANG_PATHS[other]}${search}`}
      hrefLang={other}
      lang={other}
      title={words.label}
      aria-label={words.label}
      onClick={() => trackLanding("lang_switch", { from: lang, to: other })}
      className="link-fade t-meta inline-flex min-h-11 min-w-11 items-center justify-center font-medium"
    >
      {words.short}
    </a>
  );
}
