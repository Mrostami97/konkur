"use client";

import { useRouter } from "next/navigation";
import { type KeyboardEvent, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { apiFetch } from "../lib/api";
import { foldSearch, scoreSearch, searchDestinations } from "../lib/site-nav";

export interface HeroEntry {
  title: string;
  href: string;
  kind: string;
  keywords?: string;
}

export type CompactHeroEntry = readonly [title: string, href: string, kind: string];

export function HeroSearch({
  entries = [],
  compactEntries = [],
}: {
  entries?: HeroEntry[];
  compactEntries?: readonly CompactHeroEntry[];
}) {
  const router = useRouter();
  const listId = useId();
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [remoteEntries, setRemoteEntries] = useState<HeroEntry[]>([]);
  const fetchedRemote = useRef(false);

  const loadRemoteArticles = useCallback(() => {
    if (fetchedRemote.current) return;
    fetchedRemote.current = true;
    apiFetch<{ slug: string; title: string; contentType?: string }[]>("/articles?view=home")
      .then((rows) => {
        if (!Array.isArray(rows)) return;
        setRemoteEntries(
          rows
            .filter((row) => row?.slug && row?.title)
            .map((row) => ({
              title: row.title,
              href: row.contentType === "GUIDE" ? `/guides/${row.slug}` : `/articles/${row.slug}`,
              kind: row.contentType === "GUIDE" ? "راهنما" : "مقاله",
            })),
        );
      })
      .catch(() => {});
  }, []);

  const allEntries = useMemo(() => {
    const merged: HeroEntry[] = [
      ...searchDestinations,
      ...entries,
      ...compactEntries.map(([title, href, kind]) => ({ title, href, kind })),
      ...remoteEntries,
    ];
    const seen = new Set<string>();
    return merged.filter((entry) => !seen.has(entry.href) && Boolean(seen.add(entry.href)));
  }, [entries, compactEntries, remoteEntries]);

  const suggestions = useMemo(() => {
    const needle = foldSearch(query);
    if (needle.length < 2) return [];
    const matches = allEntries
      .map((entry) => ({ entry, score: scoreSearch(entry.title, entry.keywords ?? "", needle) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(({ entry }) => entry);
    return [...matches, {
      title: matches.length ? "نمایش همهٔ نتایج ←" : "جست‌وجو در همهٔ مطالب سایت ←",
      href: `/search?q=${encodeURIComponent(query.trim())}`,
      kind: "",
    }];
  }, [allEntries, query]);

  const showList = open && suggestions.length > 0;
  useEffect(() => {
    if (showList && active >= 0) list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [showList, active]);

  function close() {
    setOpen(false);
    setActive(-1);
  }

  function go(href: string) {
    close();
    router.push(href);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && suggestions.length) {
      event.preventDefault();
      setOpen(true);
      const n = suggestions.length;
      setActive((i) => event.key === "ArrowDown" ? (i + 1) % n : i <= 0 ? n - 1 : i - 1);
    } else if (event.key === "Escape" && showList) {
      event.preventDefault();
      close();
    } else if (event.key === "Enter" && showList && suggestions[active]) {
      event.preventDefault();
      go(suggestions[active].href);
    }
  }

  return (
    <div className="hs">
      <form className="hs-box" role="search" action="/search" method="get" onSubmit={(event) => {
        event.preventDefault();
        go(query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : "/search");
      }}>
        <label htmlFor="hs-q" className="sr-only">جست‌وجو در درس‌ها، ابزارها، دوره‌ها و مقاله‌ها</label>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
        <div className="hs-field">
          <input
            id="hs-q"
            name="q"
            type="search"
            autoComplete="off"
            placeholder="درس، دوره یا ابزار…"
            maxLength={120}
            value={query}
            role="combobox"
            aria-expanded={showList}
            aria-controls={showList ? listId : undefined}
            aria-autocomplete="list"
            aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
              setActive(-1);
              loadRemoteArticles();
            }}
            onFocus={() => {
              setOpen(true);
              loadRemoteArticles();
            }}
            onClick={() => setOpen(true)}
            onBlur={close}
            onKeyDown={onKeyDown}
          />
        </div>
        <button type="submit">جست‌وجو</button>
        {showList && (
          <ul className="hs-list" ref={list} id={listId} role="listbox" aria-label="پیشنهادها">
            {suggestions.map((entry, index) => (
              <li
                key={entry.href}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                data-active={index === active || undefined}
                className={entry.kind ? undefined : "hs-all"}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => go(entry.href)}
              >
                {entry.kind && <span className="hs-kind">{entry.kind}</span>}
                <span className="hs-title">{entry.title}</span>
              </li>
            ))}
          </ul>
        )}
      </form>
    </div>
  );
}
