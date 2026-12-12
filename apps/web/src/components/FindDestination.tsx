"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useState, type RefObject } from "react";
import { menuMatches } from "../lib/site-nav";
import { NavigationIcon } from "./NavigationIcon";
import type { NavSubject } from "./SiteHeader";

export function FindDestination({ subjects, dialog }: { subjects: NavSubject[]; dialog: RefObject<HTMLDialogElement | null> }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const id = useId();
  const router = useRouter();
  const search = query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : "/search";
  const items = useMemo(() => menuMatches(subjects, query), [subjects, query]);

  useEffect(() => {
    if (active >= 0) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, id]);

  function clear() {
    setQuery("");
    setActive(-1);
  }

  return (
    <dialog ref={dialog} id="mn-lookup" className="mn-lookup" aria-labelledby={`${id}-title`} onClose={clear}
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="mn-sheet">
        <div className="mn-cap">
          <h2 id={`${id}-title`}>کجا می‌خواهی بروی؟</h2>
          <kbd>Esc</kbd>
          <button type="button" aria-label="بستن جست‌وجو" onClick={() => dialog.current?.close()}><NavigationIcon name="close" /></button>
        </div>
        <form role="search" action="/search" method="get" onSubmit={(event) => {
          event.preventDefault();
          dialog.current?.close();
          router.push(items[active]?.href ?? search);
        }}>
          <NavigationIcon name="search" />
          <input name="q" type="search" placeholder="مثلاً سیستم عامل یا درس‌نامه" aria-label="جست‌وجوی درس و بخش‌های سایت"
            maxLength={120} autoComplete="off" value={query} role="combobox" aria-controls={id} aria-expanded={items.length > 0}
            aria-autocomplete="list" aria-activedescendant={items[active] ? `${id}-${active}` : undefined}
            onChange={(event) => { setQuery(event.target.value); setActive(-1); }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === "Escape") {
                event.preventDefault();
                dialog.current?.close();
              }
              if (!items.length) return;
              if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                event.preventDefault();
                setActive((i) => event.key === "ArrowDown" ? (i + 1) % items.length : i <= 0 ? items.length - 1 : i - 1);
              }
            }} />
          <button type="submit">{active < 0 ? "جست‌وجو" : "برو"}</button>
        </form>
        <p role="status">{!query.trim() ? "دسترسی سریع" : items.length ? "پیشنهادهای منو" : "در منو پیدا نشد. در کل سایت جست‌وجو کن."}</p>
        <div className="mn-matches" role="listbox" aria-label="مقصدها" id={id}>
          {items.map((item, i) => (
            <Link key={item.href} id={`${id}-${i}`} role="option" aria-selected={active === i} prefetch={false}
              href={item.href} onClick={() => dialog.current?.close()}>
              <span>{item.kind}</span><strong>{item.title}</strong><NavigationIcon name="arrow" />
            </Link>
          ))}
        </div>
        <Link className="mn-all" href={search} prefetch={false} onClick={() => dialog.current?.close()}>
          جست‌وجو در همهٔ مطالب سایت <NavigationIcon name="arrow" />
        </Link>
      </div>
    </dialog>
  );
}
