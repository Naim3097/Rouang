"use client";

import { useSearchParams } from "next/navigation";
import type { MatchedLine } from "@/config/landing-b";

/**
 * The hero's first sector, matched to the ad group in the final URL (?ag=…): the service the ad
 * named (config/landing-b.ts, matched()). The page itself stays static: only this reads the address,
 * in the browser, inside its own Suspense boundary (AdMatchFallback below is what the server renders).
 *
 * Every variant is set in the same grid cell, the others hidden; in the hero's sectors the hidden
 * ones also take no room (landing-b.css), so the icon stays beside the words shown.
 */
export function AdMatch({ copy }: { copy: MatchedLine }) {
  const ag = useSearchParams().get("ag");
  // Only the page's own ad groups: an inherited name (?ag=toString, __proto__) falls back to the default.
  return <Stack copy={copy} shown={ag && Object.prototype.hasOwnProperty.call(copy.byAdGroup, ag) ? ag : null} />;
}

/** What the server renders: the default line, in the same stack, so the swap costs no layout. */
export function AdMatchFallback({ copy }: { copy: MatchedLine }) {
  return <Stack copy={copy} shown={null} />;
}

function Stack({ copy, shown }: { copy: MatchedLine; shown: string | null }) {
  const lines: [string | null, string][] = [[null, copy.default], ...Object.entries(copy.byAdGroup)];
  return (
    <span className="lpb-match">
      {lines.map(([key, text]) => (
        <span key={key ?? "default"} aria-hidden={key === shown ? undefined : true} data-shown={key === shown ? "" : undefined}>
          {text}
        </span>
      ))}
    </span>
  );
}
