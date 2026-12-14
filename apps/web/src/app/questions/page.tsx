import { subjects } from "../../content/editorial";
import { readingByChapter, type ListedArticle, type ReadingLink } from "../../content/article-topics";
import { apiGetPublic } from "../../lib/api";
import { resolveOriginParam } from "../../lib/question-origin";
import { OUTSIDE_1406_SUBJECTS, SYLLABUS } from "../../lib/syllabus";
import { QuestionBank } from "./QuestionBank";
import "./questions.css";

type Params = Record<string, string | string[] | undefined>;
const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

const SUBJECT_ALIASES: Record<string, string> = {
  "data-structures": "data-structures-algorithms",
  algorithms: "data-structures-algorithms",
  "database-systems": "databases",
  "engineering-probability": "statistics",
  "probability-statistics": "statistics",
};

function resolveSubjectParam(raw: string, validCodes: Set<string>): string {
  const key = raw.trim().toLowerCase();
  if (!key) return "";
  const canonical = SUBJECT_ALIASES[key] ?? key;
  return validCodes.has(canonical) ? canonical : "";
}

function resolveDegreeParam(raw: string): "" | "master" | "phd" {
  const key = raw.trim().toLowerCase();
  return key === "master" || key === "phd" ? key : "";
}

/** What to read for every syllabus chapter: lesson notes first, then topic-test articles. */
async function chapterReading(): Promise<Record<string, ReadingLink[]>> {
  try {
    const listed = await apiGetPublic<ListedArticle[] | { items: ListedArticle[] }>("/articles?view=summary", { revalidate: 600 });
    const articles = Array.isArray(listed) ? listed : listed?.items ?? [];
    return readingByChapter(articles, Object.values(SYLLABUS).flat());
  } catch {
    return {};
  }
}

/**
 * Server shell: resolves the Persian subject names here so the client bundle
 * carries a small list of names, not the whole editorial corpus. A link with
 * `?subject=`, `&chapter=`, `&topic=`, `&year=`, `&track=`, `&solved=1`, `&sample=1`,
 * `&set=today` or `&page=` (from a question page, or a shared filtered bank) opens the bank
 * already filtered.
 */
export default async function QuestionBankPage({ searchParams: pendingSearchParams }: { searchParams: Promise<Params> }) {
  const searchParams = await pendingSearchParams;
  const catalog = subjects.map((subject) => ({ code: subject.slug, title: subject.title }));
  const validSubjectCodes = new Set([...catalog.map((item) => item.code), ...Object.keys(OUTSIDE_1406_SUBJECTS)]);
  const subjectCode = resolveSubjectParam(one(searchParams.subject), validSubjectCodes);
  const page = Number.parseInt(one(searchParams.page), 10);
  return (
    <QuestionBank
      catalog={catalog}
      reading={await chapterReading()}
      initialPage={Number.isFinite(page) && page > 0 ? page : 1}
      initial={{
        subjectCode,
        chapter: subjectCode ? one(searchParams.chapter) : "",
        topic: subjectCode ? one(searchParams.topic) : "",
        examYear: one(searchParams.year),
        examDegree: resolveDegreeParam(one(searchParams.degree)),
        examMajor: one(searchParams.track),
        origin: resolveOriginParam(one(searchParams.origin)),
        collection: one(searchParams.collection),
        solved: one(searchParams.solved) ? "1" : "",
        sample: one(searchParams.sample) ? "1" : "",
        set: one(searchParams.set) === "today" ? "today" : "",
      }}
    />
  );
}
