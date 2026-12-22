import { insightImagery } from "@/config/media";
import { publicImage, type Insight } from "@/lib/content";
import type { Image } from "@/lib/content/schema";
import { SHOW_NOTES } from "@/lib/env";

/**
 * An article's picture, where this environment may show it. The pictures are temporary photographs
 * for now (insightImagery in src/config/media.ts), so publicImage() keeps them to previews and a live
 * page gets null. Every layout that uses one also works without it.
 */
export function insightImage(slug: string): Image | null {
  return publicImage(insightImagery[slug] ?? null);
}

/** The site is in English, so only a Malay article marks its language on the page (lang). */
export function insightLang(a: Insight): "ms" | undefined {
  return a.language === "ms" ? "ms" : undefined;
}

/** The words set around an article, in the article's own language. */
export const insightWords = {
  en: {
    contents: "In this article",
    sources: "Sources",
    updated: "Updated",
    readingTime: (minutes: number) => `${minutes} min read`,
    invitation: "Talking through your own project is usually quicker than reading about one.",
    contact: "Discuss your project",
    related: "Related",
    service: "Service",
    project: "Project",
    next: "Read next",
  },
  ms: {
    contents: "Dalam artikel ini",
    sources: "Sumber",
    updated: "Dikemas kini",
    readingTime: (minutes: number) => `${minutes} minit membaca`,
    invitation: "Berbual pasal rumah anda sendiri selalunya lebih cepat daripada baca pasal rumah orang.",
    contact: "Cerita projek anda",
    related: "Berkaitan",
    service: "Servis",
    project: "Projek",
    next: "Baca seterusnya",
  },
};

const categoryMs: Partial<Record<Insight["category"], string>> = {
  "Choosing a designer": "Pilih designer",
  "Choosing a contractor": "Pilih kontraktor",
  "Costs and budgeting": "Kos dan bajet",
  "Renovation and permits": "Renovation dan permit",
};

/** The article's category, in its own language. */
export function insightCategory(a: Insight): string {
  return a.language === "ms" ? (categoryMs[a.category] ?? a.category) : a.category;
}

/** The small-caps line over an article's title: its category, the reading time where asked, and Draft (local development only). */
export function insightMeta(a: Insight, { readingTime = true }: { readingTime?: boolean } = {}) {
  return [insightCategory(a), readingTime ? insightWords[a.language].readingTime(a.readingMinutes) : null, a.isDraft && SHOW_NOTES ? "Draft" : null].filter(Boolean).join(" · ");
}
