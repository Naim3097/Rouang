"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";

/**
 * The rest of a collection, on request (round 17). Until "View more" is pressed the rows are not in
 * the page at all, so none of their pictures is fetched; once they are, each loads as it nears the
 * screen (next/image loads lazily), so a long set arrives a few at a time. Focus moves to the first
 * of the new rows, where the button stood, so a keyboard carries on from the same place.
 */
export function ViewMore({ count, noun, children }: { count: number; noun: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const rest = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) rest.current?.focus({ preventScroll: true });
  }, [open]);

  if (open) {
    return (
      <div ref={rest} tabIndex={-1} aria-label={`${count} more ${noun}`} className="space-y-[var(--grid-gap)] outline-none">
        {children}
      </div>
    );
  }

  return (
    <div className="flex justify-center pt-8 sm:pt-12">
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>
        View more<span className="visually-hidden"> {noun}</span> ({count})
      </Button>
    </div>
  );
}
