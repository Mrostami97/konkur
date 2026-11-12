import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { ContentBlocks, InlineBlocks } from "../../components/ContentBlocks";
import { publicArticlePath, type PublicArticleRecord } from "../../components/PublicContent";
import type { SampleQuestion } from "../../components/samples/SubjectSamples";
import { subjects } from "../../content/editorial";
import { examSetTitle } from "../../lib/admissions";
import { PUBLIC_CONTENT_TAG, apiGetPublic } from "../../lib/api";
import { DAILY_COUNT, dayNumber, fitsDailyCard, pickDaily, tehranDay } from "../../lib/daily-quiz";
import { toPersianDigits } from "../../lib/format";
import { tidyQuestionBlocks } from "../../lib/question-text";
import { PRIVATE_PAGE_METADATA } from "../../lib/seo";
import { SYLLABUS } from "../../lib/syllabus";
import { DailyQuiz, type DailyQuestion } from "./DailyQuiz";
import { TelegramHome, type BankSubject, type BankTotals, type FeaturedItem, type FreshItem } from "./TelegramHome";
import "../../components/samples/sample-questions.css";
import "./tg.css";

export const metadata: Metadata = { ...PRIVATE_PAGE_METADATA, title: { absolute: "کنکور کامپیوتر" } };

// Rendered on each visit, because the day's quiz and the countdown follow the calendar; what it
// reads from the API is cached below, so a visit costs no more than a few cache reads.
export const dynamic = "force-dynamic";

const HOME_REVALIDATE = 600;

/**
 * The pages a 1406 candidate needs most, first on the mini app's home. An
 * article joins the list only once it is published, so no row leads nowhere.
 */
const FEATURED: (FeaturedItem & { slug?: string })[] = [
  { href: "/articles/konkur-1405-computer-engineering-solutions", slug: "konkur-1405-computer-engineering-solutions", title: "پاسخ تشریحی کنکور ۱۴۰۵", note: "حل همهٔ درس‌های ۱۴۰۶، سؤال به سؤال" },
  { href: "/articles/most-tested-topics-master-computer", slug: "most-tested-topics-master-computer", title: "مباحث پرتکرار هر درس", note: "شمارش تست‌های ۱۳۸۶ تا ۱۴۰۵، مبحث‌به‌مبحث" },
  { href: "/budget", title: "بودجه‌بندی هوشمند", note: "هر درس چند تست، و رتبه کجا ساخته می‌شود" },
  { href: "/articles/master-computer-answer-keys", slug: "master-computer-answer-keys", title: "کلید کنکورها", note: "پاسخ همهٔ سؤال‌های ۱۴۰۰ تا ۱۴۰۵" },
  { href: "/articles/konkur-1404-computer-engineering-solutions", slug: "konkur-1404-computer-engineering-solutions", title: "پاسخ تشریحی کنکور ۱۴۰۴", note: "۸۴ تست ۱۴۰۴، با نکتهٔ تستی هر سؤال" },
];

/** The subjects the daily quiz draws from: the 1406 computer-engineering set, in the order of its booklet. */
const DAILY_SUBJECTS = [
  "discrete-math",
  "data-structures-algorithms",
  "automata",
  "artificial-intelligence",
  "digital-logic",
  "computer-architecture",
  "operating-systems",
  "statistics",
  "linear-algebra",
];

/**
 * The list of articles is several megabytes, too large for the fetch cache, so the
 * little the home needs from it is cached instead.
 */
const articleLists = unstable_cache(
  async (): Promise<{ fresh: FreshItem[]; live: string[] }> => {
    const articles = (await apiGetPublic<PublicArticleRecord[]>("/articles")) ?? [];
    const fresh = [...articles]
      .sort((a, b) => Date.parse(b.publishedAt ?? "") - Date.parse(a.publishedAt ?? ""))
      .slice(0, 4)
      .map((article) => ({ href: publicArticlePath(article), title: article.title, summary: article.summary }));
    return { fresh, live: articles.map((article) => article.slug) };
  },
  ["tg-home-articles"],
  { revalidate: HOME_REVALIDATE, tags: [PUBLIC_CONTENT_TAG] },
);

async function homeArticles(): Promise<{ fresh: FreshItem[]; featured: FeaturedItem[] }> {
  try {
    const { fresh, live } = await articleLists();
    const published = new Set(live);
    return { fresh, featured: FEATURED.filter((item) => !item.slug || published.has(item.slug)).map(({ href, title, note }) => ({ href, title, note })) };
  } catch {
    return { fresh: [], featured: FEATURED.filter((item) => !item.slug).map(({ href, title, note }) => ({ href, title, note })) };
  }
}

interface BankCounts {
  addedThisWeek?: number;
  subjects: Record<string, number>;
  solved?: Record<string, number>;
}

/** The bank by subject, as GET /questions/counts counts it; subjects of the 1406 tree only. */
async function homeBank(): Promise<{ bank: BankSubject[]; totals: BankTotals | null }> {
  try {
    const counts = await apiGetPublic<BankCounts>("/questions/counts", { revalidate: HOME_REVALIDATE });
    if (!counts) return { bank: [], totals: null };
    const bank = subjects
      .filter((subject) => SYLLABUS[subject.slug] && counts.subjects[subject.slug])
      .map((subject) => ({ code: subject.slug, title: subject.title, questions: counts.subjects[subject.slug] }))
      .sort((a, b) => b.questions - a.questions);
    const sum = (table: Record<string, number> | undefined) => bank.reduce((total, subject) => total + (table?.[subject.code] ?? 0), 0);
    return { bank, totals: { questions: sum(counts.subjects), solved: sum(counts.solved), addedThisWeek: counts.addedThisWeek ?? 0 } };
  } catch {
    return { bank: [], totals: null };
  }
}

function sourceOf(question: SampleQuestion) {
  const set = examSetTitle(question.examCode);
  return `کنکور ارشد ${set || "کامپیوتر"} ${toPersianDigits(question.examYear)}${question.questionNumber ? `، سؤال ${toPersianDigits(question.questionNumber)}` : ""}`;
}

/** The day's quiz: free sample questions of the bank that read well on a phone, rendered here with their formulas. */
async function dailyQuestions(day: string): Promise<DailyQuestion[]> {
  const pools = await Promise.all(
    DAILY_SUBJECTS.map(async (code) => {
      try {
        const samples = (await apiGetPublic<SampleQuestion[]>(`/questions/samples?subjectCode=${encodeURIComponent(code)}&limit=12`, { revalidate: HOME_REVALIDATE })) ?? [];
        return { subject: code, items: samples.filter(fitsDailyCard) };
      } catch {
        return { subject: code, items: [] as SampleQuestion[] };
      }
    }),
  );
  return pickDaily(pools, dayNumber(day), DAILY_COUNT).map(({ subject, item }) => {
    const accepted = item.acceptedOptions?.length ? item.acceptedOptions : [item.correctOption];
    return {
      id: item.id,
      subject: subjects.find((entry) => entry.slug === subject)?.title ?? "",
      source: sourceOf(item),
      stem: <ContentBlocks key="stem" blocks={tidyQuestionBlocks(item.stemBlocks)} assets={item.assets} />,
      options: item.options.map((option) => ({ number: option.number, content: <InlineBlocks key={option.number} blocks={option.blocks} assets={item.assets} /> })),
      accepted,
      solution: (
        <div key="solution" className="sq-solution-body">
          <p className="sq-answer">پاسخ: گزینهٔ {accepted.map((n) => toPersianDigits(n)).join(" یا ")}</p>
          <ContentBlocks blocks={item.solutionBlocks} assets={item.assets} />
        </div>
      ),
    };
  });
}

/** The Telegram mini app's home. */
export default async function TelegramHomePage() {
  const now = new Date();
  const day = tehranDay(now);
  const dateLabel = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { timeZone: "Asia/Tehran", weekday: "long", day: "numeric", month: "long" }).format(now);
  const [{ fresh, featured }, { bank, totals }, questions] = await Promise.all([homeArticles(), homeBank(), dailyQuestions(day)]);
  return (
    <TelegramHome
      day={day}
      fresh={fresh}
      featured={featured}
      bank={bank}
      totals={totals}
      quiz={questions.length > 0 ? <DailyQuiz day={day} dateLabel={dateLabel} questions={questions} /> : null}
    />
  );
}
