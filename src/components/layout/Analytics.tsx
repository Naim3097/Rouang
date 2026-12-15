"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CONSENT_KEY } from "@/lib/analytics";
import { ADS_CONSENT_KEY, GOOGLE_ADS } from "@/lib/landing/ads";

type Choice = "granted" | "denied" | null;

const CHANGED = "rouang:consent-changed";
// Used when storage is unavailable: the choice then lasts for this page view only.
let memoryChoice: Choice = null;

function readChoice(): Choice {
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : memoryChoice;
  } catch {
    return memoryChoice;
  }
}

// Ads measurement is its own consent (lib/landing/ads.ts): an earlier "Allow analytics" does not cover it.
let memoryAds: Choice = null;

function readAdsChoice(): Choice {
  try {
    const v = window.localStorage.getItem(ADS_CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : memoryAds;
  } catch {
    return memoryAds;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

/**
 * The Google tag, written only after the visitor has chosen to allow it. Consent Mode is declared
 * first, every storage denied by default, then updated to what the visitor allowed, so nothing
 * advertising-related is ever granted by default.
 * - GA4 alone (measurementId): analytics storage only, no Google signals, no ad personalisation.
 * - With the Google Ads lead conversion (adsId, lib/landing/ads.ts): ad storage and ad user data are
 *   granted too, for conversion measurement only. Ad personalisation (remarketing) stays denied. The
 *   Ads destination sits in its own group, so the site's GA4 events never reach it; only the lead
 *   conversion is sent to it, by name (lib/landing/events.ts).
 */
function bootScript(measurementId: string | null, adsId: string | null) {
  return [
    "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;",
    "gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});",
    `gtag('consent','update',{analytics_storage:'granted'${adsId ? ",ad_storage:'granted',ad_user_data:'granted'" : ""}});`,
    "gtag('js',new Date());",
    measurementId ? `gtag('config','${measurementId}',{allow_google_signals:false,allow_ad_personalization_signals:false});` : "",
    adsId ? `gtag('config','${adsId}',{groups:'ads',allow_ad_personalization_signals:false});` : "",
  ].join("");
}

/**
 * Google Analytics 4 and, once the agency supplies it, the Google Ads lead conversion: loaded only
 * after the visitor agrees: GA4 on the live deployment (lib/env.ts, ANALYTICS_ID), Ads in production
 * only (app/layout.tsx). One property covers the main site and the landing pages. Renders nothing at all when neither
 * is configured. The footer's settings button reopens the choice via the `rouang:consent` event.
 *
 * With Ads on, the two are separate choices: "Allow" (analytics and ads measurement), "Analytics
 * only", or "No thanks". Someone who had allowed analytics before Ads was switched on is asked once
 * more, and declining ads measurement then leaves their analytics choice as it was.
 *
 * The question waits until the visitor has scrolled a little: at the foot of the first screen it would
 * cover the landing page's main button, on phones and most laptops. Below the desktop width the floating
 * contact buttons stand above it while it is open (--consent-lift, read by ContactButton and StickyCta).
 */
export function Analytics({ measurementId, adsId = null }: { measurementId: string | null; adsId?: string | null }) {
  // "unknown" on the server and during hydration, so the banner never flashes for people who chose.
  const choice = useSyncExternalStore<Choice | "unknown">(subscribe, readChoice, () => "unknown");
  const adsChoice = useSyncExternalStore<Choice>(subscribe, readAdsChoice, () => null);
  const [reopened, setReopened] = useState(false);
  const [due, setDue] = useState(false);
  const banner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const check = () => {
      if (window.scrollY < window.innerHeight * 0.3) return;
      setDue(true);
      window.removeEventListener("scroll", check);
    };
    const frame = requestAnimationFrame(check);
    window.addEventListener("scroll", check, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", check);
    };
  }, []);

  useEffect(() => {
    const reopen = () => setReopened(true);
    window.addEventListener("rouang:consent", reopen);
    return () => window.removeEventListener("rouang:consent", reopen);
  }, []);

  // Asked again, once, when ads measurement is new to someone who had allowed analytics only.
  const unanswered = choice === null || (!!adsId && choice === "granted" && adsChoice === null);
  const open = (!!measurementId || !!adsId) && choice !== "unknown" && (reopened || (due && unanswered));

  useEffect(() => {
    const el = banner.current;
    if (!open || !el) return;
    const root = document.documentElement.style;
    const lift = () => root.setProperty("--consent-lift", `${Math.ceil(window.innerHeight - el.getBoundingClientRect().top)}px`);
    const size = new ResizeObserver(lift);
    size.observe(el);
    return () => {
      size.disconnect();
      root.removeProperty("--consent-lift");
    };
  }, [open]);

  if (!measurementId && !adsId) return null;
  // The Ads tag only with consent given under the wording that names it.
  const ads = adsId && choice === "granted" && adsChoice === "granted" ? adsId : null;
  const tagId = measurementId ?? ads;

  const decide = (analytics: Exclude<Choice, null>, allowAds: boolean) => {
    const adsNow = !!adsId && analytics === "granted" && allowAds;
    const running = choice === "granted";
    const adsRunning = running && !!adsId && adsChoice === "granted";
    memoryChoice = analytics;
    memoryAds = adsId ? (adsNow ? "granted" : "denied") : null;
    try {
      window.localStorage.setItem(CONSENT_KEY, analytics);
      if (memoryAds) window.localStorage.setItem(ADS_CONSENT_KEY, memoryAds);
      else window.localStorage.removeItem(ADS_CONSENT_KEY);
    } catch {
      /* storage unavailable: the choice lasts for this page view only */
    }
    const withdrawAll = running && analytics === "denied";
    if (withdrawAll || (adsRunning && !adsNow)) {
      // Withdrawing consent: stop collection and clear the cookies it covered (the Ads conversion
      // linker's _gcl*, and GA's _ga* when analytics goes too), then reload without them.
      const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
      const adsDenied = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
      gtag?.("consent", "update", withdrawAll ? { analytics_storage: "denied", ...adsDenied } : adsDenied);
      if (withdrawAll && measurementId) (window as unknown as Record<string, boolean>)[`ga-disable-${measurementId}`] = true;
      document.cookie.split(";").forEach((c) => {
        const name = c.split("=")[0].trim();
        if (name.startsWith("_gcl") || (withdrawAll && name.startsWith("_ga"))) {
          document.cookie = `${name}=; Max-Age=0; path=/; domain=.${location.hostname.replace(/^www\./, "")}`;
        }
      });
      window.location.reload();
      return;
    }
    if (running && adsNow && !adsRunning) {
      // Ads measurement allowed on top of analytics already running: the tag was set up without the
      // Ads destination, so the page reloads to set it up once, with both.
      window.location.reload();
      return;
    }
    setReopened(false);
    window.dispatchEvent(new Event(CHANGED));
  };

  return (
    <>
      {choice === "granted" && tagId ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${tagId}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {bootScript(measurementId, ads)}
          </Script>
        </>
      ) : null}

      {open ? (
        <div
          ref={banner}
          role="region"
          aria-label={adsId ? "Cookie choice" : "Analytics choice"}
          className="fixed bottom-4 left-4 right-4 z-[60] max-w-md rounded-[1.25rem] bg-ink p-5 text-kapur shadow-[0_20px_60px_-20px_rgb(0_0_0/0.5)] ring-1 ring-kapur/25 sm:right-auto"
          data-tone="dark"
        >
          {adsId ? (
            // Proposed wording for when the Google Ads conversion is switched on: it has to name the
            // ads measurement the visitor is agreeing to. To be approved by ROUANG with the privacy notice.
            <p className="t-meta text-kapur/85">
              May we use Google cookies to see which pages people find useful, and to measure whether our Google ads lead
              to enquiries? They are not used to personalise ads, and you can change your mind any time.{" "}
              <Link href="/privacy#analytics" className="underline underline-offset-2">Privacy notice</Link>
            </p>
          ) : (
            <p className="t-meta text-kapur/85">
              May we use Google Analytics cookies to see which pages people find useful? No advertising, and you can change
              your mind any time. <Link href="/privacy#analytics" className="underline underline-offset-2">Privacy notice</Link>
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => decide("granted", true)} className="t-meta min-h-11 rounded-full bg-kapur px-5 text-ink">
              {adsId ? "Allow" : "Allow analytics"}
            </button>
            {/* With Ads on, analytics can be allowed without the ads measurement. */}
            {adsId && measurementId ? (
              <button type="button" onClick={() => decide("granted", false)} className="t-meta min-h-11 rounded-full border border-kapur/40 px-5">
                Analytics only
              </button>
            ) : null}
            <button type="button" onClick={() => decide("denied", false)} className="t-meta min-h-11 rounded-full border border-kapur/40 px-5">
              No thanks
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}

/**
 * Reopens the choice. Named for what it covers: "Cookie settings" once the Google Ads measurement can
 * load (which the privacy notice will describe by then), "Analytics settings" until then, as the
 * notice calls it today.
 */
export function ConsentSettingsButton({ className = "" }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event("rouang:consent"))}>
      {GOOGLE_ADS ? "Cookie settings" : "Analytics settings"}
    </button>
  );
}
