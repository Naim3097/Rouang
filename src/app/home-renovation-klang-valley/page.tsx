import type { Metadata } from "next";
import { LandingPage, landingMetadata } from "@/components/landing/b/LandingPage";

export const ensureStatic = "navigation";

/*
 * The paid landing page in English (components/landing/b/LandingPage.tsx). The Malay page is
 * /renovasi-klang-valley; each links to the other from the header.
 */
export const metadata: Metadata = landingMetadata("en");

export default async function HomeRenovationLandingPage() {
  return <LandingPage lang="en" />;
}
