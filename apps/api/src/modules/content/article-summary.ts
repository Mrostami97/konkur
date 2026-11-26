type RawBlock = Record<string, unknown>;

export interface SummaryMediaBlock {
  type: "image" | "chart";
  media_key: string;
  alt?: string;
  caption?: string;
}

/** Collect every readable string in a contentBlocks tree for word-count estimation. */
function textOf(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(textOf).join(" ");
  if (value && typeof value === "object") {
    return Object.entries(value)
      .filter(([key]) => key !== "type" && key !== "media_key" && key !== "href")
      .map(([, inner]) => textOf(inner))
      .join(" ");
  }
  return "";
}

/** Persian prose reads at ~200 words/minute; matches apps/web/src/lib/lesson-notes.ts. */
export function estimateReadingMinutes(contentBlocks: unknown): number {
  const words = textOf(contentBlocks).split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.round(words / 200));
}

/**
 * Keep only figure/chart metadata blocks in the lightweight `/articles?view=summary`
 * response so image sitemaps and Media RSS feeds retain full 1200x675 chart metadata
 * while shrinking the listing payload below Next.js's 2 MB Data Cache limit.
 */
export function summaryMediaBlocks(contentBlocks: unknown): SummaryMediaBlock[] {
  if (!Array.isArray(contentBlocks)) return [];
  const kept: SummaryMediaBlock[] = [];
  for (const item of contentBlocks) {
    if (!item || typeof item !== "object") continue;
    const block = item as RawBlock;
    if ((block.type !== "image" && block.type !== "chart") || typeof block.media_key !== "string") continue;
    kept.push({
      type: block.type,
      media_key: block.media_key,
      ...(typeof block.alt === "string" ? { alt: block.alt } : {}),
      ...(typeof block.caption === "string" ? { caption: block.caption } : {}),
    });
  }
  return kept;
}
