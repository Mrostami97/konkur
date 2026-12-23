"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  COURSE_CATEGORY_META,
  type CourseCategory,
  type CurriculumCourse,
  type CurriculumTrack,
} from "../../content/cs-curricula";
import { toPersianDigits } from "../../lib/format";

const STORAGE_KEY = "kc_curriculum_planner_v1";

type FilterMode = "all" | "unlocked" | "passed" | "konkur";

interface SavedCurriculumState {
  trackId: string;
  passedByTrack: Record<string, string[]>;
}

const fa = (n: number | string) => toPersianDigits(String(n));

function collectAncestors(
  courseId: string,
  byId: Map<string, CurriculumCourse>,
  acc: Set<string>,
) {
  const course = byId.get(courseId);
  if (!course) return;
  for (const pre of course.prereqs) {
    if (!acc.has(pre)) {
      acc.add(pre);
      collectAncestors(pre, byId, acc);
    }
  }
}

function collectDescendants(
  courseId: string,
  courses: readonly CurriculumCourse[],
  acc: Set<string>,
) {
  for (const c of courses) {
    if (c.prereqs.includes(courseId) && !acc.has(c.id)) {
      acc.add(c.id);
      collectDescendants(c.id, courses, acc);
    }
  }
}

function computeLongestChainRemaining(
  courses: readonly CurriculumCourse[],
  passed: Set<string>,
): number {
  const memo = new Map<string, number>();
  const remaining = courses.filter((c) => !passed.has(c.id));
  if (remaining.length === 0) return 0;

  const byId = new Map(courses.map((c) => [c.id, c]));
  const depth = (id: string, visiting = new Set<string>()): number => {
    if (passed.has(id)) return 0;
    if (memo.has(id)) return memo.get(id)!;
    if (visiting.has(id)) return 1;
    visiting.add(id);
    const course = byId.get(id);
    if (!course) return 0;
    let bestPre = 0;
    for (const pre of course.prereqs) {
      if (!passed.has(pre)) {
        bestPre = Math.max(bestPre, depth(pre, visiting));
      }
    }
    visiting.delete(id);
    const result = 1 + bestPre;
    memo.set(id, result);
    return result;
  };

  let maxChain = 0;
  for (const c of remaining) {
    maxChain = Math.max(maxChain, depth(c.id));
  }
  return maxChain;
}

export function CurriculumPlannerClient({
  tracks,
}: {
  tracks: readonly CurriculumTrack[];
}) {
  const [trackId, setTrackId] = useState<string>(tracks[0].id);
  const [passedByTrack, setPassedByTrack] = useState<Record<string, string[]>>({});
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [categoryFilter, setCategoryFilter] = useState<CourseCategory | "all">("all");
  const [search, setSearch] = useState<string>("");
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<SavedCurriculumState>;
      if (parsed.trackId && tracks.some((t) => t.id === parsed.trackId)) {
        setTrackId(parsed.trackId);
      }
      if (parsed.passedByTrack && typeof parsed.passedByTrack === "object") {
        setPassedByTrack(parsed.passedByTrack);
      }
    } catch {
      // ignore storage errors
    }
  }, [tracks]);

  useEffect(() => {
    try {
      const payload: SavedCurriculumState = { trackId, passedByTrack };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [trackId, passedByTrack]);

  const track = useMemo(
    () => tracks.find((t) => t.id === trackId) ?? tracks[0],
    [tracks, trackId],
  );

  const byId = useMemo(
    () => new Map(track.courses.map((c) => [c.id, c])),
    [track],
  );

  const passedSet = useMemo(
    () => new Set(passedByTrack[track.id] ?? []),
    [passedByTrack, track.id],
  );

  const setTrackPassed = (ids: string[]) => {
    setPassedByTrack((prev) => ({ ...prev, [track.id]: ids }));
  };

  const toggleCourse = (courseId: string) => {
    const next = new Set(passedSet);
    if (next.has(courseId)) {
      next.delete(courseId);
    } else {
      next.add(courseId);
    }
    setTrackPassed([...next]);
  };

  const applyPresetUpToTerm = (maxTerm: number) => {
    if (maxTerm <= 0) {
      setTrackPassed([]);
      setFocusedId(null);
      return;
    }
    const ids = track.courses.filter((c) => c.term <= maxTerm).map((c) => c.id);
    setTrackPassed(ids);
    setFocusedId(null);
  };

  const isUnlocked = useCallback(
    (course: CurriculumCourse) =>
      !passedSet.has(course.id) &&
      course.prereqs.every((pre) => passedSet.has(pre)),
    [passedSet],
  );

  const missingPrereqNames = (course: CurriculumCourse) =>
    course.prereqs
      .filter((pre) => !passedSet.has(pre))
      .map((pre) => byId.get(pre)?.title ?? pre);

  const focusRelation = useMemo(() => {
    if (!focusedId) return { ancestors: new Set<string>(), descendants: new Set<string>() };
    const ancestors = new Set<string>();
    const descendants = new Set<string>();
    collectAncestors(focusedId, byId, ancestors);
    collectDescendants(focusedId, track.courses, descendants);
    return { ancestors, descendants };
  }, [focusedId, byId, track.courses]);

  const stats = useMemo(() => {
    const totalCredits = track.courses.reduce((sum, c) => sum + c.credits, 0);
    const passedCredits = track.courses
      .filter((c) => passedSet.has(c.id))
      .reduce((sum, c) => sum + c.credits, 0);
    const unlockedCourses = track.courses.filter(isUnlocked);
    const konkurCourses = track.courses.filter((c) => Boolean(c.konkurSubjectSlug));
    const konkurPassed = konkurCourses.filter((c) => passedSet.has(c.id)).length;
    const minSemestersByChain = computeLongestChainRemaining(track.courses, passedSet);
    const minSemestersByCredits = Math.ceil(Math.max(0, totalCredits - passedCredits) / 20);
    const minSemestersLeft = Math.max(minSemestersByChain, minSemestersByCredits);

    // Suggest a balanced 17-19 credit next-semester schedule, prioritizing bottleneck courses
    const descendantCounts = new Map<string, number>();
    for (const c of unlockedCourses) {
      const desc = new Set<string>();
      collectDescendants(c.id, track.courses, desc);
      descendantCounts.set(c.id, desc.size);
    }

    const sortedUnlocked = [...unlockedCourses].sort((a, b) => {
      if (a.term !== b.term) return a.term - b.term;
      const diffDesc = (descendantCounts.get(b.id) ?? 0) - (descendantCounts.get(a.id) ?? 0);
      if (diffDesc !== 0) return diffDesc;
      return b.credits - a.credits;
    });

    const recommended: CurriculumCourse[] = [];
    let recCredits = 0;
    for (const c of sortedUnlocked) {
      if (recCredits + c.credits <= 19) {
        recommended.push(c);
        recCredits += c.credits;
      }
      if (recCredits >= 18) break;
    }

    return {
      totalCredits,
      passedCredits,
      remainingCredits: Math.max(0, totalCredits - passedCredits),
      progressPct: totalCredits > 0 ? Math.round((passedCredits / totalCredits) * 100) : 0,
      unlockedCount: unlockedCourses.length,
      konkurTotal: konkurCourses.length,
      konkurPassed,
      minSemestersByChain,
      minSemestersLeft,
      recommended,
      recCredits,
    };
  }, [track, passedSet, isUnlocked]);

  const filteredTerms = useMemo(() => {
    const q = search.trim().toLowerCase();
    const terms: { term: number; courses: CurriculumCourse[] }[] = [];
    for (let t = 1; t <= 8; t += 1) {
      const list = track.courses.filter((c) => {
        if (c.term !== t) return false;
        if (categoryFilter !== "all" && c.category !== categoryFilter) return false;
        if (filterMode === "passed" && !passedSet.has(c.id)) return false;
        if (filterMode === "unlocked" && !isUnlocked(c)) return false;
        if (filterMode === "konkur" && !c.konkurSubjectSlug) return false;
        if (q && !c.title.toLowerCase().includes(q) && !(c.note ?? "").toLowerCase().includes(q)) {
          return false;
        }
        return true;
      });
      if (list.length > 0) terms.push({ term: t, courses: list });
    }
    return terms;
  }, [track, passedSet, filterMode, categoryFilter, search, isUnlocked]);

  const copySchedule = async () => {
    const lines = [
      `پیشنهاد انتخاب واحد ترم آینده — ${track.title}`,
      `واحدهای پاس‌شده: ${fa(stats.passedCredits)} از ${fa(stats.totalCredits)} (${fa(stats.progressPct)}٪)`,
      `حداقل ترم باقی‌مانده تا فارغ‌التحصیلی: ${fa(stats.minSemestersLeft)} ترم`,
      "",
      `دروس پیشنهادی ترم آینده (جمع: ${fa(stats.recCredits)} واحد):`,
      ...stats.recommended.map(
        (c, idx) => `${fa(idx + 1)}. ${c.title} (${fa(c.credits)} واحد · چارت ترم ${fa(c.term)})`,
      ),
      "",
      "ساخته‌شده با شبیه‌ساز چارت درسی کنکور کامپیوتر: https://kunkurcomputer.ir/curriculum",
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const focusedCourse = focusedId ? byId.get(focusedId) : undefined;

  return (
    <div className="cur-app">
      {/* Track selector */}
      <section className="cur-panel" aria-label="انتخاب چارت دانشگاه و رشته">
        <div className="cur-track-head">
          <div>
            <h2 className="cur-panel-title">۱. چارت رشته و دانشگاهت را انتخاب کن</h2>
            <p className="cur-panel-sub">
              {track.universityGroup} · <strong>{track.degreeLabel}</strong>
            </p>
          </div>
          <div className="cur-actions-inline">
            <button type="button" className="cur-btn-secondary" onClick={copySchedule}>
              {copied ? "✓ برنامه کپی شد" : "کپی پیشنهاد انتخاب واحد"}
            </button>
            <button type="button" className="cur-btn-secondary" onClick={() => window.print()}>
              چاپ / ذخیره PDF
            </button>
          </div>
        </div>

        <div className="cur-track-tabs" role="tablist" aria-label="انتخاب چارت">
          {tracks.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === track.id}
              className={`cur-track-tab ${item.id === track.id ? "cur-track-tab-active" : ""}`}
              onClick={() => {
                setTrackId(item.id);
                setFocusedId(null);
              }}
            >
              {item.shortLabel}
            </button>
          ))}
        </div>

        <p className="cur-track-summary">{track.summary}</p>
        <ul className="cur-track-highlights">
          {track.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>

        <div className="cur-presets">
          <span className="cur-presets-label">پرکردن سریع بر اساس ترم فعلی:</span>
          <button type="button" className="cur-chip" onClick={() => applyPresetUpToTerm(0)}>
            ورودی جدید (ترم ۱)
          </button>
          <button type="button" className="cur-chip" onClick={() => applyPresetUpToTerm(2)}>
            پایان ترم ۲ (سال اول)
          </button>
          <button type="button" className="cur-chip" onClick={() => applyPresetUpToTerm(4)}>
            پایان ترم ۴ (آمادهٔ تخصصی)
          </button>
          <button type="button" className="cur-chip" onClick={() => applyPresetUpToTerm(6)}>
            پایان ترم ۶ (آستانهٔ ارشد و پروژه)
          </button>
          <button type="button" className="cur-chip cur-chip-muted" onClick={() => applyPresetUpToTerm(0)}>
            پاک کردن تیک‌ها
          </button>
        </div>
      </section>

      {/* Live KPIs */}
      <section className="cur-kpis" aria-label="خلاصه وضعیت تحصیلی">
        <div className="cur-kpi">
          <span className="cur-kpi-label">واحدهای گذرانده</span>
          <strong className="cur-kpi-val">
            {fa(stats.passedCredits)} <small>/ {fa(stats.totalCredits)}</small>
          </strong>
          <div className="cur-bar">
            <div className="cur-bar-fill" style={{ width: `${stats.progressPct}%` }} />
          </div>
          <span className="cur-kpi-hint">{fa(stats.progressPct)}٪ پیشرفت تا فارغ‌التحصیلی</span>
        </div>

        <div className="cur-kpi cur-kpi-teal">
          <span className="cur-kpi-label">دروس بازشده (آمادهٔ اخذ)</span>
          <strong className="cur-kpi-val">{fa(stats.unlockedCount)} درس</strong>
          <span className="cur-kpi-hint">
            همهٔ پیش‌نیازهایشان پاس شده است
          </span>
        </div>

        <div className="cur-kpi cur-kpi-amber">
          <span className="cur-kpi-label">حداقل ترم باقی‌مانده</span>
          <strong className="cur-kpi-val">{fa(stats.minSemestersLeft)} ترم</strong>
          <span className="cur-kpi-hint">
            طول بلندترین زنجیرهٔ پیش‌نیاز باقی‌مانده: {fa(stats.minSemestersByChain)} ترم
          </span>
        </div>

        <div className="cur-kpi cur-kpi-violet">
          <span className="cur-kpi-label">دروس کنکور ارشد پاس‌شده</span>
          <strong className="cur-kpi-val">
            {fa(stats.konkurPassed)} <small>/ {fa(stats.konkurTotal)}</small>
          </strong>
          <span className="cur-kpi-hint">
            <Link href="/subjects">تست و سرفصل کنکور این دروس ←</Link>
          </span>
        </div>
      </section>

      {/* Next-semester auto-suggestion box */}
      {stats.recommended.length > 0 && (
        <section className="cur-rec" aria-label="پیشنهاد انتخاب واحد ترم آینده">
          <div className="cur-rec-head">
            <div>
              <h3>پیشنهاد هوشمند انتخاب واحد ترم آینده ({fa(stats.recCredits)} واحد)</h3>
              <p>
                چیده‌شده با اولویت باز کردن زنجیره‌های گلوگاهی پیش‌نیاز و جلوگیری از ترم اضافه:
              </p>
            </div>
            <Link href="/term-gpa" className="cur-rec-link">
              محاسبهٔ معدل همین ترم ←
            </Link>
          </div>
          <div className="cur-rec-pills">
            {stats.recommended.map((c) => (
              <span key={c.id} className="cur-rec-pill">
                <strong>{c.title}</strong>
                <span>{fa(c.credits)} واحد</span>
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Focused Prerequisite Chain Banner */}
      {focusedCourse && (
        <div className="cur-focus-banner" role="status">
          <div>
            <strong>زنجیرهٔ پیش‌نیاز درس «{focusedCourse.title}»:</strong>{" "}
            <span className="cur-legend-anc">
              بنفش = {fa(focusRelation.ancestors.size)} پیش‌نیاز قبلی
            </span>{" "}
            ·{" "}
            <span className="cur-legend-desc">
              فیروزه‌ای = {fa(focusRelation.descendants.size)} درس وابسته که با پاس کردن آن باز می‌شوند
            </span>
          </div>
          <button
            type="button"
            className="cur-btn-clear-focus"
            onClick={() => setFocusedId(null)}
          >
            بستن نمایش گراف ✕
          </button>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="cur-filters">
        <div className="cur-filter-group" role="group" aria-label="فیلتر وضعیت درس">
          {(
            [
              ["all", "همه دروس"],
              ["unlocked", "آمادهٔ اخذ این ترم"],
              ["passed", "پاس‌شده‌ها"],
              ["konkur", "فقط دروس کنکور ارشد"],
            ] as const
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              className={`cur-filter-btn ${filterMode === mode ? "cur-filter-btn-active" : ""}`}
              onClick={() => setFilterMode(mode)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="cur-filter-right">
          <select
            aria-label="فیلتر دسته‌بندی درس"
            className="cur-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as CourseCategory | "all")}
          >
            <option value="all">همهٔ دسته‌ها (پایه، اصلی، تخصصی...)</option>
            {(Object.keys(COURSE_CATEGORY_META) as CourseCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {COURSE_CATEGORY_META[cat].label}
              </option>
            ))}
          </select>

          <input
            type="search"
            className="cur-search"
            placeholder="جست‌وجوی نام درس (مثلاً ساختمان داده)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="جست‌وجوی نام درس"
          />
        </div>
      </div>

      {/* 8-Term Interactive Curriculum Grid */}
      <div className="cur-terms-grid">
        {filteredTerms.length === 0 ? (
          <p className="cur-empty">درسی با این فیلتر پیدا نشد. فیلترها را به «همه دروس» برگردان.</p>
        ) : (
          filteredTerms.map(({ term, courses }) => {
            const termCredits = courses.reduce((s, c) => s + c.credits, 0);
            const termPassed = courses.filter((c) => passedSet.has(c.id)).length;
            return (
              <section key={term} className="cur-term-col" aria-label={`ترم ${fa(term)}`}>
                <header className="cur-term-head">
                  <h3>ترم {fa(term)}</h3>
                  <span>
                    {fa(termPassed)}/{fa(courses.length)} درس · {fa(termCredits)} واحد
                  </span>
                </header>
                <div className="cur-course-list">
                  {courses.map((course) => {
                    const passed = passedSet.has(course.id);
                    const unlocked = isUnlocked(course);
                    const missing = missingPrereqNames(course);
                    const catMeta = COURSE_CATEGORY_META[course.category];
                    const isFocused = focusedId === course.id;
                    const isAnc = focusRelation.ancestors.has(course.id);
                    const isDesc = focusRelation.descendants.has(course.id);
                    const dimmed = Boolean(focusedId && !isFocused && !isAnc && !isDesc);

                    return (
                      <article
                        key={course.id}
                        className={[
                          "cur-card",
                          passed ? "cur-card-passed" : unlocked ? "cur-card-unlocked" : "cur-card-locked",
                          isFocused ? "cur-card-focused" : "",
                          isAnc ? "cur-card-ancestor" : "",
                          isDesc ? "cur-card-descendant" : "",
                          dimmed ? "cur-card-dimmed" : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                      >
                        <div className="cur-card-top">
                          <label className="cur-check-label">
                            <input
                              type="checkbox"
                              checked={passed}
                              onChange={() => toggleCourse(course.id)}
                            />
                            <span className="cur-course-title">{course.title}</span>
                          </label>
                          <span className="cur-credit-badge">{fa(course.credits)} واحد</span>
                        </div>

                        <div className="cur-card-meta">
                          <span
                            className="cur-cat-pill"
                            style={{ color: catMeta.color, backgroundColor: catMeta.bg }}
                          >
                            {catMeta.label}
                          </span>
                          {passed ? (
                            <span className="cur-state-pill cur-state-passed">✓ پاس شده</span>
                          ) : unlocked ? (
                            <span className="cur-state-pill cur-state-open">آمادهٔ اخذ</span>
                          ) : (
                            <span className="cur-state-pill cur-state-locked">قفل پیش‌نیاز</span>
                          )}
                          {course.konkurBadge && course.konkurSubjectSlug && (
                            <Link
                              href={`/subjects/${course.konkurSubjectSlug}`}
                              className="cur-konkur-pill"
                              title="مشاهدهٔ سرفصل و تست‌های کنکور این درس"
                            >
                              {course.konkurBadge}
                            </Link>
                          )}
                        </div>

                        {missing.length > 0 && !passed && (
                          <p className="cur-prereq-warn">
                            پیش‌نیاز باقی‌مانده: {missing.join("، ")}
                          </p>
                        )}
                        {course.coreqs && course.coreqs.length > 0 && (
                          <p className="cur-coreq-note">
                            هم‌نیاز:{" "}
                            {course.coreqs
                              .map((cid) => byId.get(cid)?.title ?? cid)
                              .join("، ")}
                          </p>
                        )}
                        {course.note && <p className="cur-course-note">{course.note}</p>}

                        <div className="cur-card-foot">
                          <button
                            type="button"
                            className="cur-graph-btn"
                            onClick={() => setFocusedId(isFocused ? null : course.id)}
                          >
                            {isFocused ? "بستن گراف پیش‌نیاز" : "نمایش گراف پیش‌نیاز"}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}
