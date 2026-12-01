import { cache } from "react";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "./api";
import { absoluteUrl, type PageShareImage } from "./seo";

export interface SummaryArticleMedia {
  slug: string;
  title?: string | null;
  assets?: { media_key: string; checksum: string; width?: number; height?: number }[] | null;
}

const BUDGET_SLUG_SUFFIX = "-questions-per-year";

/**
 * Extracts a map from subject slug -> bespoke 1200x675 budget chart image
 * from published summary articles (`<subject>-questions-per-year`).
 * Only high-resolution wide figures (>= 1000x500) qualify for OG / Discover / Image Sitemap.
 */
export function buildSubjectShareImageMap(
  articles: readonly SummaryArticleMedia[],
  subjectTitleBySlug?: ReadonlyMap<string, string>,
): Map<string, PageShareImage> {
  const result = new Map<string, PageShareImage>();
  for (const article of articles) {
    if (!article.slug.endsWith(BUDGET_SLUG_SUFFIX)) continue;
    const subjectSlug = article.slug.slice(0, -BUDGET_SLUG_SUFFIX.length);
    if (!subjectSlug) continue;
    const wide = (article.assets ?? []).find(
      (asset) =>
        typeof asset.checksum === "string" &&
        asset.checksum.startsWith("sha256:") &&
        (asset.width ?? 0) >= 1000 &&
        (asset.height ?? 0) >= 500,
    );
    if (!wide) continue;
    const subjectTitle = subjectTitleBySlug?.get(subjectSlug);
    result.set(subjectSlug, {
      url: absoluteUrl(`/api/media/${wide.checksum.replace("sha256:", "")}`),
      width: wide.width,
      height: wide.height,
      alt: subjectTitle
        ? `بودجه‌بندی سؤالات ${subjectTitle} در کنکور ارشد کامپیوتر`
        : article.title?.trim() || undefined,
    });
  }
  return result;
}

/** Request-cached lookup of subject bespoke share images from `/articles?view=summary`. */
export const loadSubjectShareImages = cache(async (): Promise<Map<string, PageShareImage>> => {
  try {
    const listed = await apiGetPublic<SummaryArticleMedia[] | { items: SummaryArticleMedia[] }>(
      "/articles?view=summary",
      { revalidate: PUBLIC_PAGE_REVALIDATE },
    );
    const items = Array.isArray(listed) ? listed : listed?.items ?? [];
    return buildSubjectShareImageMap(items);
  } catch {
    return new Map();
  }
});

export function subjectShareImageFor(
  map: ReadonlyMap<string, PageShareImage>,
  slug: string,
  subjectTitle: string,
): PageShareImage | undefined {
  const hit = map.get(slug);
  if (!hit) return undefined;
  return { ...hit, alt: `بودجه‌بندی سؤالات ${subjectTitle} در کنکور ارشد کامپیوتر` };
}
