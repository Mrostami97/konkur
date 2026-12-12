"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { Glyph } from "../../components/SubjectIcon";
import { toPersianDigits } from "../../lib/format";
import { foldSearch, scoreSearch } from "../../lib/site-nav";
import { LibraryFilters, useLibraryFilters } from "../lesson-notes/LibraryFilters";
import { SHELVES } from "./shelves";

export interface ArticleRow {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  shelves: string[];
  byline: string;
  date: string | null;
  minutes: number;
}

function shelfOf(row: ArticleRow) {
  return SHELVES.find((shelf) => shelf.key === row.shelves[0]) ?? SHELVES[0];
}

function ArticleCard({ row, lead = false }: { row: ArticleRow; lead?: boolean }) {
  const shelf = shelfOf(row);
  return (
    <Link href={`/articles/${row.slug}`} prefetch={false} className={`al-card${lead ? " al-card-lead" : ""}`} data-tone={shelf.tone}>
      <span className="al-card-shelf">
        <span className="al-card-icon"><Glyph name={shelf.icon} /></span>
        {shelf.label}
      </span>
      <h2 className="al-card-title">{row.title}</h2>
      <p className="al-card-summary">{row.summary}</p>
      <span className="al-card-meta">
        <span>{row.byline}{row.date ? ` · ${row.date}` : ""}</span>
        <span className="al-card-time">
          <Glyph name="pace" />
          {toPersianDigits(row.minutes)} دقیقه
        </span>
      </span>
    </Link>
  );
}

/**
 * The library: shelves to narrow by, a search over titles and summaries, and
 * the newest article leading when nothing is filtered. Every card is in the
 * server-rendered page; filtering only hides some, so crawlers see them all.
 */
export function ArticlesExplorer({ rows, notice }: { rows: ArticleRow[]; notice?: ReactNode }) {
  const categories = useMemo(() => SHELVES.filter((item) => rows.some((row) => row.shelves.includes(item.key))), [rows]);
  const { filters, update } = useLibraryFilters(categories.map((item) => item.key));
  const needle = foldSearch(filters.q);
  const matches = useMemo(() => {
    const timed = rows.filter((row) => !filters.minutes || row.minutes <= Number(filters.minutes));
    if (!needle) return timed;
    return timed.map((row) => ({ row, score: scoreSearch(row.title, [row.summary, row.byline, ...row.tags].join(" "), needle) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .map(({ row }) => row);
  }, [rows, filters.minutes, needle]);
  const counts = new Map<string, number>();
  for (const row of matches) for (const key of row.shelves) counts.set(key, (counts.get(key) ?? 0) + 1);
  const visible = filters.shelf ? matches.filter((row) => row.shelves.includes(filters.shelf)) : matches;
  const featured = !filters.shelf && !filters.minutes && !needle && visible.length >= 4;
  const lead = featured ? visible[0] : null;
  const side = featured ? visible.slice(1, 3) : [];
  const rest = featured ? visible.slice(3) : visible;

  return (
    <div className="al-wrap al-body">
      <LibraryFilters filters={filters} update={update} label="مقاله" example="جست‌وجوی مقاله، موضوع یا نویسنده" count={visible.length}>
        <div className="al-shelves" role="group" aria-label="دسته‌بندی مقاله‌ها">
          <button type="button" aria-pressed={!filters.shelf} onClick={() => update({ shelf: "" })}>
            <Glyph name="layers" />همه <span>{toPersianDigits(matches.length)}</span>
          </button>
          {categories.map((item) => (
            <button type="button" key={item.key} aria-pressed={filters.shelf === item.key} data-tone={item.tone}
              onClick={() => update({ shelf: filters.shelf === item.key ? "" : item.key })}>
              <Glyph name={item.icon} />
              {item.label} <span>{toPersianDigits(counts.get(item.key) ?? 0)}</span>
            </button>
          ))}
        </div>
      </LibraryFilters>

      {notice}

      {lead && (
        <section className="al-featured" aria-label="تازه‌ترین مقاله‌ها">
          <ArticleCard row={lead} lead />
          <div className="al-featured-side">
            {side.map((row) => <ArticleCard row={row} key={row.slug} />)}
          </div>
        </section>
      )}

      {rest.length > 0 && (
        <div className="al-grid">
          {rest.map((row) => <ArticleCard row={row} key={row.slug} />)}
        </div>
      )}
    </div>
  );
}
