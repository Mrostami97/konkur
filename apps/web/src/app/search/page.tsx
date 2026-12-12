import type { Metadata } from "next";
import Link from "next/link";
import { PublicServiceError } from "../../components/PublicContent";
import { EmptyState, PageHeader } from "../../components/ui";
import { articles as allArticles, findSubject, guides, subjects } from "../../content/editorial";
import { Glyph, type GlyphName } from "../../components/SubjectIcon";
import { phase11SubjectContent, type Phase11SubjectSlug } from "../../content/phase11";
import { phase12EditorialPages } from "../../content/phase12";
import { withoutMergedArticles, withoutMergedGuides } from "../../lib/merged-pages";
import { apiGetPublic } from "../../lib/api";
import { toPersianDigits } from "../../lib/format";
import { pageMetadata } from "../../lib/seo";
import { foldSearch, scoreSearch, searchDestinations } from "../../lib/site-nav";
import "./search.css";

const articles = withoutMergedArticles(allArticles);

type SearchResultType = "ARTICLE" | "RESOURCE" | "SUBJECT" | "TOPIC" | "CONTRIBUTOR";
interface SearchItem {
  type: SearchResultType;
  slug: string;
  title: string;
  summary: string | null;
  href: string;
  metadata?: Record<string, unknown>;
}
interface SearchResponse {
  items: SearchItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export const metadata: Metadata = pageMetadata({
  title: "جست‌وجوی محتوای کنکور کامپیوتر",
  description: "جست‌وجوی یکپارچه میان درس‌ها، مباحث، راهنماها، مقاله‌ها، منابع و نویسندگان کنکور کامپیوتر.",
  path: "/search",
  noIndex: true,
});

const typeLabels: Record<SearchResultType, string> = {
  ARTICLE: "مقاله یا راهنما",
  RESOURCE: "منبع آموزشی",
  SUBJECT: "درس",
  TOPIC: "مبحث",
  CONTRIBUTOR: "نویسنده",
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function pageNumber(value: string | string[] | undefined) {
  const parsed = Number.parseInt(firstValue(value), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

function searchHref(query: string, page: number) {
  const parameters = new URLSearchParams({ q: query });
  if (page > 1) parameters.set("page", String(page));
  return `/search?${parameters.toString()}`;
}

const shortcuts: Record<string, GlyphName> = {
  "/daily": "bolt",
  "/rank-calculator/master-computer-engineering": "target",
  "/questions/subjects": "list",
  "/free-videos": "play",
  "/lesson-notes": "book",
  "/budget": "curve",
};

const suggested = Object.keys(shortcuts).flatMap((href) =>
  searchDestinations.filter((entry) => entry.href === href),
);

function Shortcuts({ entries, title }: { entries: typeof searchDestinations; title: string }) {
  return (
    <section className="search-jump" aria-labelledby="search-jump-title">
      <h2 id="search-jump-title">{title}</h2>
      <div>
        {entries.map((entry) => (
          <Link key={entry.href} href={entry.href} prefetch={false}>
            <span><Glyph name={shortcuts[entry.href] ?? "compass"} /></span>
            <strong>{entry.title}</strong>
            <Glyph name="arrowLeft" />
          </Link>
        ))}
      </div>
    </section>
  );
}

function SearchCards({ items }: { items: SearchItem[] }) {
  return (
    <div className="article-grid">
      {items.map((item) => (
        <Link className="article-card" href={item.href} key={item.href} prefetch={false}>
          <span className="article-meta">{typeLabels[item.type]}</span>
          <h3>{item.title}</h3>
          {item.summary && <p>{item.summary}</p>}
          <span className="text-link">مشاهده ←</span>
        </Link>
      ))}
    </div>
  );
}

function legacySearch(query: string): SearchItem[] {
  const candidates = [
    ...withoutMergedGuides([...guides, ...phase12EditorialPages]).map((item) => ({
      type: "ARTICLE" as const,
      slug: item.slug,
      title: item.title,
      summary: item.description,
      href: `/guides/${item.slug}`,
      body: [item.category, item.degree, item.field, ...item.sections.flatMap((section) => [section.title, ...(section.paragraphs ?? []), ...(section.bullets ?? []), section.note ?? ""])].join(" "),
    })),
    ...articles.map((item) => ({
      type: "ARTICLE" as const,
      slug: item.slug,
      title: item.title,
      summary: item.description,
      href: `/articles/${item.slug}`,
      body: [item.category, item.degree, item.field, ...item.sections.flatMap((section) => [section.title, ...(section.paragraphs ?? []), ...(section.bullets ?? []), section.note ?? ""])].join(" "),
    })),
    ...subjects.map((source) => findSubject(source.slug) ?? source).map((item) => {
      const phase11 = phase11SubjectContent[item.slug as Phase11SubjectSlug];
      return {
        type: "SUBJECT" as const,
        slug: item.slug,
        title: item.title,
        summary: item.description,
        href: `/subjects/${item.slug}`,
        body: [
          item.shortTitle,
          item.status1406,
          ...item.tracks,
          ...item.focus,
          phase11?.quickAnswer ?? "",
          ...(phase11?.learningPath ?? []).flatMap((step) => [step.title, step.detail]),
          ...(phase11?.commonMistakes ?? []),
          ...(item.syllabus ?? []).flatMap((section) => [section.title, ...section.topics]),
        ].join(" "),
      };
    }),
  ];
  return candidates
    .map((item) => ({ item, score: scoreSearch(item.title, `${item.summary} ${item.body}`, query) }))
    .filter(({ score }) => score > 0)
    .sort((left, right) => right.score - left.score || left.item.title.localeCompare(right.item.title, "fa"))
    .map(({ item: { body: _body, ...item } }) => item);
}

export default async function SearchPage({ searchParams: pendingSearchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const searchParams = await pendingSearchParams;
  const query = Array.from(firstValue(searchParams.q).trim()).slice(0, 120).join("");
  const searchTerm = foldSearch(query);
  const requestedPage = pageNumber(searchParams.page);
  let response: SearchResponse | null = null;
  let unavailable = false;

  if (searchTerm) {
    try {
      response = await apiGetPublic<SearchResponse>(`/content/search?q=${encodeURIComponent(query)}&page=${requestedPage}&limit=12`);
    } catch {
      unavailable = true;
    }
  }
  const firstSearch = Boolean(searchTerm) && requestedPage === 1;
  const legacyMatches = firstSearch ? legacySearch(searchTerm) : [];
  const matches = firstSearch ? searchDestinations
    .map((item) => ({ item, score: scoreSearch(item.title, item.keywords, searchTerm) }))
    .filter(({ score }) => score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, 3)
    .map(({ item }) => item) : [];
  const apiItems = response?.items ?? [];
  const seen = new Set(matches.map((item) => item.href));
  const visibleItems = [...apiItems, ...legacyMatches].filter((item) => {
    if (seen.has(item.href)) return false;
    seen.add(item.href);
    return true;
  });

  const showResults = Boolean(searchTerm) && (visibleItems.length > 0 || !matches.length);
  return (
    <main className="page-container site-search">
      <PageHeader
        eyebrow="جست‌وجو"
        title="دنبال چه می‌گردی؟"
        description="نام درس، مبحث یا ابزاری را که لازم داری بنویس."
      />
      <form className="surface-card search-form" action="/search" method="get" role="search">
        <label className="field-label" htmlFor="site-search">جست‌وجو در درس‌ها، راهنماها و ابزارها</label>
        <div className="search-fields">
          <input key={query} className="field-input" dir="auto" id="site-search" name="q" type="search" defaultValue={query} maxLength={120} placeholder="مثلاً سیستم عامل" autoComplete="off" />
          <button className="button button-primary" type="submit">جست‌وجو</button>
        </div>
        {!searchTerm && (
          <nav className="search-examples" aria-label="جست‌وجوهای پیشنهادی">
            {["الگوریتم", "هوش مصنوعی", "مدار منطقی", "ضرایب ۱۴۰۶"].map((term) => (
              <Link href={searchHref(term, 1)} key={term} prefetch={false}>{term}</Link>
            ))}
          </nav>
        )}
      </form>

      {matches.length > 0 && <Shortcuts title="دسترسی مستقیم" entries={matches} />}
      {!showResults ? null : unavailable && visibleItems.length === 0 ? (
        <PublicServiceError label="جست‌وجو" />
      ) : visibleItems.length === 0 ? (
        requestedPage > 1 ? (
          <Link className="button button-secondary" href={searchHref(query, 1)}>بازگشت به صفحهٔ اول نتایج</Link>
        ) : (
          <EmptyState title="نتیجه‌ای پیدا نشد" description={`برای «${query}» چیزی پیدا نکردیم. نام درس یا عبارت کوتاه‌تری را امتحان کن.`} />
        )
      ) : (
        <section aria-labelledby="search-results-title">
          {unavailable && <aside className="official-disclaimer"><strong>نتایج محدود</strong><p>در حال حاضر فقط بخشی از درس‌ها و راهنماها را می‌توانیم جست‌وجو کنیم.</p></aside>}
          <div className="section-heading"><div><h2 id="search-results-title">نتایج «{query}»</h2><p>{toPersianDigits(visibleItems.length)} نتیجه در این صفحه</p></div></div>
          <SearchCards items={visibleItems.slice(0, 12)} />
          {visibleItems.length > 12 && (
            <details className="search-more">
              <summary>{toPersianDigits(visibleItems.length - 12)} نتیجهٔ دیگر در این صفحه</summary>
              <SearchCards items={visibleItems.slice(12)} />
            </details>
          )}
          {response && response.totalPages > 1 && (
            <nav className="search-pages" aria-label="صفحه‌بندی نتایج">
              {response.page > 1 && <Link className="button button-secondary" href={searchHref(query, response.page - 1)}>صفحهٔ قبل</Link>}
              <span aria-current="page">صفحهٔ {toPersianDigits(response.page)} از {toPersianDigits(response.totalPages)}</span>
              {response.page < response.totalPages && <Link className="button button-secondary" href={searchHref(query, response.page + 1)}>صفحهٔ بعد</Link>}
            </nav>
          )}
        </section>
      )}
      {!matches.length && !visibleItems.length && <Shortcuts title="دسترسی سریع" entries={suggested} />}
    </main>
  );
}
