"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { asksFirst, CONSENT_KEY, storedChoice } from "@/lib/analytics";
import { ADS_CONSENT_KEY, adsMeasurementOn } from "@/lib/landing/ads";
import { pixelPageView, startPixel, stopPixel } from "@/lib/pixel";

type Choice = "granted" | "denied" | null;

const CHANGED = "rouang:consent-changed";
// Renamed when the notice came to cover the Meta Pixel, and again for Google Ads (18 Dec 2026), so
// those who saw an earlier one see this too.
const NOTICE_KEY = "rouang-cookie-notice-ads";
const subscribeNever = () => () => {};

/** Whether this browser has had the notice before; from now on it has. */
function noticeSeen() {
  try {
    if (window.localStorage.getItem(NOTICE_KEY)) return true;
    window.localStorage.setItem(NOTICE_KEY, "seen");
  } catch {
    /* storage unavailable: those visitors are asked, not told (asksFirst) */
  }
  return false;
}
// Used when storage is unavailable: the choice then lasts for this page view only.
let memoryChoice: Choice = null;

function readChoice(): Choice {
  try {
    return storedChoice() ?? memoryChoice;
  } catch {
    return memoryChoice;
  }
}

// Ads measurement is its own choice (lib/landing/ads.ts), turned off with analytics or on its own.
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

/** A form on the page has answers that a reload would lose (the landing form marks itself). */
function formInProgress() {
  return !!document.querySelector("[data-form-dirty]");
}

/**
 * The Google tag, written only where analytics is on for the visitor. Consent Mode is declared
 * first, every storage denied by default, then updated to what the visitor allowed, so nothing
 * advertising-related is ever granted by default.
 * - GA4 alone (measurementId): analytics storage only, no Google signals, no ad personalisation.
 * - With the Google Ads lead conversion (adsId, lib/landing/ads.ts): ad storage is granted too, for
 *   conversion measurement only. Ad user data stays denied, so the tag never sends what a visitor typed
 *   (enhanced conversions, hashed emails and phone numbers): the Google Ads account is shared with other
 *   clients and has automatic enhanced conversions on, and the privacy notice promises Google none of it.
 *   Ad personalisation (remarketing) stays denied. The
 *   Ads destination sits in its own group, so the site's GA4 events never reach it; only the lead and
 *   WhatsApp conversions are sent to it, by name (lib/landing/events.ts).
 */
function bootScript(measurementId: string | null, adsId: string | null) {
  return [
    "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;",
    "gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});",
    `gtag('consent','update',{analytics_storage:'granted'${adsId ? ",ad_storage:'granted'" : ""}});`,
    "gtag('js',new Date());",
    measurementId ? `gtag('config','${measurementId}',{allow_google_signals:false,allow_ad_personalization_signals:false});` : "",
    adsId ? `gtag('config','${adsId}',{groups:'ads',allow_ad_personalization_signals:false});` : "",
  ].join("");
}

/**
 * Google Analytics 4, the Meta Pixel (lib/pixel.ts) and, once the agency supplies it, the Google Ads
 * lead conversion. GA4 runs from the first page, with a notice the visitor can answer "OK" or "Turn off", except where they have to
 * be asked first (lib/analytics.ts, asksFirst()). The Pixel and Ads run as GA4 does and one "Turn off"
 * stops all three; where a visitor has to be asked first, Ads runs only once they allow it and the
 * Pixel never loads.
 * GA4 and the Pixel on the live deployment (lib/env.ts), Ads in production only (app/layout.tsx). One property covers the main site and the landing pages. Renders nothing at all when none
 * is configured. The footer's settings button reopens the choice via the `rouang:consent` event.
 *
 * Where the visitor is asked first, with Ads on, the two are separate choices: "Allow" (analytics and
 * ads measurement), "Analytics only", or "No thanks". Someone there who had allowed analytics before Ads
 * was switched on is asked once more, and declining ads measurement leaves their analytics choice as it was.
 *
 * The notice is shown once, until it is answered or the visitor moves on; a question is shown on each
 * page until it is answered. Either waits until the visitor has scrolled a little: at the foot of the first screen it would
 * cover the landing page's main button, on phones and most laptops. Below the desktop width the floating
 * contact buttons stand above it while it is open (--consent-lift, read by ContactButton and StickyCta).
 */
export function Analytics({
  measurementId,
  pixelId = null,
  adsId = null,
}: {
  measurementId: string | null;
  pixelId?: string | null;
  adsId?: string | null;
}) {
  // "unknown" on the server and during hydration, so the banner never flashes for people who chose.
  const choice = useSyncExternalStore<Choice | "unknown">(subscribe, readChoice, () => "unknown");
  const adsChoice = useSyncExternalStore<Choice>(subscribe, readAdsChoice, () => null);
  const [reopened, setReopened] = useState(false);
  // Whether the visitor is asked before anything loads; until that is known, nothing does.
  const asks = useSyncExternalStore(subscribeNever, asksFirst, () => true);
  const pathname = usePathname();
  const [shownOn, setShownOn] = useState<string | null>(null);
  const banner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const check = () => {
      if (window.scrollY < window.innerHeight * 0.3) return;
      window.removeEventListener("scroll", check);
      if (!asksFirst() && noticeSeen()) return;
      setShownOn(pathname);
    };
    const frame = requestAnimationFrame(check);
    window.addEventListener("scroll", check, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", check);
      setShownOn(null);
    };
  }, [adsId, pathname]);

  useEffect(() => {
    const reopen = () => setReopened(true);
    window.addEventListener("rouang:consent", reopen);
    return () => window.removeEventListener("rouang:consent", reopen);
  }, []);

  // Asked again, once, when ads measurement is new to someone who had allowed analytics only.
  const unanswered = choice === null || (!!adsId && asks && choice === "granted" && adsChoice === null);
  const open = (!!measurementId || !!pixelId || !!adsId) && choice !== "unknown" && (reopened || (shownOn === pathname && unanswered));
  // Told, not asked: analytics is already on.
  const notice = !reopened && !asks;
  const allowed = choice === "granted" || (choice === null && !asks);
  const pixel = allowed && !asks ? pixelId : null;

  // Once per page, including pages reached without a full load.
  useEffect(() => {
    if (!pixel) return;
    startPixel(pixel);
    pixelPageView(pixel);
  }, [pixel, pathname]);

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

  if (!measurementId && !pixelId && !adsId) return null;
  // The Ads tag by the same rule as the conversion (lib/landing/ads.ts).
  const ads = adsId && choice !== "unknown" && adsMeasurementOn(choice, adsChoice, asks) ? adsId : null;
  // The question names ads measurement where it is asked for separately.
  const adsQuestion = !!adsId && !(pixelId && !asks);
  const tagId = measurementId ?? ads;

  const decide = (analytics: Exclude<Choice, null>, allowAds: boolean) => {
    const adsNow = !!adsId && analytics === "granted" && allowAds;
    const running = allowed;
    const adsRunning = !!ads;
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
    if (withdrawAll && pixel) stopPixel();
    const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
    // Google's own switch for a property: while true, its tag sends nothing.
    if (measurementId) (window as unknown as Record<string, boolean>)[`ga-disable-${measurementId}`] = analytics === "denied";
    // Ads allowed again on a page that kept its tag through a withdrawal (a form in progress, below).
    if (adsId && adsNow) (window as unknown as Record<string, boolean>)[`ga-disable-${adsId}`] = false;
    // Turned back on where the tag is still on the page from before.
    if (!running && analytics === "granted") gtag?.("consent", "update", { analytics_storage: "granted" });
    if (withdrawAll || (adsRunning && !adsNow)) {
      // Withdrawing: stop collection and clear the cookies it covered (the Ads conversion linker's
      // _gcl*, and GA's _ga* when analytics goes too).
      const adsDenied = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
      gtag?.("consent", "update", withdrawAll ? { analytics_storage: "denied", ...adsDenied } : adsDenied);
      document.cookie.split(";").forEach((c) => {
        const name = c.split("=")[0].trim();
        if (name.startsWith("_gcl") || (withdrawAll && name.startsWith("_ga"))) {
          document.cookie = `${name}=; Max-Age=0; path=/; domain=.${location.hostname.replace(/^www\./, "")}`;
        }
      });
      // With Ads the page reloads without its tag. Analytics alone has stopped already, and a reload
      // would lose what the visitor has typed into a form: while the landing form has answers
      // (StepForm, data-form-dirty) the page stays, with the tag switched off by Google's own switch
      // for it and its consent denied above, and every conversion held back by the stored choice
      // (lib/landing/events.ts); the next page loads without the tag.
      if (adsRunning) {
        if (adsId) (window as unknown as Record<string, boolean>)[`ga-disable-${adsId}`] = true;
        if (!formInProgress()) {
          window.location.reload();
          return;
        }
      }
    }
    if (running && adsNow && !adsRunning && !formInProgress()) {
      // Ads measurement allowed on top of analytics already running: the tag was set up without the
      // Ads destination, so the page reloads to set it up once, with both (on the next page instead,
      // while a form has answers).
      window.location.reload();
      return;
    }
    setReopened(false);
    window.dispatchEvent(new Event(CHANGED));
  };

  return (
    <>
      {allowed && tagId ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${tagId}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {bootScript(measurementId, ads)}
          </Script>
        </>
      ) : null}

      {open && notice ? (
        <div
          ref={banner}
          role="region"
          aria-label="Cookie notice"
          className="fixed bottom-4 left-4 right-4 z-[60] flex flex-wrap items-center gap-x-5 gap-y-2.5 rounded-[1.25rem] bg-ink py-3 pl-5 pr-3 text-kapur shadow-[0_20px_60px_-20px_rgb(0_0_0/0.5)] ring-1 ring-kapur/25 sm:right-auto sm:max-w-[38rem] sm:flex-nowrap"
          data-tone="dark"
        >
          <p className="t-meta text-kapur/85">
            {pixelId
              ? "We use Google and Meta cookies to see which pages people find useful, and to show and measure our ads."
              : "We use Google Analytics cookies to see which pages people find useful. No advertising."}{" "}
            <Link href="/privacy#analytics" className="whitespace-nowrap underline underline-offset-2">Privacy notice</Link>
          </p>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => decide("granted", true)} className="t-meta min-h-11 rounded-full bg-kapur px-5 text-ink">
              OK
            </button>
            <button type="button" onClick={() => decide("denied", false)} className="t-meta min-h-11 rounded-full border border-kapur/40 px-5">
              Turn off
            </button>
          </div>
        </div>
      ) : open ? (
        <div
          ref={banner}
          role="region"
          aria-label="Cookie choice"
          className="fixed bottom-4 left-4 right-4 z-[60] max-w-md rounded-[1.25rem] bg-ink p-5 text-kapur shadow-[0_20px_60px_-20px_rgb(0_0_0/0.5)] ring-1 ring-kapur/25 sm:right-auto"
          data-tone="dark"
        >
          {adsQuestion ? (
            // Where the visitor is asked first: it names the ads measurement they are agreeing to.
            <p className="t-meta text-kapur/85">
              May we use Google cookies to see which pages people find useful, and to measure whether our Google ads lead
              to enquiries? They are not used to personalise ads, and you can change your mind any time.{" "}
              <Link href="/privacy#analytics" className="underline underline-offset-2">Privacy notice</Link>
            </p>
          ) : pixelId && !asks ? (
            // Reopened from the footer: one choice for both.
            <p className="t-meta text-kapur/85">
              Google Analytics shows us which pages people find useful.{" "}
              {adsId
                ? "Google Ads and the Meta Pixel help us measure our ads, and the Pixel helps us show them on Facebook and Instagram."
                : "The Meta Pixel helps us show and measure our ads on Facebook and Instagram."}{" "}
              You can change your mind any time.{" "}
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
              {adsId || (pixelId && !asks) ? "Allow" : "Allow analytics"}
            </button>
            {/* With Ads on, analytics can be allowed without the ads measurement. */}
            {adsQuestion && measurementId ? (
              <button type="button" onClick={() => decide("granted", false)} className="t-meta min-h-11 rounded-full border border-kapur/40 px-5">
                Analytics only
              </button>
            ) : null}
            <button type="button" onClick={() => decide("denied", false)} className="t-meta min-h-11 rounded-full border border-kapur/40 px-5">
              {pixelId && !asks ? "Turn off" : "No thanks"}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}

/** Reopens the choice. The privacy notice calls it by this name. */
export function ConsentSettingsButton({ className = "" }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event("rouang:consent"))}>
      Cookie settings
    </button>
  );
}
