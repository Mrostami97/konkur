"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Glyph } from "../SubjectIcon";
import { rememberSection, removeReading, saveReading, useReadingList } from "./reading-list";

const sizes = ["معمولی", "درشت", "درشت‌تر"];
const SIZE_KEY = "kk-reading-size";

export function ReadingTools({ path, title, children }: { path: string; title: string; children?: ReactNode }) {
  const [size, setSize] = useState(0);
  const [message, setMessage] = useState("");
  const tools = useRef<HTMLDivElement>(null);
  const saved = useReadingList().find((row) => row.path === path);
  const marked = Boolean(saved);

  useEffect(() => {
    try {
      const stored = Number(localStorage.getItem(SIZE_KEY));
      if (sizes[stored]) setSize(stored);
    } catch {
      // The controls also work without storage.
    }
  }, []);

  useEffect(() => {
    if (!marked) return;
    const article = tools.current?.closest("article");
    const sections = Array.from(article?.querySelectorAll<HTMLElement>(".editorial-body > section[id]") ?? []);
    if (!sections.length) return;

    let pending: number | undefined;
    let last = "";
    function update() {
      window.clearTimeout(pending);
      pending = undefined;
      const line = Math.max(155, window.innerHeight * 0.32);
      let section = "";
      for (const item of sections) {
        if (item.getBoundingClientRect().top > line) break;
        section = item.id;
      }
      // Opening a saved URL at the top must not erase the prior reading spot.
      if (!section || section === last) return;
      last = section;
      if (!rememberSection(path, section)) setMessage("جای مطالعه در مرورگر ذخیره نشد.");
    }
    function queue() {
      window.clearTimeout(pending);
      pending = window.setTimeout(update, 280);
    }
    function flush() {
      if (pending !== undefined && article?.isConnected) update();
    }
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("pagehide", flush);
    return () => {
      window.clearTimeout(pending);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("pagehide", flush);
    };
  }, [marked, path]);

  function toggle() {
    const ok = marked ? removeReading(path) : saveReading({ path, title });
    setMessage(ok
      ? marked ? "از فهرست مطالعه برداشته شد." : "مطلب و جای مطالعه‌ات در همین مرورگر ذخیره می‌شود."
      : "ذخیره در مرورگر ممکن نشد. می‌توانی این صفحه را در مرورگرت نشان‌گذاری کنی.");
  }

  function resize(next: number) {
    if (!sizes[next]) return;
    setSize(next);
    try {
      localStorage.setItem(SIZE_KEY, String(next));
    } catch {
      setMessage("اندازهٔ متن فقط برای همین صفحه تغییر کرد.");
    }
  }

  return (
    <div ref={tools} className="rd-tools" data-size={size}>
      <div className="rd-tools-row">
        <button type="button" className="rd-save" aria-pressed={marked} onClick={toggle}>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill={marked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <path d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.5L5 21z" />
          </svg>
          {marked ? "ذخیره شد" : "ذخیره برای بعد"}
        </button>
        <div role="group" aria-label="اندازهٔ متن" className="rd-size">
          <button type="button" aria-label="کوچک‌تر کردن متن" disabled={size === 0} onClick={() => resize(size - 1)}>−</button>
          <span role="status">متن {sizes[size]}</span>
          <button type="button" aria-label="بزرگ‌تر کردن متن" disabled={size === sizes.length - 1} onClick={() => resize(size + 1)}>+</button>
        </div>
      </div>
      <div className="rd-tools-note" role="status">{message}</div>
      {saved && (
        <div className="rd-bookmarks">
          {saved.section && <a href={`#${saved.section}`} className="rd-resume"><Glyph name="book" />ادامهٔ مطالعه</a>}
          <Link href="/articles#reading-list" prefetch={false}>مطالب ذخیره‌شده ←</Link>
        </div>
      )}
      {children && (
        <details className="rd-toc-mobile rd-toc" onClick={(event) => {
          if ((event.target as Element).closest("a")) event.currentTarget.open = false;
        }}>
          <summary><Glyph name="list" />فهرست مطلب</summary>
          {children}
        </details>
      )}
    </div>
  );
}
