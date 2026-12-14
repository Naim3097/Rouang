import type { CSSProperties } from "react";
import { Figure } from "@/components/ui/Figure";
import type { GalleryItem } from "@/lib/content/schema";
import { ViewMore } from "./ViewMore";

/*
 * The gallery, in rows. A row is one wide view, or two or three photographs side by side; which one
 * is set in the project's Markdown by each photograph's `span` and its order:
 *   full / wide   a landscape on its own, as a 16:9 view
 *   half          two side by side (consecutive halves pair up)
 *   narrow        three side by side (consecutive narrows group in threes)
 * Every frame is one of three shapes whatever the file's own proportions: portraits 4:5, landscapes
 * 3:2, and anything wider 16:9 (`focus` sets what a crop keeps). In a row the photographs share one
 * height, so tops and feet line up, even where a portrait sits beside a landscape. The row's height
 * is capped by the sizing standard (styles/pages/case-study.css), so a row of portraits is drawn
 * narrower rather than taller. A portrait is never left on its own: it joins the row beside it.
 */
export type GalleryRowData = { wide: boolean; cells: GalleryItem[] };

const PORTRAIT = 4 / 5;
const LANDSCAPE = 3 / 2;
const WIDE = 16 / 9;

function frameRatio(item: GalleryItem) {
  const own = "pending" in item ? ratioOf(item.aspect) : item.width / item.height;
  return own < 1 ? PORTRAIT : own < 1.65 ? LANDSCAPE : WIDE;
}

function ratioOf(aspect: string) {
  const [w, h] = aspect.split("/").map(Number);
  return w / h;
}

export function planGallery(items: GalleryItem[]): GalleryRowData[] {
  const rows: GalleryRowData[] = [];
  for (let i = 0; i < items.length; ) {
    const first = items[i];
    if ((first.span === "full" || first.span === "wide") && frameRatio(first) > 1) {
      rows.push({ wide: true, cells: [first] });
      i += 1;
      continue;
    }
    const size = first.span === "narrow" ? 3 : 2;
    let n = 1;
    while (n < size && i + n < items.length && items[i + n].span === first.span) n += 1;
    rows.push({ wide: false, cells: items.slice(i, i + n) });
    i += n;
  }
  // A photograph left on its own: a landscape stands as a wide view; a portrait joins the row
  // before it (or after it) where that row has room, so it is never alone at full width.
  for (let r = 0; r < rows.length; r += 1) {
    const row = rows[r];
    if (row.wide || row.cells.length > 1) continue;
    if (frameRatio(row.cells[0]) > 1) {
      row.wide = true;
      continue;
    }
    const host = [rows[r - 1], rows[r + 1]].find((h) => h && !h.wide && h.cells.length < 3);
    if (!host) continue;
    if (host === rows[r - 1]) host.cells.push(row.cells[0]);
    else host.cells.unshift(row.cells[0]);
    rows.splice(r, 1);
    r -= 1;
  }
  return rows;
}

export function GalleryRow({ row, className = "", tone = "light" }: { row: GalleryRowData; className?: string; tone?: "light" | "dark" }) {
  const ratios = row.cells.map((c) => (row.wide ? WIDE : frameRatio(c)));
  const sum = ratios.reduce((s, r) => s + r, 0);
  const first = row.cells[0];
  // A wide view is never drawn wider than its file, so a small render is not blown up.
  const max = row.wide && !("pending" in first) ? `${first.width}px` : undefined;
  // The row's 720px height cap, lowered for a wide view whose file is narrower than 720px × 16:9.
  const capPx = row.wide && !("pending" in first) ? Math.min(720, first.width / WIDE) : 720;
  return (
    <div
      className={`cs-row ${className}`}
      style={{ "--cs-sum": sum.toFixed(4), "--cs-gaps": row.cells.length - 1, "--cs-max": max } as CSSProperties}
    >
      {row.cells.map((img, k) => (
        <Figure
          key={"pending" in img ? img.pending : img.src}
          image={img}
          aspect="var(--cs-a)"
          // Phones: the width of the page. Larger screens: the frame's share of the row, but never
          // more than the row's height cap, min(72svh, 720px), allows its shape (nor, for a wide
          // view, its file's own width), as case-study.css draws it. The space after "min(" is
          // deliberate: next/image only reads a vw share preceded by whitespace when it picks the
          // widths for the srcset, and without it the smaller files would be left out.
          sizes={`(min-width: 640px) min( ${Math.ceil((ratios[k] / sum) * 92)}vw, ${Math.ceil(72 * ratios[k])}vh, ${Math.ceil(capPx * ratios[k])}px), 92vw`}
          className={`cs-cell ${ratios[k] > 1 ? "cs-cell-land" : ""}`}
          style={{ "--cs-r": ratios[k].toFixed(4) } as CSSProperties}
          tone={tone}
          showCaption
        />
      ))}
    </div>
  );
}

/**
 * A project's complete set (round 17): the first rows, at least `show` pictures, and the rest behind
 * "View more" (ViewMore.tsx), laid out in the same rows as the gallery.
 */
export function Collection({
  items,
  show,
  noun,
  tone = "light",
}: {
  items: GalleryItem[];
  show: number;
  /** What the pictures are, for the button's accessible name: "photographs", "visualisations". */
  noun: string;
  tone?: "light" | "dark";
}) {
  const rows = planGallery(items);
  let shown = 0;
  let k = 0;
  while (k < rows.length && shown < show) {
    shown += rows[k].cells.length;
    k += 1;
  }
  const rest = rows.slice(k);
  return (
    <div className="space-y-[var(--grid-gap)]">
      {rows.slice(0, k).map((row, i) => (
        <GalleryRow key={i} row={row} tone={tone} />
      ))}
      {rest.length ? (
        <ViewMore count={items.length - shown} noun={noun}>
          {rest.map((row, i) => (
            <GalleryRow key={i} row={row} tone={tone} />
          ))}
        </ViewMore>
      ) : null}
    </div>
  );
}
