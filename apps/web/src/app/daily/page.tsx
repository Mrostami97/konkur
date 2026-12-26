import type { Metadata } from "next";
import Link from "next/link";
import { StructuredData } from "../../components/StructuredData";
import { Glyph } from "../../components/SubjectIcon";
import { tehranDay } from "../../lib/daily-quiz";
import { absoluteUrl, pageMetadata, SITE_NAME } from "../../lib/seo";
import { DailyQuiz } from "../tg/DailyQuiz";
import { dailyQuestions } from "./questions";
import "../../components/samples/sample-questions.css";
import "./quiz.css";
import "./daily.css";

// The day changes at Tehran midnight. Only the public sample pools are cached.
export const dynamic = "force-dynamic";
const DAILY_TITLE = "تست امروز کنکور ارشد کامپیوتر ۱۴۰۶؛ تمرین روزانه رایگان";
const DAILY_DESCRIPTION =
  "هر روز تست‌های واقعی کنکور ارشد کامپیوتر ۱۴۰۶ را رایگان و بدون ثبت‌نام با پاسخ تشریحی حل کن؛ اول رایگان تمرین کن، بعد اگر راضی بودی با حداقل هزینه کامل بخر.";

export const metadata: Metadata = pageMetadata({
  title: DAILY_TITLE,
  description: DAILY_DESCRIPTION,
  path: "/daily",
});

export default async function DailyPage() {
  const now = new Date();
  const day = tehranDay(now);
  const dateLabel = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran", weekday: "long", day: "numeric", month: "long",
  }).format(now);
  const questions = await dailyQuestions(day);

  const dailyUrl = absoluteUrl("/daily");
  const dailyStructured = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${dailyUrl}#webpage`,
      url: dailyUrl,
      name: DAILY_TITLE,
      description: DAILY_DESCRIPTION,
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "تست امروز", item: dailyUrl },
      ],
    },
  ];

  return (
    <main className="dq">
      <StructuredData data={dailyStructured} />
      <div className="dq-layout">
        <header className="dq-intro">
          <span><Glyph name="bolt" /> تمرین رایگان · بدون ثبت‌نام</span>
          <h1>تست امروز</h1>
          <p>گزینه‌ات را انتخاب کن تا پاسخ تشریحی را ببینی. بعد از هر سؤال می‌توانی به سراغ سؤال بعدی بروی یا راه‌حل را مرور کنی.</p>
          <p className="dq-tip">اگر ذخیره‌سازی مرورگر فعال باشد، تا آخر امروز می‌توانی از همین دستگاه ادامه بدهی. سؤال‌ها نیمه‌شب به وقت تهران عوض می‌شوند.</p>
          <Link href="/questions/subjects">بانک تست به تفکیک درس ←</Link>
          <p className="dq-tip">اول تست‌های روزانه و نمونه‌ها را رایگان تمرین کن؛ بعد در صورت رضایت با حداقل هزینه بانک کامل را از <Link href="/products">محصولات کنکور کامپیوتر</Link> تهیه کن.</p>
        </header>
        {questions.length > 0 ? (
          <DailyQuiz key={day} day={day} dateLabel={dateLabel} questions={questions} web />
        ) : (
          <section className="tgq">
            <h2>تست امروز فعلاً در دسترس نیست</h2>
            <p>تا آماده شدن تمرین امروز، می‌توانی از نمونه‌های رایگان بانک تست شروع کنی.</p>
            <Link href="/questions?sample=1" className="tgq-btn tgq-btn-primary">حل تست رایگان</Link>
            <a href="/daily" className="tgq-btn">تلاش دوباره</a>
          </section>
        )}
      </div>
    </main>
  );
}
