"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { getPlan, getServerPlan, subscribePlan } from "./plan";

type Tab = { id: string; title: string; note: string };

/**
 * The work section's projects, one at a time (December 2026). Every panel is in the page from the
 * start, the others hidden, so switching is instant; a hidden panel's pictures load only once it is
 * shown (next/image loads lazily, and nothing hidden is on screen), and its loops play only while on
 * screen.
 *
 * Nothing asks the visitor to scroll back up to change project:
 * - The row of tabs is held at the top of the screen while any project is in view (landing-b.css),
 *   under the header where it shows. Choosing a tab while reading further down brings the new
 *   project's top just under the row, with a short glide (at once with reduced motion).
 * - Each project ends with its two ways on: to the form, and to the next project, which opens at
 *   its top. After the last comes the first again.
 * - An answer to "What are you planning?" (plan.ts) opens the section at the project nearest it,
 *   without moving the page.
 *
 * The WAI-ARIA tabs pattern: the arrow keys (and Home and End) move between the tabs and select as
 * they go; Tab leaves the row for the open panel. "Next" moves focus to the new project's tab.
 */
export function WorkTabs({
  label,
  tabs,
  panels,
  prefer,
  action,
  actionHref,
  next,
}: {
  label: string;
  tabs: Tab[];
  panels: ReactNode[];
  /** The project to open at after each answer to "What are you planning?": answer → tab id. */
  prefer: Record<string, string>;
  action: string;
  actionHref: string;
  /** "Next", before the next project's name. */
  next: string;
}) {
  const [active, setActive] = useState(0);
  const [bring, setBring] = useState<{ n: number; always: boolean } | null>(null);
  const handled = useRef(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const rowRef = useRef<HTMLDivElement>(null);
  const panelsRef = useRef<HTMLDivElement>(null);

  // An answer to "What are you planning?": open at the nearest project. Adjusted while rendering, as
  // for any state that follows a changed value; the page does not move.
  const plan = useSyncExternalStore(subscribePlan, getPlan, getServerPlan);
  const [seenPlan, setSeenPlan] = useState(plan);
  if (plan !== seenPlan) {
    setSeenPlan(plan);
    const i = plan ? tabs.findIndex((t) => t.id === prefer[plan.projectType]) : -1;
    if (i >= 0 && !plan?.glide) setActive(i);
  }

  const select = (i: number, always = false) => {
    setActive(i);
    setBring((b) => ({ n: (b?.n ?? 0) + 1, always }));
  };

  // Once the new project is shown: its top under the row when the visitor is below it (always after
  // "Next", which sits at the foot of the last one), and its tab scrolled into the row's view on a
  // narrow screen, where the row scrolls sideways.
  useEffect(() => {
    if (!bring || bring.n === handled.current) return;
    handled.current = bring.n;
    const row = rowRef.current;
    const tab = buttons.current[active];
    if (row && tab && row.scrollWidth > row.clientWidth) {
      row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
    }
    const top = panelsRef.current?.getBoundingClientRect().top;
    const bar = row?.parentElement?.getBoundingClientRect();
    if (top === undefined || !bar || (!bring.always && top >= bar.bottom)) return;
    // The page moves up to the new project, and moving up brings the header back on a phone (it is
    // always there on a wide screen): the project's top goes under the row as it will stick then,
    // flush under the header. The panel has its own space above its title.
    const header = document.querySelector("[data-site-header]")?.getBoundingClientRect().height ?? 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: window.scrollY + top - header - bar.height, behavior: reduced ? "auto" : "smooth" });
  }, [bring, active]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = tabs.length - 1;
    const to = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    select(to);
    buttons.current[to]?.focus({ preventScroll: true });
  };

  const many = tabs.length > 1;

  return (
    <div className="lpb-work-tabs">
      {many ? (
        <div className="lpb-tabs-bar">
          <div ref={rowRef} className="lpb-tabs-row page-x">
            <div role="tablist" aria-label={label} className="lpb-tabs" style={{ ["--tabs" as string]: tabs.length }}>
              {tabs.map((t, i) => (
                <button
                  key={t.id}
                  ref={(el) => {
                    buttons.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`lpb-tab-${t.id}`}
                  aria-controls={`lpb-panel-${t.id}`}
                  aria-selected={i === active}
                  tabIndex={i === active ? 0 : -1}
                  onClick={() => select(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className="lpb-tab"
                >
                  <span className="lpb-tab-title">{t.title}</span>
                  <span className="lpb-tab-note">{t.note}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
      <div ref={panelsRef}>
        {panels.map((panel, i) => {
          const after = tabs[(i + 1) % tabs.length];
          return (
            <div
              key={tabs[i].id}
              role={many ? "tabpanel" : undefined}
              id={`lpb-panel-${tabs[i].id}`}
              aria-labelledby={many ? `lpb-tab-${tabs[i].id}` : undefined}
              hidden={i !== active}
              className="lpb-panel"
            >
              {panel}
              <div className="lpb-panel-end page-x">
                <ButtonLink href={actionHref} variant="light" data-cta-location={`work_${tabs[i].id}`}>
                  {action}
                </ButtonLink>
                {many ? (
                  <button
                    type="button"
                    className="lpb-next"
                    onClick={() => {
                      const to = (i + 1) % tabs.length;
                      select(to, true);
                      buttons.current[to]?.focus({ preventScroll: true });
                    }}
                  >
                    <span className="lpb-next-label">{next}</span>
                    <span className="lpb-next-title">{after.title}</span>
                    <span className="lpb-next-note">{after.note}</span>
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
