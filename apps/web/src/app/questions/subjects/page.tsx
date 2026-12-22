import { cache } from "react";
import Link from "next/link";
import { subjects } from "../../../content/editorial";
import { SYLLABUS } from "../../../lib/syllabus";
import { SubjectsIndex, type BankCounts } from "./SubjectsIndex";
import { apiGetPublic } from "../../../lib/api";
import { absoluteUrl, pageMetadata } from "../../../lib/seo";
import { StructuredData } from "../../../components/StructuredData";
import { toPersianDigits } from "../../../lib/format";
import "../questions.css";

const bankCounts = cache(async (): Promise<BankCounts | null> => {
  try {
    return await apiGetPublic<BankCounts>("/questions/counts", { revalidate: 600 });
  } catch {
    return null;
  }
});

const withTree = () => subjects.filter((subject) => SYLLABUS[subject.slug]);
const sumOver = (counts: Record<string, number> | undefined) => withTree().reduce((sum, subject) => sum + (counts?.[subject.slug] ?? 0), 0);

// The rest of /questions stays private (layout.tsx); this index is public, so it says so explicitly.
export async function generateMetadata() {
  const counts = await bankCounts();
  const total = sumOver(counts?.subjects);
  const solved = sumOver(counts?.solved);
  return pageMetadata({
    title: "بانک تست کنکور ارشد و دکتری کامپیوتر به تفکیک درس و فصل",
    description: total
      ? `${toPersianDigits(total)} تست کنکور ارشد و دکتری کامپیوتر به تفکیک درس و فصل‌های سرفصل ۱۴۰۶${solved ? `، ${toPersianDigits(solved)} تست با پاسخ تشریحی` : ""}؛ با تعداد تست هر فصل، تمرین تست‌به‌تست و آزمون از هر فصل.`
      : "تست‌های کنکور ارشد و دکتری کامپیوتر به تفکیک درس و فصل‌های سرفصل ۱۴۰۶، با تعداد تست هر فصل، پاسخ تشریحی و آزمون از هر فصل.",
    path: "/questions/subjects",
  });
}

/** Server shell: every 1406 subject with a syllabus tree, and how many chapters it has. */
export default async function SubjectsIndexPage() {
  const catalog = subjects
    .filter((subject) => SYLLABUS[subject.slug])
    .map((subject) => ({ code: subject.slug, title: subject.title, chapters: SYLLABUS[subject.slug].filter((c) => !c.offSyllabus).length }));
  // Counts on the server, so search engines see them; the student's progress loads in the browser.
  const counts = await bankCounts();
  const listed = catalog.filter((subject) => !counts || counts.subjects[subject.code]);
  const totalQuestions = sumOver(counts?.subjects);
  const totalSolved = sumOver(counts?.solved);
  const faqs = [
    {
      question: "بانک تست کنکور کامپیوتر شامل چه آزمون‌هایی است؟",
      answer: totalQuestions
        ? `این بانک شامل ${toPersianDigits(totalQuestions)} تست رسمی کنکور کارشناسی ارشد و دکتری کامپیوتر (مجموعه‌های مهندسی کامپیوتر ۱۲۷۷، فناوری اطلاعات ۱۲۷۶، علوم کامپیوتر ۱۲۰۹ و دکتری) است که ${toPersianDigits(totalSolved)} تست آن پاسخ تشریحی کامل دارد و بر اساس سرفصل ۱۴۰۶ فصل‌بندی شده است.`
        : "این بانک شامل تست‌های رسمی کنکور کارشناسی ارشد و دکتری کامپیوتر (مجموعه‌های مهندسی کامپیوتر، فناوری اطلاعات، علوم کامپیوتر و دکتری) است که مطابق سرفصل ۱۴۰۶ فصل‌بندی شده‌اند.",
    },
    {
      question: "آیا می‌توانم پیش از خرید، تست‌های بانک سؤال را رایگان امتحان کنم؟",
      answer: "بله. مجموعهٔ تست‌های نمونهٔ رایگان بدون نیاز به خرید در دسترس است و پس از ورود با شمارهٔ موبایل نیز در دورهٔ آزمایشی رایگان می‌توانید محیط تمرین تست‌به‌تست و ساخت آزمون شخصی را بررسی کنید.",
    },
    {
      question: "فرق بانک تست تک‌درس با اشتراک کل بانک سؤال چیست؟",
      answer: "اگر فقط روی چند درس کلیدی (مثلاً داده‌ساختارها و الگوریتم‌ها، سیستم‌های عامل یا نظریهٔ زبان‌ها) تمرکز دارید می‌توانید بانک تست همان درس را جداگانه فعال کنید؛ در اشتراک جامع به تمام دروس فعال سرفصل ۱۴۰۶ همراه با پاسخ تشریحی و آزمون‌ساز فصل‌به‌فصل دسترسی دارید.",
    },
    {
      question: "بهترین روش استفاده از بانک تست برای کنکور ۱۴۰۶ چیست؟",
      answer: "پس از مطالعهٔ هر فصل از درس‌نامه یا منبع اصلی، همان فصل را در صفحهٔ درس باز کنید، تست‌های ۵ سال اخیر را زمان‌دار بزنید و پاسخ تشریحی گزینه‌های غلط یا نزده را یادداشت کنید تا در مرورهای بعدی سریع جمع‌بندی شود.",
    },
  ];
  return (
    <>
      <StructuredData
        data={[
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
              { "@type": "ListItem", position: 2, name: "بانک سؤال فصل‌به‌فصل", item: absoluteUrl("/questions/subjects") },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "@id": `${absoluteUrl("/questions/subjects")}#webpage`,
            name: "بانک تست کنکور ارشد و دکتری کامپیوتر به تفکیک درس و فصل",
            description: "فهرست کامل دروس بانک سؤال کنکور ارشد و دکتری کامپیوتر مطابق سرفصل ۱۴۰۶؛ مشاهدهٔ تعداد تست‌های هر درس و تمرین فصل‌به‌فصل با پاسخ تشریحی.",
            url: absoluteUrl("/questions/subjects"),
            inLanguage: "fa-IR",
            isPartOf: { "@id": absoluteUrl("/#website") },
            mainEntity: {
              "@type": "ItemList",
              name: "بانک سؤال کنکور کامپیوتر به تفکیک درس",
              numberOfItems: listed.length,
              itemListElement: listed.map((subject, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: `بانک سؤال ${subject.title}`,
                url: absoluteUrl(`/questions/subjects/${subject.code}`),
              })),
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: { "@type": "Answer", text: item.answer },
            })),
          },
        ]}
      />
      <SubjectsIndex catalog={catalog} initialCounts={counts} />
      <section className="qb" aria-label="راهنمای بانک تست و پرسش‌های پرتکرار" style={{ minHeight: "auto", paddingBottom: "2.5rem" }}>
        <div className="qb-wrap" style={{ display: "grid", gap: "1rem" }}>
          <div className="sb-faq">
            <h2>پرسش‌های پرتکرار دربارهٔ بانک تست کنکور کامپیوتر</h2>
            {faqs.map((item) => (
              <details key={item.question}>
                <summary><h3>{item.question}</h3></summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
          <div className="sb-faq" style={{ borderStyle: "dashed" }}>
            <h2>پوشش ۱۰۰٪ دروس رسمی ۱۴۰۶ و وضعیت دروس تکمیلی</h2>
            <p style={{ margin: "0 0 .75rem", lineHeight: 1.85 }}>
              هر ۱۳ درس حاضر در سرفصل رسمی کنکور ارشد و دکتری ۱۴۰۶ (مجموعه‌های ۱۲۷۷، ۱۲۷۶، ۱۲۰۹، ۲۳۵۴ و ۲۳۵۸) با پاسخ تشریحی کامل در بانک بالا پوشش داده شده‌اند. دو درس «مهندسی نرم‌افزار» و «اصول و خدمات فناوری اطلاعات» در سرفصل جدید ارشد ۱۴۰۶ درس امتحانی مستقل نیستند؛ برای مرور مفاهیم دانشگاهی و مصاحبهٔ آن‌ها، کارت‌های رایگان مرور سریع را در صفحات زیر ببین:
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: ".65rem 1.25rem", fontWeight: 700 }}>
              <Link href="/subjects/software-engineering#quick-review">مرور سریع فرمول‌ها و اشتباهات رایج مهندسی نرم‌افزار ←</Link>
              <Link href="/subjects/it-management#quick-review">مرور سریع اصول و خدمات فناوری اطلاعات (ITIL/COBIT) ←</Link>
              <Link href="/english-vocab">فلش‌کارت رایگان ۱۲۰ واژهٔ پرتکرار زبان ←</Link>
              <Link href="/phd">مرجع کنکور دکتری ۱۴۰۶ و ۱۷۷ دفترچه ←</Link>
            </div>
          </div>
          <nav className="sb-more" aria-label="مسیرهای مکمل تمرین">
            <Link href="/">مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ (جدول ۱۱ درس ۱-۲-۴ و ابزارها) ←</Link>
            <Link href="/guides/master-computer-engineering-1406">راهنمای مجموعهٔ ۱۲۷۷ ارشد مهندسی کامپیوتر ۱۴۰۶ (دروس و منابع) ←</Link>
            <Link href="/study-planner">برنامه‌ریز هوشمند مطالعه و روزشمار ۱۶ اردیبهشت ۱۴۰۶ (PDF) ←</Link>
            <Link href="/gpa-calculator">محاسبه‌گر اثر ۲۰٪ معدل، جبران با تست و تراز تقریبی ۱-۲-۴ ←</Link>
            <Link href="/rank-calculator/master-computer-engineering">تخمین رتبه رایگان ارشد کامپیوتر ۱۴۰۶ (۱٬۹۸۲ کارنامه) ←</Link>
            <Link href="/poster-1406">پوستر یک‌صفحه‌ای A4 نقشهٔ ۱۴۰۶ (چاپی PDF) ←</Link>
            <Link href="/universities">مقایسهٔ دانشگاه‌ها و رتبهٔ قبولی ارشد کامپیوتر ۱۴۰۶ ←</Link>
            <Link href="/phd">کنکور دکتری کامپیوتر ۱۴۰۶؛ ضرایب جدید، محاسبه‌گر و دفترچه‌ها ←</Link>
            <Link href="/budget">بودجه‌بندی کنکور ارشد کامپیوتر ۱۴۰۶ (تعداد سؤالات ۱۳۸۹ تا ۱۴۰۵) ←</Link>
            <Link href="/guides/booklets-and-answer-keys">آرشیو PDF دفترچه و کلید رسمی کنکور ارشد و دکتری ←</Link>
            <Link href="/lesson-notes">درس‌نامه‌ها و تمرین‌های حل‌شده به تفکیک درس ←</Link>
            <Link href="/products">مشاهدهٔ بسته‌های بانک تست، جزوه‌ها و دوره‌های ویدیویی ←</Link>
          </nav>
        </div>
      </section>
    </>
  );
}
