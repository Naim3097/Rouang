"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Mark } from "@/components/brand/Brand";

/** "4:44" from seconds. */
function runningTime(seconds: number) {
  const s = Math.round(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * A full-length film of a finished project, with its sound (round 17). Nothing of it loads until it
 * is asked for: the page shows its still (through next/image, at the size the screen needs) with
 * "Play the film" in the site's own pill, and the whole frame is the button. Pressed, the film
 * starts with the browser's own controls, and the still stays over it until the first frame is
 * actually playing, so it never flashes black. The browser picks the AV1 file where it can play it
 * (about a fifth smaller for the same picture) and the H.264 file everywhere else; both start
 * streaming at once (fast start) rather than after a download.
 */
export function Reel({
  src,
  av1,
  poster,
  width,
  height,
  seconds,
  title,
  className = "",
  words = { play: "Play the film", loading: "Loading the film", label: "Film: {title}", sound: "with sound" },
}: {
  src: string;
  av1?: string;
  poster: string;
  width: number;
  height: number;
  seconds: number;
  title: string;
  className?: string;
  /** The button's and the film's words, for a page in another language ("{title}": the film's title). */
  words?: { play: string; loading: string; label: string; sound: string };
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<"idle" | "starting" | "playing">("idle");
  const time = runningTime(seconds);

  const start = () => {
    setPhase("starting");
    const v = video.current;
    if (!v) return;
    v.play()
      .then(() => v.focus({ preventScroll: true }))
      // Refused or failed: the controls are there to try again.
      .catch(() => setPhase("playing"));
  };

  return (
    <figure className={`mx-auto w-full max-w-[min(80rem,128svh)] ${className}`}>
      <div className="relative overflow-hidden bg-ink" style={{ aspectRatio: `${width}/${height}` }}>
        <video
          ref={video}
          className="absolute inset-0 h-full w-full"
          preload="none"
          playsInline
          controls={phase !== "idle"}
          onPlaying={() => setPhase("playing")}
          aria-label={words.label.replace("{title}", title)}
          tabIndex={phase === "idle" ? -1 : 0}
        >
          {av1 ? <source src={av1} type={'video/mp4; codecs="av01.0.09M.08, mp4a.40.2"'} /> : null}
          <source src={src} type="video/mp4" />
        </video>
        {phase !== "playing" ? (
          <button
            type="button"
            onClick={start}
            disabled={phase === "starting"}
            className="group absolute inset-0 grid place-items-center text-ink outline-offset-[-4px] disabled:cursor-progress"
          >
            <Image
              src={poster}
              alt=""
              fill
              sizes="(min-width: 640px) min(92vw, 80rem, 128svh), 92vw"
              quality={78}
              className="object-cover"
            />
            <span className="absolute inset-0 bg-ink/15 transition-colors duration-500 group-hover:bg-ink/5" aria-hidden="true" />
            {/* The site's pill with the mark in its ring (Button.tsx), drawn here as part of the frame. */}
            <span className="btn btn-solid-light relative">
              <span>
                {phase === "starting" ? words.loading : words.play}
                <span className="tabular-nums"> · {time}</span>
              </span>
              <span className="btn-ring" aria-hidden="true">
                <Mark className="h-[1.85rem] w-[1.85rem]" />
              </span>
            </span>
            <span className="visually-hidden">: {title}, {words.sound}</span>
          </button>
        ) : null}
      </div>
      <figcaption className="t-caption mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1 text-ink-muted">
        <span>{title}</span>
        <span>Film with sound · {time}</span>
      </figcaption>
    </figure>
  );
}
