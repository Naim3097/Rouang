"use client";

import { useEffect, useRef, useState } from "react";
import { filmAllowed, PHONE_UPRIGHT } from "./motion";

const REDUCED = "(prefers-reduced-motion: reduce)";

/** Once the page has loaded and the browser is idle, so the film never competes with the first paint. */
function afterLoad(run: () => void) {
  let idle = 0;
  let timer = 0;
  const go = () => {
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (ric) idle = ric(run, { timeout: 2000 });
    else timer = window.setTimeout(run, 200);
  };
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
  return () => {
    window.removeEventListener("load", go);
    const cic = (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
    if (idle && cic) cic(idle);
    window.clearTimeout(timer);
  };
}

/**
 * Variant B's hero film: ROUANG's own footage of the Ampang house (content/projects/ampang.md,
 * `film`), silent and looping behind the hero's words.
 *
 * The page paints the film's first frame as a still (the hero's <picture>, the page's LCP image);
 * this component only adds the moving film on top of it, after the page has loaded, and fades it in
 * once it is actually playing, so the change is seamless. The upright cut plays on a phone held
 * upright and the wide cut everywhere else (PHONE_UPRIGHT), swapped if the screen turns. It plays only while the hero is
 * on screen, never with reduced motion or Data Saver (the still stays), and has a pause control
 * whenever it plays (WCAG 2.2.2), set at the end of the caption line, which is rendered here too.
 */
export function HeroFilm({
  narrow,
  wide,
  caption,
}: {
  narrow: string;
  wide: string;
  /** "Ampang · Interior design by ROUANG": what the film shows and ROUANG's part in it. */
  caption: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [shown, setShown] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  // The cut in use, kept across the effect's re-runs: Next keeps a page the visitor has left alive but
  // hidden and runs its effects again when Back reveals it, and the film already playing must not be
  // hidden and reset then as if a new cut had been chosen.
  const cut = useRef<string | null>(null);

  // Choose the cut once the page has loaded, and again if the screen turns or the visitor's
  // settings change: reduced motion switched on stops the film where it is and removes it.
  useEffect(() => {
    const portrait = window.matchMedia(PHONE_UPRIGHT);
    const reduced = window.matchMedia(REDUCED);
    let ready = false;
    const pick = () => {
      if (!ready) return;
      const next = filmAllowed() ? (portrait.matches ? narrow : wide) : null;
      if (next === cut.current) return;
      cut.current = next;
      // A new cut starts hidden over its own still, and fades in once it plays.
      setShown(false);
      setPlaying(false);
      setSrc(next);
    };
    const cancel = afterLoad(() => {
      ready = true;
      pick();
    });
    portrait.addEventListener("change", pick);
    reduced.addEventListener("change", pick);
    return () => {
      cancel();
      portrait.removeEventListener("change", pick);
      reduced.removeEventListener("change", pick);
    };
  }, [narrow, wide]);

  // Plays only while the hero is on screen (and the visitor has not paused it).
  useEffect(() => {
    const video = ref.current;
    if (!video || !src) return;
    video.muted = true;
    video.defaultMuted = true;
    if (userPaused) {
      video.pause();
      return;
    }
    const hero = video.closest("section") ?? video;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => undefined);
        else video.pause();
      },
      { threshold: 0.1 },
    );
    io.observe(hero);
    // Paused when the effect is cleaned up, which includes the page being hidden after a link away:
    // a hidden page keeps its video element, and it would otherwise go on decoding. On return the
    // observer starts it again.
    return () => {
      io.disconnect();
      video.pause();
    };
  }, [src, userPaused]);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      setUserPaused(false);
      video.play().catch(() => undefined);
    } else {
      setUserPaused(true);
      video.pause();
    }
  };

  return (
    <>
      {src ? (
        <video
          key={src}
          ref={ref}
          src={src}
          className={`lpb-hero-media transition-opacity duration-700 ease-[var(--ease-brand)] ${shown ? "opacity-100" : "opacity-0"}`}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          // The still beneath it carries the description; this is the same picture, moving.
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => {
            setPlaying(true);
            setShown(true);
          }}
          onPause={() => setPlaying(false)}
        />
      ) : null}
      <div className="lpb-hero-caption">
        <p className="t-caption text-kapur/85">{caption}</p>
        {shown ? (
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause the film" : "Play the film"}
            className="lpb-film-toggle"
          >
            <span aria-hidden="true" className="flex h-3 w-3 items-center justify-center gap-[3px]">
              {playing ? (
                <>
                  <span className="h-3 w-[3px] bg-current" />
                  <span className="h-3 w-[3px] bg-current" />
                </>
              ) : (
                <span className="ml-0.5 h-0 w-0 border-y-[6px] border-l-[9px] border-y-transparent border-l-current" />
              )}
            </span>
          </button>
        ) : null}
      </div>
    </>
  );
}
