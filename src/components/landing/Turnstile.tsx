"use client";

import { useEffect, useRef } from "react";

/*
 * Cloudflare Turnstile for the landing form: the same widget and behaviour as the main form's
 * (components/contact/EnquiryForm.tsx), kept as its own copy so that form stays untouched. The two
 * are never on one page; both reuse window.turnstile when the script is already there. Worth
 * sharing as one component once the main form can be edited again.
 */

type TurnstileApi = {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  reset(id: string): void;
  remove(id: string): void;
};

let turnstileScript: Promise<TurnstileApi> | null = null;

function loadTurnstile(): Promise<TurnstileApi> {
  const existing = (window as { turnstile?: TurnstileApi }).turnstile;
  if (existing) return Promise.resolve(existing);
  turnstileScript ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = () => {
      const api = (window as { turnstile?: TurnstileApi }).turnstile;
      if (api) resolve(api);
      else reject(new Error("Turnstile did not initialise"));
    };
    script.onerror = () => {
      turnstileScript = null;
      reject(new Error("Turnstile failed to load"));
    };
    document.head.appendChild(script);
  });
  return turnstileScript;
}

/**
 * Rendered explicitly, so it also appears after a client-side navigation. The script loads only as
 * the widget comes near the screen or the form is first used, and the widget is reset after a
 * failed send because each token can be checked only once.
 */
export function Turnstile({ siteKey, resetOn }: { siteKey: string; resetOn: unknown }) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<{ api: TurnstileApi; id: string } | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    // The normal widget is a fixed 300 by 65 pixels. On a phone narrower than that inside the form
    // card (360px and below) the compact one (150 by 140) is used, so it never runs past the card's
    // edge; its height is reserved before it appears, so nothing below moves.
    const size = el.clientWidth >= 300 ? "normal" : "compact";
    el.style.minHeight = size === "normal" ? "65px" : "140px";
    const form = el.closest("form");
    let cancelled = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) start();
      },
      { rootMargin: "600px 0px" },
    );
    function start() {
      io.disconnect();
      form?.removeEventListener("focusin", start);
      loadTurnstile()
        .then((api) => {
          if (cancelled || widget.current || !el) return;
          widget.current = { api, id: api.render(el, { sitekey: siteKey, theme: "light", action: "lead", size }) };
        })
        .catch((err) => console.error("[lead]", err));
    }
    io.observe(el);
    form?.addEventListener("focusin", start);
    return () => {
      cancelled = true;
      io.disconnect();
      form?.removeEventListener("focusin", start);
      if (widget.current) widget.current.api.remove(widget.current.id);
      widget.current = null;
    };
  }, [siteKey]);

  useEffect(() => {
    if (resetOn && widget.current) widget.current.api.reset(widget.current.id);
  }, [resetOn]);

  // Reserves the widget's height so the buttons below do not move when it appears.
  return <div ref={box} className="min-h-[65px]" />;
}
