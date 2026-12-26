import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { PublicBreadcrumbs } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { subjects as editorialSubjects } from "../../content/editorial";
import { apiGetPublic } from "../../lib/api";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { toPersianDigits } from "../../lib/format";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import { SYLLABUS } from "../../lib/syllabus";
import { indexableSubjectTopics, type SubjectChapterStats } from "../../lib/topic-hub";
import "./topics-index.css";

export const revalidate = 600;

const PATH = "/topics";
const TITLE = "مباحث پرتکرار کنکور ارشد کامپیوتر ۱۴۰۶؛ ۱۳۷ مبحث و تست";
const DESCRIPTION =
  "فهرست یک‌صفحه‌ای مباحث پرتکرار کنکور ارشد و دکتری کامپیوتر ۱۴۰۶ در ۱۳ درس رسمی: تعداد تست هر مبحث، سهم ۵ سال اخیر، پاسخ تشریحی و ورود مستقیم به تمرین.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const fa = (n: number) => toPersianDigits(n.toLocaleString("en-US")).replace(/,/g, "٬");

const loadAllTopicGroups = cache(async () => {
  const activeSubjects = editorialSubjects.filter((s) => Boolean(SYLLABUS[s.slug]));
  const statsEntries = await Promise.all(
    activeSubjects.map(async (subject) => {
      try {
        const stats = await apiGetPublic<SubjectChapterStats>(
          `/questions/chapter-stats?subjectCode=${encodeURIComponent(subject.slug)}`,
          { revalidate: 600 },
        );
        return [subject.slug, stats] as const;
      } catch {
        return [subject.slug, null] as const;
      }
    }),
  );
  const statsMap = new Map(statsEntries);

  return activeSubjects.map((subject) => {
    const chapters = (SYLLABUS[subject.slug] ?? []).filter((c) => !c.offSyllabus);
    const stats = statsMap.get(subject.slug) ?? null;
    const topics = indexableSubjectTopics(subject.slug, stats).sort((a, b) => b.count - a.count);
    const totalQuestions = topics.reduce((sum, t) => sum + t.count, 0);
    const totalSolved = topics.reduce((sum, t) => sum + t.solved, 0);
    return {
      subject,
      chapters,
      topics,
      totalQuestions,
      totalSolved,
    };
  });
});

const TOPICS_FAQS = [
  {
    question: "کدام مباحث در کنکور ارشد کامپیوتر ۱۴۰۶ بیشترین تست و امتیاز را دارند؟",
    answer:
      "در بستهٔ تخصصی با ضریب ۴ (۵۷٫۱٪ نمرهٔ کل)، مباحث درخت‌ها و هرم، گراف، پیچیدگی زمانی و برنامه‌ریزی پویا در ساختمان داده و الگوریتم، زمان‌بندی CPU، همگام‌سازی، بن‌بست و حافظهٔ مجازی در سیستم‌عامل، کش و پایپ‌لاین در معماری، کارنو و مدارهای ترتیبی در مدار منطقی و زبان‌های منظم و CFG در نظریهٔ زبان‌ها بیشترین تکرار ۱۷ ساله را داشته‌اند.",
  },
  {
    question: "چرا فقط مباحث دارای حداقل ۱۰ تست واقعی در این فهرست صفحهٔ اختصاصی دارند؟",
    answer:
      "برای اینکه وقت داوطلب روی زیرمباحث کم‌تکرار هدر نرود، تنها مباحثی که در دفترچه‌های رسمی کنکور ارشد و دکتری حداقل ۱۰ سؤال واقعی ثبت‌شده دارند در این فهرست به‌عنوان مبحث مستقل نمایه شده‌اند و آمار دقیق سال‌به‌سال و پاسخ تشریحی دارند.",
  },
  {
    question: "دو درس جدید کنکور ارشد کامپیوتر ۱۴۰۶ (جبر خطی و مبانی برنامه‌سازی) چه مباحث پرتکراری دارند؟",
    answer:
      "در جبر خطی (ضریب ۲) مباحث ماتریس و دترمینان، دستگاه معادلات خطی، فضاهای برداری، تبدیل خطی و مقادیر ویژه، و در مبانی برنامه‌سازی (ضریب ۴) مباحث اشاره‌گرها، آرایه‌ها، توابع بازگشتی و ردگیری کد C/C++ پرتکرارترین مباحث بانک سؤال هستند.",
  },
  {
    question: "چطور از صفحهٔ هر مبحث به تمرین رایگان و تست‌های تشریحی برویم؟",
    answer:
      "با کلیک روی هر یک از مباحث زیر، آمار سال‌به‌سال، سهم مبحث در فصل، درس‌نامه‌های مرتبط و دکمهٔ مستقیم تمرین تست‌های همان مبحث در بانک سؤال باز می‌شود؛ ابتدا می‌توانی تست‌های نمونه را رایگان امتحان کنی و در صورت رضایت با حداقل هزینه بانک کامل را فعال کنی.",
  },
  {
    question: "آیا مباحث مجموعهٔ فناوری اطلاعات (۱۲۷۶) و علوم کامپیوتر (۱۲۰۹) هم در این صفحه پوشش داده شده‌اند؟",
    answer:
      "بله؛ علاوه بر ۱۱ درس مجموعهٔ ۱۲۷۷ مهندسی کامپیوتر، مباحث پرتکرار شبکه‌های کامپیوتری و طراحی پایگاه داده‌ها نیز برای داوطلبان مجموعهٔ ۱۲۷۶ (IT) و دکتری ۲۳۵۸ به‌طور کامل فهرست شده‌اند.",
  },
] as const;

export default async function TopicsDirectoryPage() {
  const groups = await loadAllTopicGroups();
  const allTopics = groups.flatMap((g) =>
    g.topics.map((t) => ({
      ...t,
      subjectSlug: g.subject.slug,
      subjectTitle: g.subject.title,
    })),
  );
  const top25Topics = [...allTopics].sort((a, b) => b.count - a.count).slice(0, 25);
  const top20Topics = top25Topics.slice(0, 20);
  const totalTopicCount = allTopics.length;
  const totalQuestionSum = groups.reduce((sum, g) => sum + g.totalQuestions, 0);

  const url = absoluteUrl(PATH);
  const breadcrumbs = [
    { name: "خانه", href: "/" },
    { name: "نقشهٔ درس‌ها", href: "/subjects" },
    { name: "مباحث پرتکرار کنکور کامپیوتر" },
  ];
  const faqSchema = faqSchemaFromPairs([...TOPICS_FAQS], url);

  const schemas: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${url}#webpage`,
      name: TITLE,
      description: DESCRIPTION,
      url,
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      ...(top25Topics.length > 0
        ? {
            mainEntity: {
              "@type": "ItemList",
              name: "مباحث پرتکرار کنکور ارشد و دکتری کامپیوتر ۱۴۰۶",
              numberOfItems: allTopics.length,
              itemListElement: top25Topics.map((item, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: `${item.title} (${item.subjectTitle})`,
                url: absoluteUrl(`/topics/${item.slug}`),
              })),
            },
          }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: item.name,
        item: absoluteUrl(item.href ?? PATH),
      })),
    },
    ...(faqSchema ? [faqSchema] : []),
  ];

  return (
    <main className="tpi-page">
      <StructuredData data={schemas} />
      <PublicBreadcrumbs items={breadcrumbs} />

      <header className="tpi-hero">
        <p className="tpi-eyebrow">نقشهٔ مبحث‌به‌مبحث سرفصل ۱۴۰۶ · اول رایگان تمرین کن</p>
        <h1>مباحث پرتکرار کنکور ارشد و دکتری کامپیوتر ۱۴۰۶ به تفکیک درس و فصل</h1>
        <p>
          به‌جای خواندن کورکورانهٔ فصل‌های کم‌اهمیت، مستقیماً سراغ{" "}
          <strong>{totalTopicCount > 0 ? `${fa(totalTopicCount)} مبحث پرتکرار` : "مباحث پرتکرار"}</strong> در{" "}
          <strong>{fa(groups.length)} درس رسمی</strong> برو؛ در هر مبحث تعداد دقیق تست‌های کنکور، سهم ۵ سال اخیر،
          درس‌نامه‌های مرتبط و لینک تمرین با پاسخ تشریحی آماده است.
        </p>
        <div className="tpi-kpis">
          <div className="tpi-kpi">
            <strong>{totalTopicCount > 0 ? fa(totalTopicCount) : "۱۳۷"}</strong>
            <span>مبحث پرتکرار (۱۰+ تست واقعی)</span>
          </div>
          <div className="tpi-kpi">
            <strong>{fa(groups.length)} درس</strong>
            <span>پوشش کامل ۱۲۷۷، ۱۲۷۶، ۱۲۰۹ و دکتری</span>
          </div>
          <div className="tpi-kpi">
            <strong>{totalQuestionSum > 0 ? `${fa(totalQuestionSum)}+` : "۸٬۱۲۳"}</strong>
            <span>تست کنکور تفکیک‌شده با پاسخ تشریحی</span>
          </div>
          <div className="tpi-kpi">
            <strong>شروع رایگان</strong>
            <span>امتحان رایگان، سپس خرید با حداقل هزینه</span>
          </div>
        </div>
      </header>

      <nav className="tpi-jump" aria-label="پرش سریع به مباحث هر درس">
        {groups.map((g) => (
          <a key={g.subject.slug} href={`#subject-${g.subject.slug}`}>
            <span>{g.subject.shortTitle ?? g.subject.title}</span>
            {g.topics.length > 0 && <small>({fa(g.topics.length)})</small>}
          </a>
        ))}
      </nav>

      {top20Topics.length > 0 && (
        <section className="tpi-sec" aria-labelledby="tpi-top20-title">
          <div className="tpi-sec-head">
            <div>
              <h2 id="tpi-top20-title">جدول ۲۰ مبحث پرتست‌ترین کنکور کامپیوتر (بالاترین بازده مطالعه در ۱۴۰۶)</h2>
              <p>این ۲۰ مبحث به‌تنهایی بخش بزرگی از سؤالات بستهٔ تخصصی و ریاضی کنکور را شکل داده‌اند:</p>
            </div>
            <div className="tpi-sec-actions">
              <Link href="/subject-planner">استراتژی حذف درس ۱۴۰۶ ←</Link>
              <Link href="/budget">بودجه‌بندی ۱۷ ساله ←</Link>
            </div>
          </div>
          <div className="tpi-table-wrap">
            <table className="tpi-table">
              <thead>
                <tr>
                  <th scope="col">رتبه</th>
                  <th scope="col">مبحث پرتکرار</th>
                  <th scope="col">درس و فصل</th>
                  <th scope="col">کل تست‌ها</th>
                  <th scope="col">پاسخ تشریحی</th>
                </tr>
              </thead>
              <tbody>
                {top20Topics.map((item, idx) => (
                  <tr key={item.slug}>
                    <td>{fa(idx + 1)}</td>
                    <th scope="row">
                      <Link href={`/topics/${item.slug}`}>{item.title}</Link>
                    </th>
                    <td>
                      <Link href={`/subjects/${item.subjectSlug}`}>{item.subjectTitle}</Link>
                      {" · "}
                      <small>{item.chapterTitle}</small>
                    </td>
                    <td><strong>{fa(item.count)} تست</strong></td>
                    <td>{item.solved > 0 ? `${fa(item.solved)} تست` : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {groups.map((g) => (
        <section key={g.subject.slug} id={`subject-${g.subject.slug}`} className="tpi-sec" aria-labelledby={`h-${g.subject.slug}`}>
          <div className="tpi-sec-head">
            <div>
              <h2 id={`h-${g.subject.slug}`}>{g.subject.title}</h2>
              <p>
                {g.subject.status1406}
                {g.topics.length > 0
                  ? ` · ${fa(g.topics.length)} مبحث پرتکرار · ${fa(g.totalQuestions)} تست ثبت‌شده`
                  : ` · ${fa(g.chapters.length)} فصل رسمی در سرفصل ۱۴۰۶`}
              </p>
            </div>
            <div className="tpi-sec-actions">
              <Link href={`/subjects/${g.subject.slug}`}>صفحهٔ درس و منابع ←</Link>
              <Link href={`/questions/subjects/${g.subject.slug}`}>بانک تست این درس ←</Link>
            </div>
          </div>

          {g.topics.length > 0 ? (
            <div className="tpi-grid">
              {g.topics.map((topic) => (
                <Link key={topic.slug} href={`/topics/${topic.slug}`} className="tpi-card">
                  <span className="tpi-card-chapter">{topic.chapterTitle}</span>
                  <strong>{topic.title}</strong>
                  <span className="tpi-card-meta">
                    <span className="tpi-badge">{fa(topic.count)} تست</span>
                    {topic.solved > 0 && <span>{fa(topic.solved)} تشریحی</span>}
                    {topic.recent > 0 && <span>{fa(topic.recent)} تست در ۵ سال اخیر</span>}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="tpi-grid">
              {g.chapters.map((ch) => (
                <Link key={ch.code} href={`/questions/subjects/${g.subject.slug}`} className="tpi-card">
                  <span className="tpi-card-chapter">فصل سرفصل ۱۴۰۶</span>
                  <strong>{ch.title}</strong>
                  <span className="tpi-card-meta">
                    <span className="tpi-badge">{fa(ch.topics.length)} زیرمبحث</span>
                    <span>مشاهده در بانک تست ←</span>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      ))}

      <section className="tpi-sec" aria-labelledby="tpi-bridges-title">
        <h2 id="tpi-bridges-title">مسیرهای تکمیلی کنکور ارشد و دکتری کامپیوتر ۱۴۰۶</h2>
        <div className="tpi-bridges">
          <Link href="/">مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ (شروع رایگان) ←</Link>
          <Link href="/questions/subjects">بانک تست فصل‌به‌فصل ۸٬۱۲۳ سؤال ←</Link>
          <Link href="/budget">بودجه‌بندی ۱۷ سالهٔ هر درس ←</Link>
          <Link href="/rank-calculator/master-computer-engineering">تخمین رتبه رایگان ۱۴۰۶ (۱٬۹۸۲ کارنامه) ←</Link>
          <Link href="/study-planner">برنامه‌ریز مطالعه و روزشمار ۱۶ اردیبهشت ←</Link>
          <Link href="/articles/master-computer-references-1406">بهترین منابع ۱۱ درس ۱۴۰۶ ←</Link>
          <Link href="/guides/booklets-and-answer-keys">دانلود رایگان ۳۱۰ دفترچه و کلید PDF ←</Link>
          <Link href="/guides/master-computer-1406-study-mistakes-and-percentage-recovery">۱۰ اشتباه مرگبار کنکور ۱۴۰۶ و راه جبران درصد ←</Link>
          <Link href="/guides/master-computer-free-courses-and-self-study-1406">نقشهٔ قبولی خودخوان و منابع ۱۰۰٪ رایگان ۱۴۰۶ ←</Link>
          <Link href="/evidence#bahmani-michigan-tech">شاهد صوتی PhD میشیگان‌تک و همایش رایگان اپلای ←</Link>
          <Link href="/products">محصولات آموزشی (اول رایگان، بعد حداقل هزینه) ←</Link>
        </div>
      </section>

      <section className="tpi-sec tpi-faq" aria-labelledby="tpi-faq-title">
        <h2 id="tpi-faq-title">پرسش‌های پرتکرار دربارهٔ مباحث کنکور ارشد کامپیوتر ۱۴۰۶</h2>
        {TOPICS_FAQS.map((item) => (
          <details key={item.question} open={item === TOPICS_FAQS[0]}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>

      <CiteDataBox
        url={url}
        label="نقشهٔ مباحث پرتکرار کنکور ارشد و دکتری کامپیوتر ۱۴۰۶ — کنکور کامپیوتر"
        datasetRepoUrl="https://github.com/Mrostami97/konkur-computer-1406"
        zenodoUrl="https://zenodo.org/records/25643550"
        zenodoDoi="10.5281/zenodo.25643550"
        huggingFaceUrl="https://huggingface.co/datasets/error1997/iran-cs-apply-1136-decisions"
        kaggleUrl="https://www.kaggle.com/datasets/muhammadrostami/iran-cs-apply-1136-decisions-and-137-konkur-topics"
      />
    </main>
  );
}
