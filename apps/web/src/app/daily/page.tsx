import type { Metadata } from "next";
import Link from "next/link";
import { StructuredData } from "../../components/StructuredData";
import { Glyph } from "../../components/SubjectIcon";
import { tehranDay } from "../../lib/daily-quiz";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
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

const DAILY_FAQS = [
  {
    question: "آیا حل تست امروز کنکور کامپیوتر رایگان و بدون ثبت‌نام است؟",
    answer:
      "بله؛ تمام سؤال‌های روزانه همراه با پاسخ تشریحی کامل کاملاً رایگان و بدون نیاز به ساخت حساب یا پرداخت در دسترس هستند. اول کیفیت سؤال‌ها و پاسخ‌های تشریحی را رایگان بسنج، بعد در صورت رضایت با حداقل هزینه بانک کامل ۸٬۱۲۳ تست را از صفحهٔ محصولات تهیه کن.",
  },
  {
    question: "سؤال‌های صفحهٔ تست امروز هر چند وقت یک‌بار عوض می‌شوند؟",
    answer:
      "مجموعهٔ سؤال‌های تمرین روزانه هر شب رأس نیمه‌شب به وقت تهران به‌صورت خودکار به‌روزرسانی می‌شود تا هر روز تمرین تازه از دروس ضریب ۴ و ضریب ۲ کنکور ۱۴۰۶ داشته باشی.",
  },
  {
    question: "پاسخ‌هایی که امروز می‌زنم در مرورگر ذخیره می‌شوند؟",
    answer:
      "بله؛ در صورت فعال بودن ذخیره‌سازی محلی مرورگر (localStorage)، پیشرفت امروزت تا نیمه‌شب روی همین دستگاه حفظ می‌شود بدون آنکه نیازی به ورود به حساب باشد.",
  },
  {
    question: "چطور پس از تمرین روزانه سراغ تست‌های فصل‌به‌فصل همان درس بروم؟",
    answer:
      "از لینک بانک تست به تفکیک درس (/questions/subjects) می‌توانی هر یک از ۱۳ درس رسمی ۱۴۰۶ را فصل‌به‌فصل با فیلتر مبحث و ساخت آزمون زمان‌دار تمرین کنی.",
  },
] as const;

export default async function DailyPage() {
  const now = new Date();
  const day = tehranDay(now);
  const dateLabel = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran", weekday: "long", day: "numeric", month: "long",
  }).format(now);
  const questions = await dailyQuestions(day);

  const dailyUrl = absoluteUrl("/daily");
  const dailyFaqSchema = faqSchemaFromPairs([...DAILY_FAQS], dailyUrl);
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
      mainEntity: { "@id": `${dailyUrl}#app` },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "@id": `${dailyUrl}#app`,
      name: DAILY_TITLE,
      description: DAILY_DESCRIPTION,
      url: dailyUrl,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      inLanguage: "fa-IR",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: 0, priceCurrency: "IRR", availability: "https://schema.org/InStock" },
      provider: { "@id": absoluteUrl("/#organization") },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "تست امروز", item: dailyUrl },
      ],
    },
    ...(dailyFaqSchema ? [dailyFaqSchema] : []),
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
          <p className="dq-tip">
            راهنماهای مکمل:{" "}
            <Link href="/guides/master-computer-1406-exam-session-time-management-and-order">مدیریت زمان و ترتیب پاسخگویی ۱-۲-۴</Link> ·{" "}
            <Link href="/guides/master-computer-1406-study-mistakes-and-percentage-recovery">۱۰ اشتباه مرگبار و جبران درصد</Link> ·{" "}
            <Link href="/evidence#bahmani-michigan-tech">شواهد واقعی و همایش میشیگان‌تک</Link>
          </p>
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
      <section aria-labelledby="daily-faq-title" style={{ maxWidth: "56rem", margin: "2rem auto 0", padding: "0 1rem 2rem", display: "grid", gap: "0.75rem" }}>
        <h2 id="daily-faq-title" style={{ margin: 0, fontSize: "1.15rem" }}>پرسش‌های پرتکرار دربارهٔ تمرین روزانهٔ کنکور کامپیوتر</h2>
        {DAILY_FAQS.map((item) => (
          <details key={item.question} open={item === DAILY_FAQS[0]} style={{ border: "1px solid var(--border, #e2e8f0)", borderRadius: "12px", padding: "0.75rem 1rem", background: "var(--surface, #fff)" }}>
            <summary style={{ cursor: "pointer", fontWeight: 700 }}>{item.question}</summary>
            <p style={{ margin: "0.45rem 0 0", lineHeight: 1.8 }}>{item.answer}</p>
          </details>
        ))}
      </section>
    </main>
  );
}
