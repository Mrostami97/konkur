import { cache } from "react";
import { notFound } from "next/navigation";
import { subjects } from "../../../../content/editorial";
import { SYLLABUS } from "../../../../lib/syllabus";
import { SubjectBank, type ChapterStats } from "./SubjectBank";
import { apiGetPublic } from "../../../../lib/api";
import { readingByChapter, solutionArticles, type ListedArticle } from "../../../../content/article-topics";
import { absoluteUrl, pageMetadata } from "../../../../lib/seo";
import { buildSubjectShareImageMap, subjectShareImageFor, type SummaryArticleMedia } from "../../../../lib/subject-share-image";
import { StructuredData } from "../../../../components/StructuredData";
import { toPersianDigits } from "../../../../lib/format";
import { bankSummary } from "../../bank-summary";
import "../../questions.css";

const fa = (n: number) => toPersianDigits(n);

type SubjectBankArticle = ListedArticle & SummaryArticleMedia;

const chapterStats = cache(async (code: string): Promise<ChapterStats | null> => {
  try {
    return await apiGetPublic<ChapterStats>(`/questions/chapter-stats?subjectCode=${encodeURIComponent(code)}`, { revalidate: 600 });
  } catch {
    return null;
  }
});

const loadSubjectArticles = cache(async (): Promise<SubjectBankArticle[]> => {
  try {
    const listed = await apiGetPublic<SubjectBankArticle[] | { items: SubjectBankArticle[] }>("/articles?view=summary", { revalidate: 600 });
    return Array.isArray(listed) ? listed : listed?.items ?? [];
  } catch {
    return [];
  }
});

// Rendered on first request and cached for 5 minutes so Docker builds without the API
// never bake empty offline shells while minimizing repeat SSR latency under crawler bursts.
export const revalidate = 300;
export function generateStaticParams() {
  return [];
}

function subjectBankSeoTitle(subject: string, title: string, total?: number): string {
  if (subject === "programming-fundamentals") {
    return total
      ? `تست مبانی کامپیوتر و برنامه‌سازی کنکور ارشد ۱۴۰۶ (${fa(total)} تست)`
      : "تست مبانی کامپیوتر و برنامه‌سازی کنکور ارشد ۱۴۰۶ (رایگان)";
  }
  if (subject === "linear-algebra") {
    return total
      ? `تست جبر خطی کنکور ارشد کامپیوتر ۱۴۰۶ (${fa(total)} تست با پاسخ)`
      : "تست جبر خطی کنکور ارشد کامپیوتر ۱۴۰۶ (پاسخ تشریحی)";
  }
  if (total && total > 0) {
    const withCount = `تست کنکور ارشد ${title} ۱۴۰۶ (${fa(total)} تست)`;
    if (withCount.length <= 60) return withCount;
    const shortCount = `تست ${title} کنکور ارشد ۱۴۰۶ (${fa(total)} تست)`;
    if (shortCount.length <= 60) return shortCount;
  }
  const with1406 = `تست‌های کنکور ارشد ${title} ۱۴۰۶ (فصل‌به‌فصل)`;
  return with1406.length <= 58 ? with1406 : `تست‌های فصل‌به‌فصل ${title} ۱۴۰۶`;
}

export async function generateMetadata({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params;
  const title = subjects.find((item) => item.slug === subject)?.title;
  if (!title || !SYLLABUS[subject]) return {};
  // The description carries the real counts when the API answers; the wording people search with
  // («تست ... کنکور ارشد ۱۴۰۶») is bounded <= 60 chars to avoid SERP truncation.
  const [stats, articles] = await Promise.all([chapterStats(subject), loadSubjectArticles()]);
  const summary = SYLLABUS[subject] ? bankSummary(stats, SYLLABUS[subject]) : null;
  const shareImage = subjectShareImageFor(buildSubjectShareImageMap(articles), subject, title);
  return pageMetadata({
    title: subjectBankSeoTitle(subject, title, summary?.total),
    description: summary
      ? `${fa(summary.total)} تست کنکور ارشد و دکتری ${title} به تفکیک ${fa(summary.chapters.length)} فصل سرفصل ۱۴۰۶؛ ${fa(summary.solved)} تست با پاسخ تشریحی، تمرین رایگان تست‌به‌تست و آزمون زمان‌دار.`
      : `تست‌های کنکور ارشد و دکتری ${title} به تفکیک فصل‌های سرفصل ۱۴۰۶، با تعداد تست هر فصل، پاسخ تشریحی، تمرین تست‌به‌تست رایگان و آزمون زمان‌دار.`,
    path: `/questions/subjects/${subject}`,
    image: shareImage,
  });
}

/** Server shell: one subject's 1406 chapters and topics, for the chapter-by-chapter bank. */
export default async function SubjectBankPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject: code } = await params;
  const subject = subjects.find((item) => item.slug === code);
  if (!subject || !SYLLABUS[code]) notFound();
  // Counts are rendered on the server so search engines see them; the student's progress loads in the browser.
  // Fetch chapter stats and reading articles in parallel; React.cache() reuses chapterStats from generateMetadata.
  const [stats, articles] = await Promise.all([chapterStats(code), loadSubjectArticles()]);
  const summary = bankSummary(stats, SYLLABUS[code]);
  // Questions people ask about the bank of a subject, answered from the same counts the page shows.
  const faq: { question: string; answer: string }[] = [];
  if (summary) {
    const [first, second] = summary.chapters;
    faq.push({
      question: `بانک سؤال ${subject.title} چند تست دارد؟`,
      answer: `${fa(summary.total)} تست کنکور ارشد و دکتری، از ${fa(summary.firstYear)} تا ${fa(summary.lastYear)}، که در ${fa(summary.chapters.length)} فصل سرفصل ۱۴۰۶ چیده شده‌اند.`,
    });
    faq.push({
      question: `کدام فصل ${subject.title} بیشترین تست را دارد؟`,
      answer: `فصل «${first.title}» با ${fa(first.total)} تست، یعنی ${fa(first.share)}٪ تست‌های این درس${second ? `؛ بعد از آن «${second.title}» با ${fa(second.total)} تست` : ""}. تعداد تست هر فصل در کنکورهای اخیر هم کنار همان فصل آمده است.`,
    });
    faq.push({
      question: `تست‌های ${subject.title} پاسخ تشریحی دارند؟`,
      answer:
        summary.solved === summary.total
          ? `بله، هر ${fa(summary.total)} تست این درس حل تشریحی قدم‌به‌قدم دارد.`
          : `از ${fa(summary.total)} تست این درس، ${fa(summary.solved)} تست حل تشریحی قدم‌به‌قدم دارد و بقیه با کلید آمده‌اند.`,
    });
    faq.push({
      question: "چطور فقط از یک فصل تست بزنم؟",
      answer: "زیر هر فصل سه راه هست: دیدن همهٔ تست‌های آن فصل، «تمرین تست‌به‌تست» که بعد از هر تست پاسخ را نشان می‌دهد، و «آزمون زمان‌دار» از همان فصل. برای آزمون از چند فصل با هم، آزمون‌ساز را باز کن.",
    });
    faq.push({
      question: `آیا می‌توانم اول تست‌های ${subject.title} را رایگان تمرین کنم؟`,
      answer:
        "بله؛ در کنکور کامپیوتر اول تست‌های نمونهٔ هر فصل، ۱۶ فیلم رایگان و ابزارهای تخمین رتبه را کاملاً رایگان امتحان می‌کنی و تنها در صورت رضایت با حداقل هزینه تک‌درس یا بانک کامل ۸٬۱۲۳ تست را از صفحهٔ محصولات (/products) تهیه می‌کنی.",
    });
  }
  const budget = articles.find((article) => article.slug === `${code}-questions-per-year`);
  const url = `/questions/subjects/${code}`;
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
              { "@type": "ListItem", position: 3, name: subject.title, item: absoluteUrl(url) },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "@id": `${absoluteUrl(url)}#webpage`,
            name: `تست‌های فصل‌به‌فصل ${subject.title} با پاسخ تشریحی`,
            description: `بانک سؤال ${subject.title} کنکور ارشد و دکتری کامپیوتر به تفکیک فصل‌های سرفصل ۱۴۰۶ همراه با تعداد تست هر فصل و نمونه‌های رایگان با پاسخ تشریحی.`,
            url: absoluteUrl(url),
            inLanguage: "fa-IR",
            isPartOf: { "@id": absoluteUrl("/#website") },
            about: {
              "@type": "DefinedTerm",
              "@id": `${absoluteUrl(`/subjects/${code}`)}#term`,
              name: subject.title,
              url: absoluteUrl(`/subjects/${code}`),
            },
            mainEntity: {
              "@type": "ItemList",
              name: `فصل‌های بانک سؤال ${subject.title}`,
              numberOfItems: SYLLABUS[code].filter((chapter) => !chapter.offSyllabus).length,
              itemListElement: SYLLABUS[code]
                .filter((chapter) => !chapter.offSyllabus)
                .map((chapter, index) => ({ "@type": "ListItem", position: index + 1, name: chapter.title, url: `${absoluteUrl(url)}#${chapter.code}` })),
            },
          },
          ...(faq.length
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
                },
              ]
            : []),
        ]}
      />
      <SubjectBank
        code={code}
        title={subject.title}
        chapters={SYLLABUS[code]}
        initialStats={stats}
        reading={readingByChapter(articles, SYLLABUS[code])}
        solutions={solutionArticles(articles, code)}
        faq={faq}
        budget={budget ? { href: `/articles/${budget.slug}`, title: budget.title } : undefined}
      />
    </>
  );
}
