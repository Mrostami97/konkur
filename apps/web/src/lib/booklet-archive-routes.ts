import { bookletCollectionsForYear, bookletYears, getBookletEntry } from "../content/exam-booklet-archive";

export const BOOKLET_ARCHIVE_PATH = "/guides/booklets-and-answer-keys";
export const DEFAULT_BOOKLET_YEAR = 1404;

export function bookletArchiveHref(year: number, collection?: string, track?: string) {
  return [BOOKLET_ARCHIVE_PATH, year, collection, track].filter(Boolean).join("/");
}

export function getBookletArchiveSelection(segments: readonly string[] = []) {
  const [yearSegment, collectionSlug, trackSlug] = segments;
  if (segments.length > 3 || (yearSegment && !/^\d{4}$/.test(yearSegment))) return null;

  const year = yearSegment ? Number(yearSegment) : DEFAULT_BOOKLET_YEAR;
  if (!bookletYears.includes(year)) return null;
  const entry = collectionSlug ? getBookletEntry(year, collectionSlug) : undefined;
  if (collectionSlug && !entry) return null;
  const track = trackSlug ? entry?.tracks.find((item) => item.slug === trackSlug && item.sources?.length) : undefined;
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
        ...(entry?.tracks ?? []).filter((track) => track.sources?.length).map((track) => ({
          selection: [...selection, track.slug],
          path: bookletArchiveHref(year, collection.slug, track.slug),
        })),
      ];
    }),
  ]);
}
