import { isLessonNote } from "./lesson-notes";
import { canonicalHref, isMergedArticle, isMergedGuide } from "./merged-pages";

export interface RelatedArticleCandidate {
  slug: string;
  title: string;
  summary: string;
  contentType: "ARTICLE" | "GUIDE" | "NEWS" | "CASE_STUDY";
  taxonomyTags?: string[];
  taxonomyDegrees?: string[];
  taxonomyFields?: string[];
  subjectCodes?: string[];
  topicCodes?: string[];
  publishedAt?: string | null;
}

export interface RelatedArticleSource extends RelatedArticleCandidate {
  contentBlocks?: { type?: string; [key: string]: unknown }[];
}

export interface RelatedCardItem {
  href: string;
  title: string;
  summary?: string | null;
  label: string;
}

const BROAD_TAGS = new Set([
  "کنکور ارشد",
  "کنکور کامپیوتر",
  "ارشد کامپیوتر",
  "مهندسی کامپیوتر",
  "کارشناسی ارشد",
]);

function pathOf(item: Pick<RelatedArticleCandidate, "slug" | "contentType">) {
  return `${item.contentType === "GUIDE" ? "/guides" : "/articles"}/${item.slug}`;
}

function cardLabel(item: RelatedArticleCandidate): string {
  if (item.contentType === "GUIDE") return "راهنما";
  if (isLessonNote(item)) return "درس‌نامه";
  if ((item.taxonomyTags ?? []).includes("پاسخ تشریحی")) return "پاسخ تشریحی";
  if (item.contentType === "CASE_STUDY") return "مطالعهٔ موردی";
  if (item.contentType === "NEWS") return "خبر";
  return "مقاله";
}

function alreadyLinkedPaths(blocks: readonly { type?: string; [key: string]: unknown }[] = []): Set<string> {
  const seen = new Set<string>();
  const add = (href: string) => {
    const clean = canonicalHref(href).split(/[?#]/)[0];
    if (clean.startsWith("/")) seen.add(clean);
  };
  for (const block of blocks) {
    if (block.type === "link_group" && Array.isArray(block.items)) {
      for (const item of block.items) {
        if (item && typeof item === "object" && typeof (item as { href?: unknown }).href === "string") {
          add((item as { href: string }).href);
        }
      }
    } else if (block.type === "text" && typeof block.text === "string") {
      for (const match of block.text.matchAll(/\]\((\/[^)\s]+)\)/g)) {
        add(match[1]);
      }
    }
  }
  return seen;
}

/**
 * Deterministic topic-cluster recommendations from the cached `/articles?view=summary`
 * catalog. Cross-links sibling articles/guides by shared topics, subjects and
 * topical tags while skipping links already present inside the article body.
 */
export function relatedArticleItems(
  article: RelatedArticleSource,
  catalog: readonly RelatedArticleCandidate[],
  limit = 4,
): RelatedCardItem[] {
  const existing = alreadyLinkedPaths(article.contentBlocks);
  const selfTopics = new Set(article.topicCodes ?? []);
  const selfSubjects = new Set(article.subjectCodes ?? []);
  const selfTags = new Set(article.taxonomyTags ?? []);
  const selfFields = new Set(article.taxonomyFields ?? []);
  const selfDegrees = new Set(article.taxonomyDegrees ?? []);
  const singleSubject = selfSubjects.size === 1 ? [...selfSubjects][0] : null;

  const scored: { item: RelatedArticleCandidate; href: string; score: number }[] = [];

  for (const candidate of catalog) {
    if (!candidate.slug || candidate.slug === article.slug) continue;
    if (candidate.contentType === "GUIDE" ? isMergedGuide(candidate.slug) : isMergedArticle(candidate.slug)) continue;
    const href = pathOf(candidate);
    if (existing.has(href)) continue;

    let score = 0;
    for (const code of candidate.topicCodes ?? []) {
      if (selfTopics.has(code)) score += 6;
    }
    const candSubjects = candidate.subjectCodes ?? [];
    for (const code of candSubjects) {
      if (selfSubjects.has(code)) score += 4;
    }
    if (singleSubject && candSubjects.length === 1 && candSubjects[0] === singleSubject) {
      score += 3;
    }
    for (const tag of candidate.taxonomyTags ?? []) {
      if (selfTags.has(tag)) score += BROAD_TAGS.has(tag) ? 0.5 : 2;
    }
    for (const field of candidate.taxonomyFields ?? []) {
      if (selfFields.has(field)) score += 1;
    }
    for (const degree of candidate.taxonomyDegrees ?? []) {
      if (selfDegrees.has(degree)) score += 0.5;
    }

    if (score >= 3) {
      scored.push({ item: candidate, href, score });
    }
  }

  scored.sort((left, right) => {
    if (right.score !== left.score) return right.score - left.score;
    const dateDiff = (right.item.publishedAt ?? "").localeCompare(left.item.publishedAt ?? "");
    if (dateDiff !== 0) return dateDiff;
    return left.item.slug.localeCompare(right.item.slug);
  });

  return scored.slice(0, limit).map(({ item, href }) => ({
    href,
    title: item.title,
    summary: item.summary,
    label: cardLabel(item),
  }));
}
