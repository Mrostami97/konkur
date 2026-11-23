import { bookletCollectionsForYear, bookletYears, getBookletEntry } from "../content/exam-booklet-archive";

export const BOOKLET_ARCHIVE_PATH = "/guides/booklets-and-answer-keys";
export const DEFAULT_BOOKLET_YEAR = 1405;
/** Recent years kept in the sitemap and index; older single-link archive views stay accessible (200) with noindex. */
export const INDEXABLE_BOOKLET_MIN_YEAR = 1400;

export const BOOKLET_ARCHIVE_RESOURCE_KINDS = new Set(["QUESTION_BOOKLET", "ANSWER_KEY", "CORRECTION"]);

export function isBookletArchiveResource(resource: { slug: string; kind?: string | null }): boolean {
  return resource.slug.startsWith("booklet-") && Boolean(resource.kind && BOOKLET_ARCHIVE_RESOURCE_KINDS.has(resource.kind));
}

export function bookletArchiveHref(year: number, collection?: string, track?: string) {
  return [BOOKLET_ARCHIVE_PATH, year, collection, track].filter(Boolean).join("/");
}

export function isIndexableBookletSelection(selection: { year: number; track?: unknown; path: string }): boolean {
  if (selection.path === BOOKLET_ARCHIVE_PATH) return true;
  if (selection.track) return false;
  return selection.year >= INDEXABLE_BOOKLET_MIN_YEAR;
}

export function getBookletArchiveSelection(segments: readonly string[] = []) {
  const [yearSegment, collectionSlug, trackSlug] = segments;
  if (segments.length > 3 || (yearSegment && !/^\d{4}$/.test(yearSegment))) return null;

  const year = yearSegment ? Number(yearSegment) : DEFAULT_BOOKLET_YEAR;
  if (!bookletYears.includes(year)) return null;
  const entry = collectionSlug ? getBookletEntry(year, collectionSlug) : undefined;
  if (collectionSlug && !entry) return null;
  const track = trackSlug
    ? entry?.tracks.find((item) => item.slug === trackSlug && Boolean(item.hostedFiles?.length || item.sources?.length))
    : undefined;
  if (trackSlug && !track) return null;

  return {
    year,
    entry,
    track,
    path: yearSegment ? bookletArchiveHref(year, collectionSlug, trackSlug) : BOOKLET_ARCHIVE_PATH,
  };
}

export function bookletArchiveSubpages() {
  return bookletYears.flatMap((year) => [
    { selection: [String(year)], path: bookletArchiveHref(year) },
    ...bookletCollectionsForYear(year).flatMap((collection) => {
      const entry = getBookletEntry(year, collection.slug);
      const selection = [String(year), collection.slug];
      return [
        { selection, path: bookletArchiveHref(year, collection.slug) },
        ...(entry?.tracks ?? [])
          .filter((track) => Boolean(track.hostedFiles?.length || track.sources?.length))
          .map((track) => ({
            selection: [...selection, track.slug],
            path: bookletArchiveHref(year, collection.slug, track.slug),
          })),
      ];
    }),
  ]);
}

export function indexableBookletArchiveSubpages() {
  return bookletArchiveSubpages().filter(({ selection, path }) =>
    isIndexableBookletSelection({ year: Number(selection[0]), track: selection[2], path }),
  );
}
