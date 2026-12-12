"use client";

import { Fragment, useState, type ReactNode } from "react";
import { toPersianDigits } from "../../lib/format";
import { matchesCourseGoal, type CatalogCourse, type CourseGoal } from "./catalog";

interface CourseShelf {
  key: string;
  title: string | null;
  items: (Pick<CatalogCourse, "title" | "slug" | "previewCount"> & { card: ReactNode })[];
}

const goals: { key: CourseGoal; label: string }[] = [
  { key: "all", label: "همه" },
  { key: "lessons", label: "درس‌نامه" },
  { key: "tests", label: "حل تست" },
  { key: "previews", label: "دارای نمونهٔ رایگان" },
];

// Keep the cards and their prices rendered on the server, including in the initial HTML.
export function CourseFilters({ shelves }: { shelves: CourseShelf[] }) {
  const [goal, setGoal] = useState<CourseGoal>("all");
  const [subject, setSubject] = useState("");
  const available = shelves.filter((shelf) => !subject || shelf.key === subject);
  const courses = available.flatMap((shelf) => shelf.items);
  const visible = available
    .map((shelf) => ({ ...shelf, items: shelf.items.filter((course) => matchesCourseGoal(course, goal)) }))
    .filter((shelf) => shelf.items.length > 0);
  const count = visible.reduce((sum, shelf) => sum + shelf.items.length, 0);

  return (
    <>
      <div className="cl-filters">
        {shelves.length > 1 && (
          <select value={subject} aria-label="انتخاب درس" onChange={(event) => {
            const key = event.target.value;
            setSubject(key);
            const chosen = shelves.find((shelf) => shelf.key === key);
            if (chosen && !chosen.items.some((course) => matchesCourseGoal(course, goal))) setGoal("all");
          }}>
            <option value="">همهٔ درس‌ها</option>
            {shelves.map((shelf) => (
              <option value={shelf.key} key={shelf.key}>{shelf.title ?? shelf.items[0].title}</option>
            ))}
          </select>
        )}
        <div className="cl-goals" role="group" aria-label="نوع دوره">
          {goals.map(({ key, label }) => (
            <button key={key} type="button" aria-pressed={key === goal} onClick={() => setGoal(key)}
              disabled={!courses.some((course) => matchesCourseGoal(course, key))}>
              {label}
            </button>
          ))}
        </div>
        <span className="cl-total" role="status">{toPersianDigits(count)} دوره</span>
      </div>
      <div className="cl-shelves">
        {visible.map((shelf) => (
          <section className="cl-shelf" key={shelf.key} aria-label={shelf.title ?? undefined}>
            {shelf.title && shelves.length > 1 && (
              <h2 className="cl-shelf-title">
                {shelf.title}
                <small>{toPersianDigits(shelf.items.length)} دوره</small>
              </h2>
            )}
            <div className="cl-grid">{shelf.items.map((item) => <Fragment key={item.slug}>{item.card}</Fragment>)}</div>
          </section>
        ))}
      </div>
    </>
  );
}
