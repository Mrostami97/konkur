"use client";

import Link from "next/link";
import { type ReactNode } from "react";
import { SUBJECT_TONE, SubjectGlyph } from "../../components/SubjectIcon";
import { toPersianDigits } from "../../lib/format";
import { foldSearch, scoreSearch } from "../../lib/site-nav";
import { LibraryFilters, useLibraryFilters } from "./LibraryFilters";

type Shelf = {
  slug: string;
  title: string;
  notes: { slug: string; title: string; keywords: string; minutes: number; card: ReactNode }[];
};

// Keep the rendered math on the server and each note's original study order.
export function NotesExplorer({ shelves }: { shelves: Shelf[] }) {
  const { filters, update } = useLibraryFilters(shelves.map(({ slug }) => slug));
  const needle = foldSearch(filters.q);
  const matches = shelves.map((shelf) => ({
    ...shelf,
    notes: shelf.notes.filter((note) =>
      (!filters.minutes || note.minutes <= Number(filters.minutes)) &&
      (!needle || scoreSearch(note.title, shelf.title + " " + note.keywords, needle) > 0)),
  }));
  const shown = matches.filter((shelf) => shelf.notes.length && (!filters.shelf || shelf.slug === filters.shelf));
  const count = shown.reduce((sum, shelf) => sum + shelf.notes.length, 0);

  return (
    <>
      <LibraryFilters filters={filters} update={update} label="درس‌نامه" example="نام درس یا مبحث، مثلاً درخت" count={count}>
        <label className="ln-select">
          <span>انتخاب درس</span>
          <select value={filters.shelf} onChange={(event) => update({ shelf: event.target.value })}>
            <option value="">همهٔ درس‌ها</option>
            {matches.map((shelf) => (
              <option value={shelf.slug} key={shelf.slug}>{shelf.title} ({toPersianDigits(shelf.notes.length)})</option>
            ))}
          </select>
        </label>
        {shown.length > 1 && (
          <nav className="ln-jump" aria-label="پرش به درس‌نامه‌های هر درس">
            {shown.map((shelf) => (
              <a href={`#${shelf.slug}`} key={shelf.slug} data-tone={SUBJECT_TONE[shelf.slug] ?? "teal"}>
                <SubjectGlyph slug={shelf.slug} />
                {shelf.title}
                <span>{toPersianDigits(shelf.notes.length)}</span>
              </a>
            ))}
          </nav>
        )}
      </LibraryFilters>

      {shown.map((shelf) => (
        <section className="ln-subject" id={shelf.slug} key={shelf.slug} data-tone={SUBJECT_TONE[shelf.slug] ?? "teal"} aria-labelledby={`${shelf.slug}-title`}>
          <header className="ln-subject-head">
            <span className="ln-subject-icon"><SubjectGlyph slug={shelf.slug} /></span>
            <div>
              <h2 id={`${shelf.slug}-title`}>{shelf.title}</h2>
              <p>{toPersianDigits(shelf.notes.length)} درس‌نامه</p>
            </div>
            {shelf.slug !== "other" && (
              <span className="ln-subject-links">
                <Link href={`/subjects/${shelf.slug}`}>صفحهٔ درس</Link>
                <Link href={`/questions/subjects/${shelf.slug}`}>تست‌های این درس</Link>
              </span>
            )}
          </header>
          <ol className="ln-list">
            {shelf.notes.map((note) => <li key={note.slug}>{note.card}</li>)}
          </ol>
        </section>
      ))}
    </>
  );
}
