"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toPersianDigits } from "../../lib/format";
import { Glyph } from "../SubjectIcon";
import { removeReading, useReadingList } from "./reading-list";
import "./saved-readings.css";

export function SavedReadings() {
  const items = useReadingList();
  const [all, setAll] = useState(false);
  const [message, setMessage] = useState("");
  const [targeted, setTargeted] = useState(false);
  useEffect(() => {
    // Client-side navigation may scroll here without setting the CSS :target.
    const check = () => setTargeted(window.location.hash === "#reading-list");
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, []);

  if (!items.length) return (
    <div className="rd-saved rd-empty" data-visible={targeted || undefined}>
      <header>
        <span className="rd-saved-icon"><Glyph name="book" /></span>
        <h2>فهرست مطالعه‌ات خالی است</h2>
      </header>
      <p>در مقاله یا راهنما «ذخیره برای بعد» را بزن. دفعهٔ بعد در همین مرورگر از آخرین بخشی که خواندی ادامه بده.</p>
    </div>
  );

  return (
    <section className="rd-saved" aria-labelledby="rd-saved-title">
      <header>
        <span className="rd-saved-icon"><Glyph name="book" /></span>
        <div>
          <h2 id="rd-saved-title">مطالب ذخیره‌شده</h2>
          <small>{toPersianDigits(items.length)} مطلب در همین مرورگر</small>
        </div>
        {items.length > 3 && (
          <button type="button" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? "نمایش کمتر" : "مشاهدهٔ همه"}
          </button>
        )}
      </header>
      <ul>
        {(all ? items : items.slice(0, 3)).map((item) => (
          <li key={item.path}>
            <Link href={item.section ? `${item.path}#${item.section}` : item.path} prefetch={false}>
              <strong>{item.title}</strong>
              <span>{item.section ? "ادامه از آخرین بخش" : "شروع مطالعه"} ←</span>
            </Link>
            <button
              type="button"
              className="rd-saved-remove"
              aria-label={`حذف «${item.title}» از فهرست مطالعه`}
              onClick={() => setMessage(removeReading(item.path) ? "از فهرست مطالعه برداشته شد." : "حذف از فهرست ممکن نشد.")}
            >
              <Glyph name="closeCircle" />
            </button>
          </li>
        ))}
      </ul>
      <p role="status">{message}</p>
    </section>
  );
}
