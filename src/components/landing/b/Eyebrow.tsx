"use client";

import { useSearchParams } from "next/navigation";

export type EyebrowCopy = { default: string; byAdGroup: Record<string, string> };

/**
 * The hero's eyebrow, matched to the ad group in the final URL (?ag=…). The page itself stays
 * static: only this line reads the address, in the browser, inside its own Suspense boundary
 * (EyebrowFallback below is what the server renders).
 *
 * Nothing moves when the line changes: every variant is set in the same grid cell, the others
 * hidden, so the line always takes the height of the longest one (two lines on a narrow phone) and
 * the visible one sits at the foot of that space, against the headline.
 */
export function Eyebrow({ copy }: { copy: EyebrowCopy }) {
  const ag = useSearchParams().get("ag");
  // Only the page's own ad groups: an inherited name (?ag=toString, __proto__) falls back to the default.
  return <EyebrowStack copy={copy} shown={ag && Object.prototype.hasOwnProperty.call(copy.byAdGroup, ag) ? ag : null} />;
}

/** What the server renders: the default line, in the same stack, so the swap costs no layout. */
export function EyebrowFallback({ copy }: { copy: EyebrowCopy }) {
  return <EyebrowStack copy={copy} shown={null} />;
}

function EyebrowStack({ copy, shown }: { copy: EyebrowCopy; shown: string | null }) {
  const lines: [string | null, string][] = [[null, copy.default], ...Object.entries(copy.byAdGroup)];
  return (
    <span className="lpb-eyebrow">
      {lines.map(([key, text]) => (
        <span key={key ?? "default"} aria-hidden={key === shown ? undefined : true} data-shown={key === shown ? "" : undefined}>
          {text}
        </span>
      ))}
    </span>
  );
}
