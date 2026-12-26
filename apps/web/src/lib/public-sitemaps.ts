import { articles, editorialDateIso, guides, subjects } from "../content/editorial";
import { phase11DateIso, phase11SubjectContent, type Phase11SubjectSlug } from "../content/phase11";
import { phase12EditorialPages } from "../content/phase12";
import { phase33Guides } from "../content/phase33-guides";
import { phase35PhdGuides } from "../content/phase35-phd-guides";
import { phase36Guides } from "../content/phase36-guides";
import { phase37UniversityGuides } from "../content/phase37-university-guides";
import { phase38StrategicGuides } from "../content/phase38-strategic-guides";
import { phase41Guides } from "../content/phase41-textbooks-and-blueprints";
import { phase47Guides } from "../content/phase47-conceptual-and-decisions";
import { phase51Guides } from "../content/phase51-final-gaps";
import { phase52Guides } from "../content/phase52-roi-and-registration";
import { phase54Guides } from "../content/phase54-student-hub";
import { phase55Guides } from "../content/phase55-exam-night-and-labs";
import { phase57Guides } from "../content/phase57-elite-and-career";
import { phase58Guides } from "../content/phase58-postgrad-and-apply";
import { phase80Guides } from "../content/phase80-high-intent-guides";
import { phase81Guides } from "../content/phase81-subject-mastery-guides";
import { phase82Guides } from "../content/phase82-remaining-subjects-guides";
import { phase84Guides } from "../content/phase84-seasonal-and-it-mastery-guides";
import { phase86Guides } from "../content/phase86-advanced-chapters-guides";
import { phase88Guides } from "../content/phase88-msc-life-and-cs1209-guides";
import { isMergedArticle, isMergedGuide, withoutMergedArticles, withoutMergedGuides } from "./merged-pages";
import { apiGetPublic } from "./api";
import { isSupersededCalendarImage } from "./registration-notice";
import type { Availability } from "./availability";
import { absoluteMediaUrl, absoluteUrl, articleModifiedTime } from "./seo";
import {
  buildCourseCoverMap,
  buildSubjectShareImageMap,
  guideShareImage,
  resolveArticleFallbackShareImage,
  resourceShareImage,
  subjectShareImageFor,
} from "./subject-share-image";
import { isLessonNote, LESSON_NOTES_PATH } from "./lesson-notes";
import { SYLLABUS } from "./syllabus";
import { effectiveArticleSubjectCodes, indexableSubjectTopics, type SubjectChapterStats } from "./topic-hub";
import { BOOKLET_ARCHIVE_PATH, indexableBookletArchiveSubpages, isBookletArchiveResource } from "./booklet-archive-routes";

type SitemapImage = {
  loc: string;
  title?: string;
};

type SitemapEntry = {
  loc: string;
  lastmod?: string | null;
  images?: SitemapImage[];
};

export type SitemapCollection = {
  entries: SitemapEntry[];
  complete: boolean;
};

type PublicArticleBlock = {
  type?: string;
  media_key?: string;
  alt?: string;
  caption?: string;
};

type PublicArticleAsset = {
  media_key: string;
  checksum: string;
  width?: number;
  height?: number;
};

type PublicArticle = {
  slug: string;
  title?: string | null;
  contentType?: string | null;
  taxonomyTags?: string[];
  subjectCodes?: string[];
  topicCodes?: string[];
  contentBlocks?: PublicArticleBlock[] | null;
  assets?: PublicArticleAsset[] | null;
  publishedAt?: string | null;
  reviewedAt?: string | null;
  updatedAt?: string | null;
  authorProfile?: { slug: string } | null;
  reviewerProfile?: { slug: string } | null;
};

type PublicTaxonomy = {
  slug: string;
  updatedAt?: string | null;
};

type PublicCourse = {
  slug: string;
  title?: string | null;
  coverUrl?: string | null;
  previewCount?: number | null;
  updatedAt?: string | null;
};

type PublicResource = {
  slug: string;
  title?: string | null;
  kind?: string;
  subjectCodes?: string[];
  externalUrl?: string | null;
  publishedAt?: string | null;
  reviewedAt?: string | null;
  authorProfile?: { slug: string } | null;
  reviewerProfile?: { slug: string } | null;
};

function escapeXml(value: string) {
  return value.replace(/[<>&'\"]/g, (character) => ({
    "<": "&lt;",
    ">": "&gt;",
    "&": "&amp;",
    "'": "&apos;",
    '\"': "&quot;",
  })[character] ?? character);
}

function asIso(value?: string | Date | null) {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function maxIso(values: (string | null | undefined)[]): string | undefined {
  let latest: string | undefined;
  for (const value of values) {
    const iso = asIso(value);
    if (iso && (!latest || iso > latest)) latest = iso;
  }
  return latest;
}

function uniqueEntries(entries: SitemapEntry[]) {
  const result = new Map<string, SitemapEntry>();
  for (const entry of entries) {
    const existing = result.get(entry.loc);
    if (!existing) {
      result.set(entry.loc, entry);
      continue;
    }
    const useNewLastmod = Boolean(entry.lastmod && (!existing.lastmod || entry.lastmod > existing.lastmod));
    const images = entry.images?.length ? entry.images : existing.images;
    result.set(entry.loc, {
      loc: entry.loc,
      lastmod: useNewLastmod ? entry.lastmod : existing.lastmod,
      ...(images?.length ? { images } : {}),
    });
  }
  return [...result.values()].sort((left, right) => left.loc.localeCompare(right.loc));
}

function articleSitemapImages(article: PublicArticle): SitemapImage[] {
  const blocks = Array.isArray(article.contentBlocks) ? article.contentBlocks : [];
  const assets = Array.isArray(article.assets) ? article.assets : [];
  if (blocks.length === 0 || assets.length === 0) return [];
  const found: { loc: string; title?: string; wide: boolean }[] = [];
  const seen = new Set<string>();
  for (const block of blocks) {
    if ((block.type !== "image" && block.type !== "chart") || typeof block.media_key !== "string") continue;
    const asset = assets.find((item) => item.media_key === block.media_key);
    if (!asset?.checksum || isSupersededCalendarImage(asset.checksum)) continue;
    const loc = absoluteUrl(`/api/media/${asset.checksum.replace("sha256:", "")}`);
    if (seen.has(loc)) continue;
    seen.add(loc);
    const title =
      (typeof block.alt === "string" && block.alt.trim()) ||
      (typeof block.caption === "string" && block.caption.trim()) ||
      article.title?.trim() ||
      undefined;
    found.push({ loc, title, wide: (asset.width ?? 0) >= 1000 && (asset.height ?? 0) >= 500 });
  }
  // List wide editorial figures first so crawlers prioritize 1200x675 charts.
  found.sort((a, b) => Number(b.wide) - Number(a.wide));
  return found.slice(0, 10).map(({ loc, title }) => (title ? { loc, title } : { loc }));
}

async function safeList<T>(path: string): Promise<T[] | null> {
  try {
    const value = await apiGetPublic<T[]>(path);
    return Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

export async function guideSitemapEntries(): Promise<SitemapCollection> {
  const loaded = await safeList<PublicArticle>("/articles?view=summary");
  const published = loaded ?? [];
  const publishedTypes = new Map(published.map((article) => [article.slug, article.contentType]));
  const titleBySlug = new Map(subjects.map((subject) => [subject.slug, subject.title]));
  const subjectImages = buildSubjectShareImageMap(published, titleBySlug);
  const archiveLastmod = "2026-12-26";
  const items: SitemapEntry[] = [
    { loc: absoluteUrl(BOOKLET_ARCHIVE_PATH), lastmod: archiveLastmod },
    ...indexableBookletArchiveSubpages().map(({ path }) => ({ loc: absoluteUrl(path), lastmod: archiveLastmod })),
    ...withoutMergedGuides([...guides, ...phase12EditorialPages, ...phase33Guides, ...phase35PhdGuides, ...phase36Guides, ...phase37UniversityGuides, ...phase38StrategicGuides, ...phase41Guides, ...phase47Guides, ...phase51Guides, ...phase52Guides, ...phase54Guides, ...phase55Guides, ...phase57Guides, ...phase58Guides, ...phase80Guides, ...phase81Guides, ...phase82Guides, ...phase84Guides, ...phase86Guides, ...phase88Guides])
      .filter((guide) => !publishedTypes.has(guide.slug) || publishedTypes.get(guide.slug) === "GUIDE")
      .map((guide) => {
        const share = guideShareImage(guide.slug, subjectImages, guide.title);
        return {
          loc: absoluteUrl(`/guides/${guide.slug}`),
          lastmod: asIso(guide.reviewedAtIso) ?? articleModifiedTime(editorialDateIso(guide.publishedAt), editorialDateIso(guide.reviewedAt)) ?? asIso(editorialDateIso(guide.publishedAt)),
          ...(share ? { images: [{ loc: share.url, ...(share.alt ? { title: share.alt } : {}) }] } : {}),
        };
      }),
    ...published
      .filter((article) => article.contentType === "GUIDE" && !isMergedGuide(article.slug))
      .map((article) => {
        const ownImages = articleSitemapImages(article);
        const fallback = ownImages.length === 0
          ? resolveArticleFallbackShareImage(article, subjectImages, effectiveArticleSubjectCodes(article), titleBySlug)
          : undefined;
        const images = ownImages.length > 0
          ? ownImages
          : fallback
            ? [{ loc: fallback.url, ...(fallback.alt ? { title: fallback.alt } : {}) }]
            : [];
        return {
          loc: absoluteUrl(`/guides/${article.slug}`),
          lastmod: articleModifiedTime(article.publishedAt, article.reviewedAt) ?? asIso(article.publishedAt),
          ...(images.length ? { images } : {}),
        };
      }),
  ];
  return {
    complete: loaded !== null,
    entries: uniqueEntries([
      { loc: absoluteUrl("/guides"), lastmod: maxIso(items.map((item) => item.lastmod)) },
      ...items,
    ]),
  };
}

export async function articleSitemapEntries(): Promise<SitemapCollection> {
  const [loaded, loadedResources] = await Promise.all([
    safeList<PublicArticle>("/articles?view=summary"),
    safeList<PublicResource>("/resources"),
  ]);
  const published = loaded ?? [];
  const publishedTypes = new Map(published.map((article) => [article.slug, article.contentType]));
  const titleBySlug = new Map(subjects.map((subject) => [subject.slug, subject.title]));
  const subjectImages = buildSubjectShareImageMap(published, titleBySlug);
  const authorLastmod = new Map<string, string | undefined>();
  const recordAuthorDate = (slug: string | undefined, iso: string | undefined) => {
    if (!slug) return;
    const prev = authorLastmod.get(slug);
    if (!authorLastmod.has(slug) || (iso && (!prev || iso > prev))) authorLastmod.set(slug, iso);
  };
  for (const article of published) {
    const iso = articleModifiedTime(article.publishedAt, article.reviewedAt) ?? asIso(article.publishedAt);
    recordAuthorDate(article.authorProfile?.slug, iso);
    recordAuthorDate(article.reviewerProfile?.slug, iso);
  }
  for (const resource of loadedResources ?? []) {
    const iso = asIso(resource.reviewedAt ?? resource.publishedAt);
    recordAuthorDate(resource.authorProfile?.slug, iso);
    recordAuthorDate(resource.reviewerProfile?.slug, iso);
  }
  const articleItems: SitemapEntry[] = [
    ...withoutMergedArticles(articles).filter((article) => !publishedTypes.has(article.slug) || publishedTypes.get(article.slug) !== "GUIDE").map((article) => ({
      loc: absoluteUrl(`/articles/${article.slug}`),
      lastmod: articleModifiedTime(editorialDateIso(article.publishedAt), editorialDateIso(article.reviewedAt)) ?? asIso(editorialDateIso(article.publishedAt)),
    })),
    ...published
      .filter((article) => article.contentType !== "GUIDE" && !isMergedArticle(article.slug))
      .map((article) => {
        const ownImages = articleSitemapImages(article);
        const fallback = ownImages.length === 0
          ? resolveArticleFallbackShareImage(article, subjectImages, effectiveArticleSubjectCodes(article), titleBySlug)
          : undefined;
        const images = ownImages.length > 0
          ? ownImages
          : fallback
            ? [{ loc: fallback.url, ...(fallback.alt ? { title: fallback.alt } : {}) }]
            : [];
        return {
          loc: absoluteUrl(`/articles/${article.slug}`),
          lastmod: articleModifiedTime(article.publishedAt, article.reviewedAt) ?? asIso(article.publishedAt),
          ...(images.length ? { images } : {}),
        };
      }),
  ];
  const lessonNoteDates = published
    .filter(isLessonNote)
    .map((article) => articleModifiedTime(article.publishedAt, article.reviewedAt) ?? asIso(article.publishedAt));
  return {
    complete: loaded !== null,
    entries: uniqueEntries([
      { loc: absoluteUrl("/articles"), lastmod: maxIso(articleItems.map((item) => item.lastmod)) },
      ...(lessonNoteDates.length > 0 ? [{ loc: absoluteUrl(LESSON_NOTES_PATH), lastmod: maxIso(lessonNoteDates) }] : []),
      ...articleItems,
      ...[...authorLastmod.entries()].map(([slug, lastmod]) => ({ loc: absoluteUrl(`/authors/${slug}`), lastmod })),
    ]),
  };
}

export async function subjectSitemapEntries(): Promise<SitemapCollection> {
  const [loaded, loadedArticles] = await Promise.all([
    safeList<PublicTaxonomy>("/subjects"),
    safeList<PublicArticle>("/articles?view=summary"),
  ]);
  const published = loaded ?? [];
  const titleBySlug = new Map(subjects.map((subject) => [subject.slug, subject.title]));
  const shareImages = buildSubjectShareImageMap(loadedArticles ?? [], titleBySlug);
  const imageFor = (slug: string): SitemapImage[] | undefined => {
    const chart = subjectShareImageFor(shareImages, slug, titleBySlug.get(slug) ?? slug);
    return chart ? [{ loc: chart.url, ...(chart.alt ? { title: chart.alt } : {}) }] : undefined;
  };
  const subjectItems: SitemapEntry[] = [
    ...subjects.map((subject) => {
      const phase11 = phase11SubjectContent[subject.slug as Phase11SubjectSlug];
      const images = imageFor(subject.slug);
      return {
        loc: absoluteUrl(`/subjects/${subject.slug}`),
        lastmod: phase11 ? asIso(phase11DateIso(phase11.reviewedAt)) : undefined,
        ...(images ? { images } : {}),
      };
    }),
    ...published.map((subject) => {
      const images = imageFor(subject.slug);
      return {
        loc: absoluteUrl(`/subjects/${subject.slug}`),
        lastmod: asIso(subject.updatedAt),
        ...(images ? { images } : {}),
      };
    }),
  ];
  const subjectLastmodBySlug = new Map<string, string | undefined>();
  for (const item of subjectItems) {
    const slug = item.loc.split("/subjects/")[1];
    if (!slug) continue;
    const prev = subjectLastmodBySlug.get(slug);
    if (!prev || (item.lastmod && item.lastmod > prev)) subjectLastmodBySlug.set(slug, item.lastmod ?? undefined);
  }
  const latestSubjectLastmod = maxIso(subjectItems.map((item) => item.lastmod));
  return {
    complete: loaded !== null,
    entries: uniqueEntries([
      { loc: absoluteUrl("/subjects"), lastmod: latestSubjectLastmod },
      ...subjectItems,
      // The chapter-by-chapter bank: chapters, counts and free samples are public; locked questions are not.
      { loc: absoluteUrl("/questions/subjects"), lastmod: latestSubjectLastmod },
      ...subjects
        .filter((subject) => SYLLABUS[subject.slug])
        .map((subject) => {
          const images = imageFor(subject.slug);
          return {
            loc: absoluteUrl(`/questions/subjects/${subject.slug}`),
            lastmod: subjectLastmodBySlug.get(subject.slug) ?? latestSubjectLastmod,
            ...(images ? { images } : {}),
          };
        }),
    ]),
  };
}

export async function topicSitemapEntries(): Promise<SitemapCollection> {
  const loaded = await safeList<PublicTaxonomy>("/topics");
  if (loaded === null) return { complete: false, entries: [] };

  const subjectCodes = Object.keys(SYLLABUS);
  const syllabusEntries: SitemapEntry[] = [];
  if (subjectCodes.length > 0) {
    const [statsList, loadedArticles] = await Promise.all([
      Promise.all(
        subjectCodes.map(async (subjectCode) => {
          try {
            const stats = await apiGetPublic<SubjectChapterStats>(
              `/questions/chapter-stats?subjectCode=${encodeURIComponent(subjectCode)}`,
            );
            return [subjectCode, stats] as const;
          } catch {
            return [subjectCode, null] as const;
          }
        }),
      ),
      safeList<PublicArticle>("/articles?view=summary"),
    ]);
    const latestArticleBySubject = new Map<string, string>();
    for (const article of loadedArticles ?? []) {
      const iso = articleModifiedTime(article.publishedAt, article.reviewedAt) ?? asIso(article.publishedAt);
      if (!iso) continue;
      for (const code of effectiveArticleSubjectCodes(article)) {
        const prev = latestArticleBySubject.get(code);
        if (!prev || iso > prev) latestArticleBySubject.set(code, iso);
      }
    }
    for (const [subjectCode, stats] of statsList) {
      const lastmod = latestArticleBySubject.get(subjectCode);
      for (const topic of indexableSubjectTopics(subjectCode, stats)) {
        syllabusEntries.push({
          loc: absoluteUrl(`/topics/${topic.slug}`),
          ...(lastmod ? { lastmod } : {}),
        });
      }
    }
  }

  return {
    complete: true,
    entries: uniqueEntries([
      ...loaded.map((topic) => ({
        loc: absoluteUrl(`/topics/${topic.slug}`),
        lastmod: asIso(topic.updatedAt),
      })),
      ...syllabusEntries,
    ]),
  };
}

export async function courseSitemapEntries(): Promise<SitemapCollection> {
  const loaded = await safeList<PublicCourse>("/courses");
  return {
    complete: loaded !== null,
    entries: uniqueEntries((loaded ?? []).map((course) => {
      const cover = course.coverUrl?.trim();
      const imageLoc = cover ? absoluteMediaUrl(cover) : null;
      return {
        loc: absoluteUrl(`/courses/${course.slug}`),
        lastmod: asIso(course.updatedAt),
        ...(imageLoc ? { images: [{ loc: imageLoc, ...(course.title?.trim() ? { title: course.title.trim() } : {}) }] } : {}),
      };
    })),
  };
}

export async function resourceSitemapEntries(): Promise<SitemapCollection> {
  const [loaded, loadedCourses, loadedArticles] = await Promise.all([
    safeList<PublicResource>("/resources"),
    safeList<PublicCourse>("/courses"),
    safeList<PublicArticle>("/articles?view=summary"),
  ]);
  const published = (loaded ?? []).filter((resource) => !isBookletArchiveResource(resource));
  const titleBySlug = new Map(subjects.map((subject) => [subject.slug, subject.title]));
  const subjectImages = buildSubjectShareImageMap(loadedArticles ?? [], titleBySlug);
  const courseCovers = buildCourseCoverMap(loadedCourses ?? []);
  // Author profile URLs are listed once in articles.xml (covering both article
  // and resource contributors) so no /authors/<slug> URL is duplicated across sitemaps.
  // The free-videos landing page is indexable whenever external free lectures OR
  // published course free-preview sessions exist.
  const freeVideos = published.filter((resource) => resource.kind === "VIDEO" && Boolean(resource.externalUrl));
  const previewCourses = (loadedCourses ?? []).filter((course) => (course.previewCount ?? 0) > 0);
  const resourceItems: SitemapEntry[] = published.map((resource) => {
    const shareImage = resourceShareImage(resource, subjectImages, courseCovers, resource.title ?? undefined);
    return {
      loc: absoluteUrl(`/resources/${resource.slug}`),
      lastmod: asIso(resource.reviewedAt ?? resource.publishedAt),
      ...(shareImage ? { images: [{ loc: shareImage.url, ...(shareImage.alt ? { title: shareImage.alt } : {}) }] } : {}),
    };
  });
  return {
    complete: loaded !== null,
    entries: uniqueEntries([
      { loc: absoluteUrl("/resources"), lastmod: maxIso(resourceItems.map((item) => item.lastmod)) },
      {
        loc: absoluteUrl("/free-videos"),
        lastmod: maxIso([
          ...freeVideos.map((v) => v.reviewedAt ?? v.publishedAt),
          ...previewCourses.map((c) => c.updatedAt),
        ]),
      },
      ...resourceItems,
    ]),
  };
}

/**
 * The student-results page, only while it has published rows: with none it
 * renders noindex, and a sitemap must not list a page that asks not to be
 * indexed. An unreachable API leaves it out rather than failing the sitemap.
 */
export async function resultsSitemapEntries(): Promise<SitemapEntry[]> {
  try {
    const summary = await apiGetPublic<{ total: number }>("/achievements/summary");
    return summary && summary.total > 0 ? [{ loc: absoluteUrl("/results") }] : [];
  } catch {
    return [];
  }
}

/**
 * Listing pages that render a "coming soon" state -- and noindex -- while
 * their feature has nothing published, keyed by the availability count that
 * decides it. Like the results page, each is listed only while it has content,
 * and an unreachable API leaves them out (the pages are noindex then too).
 * /consultations is not one: it always shows its plans and prices, even
 * before a bookable slot exists.
 */
const LISTING_COUNTS: Record<string, keyof Availability> = {
  "/courses": "courses",
  "/exams": "exams",
  "/instructors": "instructors",
};

async function loadAvailability(): Promise<Availability | null> {
  try {
    return await apiGetPublic<Availability>("/site/availability");
  } catch {
    return null;
  }
}

/** Genuine data-driven lastmod map for dynamic hub pages listed in pages.xml. */
export async function pagesSitemapLastmods(): Promise<Map<string, string>> {
  const [loadedArticles, loadedCourses, loadedResources, loadedExams] = await Promise.all([
    safeList<PublicArticle>("/articles?view=summary"),
    safeList<PublicCourse>("/courses"),
    safeList<PublicResource>("/resources"),
    safeList<{ updatedAt?: string | null; createdAt?: string | null }>("/exams"),
  ]);
  const map = new Map<string, string>();
  const articleList = loadedArticles ?? [];
  const latestCourse = maxIso((loadedCourses ?? []).map((course) => course.updatedAt));
  const latestResource = maxIso(
    (loadedResources ?? [])
      .filter((resource) => !isBookletArchiveResource(resource))
      .map((resource) => resource.reviewedAt ?? resource.publishedAt),
  );
  const latestArticle = maxIso(
    articleList.map((article) => articleModifiedTime(article.publishedAt, article.reviewedAt) ?? asIso(article.publishedAt)),
  );
  const latestBudgetArticle = maxIso(
    articleList
      .filter((article) => article.slug.endsWith("-questions-per-year"))
      .map((article) => articleModifiedTime(article.publishedAt, article.reviewedAt) ?? asIso(article.publishedAt)),
  );
  const latestExam = maxIso((loadedExams ?? []).map((exam) => exam.updatedAt ?? exam.createdAt));
  const latestStaticHub = "2026-12-20T00:00:00.000Z";
  const latestPhase42Tool = "2026-12-21T00:00:00.000Z";
  const latestPhase44Tool = "2026-12-22T00:00:00.000Z";
  const latestPhase46 = "2026-12-22T01:00:00.000Z";
  const latestPhase50 = "2026-12-22T12:00:00.000Z";
  const latestPhase51 = "2026-12-22T15:30:00.000Z";
  const latestPhase52 = "2026-12-22T16:30:00.000Z";
  const latestPhase53 = "2026-12-22T18:00:00.000Z";
  const latestPhase54 = "2026-12-23T06:00:00.000Z";
  const latestPhase55 = "2026-12-25T00:00:00.000Z";
  const latestPhase57 = "2026-12-25T11:00:00.000Z";
  const latestPhase58 = "2026-12-25T15:30:00.000Z";
  const latestPhase59 = "2026-12-25T17:00:00.000Z";
  const latestPhase60 = "2026-12-25T19:45:00.000Z";
  const latestPhase78 = "2026-12-26T10:00:00.000Z";
  const latestHome = maxIso([latestArticle, latestCourse, latestResource, latestPhase78]);
  const latestStore = maxIso([latestCourse, latestResource, latestPhase78]);
  if (latestHome) {
    map.set("/", latestHome);
    map.set("/evidence", latestHome);
  }
  map.set("/consultations", latestPhase78);
  map.set("/topics", latestPhase78);
  map.set("/about", latestPhase78);
  map.set("/editorial-policy", latestPhase78);
  map.set("/english-vocab", latestStaticHub);
  map.set("/percent-calculator", latestPhase42Tool);
  map.set("/phd", latestPhase78);
  map.set("/study-planner", latestPhase78);
  map.set("/subject-planner", latestPhase52);
  map.set("/poster-1406", latestPhase46);
  map.set("/gpa-calculator", latestPhase54);
  map.set("/students", latestPhase78);
  map.set("/apply", latestPhase78);
  map.set("/brilliant-talents", latestPhase57);
  map.set("/cs-tools", latestPhase55);
  map.set("/curriculum", latestPhase55);
  map.set("/term-gpa", latestPhase54);
  map.set("/gpa-convert", latestPhase58);
  map.set("/universities", latestPhase78);
  map.set("/selection-simulator", latestPhase51);
  map.set("/rank-calculator/master-computer-engineering", latestPhase59);
  if (latestCourse) {
    map.set("/courses", maxIso([latestCourse, latestPhase78]) ?? latestCourse);
    map.set("/instructors", maxIso([latestCourse, latestPhase78]) ?? latestCourse);
  }
  if (latestStore) {
    map.set("/products", latestStore);
  }
  const latestBudget = maxIso([latestBudgetArticle, latestPhase78]);
  if (latestBudget) {
    map.set("/budget", latestBudget);
  }
  if (latestExam) {
    map.set("/exams", maxIso([latestExam, latestPhase78]) ?? latestExam);
  }
  return map;
}

/** The given paths, minus listing pages that currently have nothing on them. */
export async function withoutEmptyListings(paths: readonly string[]): Promise<string[]> {
  const availability = await loadAvailability();
  return paths.filter((path) => {
    const key = LISTING_COUNTS[path];
    return !key || Boolean(availability && availability[key]);
  });
}

export async function reportCardSitemapEntries(): Promise<SitemapEntry[]> {
  // /report-cards always renders the verified 1,982-scorecard (1400-1405) aggregate dataset
  // and 28 university-program admission rank tables even before individual opt-in cards exist.
  return [{ loc: absoluteUrl("/report-cards"), lastmod: "2026-12-26T10:00:00.000Z" }];
}

/** Deterministic lastmod dates for child sitemaps that include recent static editorial waves. */
export function staticSitemapIndexLastmod(sitemapPath: string): string | undefined {
  if (sitemapPath === "/sitemaps/guides.xml") {
    return maxIso([
      ...phase33Guides.map((g) => g.reviewedAtIso),
      ...phase35PhdGuides.map((g) => g.reviewedAtIso),
      ...phase36Guides.map((g) => g.reviewedAtIso),
      ...phase37UniversityGuides.map((g) => g.reviewedAtIso),
      ...phase38StrategicGuides.map((g) => g.reviewedAtIso),
      ...phase41Guides.map((g) => g.reviewedAtIso),
      ...phase47Guides.map((g) => g.reviewedAtIso),
      ...phase51Guides.map((g) => g.reviewedAtIso),
      ...phase52Guides.map((g) => g.reviewedAtIso),
      ...phase54Guides.map((g) => g.reviewedAtIso),
      ...phase55Guides.map((g) => g.reviewedAtIso),
      ...phase57Guides.map((g) => g.reviewedAtIso),
      ...phase58Guides.map((g) => g.reviewedAtIso),
      ...phase80Guides.map((g) => g.reviewedAtIso),
      ...phase81Guides.map((g) => g.reviewedAtIso),
      ...phase82Guides.map((g) => g.reviewedAtIso),
      ...phase84Guides.map((g) => g.reviewedAtIso),
      ...phase86Guides.map((g) => g.reviewedAtIso),
      ...phase88Guides.map((g) => g.reviewedAtIso),
      "2026-12-26T10:00:00.000Z",
    ]);
  }
  if (
    sitemapPath === "/sitemaps/pages.xml" ||
    sitemapPath === "/sitemaps/videos.xml" ||
    sitemapPath === "/sitemaps/report-cards.xml" ||
    sitemapPath === "/sitemaps/articles.xml" ||
    sitemapPath === "/sitemaps/courses.xml" ||
    sitemapPath === "/sitemaps/resources.xml" ||
    sitemapPath === "/sitemaps/subjects.xml" ||
    sitemapPath === "/sitemaps/topics.xml" ||
    sitemapPath === "/sitemaps/admissions.xml"
  ) {
    return "2026-12-26T10:00:00.000Z";
  }
  return undefined;
}

const ADMISSIONS_GUIDE_SLUGS = new Set([
  "computer-it-cs-comparison",
  "computer-engineering-master-specializations",
  "information-technology-specializations-careers",
  "computer-science-specializations-research",
  "how-to-read-master-scorecard",
  "percent-rank-scenarios",
  "compare-computer-universities",
  "master-field-selection-guide",
]);

/**
 * The field-selection hub and finder only. Each booklet code and institution
 * also has a page, but hundreds of near-identical pages are the programmatic
 * SEO the owner has not approved yet (CLAUDE.md); those pages are noindex.
 */
export async function admissionsSitemapEntries(): Promise<SitemapCollection> {
  const loadedArticles = await safeList<PublicArticle>("/articles?view=summary");
  const admissionsLastmod = maxIso(
    (loadedArticles ?? [])
      .filter((article) => ADMISSIONS_GUIDE_SLUGS.has(article.slug))
      .map((article) => articleModifiedTime(article.publishedAt, article.reviewedAt) ?? asIso(article.publishedAt)),
  );
  const officialTrackLastmod = maxIso(
    guides
      .filter((guide) => guide.slug.endsWith("-1406"))
      .map((guide) => articleModifiedTime(editorialDateIso(guide.publishedAt), editorialDateIso(guide.reviewedAt)) ?? asIso(editorialDateIso(guide.publishedAt))),
  );
  const programsLastmod = maxIso([admissionsLastmod, officialTrackLastmod]);
  return {
    complete: true,
    entries: uniqueEntries([
      { loc: absoluteUrl("/admissions"), ...(admissionsLastmod ? { lastmod: admissionsLastmod } : {}) },
      { loc: absoluteUrl("/programs"), ...(programsLastmod ? { lastmod: programsLastmod } : {}) },
    ]),
  };
}

export function sitemapXml(entries: SitemapEntry[]) {
  const unique = uniqueEntries(entries);
  const hasImages = unique.some((entry) => Boolean(entry.images?.length));
  const urls = unique.map((entry) => {
    const imagesXml = (entry.images ?? []).map((image) => (
      `<image:image><image:loc>${escapeXml(image.loc)}</image:loc>${image.title ? `<image:title>${escapeXml(image.title)}</image:title>` : ""}</image:image>`
    )).join("");
    return `<url><loc>${escapeXml(entry.loc)}</loc>${entry.lastmod ? `<lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ""}${imagesXml}</url>`;
  }).join("");
  const imageNs = hasImages ? ` xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"` : "";
  return `<?xml version="1.0" encoding="UTF-8"?>` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${imageNs}>${urls}</urlset>`;
}

// no-store everywhere: the CDN in front of the site (WCDN) ignores s-maxage and kept a sitemap without
// the bank pages for ten days (found 2026-10-29). Crawlers fetch these rarely, so the origin can answer each time.
export function sitemapResponse(entries: SitemapEntry[], complete = true) {
  return new Response(sitemapXml(entries), {
    status: complete ? 200 : 503,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "no-store",
      ...(complete ? {} : { "Retry-After": "300" }),
    },
  });
}
