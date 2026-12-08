"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

/** The film in three cuts, so a screen downloads only the one it can show. */
export type FilmSources = {
  /** 1920×1080, for landscape screens with the pixels to show it. */
  wide: string;
  /** 1280×720, for smaller landscape screens. */
  mid: string;
  /** A 9:16 slice from the middle of the frame, for phones held upright. */
  tall: string;
};

/** The share of the hero's pinned scroll that runs the film (180svh of 240svh). Over the rest the last frame holds,
 * then fades to the dark ground (styles/home/hero.css). */
const RUN = 0.75;
/** How long a downloaded film may take to show its first frame before the stills are left in its place. */
const METADATA_MS = 8000;
/** A seek whose frame has not been shown in this long is given up on, so one lost callback never stops the film. */
const SEEK_MS = 1000;

/** The test HomeHero's script makes before first paint: motion allowed, and no Data Saver. */
function filmAllowed() {
  try {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !connection?.saveData;
  } catch {
    return true;
  }
}

/** An upright phone gets the slice from the middle; a landscape screen the cut its pixels can show. */
function pickCut(): keyof FilmSources {
  const w = window.innerWidth;
  const h = window.innerHeight;
  return w / h < 0.62 ? "tall" : w * Math.min(window.devicePixelRatio || 1, 2) > 1400 ? "wide" : "mid";
}

/**
 * The hero's film, run by the scroll rather than the clock: it never plays on its own. Scrolling
 * down through the hero moves it forward, scrolling back moves it back, and it holds when the
 * scrolling stops.
 *
 * The hero is 240svh of scroll taller than the screen while its stage stays pinned (CSS, "Hero"),
 * and this maps how far through that the page is onto the film's frames. It also writes that
 * progress to the hero as --film-p (0-1), which the CSS uses to fade the statement out as the film
 * starts (and, in a browser without scroll-driven animation, the film itself out at the end).
 *
 * How the film keeps up with the scroll without stuttering:
 * - One seek at a time, always to the frame the scroll is on now. The next seek waits until the
 *   last one's frame is on screen (requestVideoFrameCallback; the seeked event where that is
 *   missing), so no seek is ever abandoned half-decoded and every one ends in a frame shown, at
 *   most one a display frame. Nothing eases behind the scroll: the scroll already glides
 *   (SmoothScroll), and the film follows it a frame or two behind at most.
 * - Every target is the middle of a frame, so the frame shown is never in doubt, a seek is made
 *   only when the frame changes, and the film always comes to rest on the frame the scroll
 *   stopped at.
 * - The cuts have every source frame (30 fps), a keyframe every 6 frames and no B-frames
 *   (scripts/media/hero-film.cjs), so a seek decodes at most 5 frames besides its own.
 * - Playing the film natively at the scroll's pace was tried and measured: Chrome shows fewer
 *   frames the faster it plays (it decodes every frame, shown or not), and every change of rate
 *   costs it frames, so at the pace people scroll it stutters more than seeking does.
 *
 * The whole file is downloaded before the film takes over, so every seek is within memory rather
 * than a request; until then (or if it fails) the first and last frames stand in, as stills. A
 * screen that changes shape (a phone turned on its side) gets the cut that fits it, with the
 * stills standing in again while it loads.
 *
 * Only runs when the hero is marked data-film="on": not with reduced motion and not with Data
 * Saver, where the hero is a single still of the finished room instead. The hero's own script marks
 * it before first paint on a full page load; React never runs that script after a navigation within
 * the site, so then the same test is made here, before paint.
 */
export function HeroFilm({ sources, duration, fps }: { sources: FilmSources; duration: number; fps: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  const { wide, mid, tall } = sources;

  useLayoutEffect(() => {
    const hero = ref.current?.closest<HTMLElement>("[data-hero]");
    if (hero && !hero.dataset.film) hero.dataset.film = filmAllowed() ? "on" : "off";
  }, []);

  useEffect(() => {
    const video = ref.current;
    const hero = video?.closest<HTMLElement>("[data-hero]");
    if (!video || !hero || hero.dataset.film !== "on") return;

    const files = { wide, mid, tall };
    const frames = Math.round(duration * fps);
    /** The frame a time falls in. */
    const frameAt = (t: number) => Math.min(frames - 1, Math.max(0, Math.floor(t * fps + 1e-4)));
    // Wait for the frame itself to be shown where the browser can say so; otherwise for the seek to land.
    const presents = "requestVideoFrameCallback" in HTMLVideoElement.prototype;

    let job: AbortController | null = null;
    let cut: keyof FilmSources | null = null; // the cut being loaded or shown
    let url = "";
    let ready = false;
    let target = 0.5 / fps; // where the scroll says the film should be, in seconds: always the middle of a frame
    let landing = false; // a seek whose frame is not on screen yet
    let landTimer = 0;
    let repick = 0;
    let raf = 0;
    // The hero's place in the page and its pinned scroll, read once and again only when a size
    // changes, so scrolling reads nothing from the layout (the scroll position aside).
    let top = 0;
    let run = 0;
    let written = "";

    const land = () => {
      if (!landing) return;
      landing = false;
      window.clearTimeout(landTimer);
      wake();
    };

    const seek = (t: number) => {
      landing = true;
      window.clearTimeout(landTimer);
      landTimer = window.setTimeout(land, SEEK_MS);
      video.currentTime = t;
      if (presents) video.requestVideoFrameCallback(land);
    };

    // At most one seek an animation frame, and none while one is still on its way.
    const tick = () => {
      raf = 0;
      if (!ready || landing) return;
      if (frameAt(video.currentTime) !== frameAt(target)) seek(target);
    };

    const wake = () => {
      if (ready && !landing && !raf) raf = requestAnimationFrame(tick);
    };

    const geometry = () => {
      top = hero.getBoundingClientRect().top + window.scrollY;
      run = hero.offsetHeight - window.innerHeight;
    };

    // On every scroll event while the hero is on screen. It writes to the hero (which restyles it)
    // only when the value has changed.
    const measure = () => {
      const p = run > 0 ? Math.min(1, Math.max(0, (window.scrollY - top) / run)) : 0;
      const value = p.toFixed(4);
      if (value !== written) hero.style.setProperty("--film-p", (written = value));
      target = (Math.min(1, p / RUN) * (frames - 1) + 0.5) / fps;
      wake();
    };

    const load = (next: keyof FilmSources) => {
      job?.abort();
      const { signal } = (job = new AbortController());
      cut = next;
      ready = false;
      landing = false;
      window.clearTimeout(landTimer);
      delete hero.dataset.filmState;
      const once = { once: true, signal };

      fetch(files[next], { signal })
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`${r.status}`))))
        .then(
          (blob) =>
            new Promise<void>((resolve, reject) => {
              if (signal.aborted) return reject(signal.reason);
              // Wait for the first frame, but not for ever: a browser that never gets there leaves the stills in place.
              const timer = window.setTimeout(() => reject(new Error("metadata")), METADATA_MS);
              const settle = (done: () => void) => () => {
                window.clearTimeout(timer);
                done();
              };
              signal.addEventListener("abort", settle(() => reject(signal.reason)), { once: true });
              video.addEventListener("loadedmetadata", settle(resolve), once);
              video.addEventListener("error", settle(() => reject(video.error)), once);
              if (url) URL.revokeObjectURL(url);
              url = URL.createObjectURL(blob);
              video.src = url;
            }),
        )
        .then(async () => {
          // Some mobile browsers draw nothing on a seek until a film has played once. It is muted and
          // still hidden, and stopped at once, so nothing is seen of this.
          try {
            await video.play();
          } catch {
            // Refused (a phone in low-power mode): seeking still works in current browsers.
          }
          video.pause();
          if (signal.aborted) return;
          // Start from wherever the scroll already is, not from the beginning.
          video.currentTime = target;
          await Promise.race([
            new Promise((resolve) => video.addEventListener("seeked", resolve, once)),
            new Promise((resolve) => window.setTimeout(resolve, 600)),
          ]);
          if (signal.aborted) return;
          ready = true;
          hero.dataset.filmState = "ready";
          measure();
        })
        .catch(() => {
          if (!signal.aborted) hero.dataset.filmState = "failed";
        });
    };

    const onResize = () => {
      geometry();
      measure();
      window.clearTimeout(repick);
      repick = window.setTimeout(() => {
        // The wide cut serves every screen. Any other is swapped when the screen no longer suits it:
        // the upright slice on a screen turned on its side, the smaller cut on one that has grown.
        const next = pickCut();
        if (cut !== "wide" && next !== cut) load(next);
      }, 250);
    };

    // The hero's own height can change without the window's (a font arriving above it, a banner).
    const sized = new ResizeObserver(() => {
      geometry();
      measure();
    });

    // The scroll is followed only while the hero is on screen: reading the scroll position makes the
    // browser bring its layout up to date, and further down the page the hero has nothing to do.
    // Leaving, it settles once more where the scroll left it (the end of the film). A quick flick can
    // hand over several crossings at once; the last one is where the hero is now.
    const near = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      measure();
      if (entry.isIntersecting) window.addEventListener("scroll", measure, { passive: true });
      else window.removeEventListener("scroll", measure);
    });

    if (!presents) video.addEventListener("seeked", land);
    load(pickCut());
    geometry();
    measure();
    sized.observe(hero);
    near.observe(hero);
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      job?.abort();
      sized.disconnect();
      near.disconnect();
      window.clearTimeout(repick);
      window.clearTimeout(landTimer);
      cancelAnimationFrame(raf);
      video.removeEventListener("seeked", land);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", onResize);
      delete hero.dataset.filmState;
      hero.style.removeProperty("--film-p");
      video.removeAttribute("src");
      video.load();
      if (url) URL.revokeObjectURL(url);
    };
  }, [wide, mid, tall, duration, fps]);

  return (
    <video
      ref={ref}
      className="home-hero-film"
      muted
      playsInline
      // It has no source until the whole file is in memory, so this asks for nothing early. It must
      // not be "none": Safari and Firefox would then never read the file it is given.
      preload="auto"
      disablePictureInPicture
      disableRemotePlayback
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}
