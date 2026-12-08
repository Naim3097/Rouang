"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { trackLanding } from "@/lib/landing/events";
import { ENQUIRY_ANCHOR } from "@/lib/landing/routes";

/**
 * A safety net for the paid page: if anything on it fails while rendering, the visitor gets a way
 * to try again and a way to reach the company, inside the page's own header and footer, rather than
 * the framework's "This page couldn't load". (A failed send does not land here: StepForm keeps the
 * answers and says what to do.) The header's button leads here (#enquiry).
 */
export default function LandingError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
    trackLanding("form_error", { location: "landing_page_error" });
  }, [error]);

  return (
    <section id={ENQUIRY_ANCHOR} data-tone="light" className="bg-kapur text-ink" aria-labelledby="lpb-error-title">
      <div className="page-x pb-[var(--section-space)] pt-[calc(var(--header-h)+3rem)] sm:pt-[calc(var(--header-h)+5rem)]">
        <h1 id="lpb-error-title" className="t-headline max-w-[18ch]">
          Something went wrong on this page.
        </h1>
        <p className="mt-6 max-w-[34rem] text-ink-soft">
          Please try again. If you were sending an enquiry, it may not have reached us: the contact page has our phone number and email.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button type="button" variant="dark" onClick={() => retry()}>
            Try again
          </Button>
          <ButtonLink href="/contact" variant="outline">
            Contact ROUANG
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
