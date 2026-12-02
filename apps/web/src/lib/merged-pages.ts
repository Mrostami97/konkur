import merged from "../content/merged-pages.json";
import syllabusTree from "../content/syllabus-tree.json";

// Owner-approved merges of duplicate public pages. The redirect itself is
// served by next.config.mjs from the same JSON; everything here keeps the old
// URLs out of links, sitemaps and discovery lists so nothing points at a
// redirect.

const targets = new Map<string, string>([
  ...merged.redirects.map((entry) => [entry.from, entry.to] as [string, string]),
  ["/articles/cpu-scheduling-algorithms", "/articles/cpu-scheduling"],
  ["/articles/process-synchronization-semaphores", "/articles/process-synchronization"],
]);
const bankSubjects = new Set(Object.keys(syllabusTree));

/**
 * The canonical page an internal editorial href should point at: its merge
 * target, the indexable chapter-by-chapter question bank when an article links
 * to the noindex `/questions` or `/questions?subject=<slug>` landing URL, or
 * itself.
 */
export function canonicalHref(href: string): string {
  const mergedTarget = targets.get(href);
  if (mergedTarget) return mergedTarget;
  if (href === "/questions") return "/questions/subjects";
  const subjectMatch = href.match(/^\/questions\?subject=([a-z0-9-]+)$/);
  if (subjectMatch && bankSubjects.has(subjectMatch[1])) return `/questions/subjects/${subjectMatch[1]}`;
  return href;
}

export function isMergedGuide(slug: string): boolean {
  return targets.has(`/guides/${slug}`);
}

export function isMergedArticle(slug: string): boolean {
  return targets.has(`/articles/${slug}`);
}

/** Drops static articles that were merged into another page. */
export function withoutMergedArticles<T extends { slug: string }>(items: readonly T[]): T[] {
  return items.filter((item) => !isMergedArticle(item.slug));
}

/** Drops guides that were merged into another page. */
export function withoutMergedGuides<T extends { slug: string }>(items: readonly T[]): T[] {
  return items.filter((item) => !isMergedGuide(item.slug));
}
