import type { Metadata } from "next";
import { LandingPage, landingMetadata } from "@/components/landing/b/LandingPage";

export const ensureStatic = "navigation";

/*
 * The paid landing page in Malay (22 Dec 2026), for the Malay ads (components/landing/b/LandingPage.tsx,
 * config/landing-b-ms.ts). The English page is /home-renovation-klang-valley; each links to the other
 * from the header.
 */
export const metadata: Metadata = landingMetadata("ms");

export default async function RenovasiLandingPage() {
  return <LandingPage lang="ms" />;
}
