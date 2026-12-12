import { ContentBlocks, InlineBlocks } from "../../components/ContentBlocks";
import type { SampleQuestion } from "../../components/samples/SubjectSamples";
import { subjects } from "../../content/editorial";
import { examSetTitle } from "../../lib/admissions";
import { apiGetPublic } from "../../lib/api";
import { DAILY_COUNT, dayNumber, fitsDailyCard, pickDaily } from "../../lib/daily-quiz";
import { toPersianDigits } from "../../lib/format";
import { optionBlocks, tidyQuestionBlocks } from "../../lib/question-text";
import type { DailyQuestion } from "../tg/DailyQuiz";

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

function sourceOf(question: SampleQuestion) {
  const set = examSetTitle(question.examCode);
  return `کنکور ارشد ${set || "کامپیوتر"} ${toPersianDigits(question.examYear)}${question.questionNumber ? `، سؤال ${toPersianDigits(question.questionNumber)}` : ""}`;
}

/** The day's quiz: free sample questions of the bank that read well on a phone, rendered here with their formulas. */
export async function dailyQuestions(day: string): Promise<DailyQuestion[]> {
  const pools = await Promise.all(
    DAILY_SUBJECTS.map(async (code) => {
      try {
        const samples = (await apiGetPublic<(SampleQuestion & { examDegree: string })[]>(`/questions/samples?subjectCode=${encodeURIComponent(code)}&limit=12`, { revalidate: 600 })) ?? [];
        return { subject: code, items: samples.filter((sample) => sample.examDegree === "MASTER" && fitsDailyCard(sample)) };
      } catch {
        return { subject: code, items: [] as SampleQuestion[] };
      }
    }),
  );
  return pickDaily(pools, dayNumber(day), DAILY_COUNT).map(({ subject, item }) => {
    const accepted = item.acceptedOptions?.length ? item.acceptedOptions : [item.correctOption];
    return {
      id: item.id,
      subjectCode: subject,
      subject: subjects.find((entry) => entry.slug === subject)?.title ?? "",
      source: sourceOf(item),
      stem: <ContentBlocks key="stem" blocks={tidyQuestionBlocks(item.stemBlocks)} assets={item.assets} figureMode="question" eagerFigures />,
      options: item.options.map((option) => ({ number: option.number, content: <InlineBlocks key={option.number} blocks={optionBlocks(option.blocks)} assets={item.assets} figureMode="question" eagerFigures /> })),
      accepted,
      solution: (
        <div key="solution" className="sq-solution-body">
          <p className="sq-answer">پاسخ: گزینهٔ {accepted.map((n) => toPersianDigits(n)).join(" یا ")}</p>
          <ContentBlocks blocks={item.solutionBlocks} assets={item.assets} figureMode="question" />
        </div>
      ),
    };
  });
}
