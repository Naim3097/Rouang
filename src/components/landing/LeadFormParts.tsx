"use client";

import { submitLead, type LeadState } from "@/lib/enquiry/action";

/*
 * The landing enquiry's shared parts, used by the one-question-at-a-time form (b/StepForm.tsx):
 * the lead's fields and their checks, in the server's own rules and words (lib/enquiry/validate.ts,
 * leadSchema); the offline-safe send to the server action (submitLead); and the written-answer
 * field with its error line. The answer lists are config/enquiry.ts's.
 */
export type Field = "projectType" | "propertyType" | "budget" | "location" | "timeline" | "name" | "phone" | "email" | "details";
export type Answers = Record<Field, string>;
export type Errors = Partial<Record<Field, string>>;

export const EMPTY: Answers = { projectType: "", propertyType: "", budget: "", location: "", timeline: "", name: "", phone: "", email: "", details: "" };

const PHONE = /^\+?[\d\s\-().]{8,20}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * The same rules and words as the server (lib/enquiry/validate.ts, leadSchema), checked as the visitor
 * goes. `words`: the same messages in the page's language (config/landing-b-ms.ts, form.errors), by
 * field, with phoneEmpty for a missing number; the server's own where none is given.
 */
export function check(field: Field, raw: string, words?: Record<string, string> | null): string | undefined {
  const v = raw.trim();
  const say = (key: string, fallback: string) => words?.[key] ?? fallback;
  switch (field) {
    case "projectType":
      return v ? undefined : say("projectType", "Please choose what you’re planning.");
    case "propertyType":
      return v ? undefined : say("propertyType", "Please choose the type of property.");
    case "budget":
      return v ? undefined : say("budget", "Please choose a budget range, or Not sure yet.");
    case "location":
      return v.length >= 2 ? undefined : say("location", "Please tell us the area, for example Shah\u00a0Alam.");
    case "timeline":
      return v ? undefined : say("timeline", "Please choose when you’d like to start.");
    case "name":
      return v.length >= 2 ? undefined : say("name", "Please tell us your name.");
    case "phone":
      if (!v) return say("phoneEmpty", "Please give a phone or WhatsApp number, so we can reply.");
      return PHONE.test(v) && v.replace(/\D/g, "").length >= 8 ? undefined : say("phone", "Please include the full number, for example +60 12 345 6789.");
    case "email":
      return !v || EMAIL.test(v) ? undefined : say("email", "That email address doesn’t look right.");
    case "details":
      return undefined;
  }
}

export function validate(fields: Field[], answers: Answers, words?: Record<string, string> | null): Errors {
  const errors: Errors = {};
  for (const f of fields) {
    const message = check(f, answers[f], words);
    if (message) errors[f] = message;
  }
  return errors;
}

/**
 * The send, as the page's script makes it. A request that never reaches the server (a phone losing
 * its signal, a timeout) rejects; caught here, it becomes a message beside the form, with every
 * answer still in place, instead of an error that replaces the whole page.
 */
export async function send(prev: LeadState, formData: FormData): Promise<LeadState> {
  try {
    return await submitLead(prev, formData);
  } catch {
    return {
      status: "error",
      message: "We couldn’t reach ROUANG just now. Please check your connection and press Send enquiry again, or contact us directly.",
      contact: true,
    };
  }
}

/** The company's direct contacts, offered beside a message when the form cannot take it from here. */
export type LeadContact = { phone: string | null; tel: string | null; email: string | null };

/** Grows a written answer with its words where the browser cannot (no field-sizing). */
function grow(el: HTMLTextAreaElement) {
  if (typeof CSS !== "undefined" && CSS.supports("field-sizing", "content")) return;
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
}

/**
 * A written answer on its underline, as the main form draws its fields. The phone keyboard is told
 * what the return key does (enterKeyHint) and whether to capitalise and correct: names and places
 * are capitalised word by word and never "corrected".
 */
export function TextField({
  uid,
  name,
  label,
  hint,
  value,
  onChange,
  error,
  multiline = false,
  required = false,
  type = "text",
  inputMode,
  autoComplete,
  maxLength,
  enterKeyHint,
  autoCapitalize,
  autoCorrect,
  spellCheck,
  onKeyDown,
}: {
  uid: string;
  name: Field;
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  multiline?: boolean;
  required?: boolean;
  type?: "text" | "tel" | "email";
  inputMode?: "text" | "tel" | "email";
  autoComplete?: string;
  maxLength?: number;
  enterKeyHint?: "next" | "send" | "done" | "go" | "enter";
  autoCapitalize?: "words" | "sentences" | "none";
  autoCorrect?: "on" | "off";
  spellCheck?: boolean;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}) {
  const id = `${uid}-${name}`;
  const described = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  const common = {
    id,
    name,
    value,
    maxLength,
    required,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": described,
    enterKeyHint,
    autoCapitalize,
    autoCorrect,
    spellCheck,
    className: "w-full bg-transparent py-2 t-body outline-none",
  } as const;
  return (
    <div>
      <div
        className={`border-b transition-colors focus-within:border-ink focus-within:shadow-[0_1px_0_var(--color-ink)] ${
          error ? "border-ink" : "border-ink/60"
        }`}
      >
        <label htmlFor={id} className="t-label block text-ink-muted">
          {label}
        </label>
        {multiline ? (
          // One line to start, so the send button is on the screen with the fields; it grows as it is written in.
          <textarea
            {...common}
            rows={1}
            onChange={(e) => {
              onChange(e.target.value);
              grow(e.target);
            }}
            className={`${common.className} max-h-[18rem] min-h-[calc(1lh+1rem)] resize-none [field-sizing:content]`}
          />
        ) : (
          <input {...common} type={type} inputMode={inputMode} autoComplete={autoComplete} onKeyDown={onKeyDown} onChange={(e) => onChange(e.target.value)} />
        )}
      </div>
      {hint ? (
        <p id={`${id}-hint`} className="t-caption mt-2 text-ink-muted">
          {hint}
        </p>
      ) : null}
      {error ? <ErrorText id={`${id}-error`}>{error}</ErrorText> : null}
    </div>
  );
}

export function ErrorText({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="t-caption mt-2 flex items-start gap-2">
      {/* On the first line's middle, however many lines the message takes. */}
      <span aria-hidden="true" className="mt-[0.52em] inline-block h-1.5 w-1.5 flex-none rounded-full bg-current" />
      {children}
    </p>
  );
}
