import Link from "next/link";

const PILLAR_TOOLS = [
  { href: "/guides/master-computer-engineering-subjects-1406", label: "دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶" },
  { href: "/articles/master-computer-references-1406", label: "منابع کنکور ارشد کامپیوتر ۱۴۰۶" },
  { href: "/rank-calculator/master-computer-engineering", label: "تخمین رتبه ۱۴۰۶ (۱٬۹۸۲ کارنامه)" },
  { href: "/report-cards", label: "کارنامه کنکور ارشد کامپیوتر (۱٬۹۸۲ کارنامه)" },
  { href: "/guides/booklets-and-answer-keys", label: "دانلود رایگان ۳۱۰ دفترچه و کلید" },
  { href: "/topics", label: "نقشهٔ ۱۳۷ مبحث پرتکرار کنکور ۱۴۰۶" },
  { href: "/study-planner", label: "برنامه‌ریز هوشمند و روزشمار ۱۴۰۶" },
  { href: "/subject-planner", label: "استراتژی حذف درس و ترکیب درصد ۱۴۰۶" },
  { href: "/selection-simulator", label: "شبیه‌ساز انتخاب رشته ۱۴۰۶ (با رتبه‌ات کجا؟)" },
  { href: "/gpa-calculator", label: "محاسبه‌گر اثر معدل ۲۰٪ و تراز" },
  { href: "/percent-calculator", label: "محاسبهٔ درصد نمرهٔ منفی و زمان‌بندی" },
  { href: "/poster-1406", label: "پوستر چاپی A4 نقشهٔ ۱۴۰۶ (PDF)" },
] as const;

/**
 * Contextual sidebar rail on guides, articles, and topic hubs that channels
 * upward semantic authority to the `/` head-keyword hub and routes readers to
 * the five zero-login interactive 1406 tools.
 */
export function ExamToolsRail({ variant = "reading" }: { variant?: "reading" | "topic" }) {
  if (variant === "topic") {
    return (
      <div className="tp-card">
        <h2>مرجع و ابزارهای رایگان ۱۴۰۶</h2>
        <p className="tp-lead">
          مسیر اصلی کنکور ارشد کامپیوتر ۱۴۰۶ و ابزارهای محاسبهٔ رتبه، درصد و برنامه‌ریزی بدون ثبت‌نام:
        </p>
        <div className="tp-links">
          <Link href="/">
            <span>مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶</span>
            <span>←</span>
          </Link>
          {PILLAR_TOOLS.map((tool) => (
            <Link key={tool.href} href={tool.href}>
              <span>{tool.label}</span>
              <span>←</span>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <nav className="rd-side-tools" aria-label="مرجع و ابزارهای رایگان کنکور ارشد کامپیوتر ۱۴۰۶">
      <strong>ابزارهای رایگان کنکور ۱۴۰۶</strong>
      <Link href="/" className="rd-side-tools-root">
        مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ ←
      </Link>
      <ul>
        {PILLAR_TOOLS.map((tool) => (
          <li key={tool.href}>
            <Link href={tool.href}>{tool.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
