"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Film } from "@/components/ui/Film";
import { saveData } from "./motion";

export type Slide =
  | { kind: "photo"; key: string; src: string; width: number; height: number; alt: string; focus: string; caption: string; proposal: boolean }
  | { kind: "loop"; key: string; src: string; poster: string; alt: string; caption: string };

/** The frame's width at each size (landing-b.css, .lpb-slide), widest screens first. */
const FRAME_VW = [
  [1024, 27],
  [640, 42],
  [0, 76],
] as const;
/** The frame's shape, width over height (4:5). */
const FRAME_RATIO = 4 / 5;

/**
 * The picture's `sizes`: how wide it is drawn at each size. The frame crops it (object-fit: cover),
 * so a picture wider than 4:5, a landscape render, fills the frame by its height and is drawn wider
 * than the frame by its shape over the frame's: a 2:1 render two and a half times. Its file is chosen
 * for that width, so it is never enlarged and soft. An upright picture is drawn at the frame's width.
 */
function sizesFor(ratio = FRAME_RATIO) {
  const k = Math.max(1, ratio / FRAME_RATIO);
  return FRAME_VW.map(([min, vw]) => (min ? `(min-width: ${min}px) ${Math.ceil(vw * k)}vw` : `${Math.ceil(vw * k)}vw`)).join(", ");
}

const subscribeNever = () => () => {};

/**
 * Variant B's work strip: ROUANG's pictures side by side in one row of upright 4:5 frames, to swipe
 * through on a phone. It is a list, its scroll snaps a frame to the page margin, and it can be moved
 * by its Previous and Next buttons, or from the keyboard once it has focus (the arrow keys scroll
 * it). The buttons step back or on by the frames that fit the screen and stop at either end.
 *
 * The footage loops (Film) play muted, only while on screen, never with reduced motion or Data
 * Saver (no film is downloaded then), and keep their still until then; each has its own pause
 * control. Every frame carries its caption: the project and ROUANG's role, and on a render, "Design
 * proposal" on the picture itself.
 */
export function Gallery({
  slides,
  label,
  words = { proposal: "Design proposal", previous: "Previous pictures", more: "Next pictures" },
  children,
}: {
  slides: Slide[];
  label: string;
  /** The page's language: the label on a render, and the arrows' names. */
  words?: { proposal: string; previous: string; more: string };
  children?: React.ReactNode;
}) {
  const strip = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  // Film renders nothing on the server either, so the page's first HTML is the same.
  const loops = useSyncExternalStore(subscribeNever, () => !saveData(), () => false);

  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const max = el.scrollWidth - el.clientWidth;
      setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2 });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(onScroll);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const move = (direction: 1 | -1) => {
    const el = strip.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const step = first.offsetWidth + gap;
    // As many frames as fit, at least one.
    const frames = Math.max(1, Math.floor((el.clientWidth - gap) / step));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * frames * step, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div className="lpb-gallery">
      <ul ref={strip} className="lpb-strip" tabIndex={0} aria-label={label}>
        {slides.map((s) => (
          <li key={s.key} className="lpb-slide">
            <figure>
              <div className="lpb-frame">
                <Image
                  src={s.kind === "loop" ? s.poster : s.src}
                  alt={s.alt}
                  fill
                  sizes={sizesFor(s.kind === "photo" ? s.width / s.height : undefined)}
                  quality={78}
                  className="object-cover"
                  style={s.kind === "photo" ? { objectPosition: s.focus } : undefined}
                />
                {s.kind === "loop" && loops ? <Film sources={[{ src: s.src }]} label={s.alt} compact /> : null}
                {s.kind === "photo" && s.proposal ? <span className="lpb-proposal t-label">{words.proposal}</span> : null}
              </div>
              <figcaption className="t-caption mt-3 text-mouse">{s.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <div className="lpb-gallery-controls page-x">
        <div className="flex gap-2">
          <button type="button" onClick={() => move(-1)} disabled={edge.start} aria-label={words.previous} className="lpb-arrow">
            <Chevron flip />
          </button>
          <button type="button" onClick={() => move(1)} disabled={edge.end} aria-label={words.more} className="lpb-arrow">
            <Chevron />
          </button>
        </div>
        {/* The link onwards (a server-rendered Link), at the other end of the row. */}
        {children}
      </div>
    </div>
  );
}

function Chevron({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" className={flip ? "-scale-x-100" : undefined}>
      <path d="M8 4.5l5.5 5.5L8 15.5" fill="none" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}
