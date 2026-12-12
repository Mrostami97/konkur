"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Glyph } from "../../components/SubjectIcon";
import { toPersianDigits } from "../../lib/format";

const initial = { q: "", shelf: "", minutes: "" };
type Filters = typeof initial;

// Render the full library for crawlers and before hydration. Keep changes in the
// current history entry so returning from a detail page restores the same view.
export function useLibraryFilters(shelves: string[]) {
  const [filters, setFilters] = useState(initial);
  const available = shelves.join(",");
  useEffect(() => {
    const restore = () => {
      const params = new URLSearchParams(window.location.search);
      const shelf = params.get("shelf") ?? "";
      const minutes = params.get("minutes") ?? "";
      setFilters({
        q: Array.from(params.get("q") ?? "").slice(0, 120).join(""),
        shelf: available.split(",").includes(shelf) ? shelf : "",
        minutes: ["5", "10"].includes(minutes) ? minutes : "",
      });
    };
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [available]);

  function update(changes: Partial<Filters>) {
    const next = { ...filters, ...changes };
    setFilters(next);
    const url = new URL(window.location.href);
    for (const [name, value] of Object.entries(next)) {
      if (value) url.searchParams.set(name, value);
      else url.searchParams.delete(name);
    }
    url.hash = "";
    try {
      window.history.replaceState(null, "", url);
    } catch {
      // Filtering remains available when the browser throttles history writes.
    }
  }
  return { filters, update };
}

export function LibraryFilters({
  filters, update, label, example, count, children,
}: {
  filters: Filters;
  update: (changes: Partial<Filters>) => void;
  label: string;
  example: string;
  count: number;
  children: ReactNode;
}) {
  const active = Boolean(filters.q || filters.shelf || filters.minutes);
  return (
    <div className="al-toolbar" role="search" aria-label={`جست‌وجو در ${label}‌ها`}>
      <div className="al-fields">
        <label className="al-search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
          <input type="search" autoComplete="off" maxLength={120} value={filters.q} onChange={(event) => update({ q: event.target.value })}
            placeholder={example} aria-label={`جست‌وجو در ${label}‌ها`} />
        </label>
        <label className="al-time">
          <Glyph name="pace" />
          <select aria-label="زمان مطالعه" value={filters.minutes} onChange={(event) => update({ minutes: event.target.value })}>
            <option value="">زمان مطالعه</option>
            <option value="5">تا ۵ دقیقه</option>
            <option value="10">تا ۱۰ دقیقه</option>
          </select>
        </label>
      </div>
      {children}
      <div className="al-result">
        <span role="status" aria-atomic="true">
          {count ? `${toPersianDigits(count)} ${label}` : `با این فیلترها ${label}‌ای پیدا نشد. عبارت کوتاه‌تری را امتحان کن.`}
        </span>
        {active && <button type="button" onClick={() => update(initial)}><Glyph name="restart" />پاک کردن فیلترها</button>}
        {!count && filters.q.trim() && <Link href={`/search?q=${encodeURIComponent(filters.q.trim())}`}>جست‌وجو در کل سایت ←</Link>}
      </div>
    </div>
  );
}
