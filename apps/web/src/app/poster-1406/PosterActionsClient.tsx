"use client";

import Link from "next/link";
import { useState } from "react";

const TELEGRAM_SUMMARY = [
  "📌 نقشهٔ یک‌صفحه‌ای کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷ — ساختار جدید ۱-۲-۴):",
  "🗓 ثبت‌نام رسمی سنجش: ۳۰ آذر تا ۶ دی ۱۴۰۵ | آزمون ارشد: ۱۶ و ۱۷ اردیبهشت ۱۴۰۶ | دکتری: ۱۶ بهمن ۱۴۰۵",
  "⚖️ ضرایب یکپارچه ۱۴۰۶: زبان (×۱) · ریاضیات: گسسته، آمار، جبر خطی (×۲) · تخصصی ۷ درس با مبانی برنامه‌سازی (×۴)",
  "❌ ۵ درس حذف‌شده از ۱۲۷۷: ریاضی عمومی ۱ و ۲، شبکه، پایگاه داده، سیگنال و الکترونیک دیجیتال",
  "🎯 میانهٔ قبولی روزانه (۱٬۹۸۲ کارنامه): هوش شریف ۱۵ | نرم‌افزار شریف ۳۹ | هوش تهران ۴۲ | هوش امیرکبیر ۹۶",
  "",
  "🖨 دانلود و چاپ رایگان پوستر A4:",
  "https://kunkurcomputer.ir/poster-1406",
  "🧭 مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ (۱۲ ابزار رایگان و ۸٬۱۲۳ تست):",
  "https://kunkurcomputer.ir/",
].join("\n");

export function PosterActionsClient() {
  const [copiedMode, setCopiedMode] = useState<"text" | "link" | null>(null);

  async function copy(mode: "text" | "link", value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedMode(mode);
      window.setTimeout(() => setCopiedMode((cur) => (cur === mode ? null : cur)), 2400);
    } catch {
      // Clipboard API unavailable.
    }
  }

  return (
    <div className="ps-toolbar" role="region" aria-label="ابزارهای چاپ و اشتراک‌گذاری پوستر">
      <div className="ps-toolbar-btns">
        <button type="button" className="ps-btn ps-btn-primary" onClick={() => window.print()}>
          چاپ / ذخیره PDF یک‌صفحه‌ای (A4)
        </button>
        <button type="button" className="ps-btn" onClick={() => copy("text", TELEGRAM_SUMMARY)}>
          {copiedMode === "text" ? "خلاصه کپی شد ✓" : "کپی خلاصه برای تلگرام"}
        </button>
        <button type="button" className="ps-btn" onClick={() => copy("link", "https://kunkurcomputer.ir/poster-1406")}>
          {copiedMode === "link" ? "لینک کپی شد ✓" : "کپی لینک پوستر"}
        </button>
      </div>
      <div className="ps-toolbar-links">
        <Link className="ps-btn" href="/study-planner">برنامه‌ریز مطالعه ۱۴۰۶ ←</Link>
        <Link className="ps-btn" href="/">مرجع کنکور ارشد کامپیوتر ۱۴۰۶ ←</Link>
      </div>
    </div>
  );
}
