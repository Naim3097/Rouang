import type { ReactNode } from "react";

/*
 * The landing page's icons (December 2026, the client's brief: key points said at a glance on a
 * phone). Line drawings on a 24-unit square in the weight of the site's own marks (1.5, rounded),
 * in the current colour, so they take the section's ink or Milky White. Always beside words that
 * say the same thing, so they are hidden from screen readers. Drawn here rather than taken from an
 * icon library, so the set stays small and of one hand.
 */
const PATHS = {
  // Sectors and project types.
  home: (
    <>
      <path d="M3.5 11 12 4l8.5 7" />
      <path d="M5.75 9.5V20h12.5V9.5" />
      <path d="M10 20v-5.5h4V20" />
    </>
  ),
  interior: (
    <>
      <path d="M5.5 11.5V8A1.5 1.5 0 0 1 7 6.5h10A1.5 1.5 0 0 1 18.5 8v3.5" />
      <path d="M3.5 13a1.5 1.5 0 0 1 3 0v1.5h11V13a1.5 1.5 0 0 1 3 0v4.5h-17z" />
      <path d="M5.5 17.5v2M18.5 17.5v2" />
    </>
  ),
  plan: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="1" />
      <path d="M3.5 11.5h7v8" />
      <path d="M14 4.5v5h6.5" />
      <path d="M14 13.5v6" />
    </>
  ),
  store: (
    <>
      <path d="M4.5 9.5 6 4.5h12l1.5 5" />
      <path d="M4.5 9.5a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0" />
      <path d="M5.5 11.5V20h13v-8.5" />
      <path d="M10 20v-4.5h4V20" />
    </>
  ),
  dining: (
    <>
      <path d="M7.5 3.5v5.25a2 2 0 0 0 4 0V3.5" />
      <path d="M9.5 3.5v5M9.5 10.75v9.75" />
      <path d="M16.5 20.5V3.5c-1.9 1.1-2.75 3.25-2.75 6.25V13h2.75" />
    </>
  ),
  talk: (
    <>
      <path d="M4.5 6A1.5 1.5 0 0 1 6 4.5h12A1.5 1.5 0 0 1 19.5 6v8.5A1.5 1.5 0 0 1 18 16h-7l-4.5 3.5V16H6a1.5 1.5 0 0 1-1.5-1.5z" />
      <path d="M9 10.25h.01M12 10.25h.01M15 10.25h.01" strokeWidth={2} />
    </>
  ),
  // What stands out in a project.
  arch: (
    <>
      <path d="M6.5 20v-9a5.5 5.5 0 0 1 11 0v9" />
      <path d="M9.5 20v-8.5a2.5 2.5 0 0 1 5 0V20" />
      <path d="M4 20h16" />
    </>
  ),
  marble: (
    <>
      <rect x="4.5" y="4.5" width="15" height="15" rx="1" />
      <path d="M4.5 13c3-1 4-4 7.5-4.5s4 2 7.5 1" />
      <path d="M9 19.5c1-2.5 3.5-3.5 6-3" />
    </>
  ),
  hanger: (
    <>
      <path d="M10 6.5a2 2 0 1 1 2 2v1.25" />
      <path d="m12 9.75-8.1 5.9a.9.9 0 0 0 .53 1.6h15.14a.9.9 0 0 0 .53-1.6z" />
    </>
  ),
  glassBlock: (
    <>
      <rect x="5" y="4" width="14" height="16" rx="1" />
      <path d="M5 9.33h14M5 14.67h14M9.67 4v16M14.33 4v16" />
    </>
  ),
  extension: (
    <>
      <path d="M3.5 11.5 9.5 6l6 5.5" />
      <path d="M5 10.2V20h9v-9.8" />
      <path d="M14 13.5h6.5V20" />
      <path d="M3 20h18" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="3.75" />
      <path d="M12 3.5v1.75M12 18.75v1.75M3.5 12h1.75M18.75 12h1.75M6 6l1.25 1.25M16.75 16.75 18 18M6 18l1.25-1.25M16.75 7.25 18 6" />
    </>
  ),
  picture: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="1" />
      <circle cx="9" cy="10" r="1.75" />
      <path d="m3.5 17 5-4.5 3.5 3 3-2.5 5.5 4.5" />
    </>
  ),
  timber: (
    <>
      <rect x="4" y="4.5" width="16" height="15" rx="1" />
      <path d="M4 9.5h16M4 14.5h16M10 4.5v5M15 9.5v5M8 14.5v5" />
    </>
  ),
  screens: (
    <>
      <path d="M3.5 20.5h17" />
      <path d="M5 6.5h6M5 6.5v14M7 6.5v14M9 6.5v14M11 6.5v14" />
      <path d="M14 10.5h5.5M14 10.5v10M16.75 10.5v10M19.5 10.5v10" />
    </>
  ),
  batik: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="1" />
      <path d="M12 6.5 17.5 12 12 17.5 6.5 12z" />
      <path d="m12 10 2 2-2 2-2-2z" />
    </>
  ),
  pendant: (
    <>
      <path d="M12 3.5V8" />
      <path d="M5.5 14.5a6.5 6.5 0 0 1 13 0z" />
      <path d="M10.5 17a1.5 1.5 0 0 0 3 0" />
    </>
  ),
  // How a project runs.
  design: (
    <>
      <path d="M5 19 6 14.5 15.75 4.75a2.12 2.12 0 0 1 3 3L9 17.5z" />
      <path d="m14 6.5 3.5 3.5" />
      <path d="M4.5 20.5h15" />
    </>
  ),
  quotation: (
    <>
      <path d="M6.5 3.5H14l4 4v13H6.5z" />
      <path d="M14 3.5v4h4" />
      <path d="M9.5 12h5M9.5 15.5h5" />
    </>
  ),
  keys: (
    <>
      <circle cx="8" cy="15.5" r="3.75" />
      <path d="m10.75 12.75 8.75-8.75" />
      <path d="m16.5 7 2.5 2.5" />
      <path d="m14.25 9.25 2 2" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {PATHS[name]}
    </svg>
  );
}
