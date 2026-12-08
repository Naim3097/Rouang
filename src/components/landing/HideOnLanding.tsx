"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isLandingPath } from "@/lib/landing/routes";

/**
 * The site's own footer and mobile action bar, everywhere but the paid landing pages, which bring a
 * compact footer (`replacement`, so it stands where the site footer would, outside <main>) and a
 * sticky call to action of their own. Used in the root layout only, so the app is not restructured
 * into route groups. The pathname is known while a page is prerendered, so a landing page's markup
 * never shows the site footer; its tree still travels in the page's data (the RSC payload), so a
 * client-side navigation can swap the two, and nothing in it may be secret.
 */
export function HideOnLanding({ children, replacement = null }: { children: ReactNode; replacement?: ReactNode }) {
  const pathname = usePathname();
  return isLandingPath(pathname) ? replacement : children;
}
