import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { publicArticlePath, type PublicArticleRecord } from "../../components/PublicContent";
import { subjects } from "../../content/editorial";
import { PUBLIC_CONTENT_TAG, apiGetPublic } from "../../lib/api";
import { tehranDay } from "../../lib/daily-quiz";
import { PRIVATE_PAGE_METADATA } from "../../lib/seo";
import { SYLLABUS } from "../../lib/syllabus";
import { dailyQuestions } from "../daily/questions";
import { DailyQuiz } from "./DailyQuiz";
import { TelegramHome, type BankSubject, type BankTotals, type FreshItem } from "./TelegramHome";
import "../../components/samples/sample-questions.css";
import "../daily/quiz.css";
import "./tg.css";

export const metadata: Metadata = { ...PRIVATE_PAGE_METADATA, title: { absolute: "کنکور کامپیوتر" } };

// Rendered on each visit, because the day's quiz and the countdown follow the calendar; what it
// reads from the API is cached below, so a visit costs no more than a few cache reads.
export const dynamic = "force-dynamic";

const HOME_REVALIDATE = 600;

/**
 * The list of articles is several megabytes, too large for the fetch cache, so the
 * little the home needs from it is cached instead.
 */
const articleLists = unstable_cache(
  async (): Promise<{ fresh: FreshItem[]; live: string[] }> => {
    const articles = (await apiGetPublic<PublicArticleRecord[]>("/articles?view=summary")) ?? [];
    const fresh = [...articles]
      .sort((a, b) => Date.parse(b.publishedAt ?? "") - Date.parse(a.publishedAt ?? ""))
      .slice(0, 3)
      .map((article) => ({ href: publicArticlePath(article), title: article.title, summary: article.summary }));
    return { fresh, live: articles.map((article) => article.slug) };
  },
  ["tg-home-articles"],
  { revalidate: HOME_REVALIDATE, tags: [PUBLIC_CONTENT_TAG] },
);

/** The newest articles, and the slugs of all published ones (a choice that opens an article is shown only once it is live). */
async function homeArticles(): Promise<{ fresh: FreshItem[]; live: string[] }> {
  try {
    return await articleLists();
  } catch {
    return { fresh: [], live: [] };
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

/** The Telegram mini app's home. */
export default async function TelegramHomePage() {
  const now = new Date();
  const day = tehranDay(now);
  const dateLabel = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { timeZone: "Asia/Tehran", weekday: "long", day: "numeric", month: "long" }).format(now);
  const [{ fresh, live }, { bank, totals }, questions] = await Promise.all([homeArticles(), homeBank(), dailyQuestions(day)]);
  return (
    <TelegramHome
      day={day}
      fresh={fresh}
      live={live}
      bank={bank}
      totals={totals}
      quiz={questions.length > 0 ? <DailyQuiz day={day} dateLabel={dateLabel} questions={questions} /> : null}
      quizKeys={questions.map((question) => ({ id: question.id, accepted: question.accepted }))}
    />
  );
}
