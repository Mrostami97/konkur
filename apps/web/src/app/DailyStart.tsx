"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Glyph } from "../components/SubjectIcon";
import { ANSWERS_KEY, STREAK_KEY, tehranDay } from "../lib/daily-quiz";

export function DailyStart() {
  const [label, setLabel] = useState("تست رایگان امروز");

  useEffect(() => {
    function refresh() {
      const day = tehranDay();
      try {
        const run = JSON.parse(localStorage.getItem(STREAK_KEY) || "null");
        const saved = JSON.parse(localStorage.getItem(ANSWERS_KEY) || "null");
        const started = saved?.day === day && Object.keys(saved.answers ?? {}).length > 0;
        setLabel(started ? run?.last === day ? "مرور تست امروز" : "ادامهٔ تست امروز" : "تست رایگان امروز");
      } catch {
        // Storage is optional. The same link also works in a private window.
      }
    }
    refresh();
    window.addEventListener("pageshow", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  return <Link href="/daily" prefetch={false} className="hx-btn hx-btn-primary"><Glyph name="bolt" />{label}</Link>;
}
