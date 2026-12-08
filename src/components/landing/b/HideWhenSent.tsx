"use client";

import { useSyncExternalStore } from "react";
import { getSent, subscribePlan } from "./plan";

/**
 * What asks the visitor to start the enquiry (the closing panel): shown until the enquiry is sent,
 * then gone, so the page does not ask again after the thank-you (plan.ts).
 */
export function HideWhenSent({ children }: { children: React.ReactNode }) {
  const sent = useSyncExternalStore(subscribePlan, getSent, () => false);
  return sent ? null : children;
}
