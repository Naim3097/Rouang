import Link from "next/link";
import { Fragment } from "react";
import { Wordmark } from "@/components/brand/Brand";
import { ConsentSettingsButton } from "@/components/layout/Analytics";
import { legalNav } from "@/config/navigation";
import { studio } from "@/config/studio";
import { ANALYTICS_ID, IS_PRODUCTION, META_PIXEL_ID } from "@/lib/env";
import { GOOGLE_ADS } from "@/lib/landing/ads";

/**
 * The landing pages' compact footer: who the company is, its registrations and the privacy notice.
 * No navigation, so a visitor from an ad keeps to the one thing the page asks. On Chinese Black,
 * as the site footer stands in production.
 */
export function LandingFooter() {
  const year = process.env.BUILD_YEAR;
  const registrations = [
    studio.registrationNo ? `SSM registration no. ${studio.registrationNo}` : null,
    studio.cidbRegistrationNo ? `CIDB registration no. ${studio.cidbRegistrationNo}` : null,
  ].filter((x): x is string => !!x);
  // The choice can be changed wherever a tag can actually load, so the button always does something.
  const consent = ANALYTICS_ID || META_PIXEL_ID || (IS_PRODUCTION && GOOGLE_ADS);

  return (
    <footer data-tone="dark" data-sticky-hide data-float-hide className="lp-footer bg-ink text-kapur">
      <div className="page-x flex flex-col gap-8 py-12 sm:flex-row sm:items-end sm:justify-between sm:py-14">
        <div>
          <Link href="/" className="inline-block" aria-label="ROUANG, home">
            <Wordmark className="h-auto w-[7.5rem]" title="ROUANG" />
          </Link>
          <p className="t-caption mt-4 text-mouse">
            {studio.descriptor}
            <br />
            &copy; {year} {studio.legalName}
          </p>
        </div>
        <div className="t-caption space-y-2 text-mouse sm:text-right">
          {/* Each registration kept whole with its number; the line breaks between them. */}
          {registrations.length ? (
            <p>
              {registrations.map((r, i) => (
                <Fragment key={r}>
                  <span className="whitespace-nowrap">
                    {r}
                    {i < registrations.length - 1 ? <span aria-hidden="true"> ·</span> : null}
                  </span>
                  {i < registrations.length - 1 ? " " : null}
                </Fragment>
              ))}
            </p>
          ) : null}
          <ul className="flex flex-wrap gap-x-6 gap-y-2 sm:justify-end">
            {legalNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors duration-300 hover:text-kapur">
                  {item.label}
                </Link>
              </li>
            ))}
            {consent ? (
              <li>
                <ConsentSettingsButton className="transition-colors duration-300 hover:text-kapur" />
              </li>
            ) : null}
          </ul>
        </div>
      </div>
    </footer>
  );
}
