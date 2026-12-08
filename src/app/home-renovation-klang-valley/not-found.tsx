import type { Metadata } from "next";
import { ContactLink } from "@/components/layout/ContactLink";
import { ButtonLink } from "@/components/ui/Button";
import { studio, telHref } from "@/config/studio";
import { ENQUIRY_ANCHOR } from "@/lib/landing/routes";

export const metadata: Metadata = { title: { absolute: "Page not available · ROUANG" }, robots: { index: false } };

/**
 * Production, while the page's facts are not yet confirmed in studio.ts (page.tsx): a 404, so a
 * campaign cannot run to it, but anyone who arrives can still reach the company. The landing
 * header's "Discuss your project" button leads here (#enquiry), as it would to the form.
 */
export default function LandingNotFound() {
  const tel = telHref();
  const email = studio.contact.email;
  return (
    <section id={ENQUIRY_ANCHOR} data-tone="light" className="bg-kapur text-ink" aria-labelledby="lpb-unavailable-title">
      <div className="page-x pb-[var(--section-space)] pt-[calc(var(--header-h)+3rem)] sm:pt-[calc(var(--header-h)+5rem)]">
        <p className="t-label text-ink-muted">Error 404</p>
        <h1 id="lpb-unavailable-title" className="t-headline mt-6 max-w-[18ch]">
          This page isn&rsquo;t available.
        </h1>
        <p className="mt-6 max-w-[34rem] text-ink-soft">To talk about renovating your home, contact ROUANG directly.</p>
        {tel || email ? (
          <ul className="t-meta mt-6 flex flex-wrap gap-x-8">
            {tel ? (
              <li>
                <ContactLink href={tel} kind="phone" location="landing_unavailable" className="inline-flex min-h-11 items-center underline underline-offset-2">
                  Call {studio.contact.phone}
                </ContactLink>
              </li>
            ) : null}
            {email ? (
              <li>
                <ContactLink href={`mailto:${email}`} kind="email" location="landing_unavailable" className="inline-flex min-h-11 items-center underline underline-offset-2">
                  Email {email}
                </ContactLink>
              </li>
            ) : null}
          </ul>
        ) : null}
        <div className="mt-8">
          <ButtonLink href="/contact" variant="dark">
            Go to the contact page
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
