import { cache } from "react";
import Link from "next/link";
import { ContentBlocks, InlineBlocks } from "../../../components/ContentBlocks";
import { FigureZoomBox } from "../../../components/FigureZoomBox";
import { SampleChoice } from "../../../components/samples/SampleChoice";
import type { SampleQuestion } from "../../../components/samples/SubjectSamples";
import { StructuredData } from "../../../components/StructuredData";
import { Glyph, SUBJECT_TONE, SubjectGlyph } from "../../../components/SubjectIcon";
import { subjects } from "../../../content/editorial";
import { apiGetPublic, PUBLIC_PAGE_REVALIDATE } from "../../../lib/api";
import { plainMathText } from "../../../lib/faq-schema";
import { toPersianDigits } from "../../../lib/format";
import { formatSampleSourceLine } from "../../../lib/question-origin";
import { optionBlocks, optionLayout, tidyQuestionBlocks } from "../../../lib/question-text";
import { absoluteUrl, pageMetadata } from "../../../lib/seo";
import { SYLLABUS } from "../../../lib/syllabus";
import "../questions.css";
import "../../../components/samples/sample-questions.css";

export const revalidate = 300;

interface AuthoredCounts {
  subjects: Record<string, number>;
  solved?: Record<string, number>;
  samples?: number;
}

type AuthoredSample = SampleQuestion & { subjectCode?: string };
type Block = { type: string; [key: string]: unknown };

const authoredCounts = cache(async (): Promise<AuthoredCounts | null> => {
  try {
    return await apiGetPublic<AuthoredCounts>("/questions/counts?origin=authored", { revalidate: PUBLIC_PAGE_REVALIDATE });
  } catch {
    return null;
  }
});

const authoredSamples = cache(async (): Promise<AuthoredSample[]> => {
  try {
    return (await apiGetPublic<AuthoredSample[]>("/questions/samples?origin=authored&limit=12", { revalidate: PUBLIC_PAGE_REVALIDATE })) ?? [];
  } catch {
    return [];
  }
});

const sumCounts = (map: Record<string, number> | undefined) =>
  Object.values(map ?? {}).reduce((sum, n) => sum + n, 0);

function plain(blocks: Block[]) {
  return plainMathText(
    blocks
      .map((block) =>
        typeof block.text === "string"
          ? block.text
          : typeof block.latex === "string"
            ? `$${block.latex}$`
            : "",
      )
      .filter(Boolean)
      .join(" "),
  );
}

function acceptedOf(question: SampleQuestion) {
  return question.acceptedOptions?.length ? question.acceptedOptions : [question.correctOption];
}

const STUDY_GUIDES: { slug: string; title: string; subject: string }[] = [
  { slug: "sharif-university-dsa-algorithms-solved-problems", title: "تست‌های تألیفی ساختمان داده و الگوریتم (سبک دانشگاه شریف)", subject: "داده‌ساختارها و الگوریتم‌ها" },
  { slug: "mit-6006-6046-algorithms-exams-solved-problems", title: "تست‌های تألیفی طراحی الگوریتم (الهام‌گرفته از MIT)", subject: "داده‌ساختارها و الگوریتم‌ها" },
  { slug: "berkeley-cs170-algorithms-solved-problems", title: "تست‌های تألیفی الگوریتم، گراف و NP-کامل (الهام‌گرفته از برکلی)", subject: "داده‌ساختارها و الگوریتم‌ها" },
  { slug: "ut-advanced-algorithms-1398-solved-problems", title: "تست‌های تألیفی الگوریتم پیشرفته (سبک دانشگاه تهران)", subject: "داده‌ساختارها و الگوریتم‌ها" },
  { slug: "uw-cse421-algorithms-solved-problems", title: "تست‌های تألیفی برنامه‌ریزی پویا و شبکهٔ شار", subject: "داده‌ساختارها و الگوریتم‌ها" },
  { slug: "berkeley-cs188-artificial-intelligence-solved-problems", title: "تست‌های تألیفی هوش مصنوعی: جست‌وجو، CSP، بازی و بیزین", subject: "هوش مصنوعی" },
  { slug: "cmu-15780-artificial-intelligence-solved-problems", title: "تست‌های تألیفی هوش مصنوعی پیشرفته و استدلال احتمالی", subject: "هوش مصنوعی" },
  { slug: "cambridge-ai-tripos-solved-problems", title: "تست‌های تألیفی منطق، استنتاج و جست‌وجوی هوشمند", subject: "هوش مصنوعی" },
  { slug: "berkeley-cs172-mit-6045-automata-computability-solved-problems", title: "تست‌های تألیفی نظریه زبان‌ها، ماشین‌ها و تصمیم‌ناپذیری", subject: "نظریه زبان‌ها و ماشین‌ها" },
  { slug: "stanford-cs143-compilers-automata-solved-problems", title: "تست‌های تألیفی گرامرهای مستقل از متن و تحلیل نحوی", subject: "نظریه زبان‌ها و ماشین‌ها" },
  { slug: "university-compilers-parsing-automata-solved-problems", title: "تست‌های تألیفی زبان‌های منظم، PDA و الگوریتم CYK", subject: "نظریه زبان‌ها و ماشین‌ها" },
  { slug: "berkeley-cs186-databases-solved-problems", title: "تست‌های تألیفی پایگاه داده‌ها: نرمال‌سازی، درخت B+ و هم‌روندی", subject: "پایگاه داده‌ها" },
  { slug: "waterloo-cs350-operating-systems-solved-problems", title: "تست‌های تألیفی سیستم‌های عامل: هم‌زمانی، حافظه مجازی و زمان‌بندی", subject: "سیستم‌های عامل" },
  { slug: "tehran-university-cs-exams-solved-problems", title: "تست‌های تألیفی دروس هسته کامپیوتر (سیستم‌عامل، معماری و پایگاه داده)", subject: "دروس تخصصی کامپیوتر" },
];

const AUTHORED_TITLE = "تست‌های تألیفی کنکور ارشد و دکتری کامپیوتر ۱۴۰۶ با پاسخ";

export async function generateMetadata() {
  const counts = await authoredCounts();
  const total = sumCounts(counts?.subjects);
  return pageMetadata({
    title: AUTHORED_TITLE,
    description: total
      ? `${toPersianDigits(total)} تست تألیفی کنکور ارشد و دکتری کامپیوتر ۱۴۰۶ (سبک شریف، MIT و برکلی) با پاسخ تشریحی؛ اول رایگان تمرین کن، بعد با حداقل هزینه کامل بخر.`
      : "بانک تست‌های تألیفی کنکور ارشد و دکتری کامپیوتر ۱۴۰۶ (سبک شریف و دانشگاه‌های برتر) با پاسخ تشریحی؛ اول رایگان تمرین کن، بعد با حداقل هزینه کامل بخر.",
    path: "/questions/authored",
  });
}

export default async function AuthoredQuestionsHubPage() {
  const [counts, samples] = await Promise.all([authoredCounts(), authoredSamples()]);
  const total = sumCounts(counts?.subjects);
  const solved = sumCounts(counts?.solved);
  const subjectTitles = new Map(subjects.map((s) => [s.slug, s.title]));

  const subjectCards = subjects
    .filter((subject) => SYLLABUS[subject.slug] && (!counts || (counts.subjects[subject.slug] ?? 0) > 0))
    .map((subject) => ({
      code: subject.slug,
      title: subject.title,
      count: counts?.subjects[subject.slug] ?? 0,
      solved: counts?.solved?.[subject.slug] ?? 0,
    }))
    .sort((a, b) => b.count - a.count);

  const pageUrl = absoluteUrl("/questions/authored");
  const faqs = [
    {
      question: "تست‌های تألیفی نزدیک به کنکور چه تفاوتی با تست‌های رسمی سال‌های قبل دارند؟",
      answer:
        "این تست‌ها دقیقاً با استاندارد و تله‌های طراحان کنکور ارشد و دکتری کامپیوتر (برگرفته از سؤالات تحلیلی دانشگاه شریف و دانشگاه‌های تراز اول جهان) تألیف شده‌اند تا ایده‌های جدید و ترکیبی را پیش از جلسهٔ کنکور تجربه کنید، بدون اینکه با آمار کنکورهای رسمی قاطی شوند.",
    },
    {
      question: "آیا این تست‌های تألیفی مطابق سرفصل کنکور ۱۴۰۶ هستند؟",
      answer:
        "بله. هر تست تألیفی روی فصل‌ها و مبحث‌های دقیق سرفصل رسمی ۱۴۰۶ برچسب‌گذاری شده و دارای سرنخ، روش سریع سر جلسه و پاسخ تشریحی کامل است.",
    },
    {
      question: "چگونه می‌توانم تست‌های تألیفی هر درس را جداگانه تمرین کنم؟",
      answer:
        "در صفحهٔ بانک سؤال کافی است فیلتر «منبع سؤال» را روی «تألیفی · نزدیک به کنکور» قرار دهید یا از کارت هر درس در همین صفحه مستقیماً وارد تست‌های تألیفی آن درس شوید.",
    },
    {
      question: "چه تعدادی از تست‌های تألیفی به صورت رایگان قابل حل هستند؟",
      answer:
        counts?.samples
          ? `هم‌اکنون ${toPersianDigits(counts.samples)} تست تألیفی با پاسخ تشریحی کامل به‌صورت کاملاً رایگان برای تمرین آزاد در دسترس است؛ اول رایگان امتحان کن و بعد در صورت رضایت با حداقل هزینه بانک کامل را از صفحهٔ محصولات (/products) تهیه کن.`
          : "بخش قابل توجهی از تست‌های تألیفی هر درس به‌عنوان نمونهٔ رایگان همراه با پاسخ تشریحی کامل در دسترس است؛ اول رایگان تمرین کن و بعد با حداقل هزینه بانک کامل را از صفحهٔ محصولات (/products) تهیه کن.",
    },
  ];

  const structured: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "بانک سؤال فصل‌به‌فصل", item: absoluteUrl("/questions/subjects") },
        { "@type": "ListItem", position: 3, name: "تست‌های تألیفی نزدیک به کنکور", item: pageUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${pageUrl}#webpage`,
      name: "تست‌های تألیفی نزدیک به کنکور ارشد و دکتری کامپیوتر",
      description: "بانک تست‌های تألیفی هم‌سطح طراحان کنکور کامپیوتر مطابق سرفصل ۱۴۰۶ با پاسخ تشریحی، سرنخ و روش سریع.",
      url: pageUrl,
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      mainEntity: {
        "@type": "ItemList",
        name: "دروس بانک تست تألیفی کنکور کامپیوتر",
        numberOfItems: subjectCards.length,
        itemListElement: subjectCards.map((card, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: `تست‌های تألیفی ${card.title}`,
          url: absoluteUrl(`/questions?subject=${encodeURIComponent(card.code)}&origin=authored`),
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
  ];

  if (samples.length > 0) {
    structured.push({
      "@context": "https://schema.org",
      "@type": "Quiz",
      "@id": `${pageUrl}#quiz`,
      name: "نمونه تست‌های تألیفی نزدیک به کنکور کامپیوتر با پاسخ تشریحی",
      isPartOf: { "@id": `${pageUrl}#webpage` },
      inLanguage: "fa-IR",
      url: `${pageUrl}#authored-samples`,
      hasPart: samples.map((question) => {
        const right = question.options.find((option) => option.number === question.correctOption);
        return {
          "@type": "Question",
          eduQuestionType: "Multiple choice",
          learningResourceType: "Practice problem",
          name: formatSampleSourceLine(question),
          text: plain([...(question.passage?.blocks ?? []), ...question.stemBlocks]),
          suggestedAnswer: question.options
            .filter((option) => option.number !== question.correctOption)
            .map((option) => ({ "@type": "Answer", position: option.number - 1, text: plain(option.blocks) })),
          acceptedAnswer: {
            "@type": "Answer",
            position: question.correctOption - 1,
            text: right ? plain(right.blocks) : "",
            answerExplanation: { "@type": "Comment", text: plain(question.solutionBlocks) },
          },
        };
      }),
    });
  }

  return (
    <main className="qb">
      <StructuredData data={structured} />
      <header className="qb-top">
        <div className="qb-wrap qb-top-grid">
          <div className="qb-top-copy">
            <p className="qb-kicker">
              <Link href="/">خانه</Link> › <Link href="/questions/subjects">بانک سؤال فصل‌به‌فصل</Link> › تست‌های تألیفی
            </p>
            <h1>تست‌های تألیفی نزدیک به کنکور کامپیوتر (هم‌سطح طراحان)</h1>
            <p>
              مجموعه‌ای از تست‌های تألیفی استاندارد و تحلیلی مطابق سرفصل ۱۴۰۶، طراحی‌شده با الگوی طراحان کنکور ارشد و دکتری (با الهام از
              مسائل دانشگاه شریف و دانشگاه‌های برتر) همراه با سرنخ، روش سریع سر جلسه و پاسخ تشریحی کامل.
            </p>
            <div className="qb-top-actions">
              <Link className="ds-btn ds-btn-primary" href="/questions?origin=authored&sample=1">
                <Glyph name="bolt" />
                شروع تست‌های تألیفی رایگان
              </Link>
              <Link className="ds-btn ds-btn-secondary" href="/questions?origin=authored">
                <Glyph name="list" />
                مشاهدهٔ کل بانک تألیفی
              </Link>
              <Link className="ds-btn ds-btn-secondary" href="/questions/subjects">
                <Glyph name="book" />
                بانک کنکورهای رسمی
              </Link>
            </div>
          </div>
          {total > 0 && (
            <dl className="qb-board" aria-label="آمار تست‌های تألیفی">
              <div>
                <dt>تست تألیفی هم‌سطح کنکور</dt>
                <dd className="tnum">{toPersianDigits(total)}</dd>
              </div>
              {solved > 0 && (
                <div>
                  <dt>با پاسخ تشریحی و روش سریع</dt>
                  <dd className="tnum">{toPersianDigits(solved)}</dd>
                </div>
              )}
              {counts?.samples ? (
                <div>
                  <dt>نمونهٔ رایگان برای تمرین آزاد</dt>
                  <dd className="tnum">{toPersianDigits(counts.samples)}</dd>
                </div>
              ) : null}
            </dl>
          )}
        </div>
      </header>

      <div className="qb-wrap sb-index" style={{ display: "grid", gap: "2rem" }}>
        {subjectCards.length > 0 && (
          <section aria-labelledby="authored-subjects-heading">
            <h2 id="authored-subjects-heading" style={{ marginBottom: "1rem" }}>
              تست‌های تألیفی به تفکیک درس (سرفصل ۱۴۰۶)
            </h2>
            <div className="sb-grid">
              {subjectCards.map((card) => (
                <Link
                  key={card.code}
                  className="sb-tile"
                  data-tone={SUBJECT_TONE[card.code] ?? "teal"}
                  href={`/questions?subject=${encodeURIComponent(card.code)}&origin=authored`}
                >
                  <span className="sb-tile-icon" aria-hidden="true">
                    <SubjectGlyph slug={card.code} />
                  </span>
                  <span className="sb-tile-body">
                    <strong>{card.title}</strong>
                    <span className="sb-tile-meta">
                      {card.count > 0 ? `${toPersianDigits(card.count)} تست تألیفی با پاسخ تشریحی` : "تست‌های تألیفی نزدیک به کنکور"}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {samples.length > 0 && (
          <section id="authored-samples" className="rd-block sq-block" aria-labelledby="authored-samples-title">
            <div className="rd-block-head">
              <h2 id="authored-samples-title">نمونه تست‌های تألیفی نزدیک به کنکور با پاسخ تشریحی</h2>
              <p>
                {toPersianDigits(samples.length)} تست منتخب تألیفی را همین‌جا حل کن، گزینه‌ات را بسنج و تحلیل تلهٔ طراح را ببین.
              </p>
            </div>
            <ol className="sq-list">
              {samples.map((question, index) => {
                const layout = optionLayout(question.options);
                const subjectLabel = question.subjectCode ? subjectTitles.get(question.subjectCode) : "";
                const sourceLabel = formatSampleSourceLine(question);
                return (
                  <li key={question.id} className="sq-card">
                    <header className="sq-head">
                      <span className="sq-index">{toPersianDigits(index + 1)}</span>
                      <span className="sq-source">
                        {subjectLabel ? `${subjectLabel} · ` : ""}
                        {sourceLabel}
                      </span>
                      <Link href={`/questions/${question.id}`} className="sq-link">
                        صفحهٔ کامل تست
                      </Link>
                    </header>
                    <FigureZoomBox className="sq-body">
                      <div className="sq-stem">
                        <ContentBlocks blocks={tidyQuestionBlocks(question.stemBlocks)} assets={question.assets} figureMode="question" />
                      </div>
                      <SampleChoice
                        accepted={acceptedOf(question)}
                        layout={layout}
                        options={question.options.map((option) => ({
                          number: option.number,
                          content: <InlineBlocks blocks={optionBlocks(option.blocks)} assets={question.assets} figureMode="question" />,
                        }))}
                        solution={
                          <div className="sq-solution-body">
                            <p className="sq-answer">
                              پاسخ: گزینهٔ {acceptedOf(question).map((n) => toPersianDigits(n)).join(" یا ")}
                            </p>
                            <ContentBlocks blocks={question.solutionBlocks} assets={question.assets} figureMode="question" />
                          </div>
                        }
                      />
                    </FigureZoomBox>
                  </li>
                );
              })}
            </ol>
            <div className="sq-more">
              <Link href="/questions?origin=authored" className="sq-more-primary">
                تمرین همهٔ تست‌های تألیفی در بانک سؤال ←
              </Link>
              <Link href="/questions/subjects">بانک تست‌های رسمی کنکور (فصل‌به‌فصل)</Link>
              <Link href="/products">اول رایگان امتحان کن، بعد با حداقل هزینه بخر (محصولات)</Link>
              <Link href="/guides/master-computer-1406-study-mistakes-and-percentage-recovery">۱۰ اشتباه مرگبار کنکور ۱۴۰۶ و راه جبران درصد</Link>
              <Link href="/evidence#bahmani-michigan-tech">شواهد دانشجویان (دکتری میشیگان‌تک)</Link>
            </div>
          </section>
        )}

        <section aria-labelledby="authored-guides-title" className="sb-faq">
          <h2 id="authored-guides-title">راهنماهای تشریحی و تحلیل تله‌های طراحان کنکور</h2>
          <ul style={{ display: "grid", gap: "0.6rem", listStyle: "none", padding: 0, margin: 0 }}>
            {STUDY_GUIDES.map((guide) => (
              <li key={guide.slug}>
                <Link href={`/articles/${guide.slug}`}>
                  <strong>{guide.title}</strong> — <span>{guide.subject}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="sb-faq" aria-labelledby="authored-faq-title">
          <h2 id="authored-faq-title">پرسش‌های پرتکرار دربارهٔ تست‌های تألیفی کنکور کامپیوتر</h2>
          {faqs.map((item) => (
            <details key={item.question}>
              <summary>
                <h3>{item.question}</h3>
              </summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </section>
      </div>
    </main>
  );
}
