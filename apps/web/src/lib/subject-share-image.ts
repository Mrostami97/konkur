import { cache } from "react";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "./api";
import { absoluteMediaUrl, absoluteUrl, type PageShareImage } from "./seo";

export interface SummaryArticleMedia {
  slug: string;
  title?: string | null;
  assets?: { media_key: string; checksum: string; width?: number; height?: number }[] | null;
}

export interface SummaryCourseCover {
  slug: string;
  title?: string | null;
  coverUrl?: string | null;
}

export interface ShareableResourceInput {
  slug: string;
  title?: string | null;
  subjectCodes?: readonly string[];
  courses?: readonly { slug: string }[];
}

export interface ShareableArticleInput {
  slug: string;
  title?: string | null;
  subjectCodes?: readonly string[];
  topicCodes?: readonly string[];
  taxonomyTags?: readonly string[];
}

const BUDGET_SLUG_SUFFIX = "-questions-per-year";

/** Explicit handout-to-course mapping for course handouts whose list payload omits `courses`. */
const RESOURCE_COURSE_SLUGS: Record<string, string> = {
  "ds-da-handouts": "data-structures-algorithms",
  "ds-da-handouts-tests": "data-structures-algorithms-tests",
  "automata-theory-handouts": "theory-of-automata-and-computation",
  "atoumata-theory-test": "theory-of-automata-and-computation-test",
};

/**
 * Static bespoke 1200x675 real-data charts for 1406 syllabus subjects that do
 * not yet have a standalone `<subject>-questions-per-year` article in the CMS.
 */
const STATIC_SUBJECT_SHARE_IMAGES: Record<string, { path: string; alt: string }> = {
  "programming-fundamentals": {
    path: "/brand/subjects/programming-fundamentals.png",
    alt: "توزیع مبحثی تست‌های کنکور مبانی برنامه‌سازی در بانک سؤال کنکور کامپیوتر",
  },
  "linear-algebra": {
    path: "/brand/subjects/linear-algebra.png",
    alt: "توزیع مبحثی تست‌های کنکور جبر خطی در بانک سؤال کنکور کامپیوتر",
  },
};

const ARTICLE_FALLBACK_SHARE_IMAGES: Record<string, { path: string; alt: string }> = {
  "algorithm-practice-inline-test-review": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "چارچوب حل تشریحی مسائل ساختمان داده و طراحی الگوریتم کنکور کامپیوتر",
  },
  "algorithm-practice-question-analysis": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تحلیل تست‌های ساختمان داده و طراحی الگوریتم کنکور کامپیوتر",
  },
  "algorithm-practice-loop-and-search": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تمرین‌های تحلیل حلقه، جست‌وجوی دودویی و درهم‌سازی در الگوریتم",
  },
  "algorithm-practice-sorting-and-order-statistics": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تمرین‌های تشریحی مرتب‌سازی و مرتبه‌های آماری در طراحی الگوریتم",
  },
  "algorithm-practice-sorting-networks-and-structures": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تمرین‌های تشریحی شبکه‌های مرتب‌سازی و ساختمان داده در کنکور کامپیوتر",
  },
  "algorithm-practice-amortized-binary-counter": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تمرین تشریحی تحلیل سرشکن شمارندهٔ دودویی در طراحی الگوریتم",
  },
  "algorithm-practice-paths-huffman-dynamic-programming": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تمرین‌های تشریحی کوتاه‌ترین مسیر، هافمن و برنامه‌ریزی پویا",
  },
  "algorithm-practice-graph-traversal-and-mst": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تمرین‌های تشریحی گراف، پیمایش و درخت پوشای کمینه",
  },
  "algorithm-practice-recurrences-divide-conquer": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تمرین‌های تشریحی روابط بازگشتی و تقسیم‌وحل در الگوریتم",
  },
  "algorithm-practice-asymptotic-growth": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تمرین‌های تشریحی رشد توابع و نمادهای مجانبی در الگوریتم",
  },
  "algorithm-design-practice-runtime-and-heaps": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تمرین‌های تشریحی تحلیل زمان اجرا و صف اولویت و هرم",
  },
  "ai-courses-learning-roadmap": {
    path: "/brand/subjects/ai-learning-roadmap.png",
    alt: "مسیر یادگیری هوش مصنوعی؛ از پایهٔ کنکور تا دوره‌های دانشگاهی",
  },
  "master-computer-references-1406": {
    path: "/brand/infographics/manabe-konkur-arshad-computer-1406.png",
    alt: "اینفوگرافیک بهترین منابع کنکور ارشد کامپیوتر ۱۴۰۶ برای هر ۱۱ درس کد ۱۲۷۷",
  },
};

const DSA_PRACTICE_SLUG_PATTERN = /^(?:data-structures-practice|algorithm-practice|algorithm-design-practice)-/i;
const AI_PRACTICE_SLUG_PATTERN = /^ai-(?:courses|learning|practice|roadmap)-/i;

const SUBJECT_METADATA_RULES: readonly {
  subjectSlug: string;
  slugPattern: RegExp;
  textPattern: RegExp;
}[] = [
  {
    subjectSlug: "data-structures-algorithms",
    slugPattern: /^(?:data-structures-algorithms|data-structures|algorithm-practice|algorithm-design|algorithms)(?:-|$)|(?:^|-)(?:data-structures-algorithms|ds-da)(?:-|$)/i,
    textPattern: /^(?:الگوریتم|الگوریتم‌ها)$|ساختمان\s*داده|داده\s*‌?ساختار|طراحی\s*الگوریتم/,
  },
  {
    subjectSlug: "automata",
    slugPattern: /^(?:automata|atoumata|theory-of-automata)(?:-|$)|(?:^|-)(?:automata|atoumata)(?:-|$)/i,
    textPattern: /نظریه\S*\s*زبان|اتوماتا|ماشین‌های\s*حالت\s*متناهی|ماشین\s*تورینگ/,
  },
  {
    subjectSlug: "digital-logic",
    slugPattern: /^(?:digital-logic|logic-circuits?)(?:-|$)|(?:^|-)(?:digital-logic|logic-circuits?)(?:-|$)/i,
    textPattern: /مدار(?:های)?\s*منطقی/,
  },
  {
    subjectSlug: "computer-architecture",
    slugPattern: /^(?:computer-architecture)(?:-|$)|(?:^|-)computer-architecture(?:-|$)/i,
    textPattern: /معماری\s*کامپیوتر/,
  },
  {
    subjectSlug: "operating-systems",
    slugPattern: /^(?:operating-systems?)(?:-|$)|(?:^|-)operating-systems?(?:-|$)/i,
    textPattern: /سیستم\s*‌?(?:های\s*)?عامل/,
  },
  {
    subjectSlug: "computer-networks",
    slugPattern: /^(?:computer-networks?)(?:-|$)|(?:^|-)computer-networks?(?:-|$)/i,
    textPattern: /شبکه(?:‌های)?\s*کامپیوتری/,
  },
  {
    subjectSlug: "databases",
    slugPattern: /^(?:databases?|database-design)(?:-|$)|(?:^|-)databases?(?:-|$)/i,
    textPattern: /پایگاه\s*‌?داده/,
  },
  {
    subjectSlug: "artificial-intelligence",
    slugPattern: /^(?:artificial-intelligence|ai-courses|ai-practice|ai-learning|ai-roadmap)(?:-|$)|(?:^|-)artificial-intelligence(?:-|$)/i,
    textPattern: /هوش\s*مصنوعی/,
  },
  {
    subjectSlug: "discrete-math",
    slugPattern: /^(?:discrete-math|discrete-mathematics)(?:-|$)|(?:^|-)discrete-math(?:ematics)?(?:-|$)/i,
    textPattern: /ریاضی(?:ات)?\s*گسسته/,
  },
  {
    subjectSlug: "linear-algebra",
    slugPattern: /^(?:linear-algebra)(?:-|$)|(?:^|-)linear-algebra(?:-|$)/i,
    textPattern: /جبر\s*خطی/,
  },
  {
    subjectSlug: "statistics",
    slugPattern: /^(?:statistics|engineering-statistics|probability-statistics)(?:-|$)|(?:^|-)engineering-statistics(?:-|$)/i,
    textPattern: /آمار\s*و\s*احتمال/,
  },
  {
    subjectSlug: "programming-fundamentals",
    slugPattern: /^(?:programming-fundamentals|c-programming|cpp-programming)(?:-|$)|(?:^|-)programming-fundamentals(?:-|$)/i,
    textPattern: /مبانی\s*(?:کامپیوتر\s*و\s*)?برنامه\s*‌?(?:سازی|نویسی)/,
  },
  {
    subjectSlug: "english",
    slugPattern: /^(?:technical-english|general-english|english-language)(?:-|$)/i,
    textPattern: /زبان\s*(?:عمومی\s*و\s*)?تخصصی|زبان\s*انگلیسی/,
  },
  {
    subjectSlug: "software-engineering",
    slugPattern: /^(?:software-engineering)(?:-|$)|(?:^|-)software-engineering(?:-|$)/i,
    textPattern: /مهندسی\s*نرم\s*‌?افزار/,
  },
  {
    subjectSlug: "it-management",
    slugPattern: /^(?:it-management)(?:-|$)|(?:^|-)it-management(?:-|$)/i,
    textPattern: /اصول\s*و\s*خدمات\s*فناوری\s*اطلاعات|مدیریت\s*فناوری\s*اطلاعات/,
  },
];

/**
 * Returns a static bespoke 1200x675 editorial chart for DSA/AI practice and
 * roadmap articles imported without an inline wide chart asset.
 */
export function articleFallbackShareImage(slug: string, altOverride?: string): PageShareImage | undefined {
  const hit = ARTICLE_FALLBACK_SHARE_IMAGES[slug];
  if (hit) {
    return {
      url: absoluteUrl(hit.path),
      width: 1200,
      height: 675,
      alt: altOverride?.trim() || hit.alt,
    };
  }
  if (DSA_PRACTICE_SLUG_PATTERN.test(slug)) {
    return {
      url: absoluteUrl("/brand/subjects/algorithm-practice.png"),
      width: 1200,
      height: 675,
      alt: altOverride?.trim() || "چارچوب حل تشریحی مسائل ساختمان داده و طراحی الگوریتم کنکور کامپیوتر",
    };
  }
  if (AI_PRACTICE_SLUG_PATTERN.test(slug)) {
    return {
      url: absoluteUrl("/brand/subjects/ai-learning-roadmap.png"),
      width: 1200,
      height: 675,
      alt: altOverride?.trim() || "مسیر یادگیری هوش مصنوعی؛ از پایهٔ کنکور تا دوره‌های دانشگاهی",
    };
  }
  return undefined;
}

/**
 * Infers a canonical subject slug from an article's slug prefix/tokens and
 * Persian `taxonomyTags` when `subjectCodes` was left empty at import.
 */
export function inferSubjectSlugFromArticleMetadata(article: ShareableArticleInput): string | null {
  const slug = (article.slug ?? "").trim().toLowerCase();
  const tags = (article.taxonomyTags ?? []).map((tag) => tag.trim()).filter(Boolean);
  for (const rule of SUBJECT_METADATA_RULES) {
    if (rule.slugPattern.test(slug) || tags.some((tag) => rule.textPattern.test(tag))) {
      return rule.subjectSlug;
    }
  }
  return null;
}

/**
 * Resolves a genuine 1200x675 bespoke chart for any topical/practice/lesson
 * article imported without an inline wide figure:
 * 1) dedicated static DSA/AI practice/roadmap 1200x675 chart, or
 * 2) the lead subject's 1200x675 budget chart (when the article carries real
 *    topical/editorial metadata — untagged empty mock stubs return `undefined`).
 */
export function resolveArticleFallbackShareImage(
  article: ShareableArticleInput,
  subjectImages: ReadonlyMap<string, PageShareImage>,
  effectiveSubjectCodes?: readonly string[],
  subjectTitleBySlug?: ReadonlyMap<string, string>,
): PageShareImage | undefined {
  const direct = articleFallbackShareImage(article.slug, article.title ?? undefined);
  if (direct) return direct;
  const inferredFromMeta = inferSubjectSlugFromArticleMetadata(article);
  const hasEditorialSignal =
    (article.taxonomyTags?.length ?? 0) > 0 ||
    (article.topicCodes?.length ?? 0) > 0 ||
    Boolean(inferredFromMeta);
  if (!hasEditorialSignal) return undefined;
  const leadSubject =
    effectiveSubjectCodes?.find((code) => Boolean(code?.trim())) ??
    article.subjectCodes?.find((code) => Boolean(code?.trim())) ??
    inferredFromMeta;
  if (!leadSubject) return undefined;
  const chart = subjectShareImageFor(
    subjectImages,
    leadSubject,
    subjectTitleBySlug?.get(leadSubject) ?? leadSubject,
  );
  if (!chart) return undefined;
  const alt = article.title?.trim();
  return alt ? { ...chart, alt } : chart;
}

/** Subject slugs that share a canonical combined subject's 1200x675 budget chart. */
const SUBJECT_SHARE_ALIAS_SLUGS: Record<string, string> = {
  algorithms: "data-structures-algorithms",
  "data-structures": "data-structures-algorithms",
};

/**
 * Published guide articles whose bespoke 1200x675 charts serve as representative
 * visuals for standalone subjects or static 1406 planning/change guides.
 */
const ARTICLE_SHARE_KEY_BY_SLUG: Record<string, string> = {
  "phd-software-algorithms-study-guide": "software-engineering",
  "phd-information-technology-study-guide": "it-management",
  "computer-it-cs-comparison": "_guide_master_1406_changes",
  "study-plan-from-zero": "_guide_study_plan",
};

/**
 * Representative 1200x675 subject budget chart for official track, syllabus and
 * historical-budget static guides so they carry bespoke OG, Article.image and
 * Google Image Sitemap visuals rather than the generic site card.
 */
const GUIDE_SHARE_SUBJECT_SLUGS: Record<string, string> = {
  "master-computer-engineering-1406": "data-structures-algorithms",
  "master-computer-engineering-subjects-1406": "data-structures-algorithms",
  "historical-budget-computer-engineering": "data-structures-algorithms",
  "master-information-technology-1406": "computer-networks",
  "master-information-technology-subjects-1406": "computer-networks",
  "historical-budget-information-technology": "computer-networks",
  "master-computer-science-1406": "discrete-math",
  "master-computer-science-subjects-1406": "discrete-math",
  "historical-budget-computer-science": "discrete-math",
  "master-exam-changes-1406": "_guide_master_1406_changes",
  "twelve-month-study-plan": "_guide_study_plan",
  "six-month-study-plan": "_guide_study_plan",
  "three-month-study-plan": "_guide_study_plan",
  "weekly-study-plan": "_guide_study_plan",
  "working-candidate-study-plan": "_guide_study_plan",
  "final-month-review": "_guide_study_plan",
  "active-review": "_guide_study_plan",
  "error-log": "_guide_study_plan",
  "master-exam-disqualification-1406": "_guide_master_1406_changes",
  "master-floating-majors-1406": "_guide_master_1406_changes",
  "master-computer-military-service": "_guide_study_plan",
  "master-computer-non-cs-degree": "_guide_study_plan",
  "master-computer-quota-25-percent": "_guide_master_1406_changes",
  "master-computer-azad-university": "_guide_master_1406_changes",
  "master-computer-payam-noor-nonprofit-virtual": "_guide_master_1406_changes",
  "master-computer-second-bachelor-vs-master": "_guide_study_plan",
  "master-computer-taraz-and-key-objection": "_guide_master_1406_changes",
  "master-computer-provincial-state-universities": "data-structures-algorithms",
  "master-computer-english-vocabulary-strategy-1406": "english",
  "master-computer-careers-and-apply-by-specialization": "_guide_master_1406_changes",
  "master-computer-exam-day-and-final-week-1406": "_guide_study_plan",
  "phd-computer-exam-changes-1406": "_guide_master_1406_changes",
  "phd-computer-combination-codes-1406": "_guide_master_1406_changes",
  "phd-computer-references-1406": "data-structures-algorithms",
  "phd-computer-universities-and-admission-stages-1406": "_guide_master_1406_changes",
  "phd-computer-interview-scoring-and-gpa": "_guide_study_plan",
  "phd-computer-final-month-and-exam-day-1406": "_guide_study_plan",
  "phd-computer-question-patterns-and-negative-marking-1406": "data-structures-algorithms",
  "master-ai-references-and-guide-1406": "artificial-intelligence",
  "master-software-references-and-guide-1406": "data-structures-algorithms",
  "master-it-references-1406": "computer-networks",
  "master-computer-science-references-1406": "discrete-math",
  "master-computer-networks-orientation-1406": "computer-networks",
  "master-computer-architecture-orientation-1406": "computer-architecture",
  "master-secure-computing-and-forensics-1406": "operating-systems",
  "master-data-science-and-data-mining-1406": "statistics",
  "master-bioinformatics-orientation-1406": "artificial-intelligence",
  "computer-engineering-curriculum-chart-1406": "_guide_master_1406_changes",
  "master-computer-handouts-and-free-samples-1406": "operating-systems",
  "ai-in-computer-engineering-vs-computer-science-1406": "artificial-intelligence",
  "master-computer-shahed-university": "data-structures-algorithms",
  "master-computer-allameh-tabatabaee-university": "discrete-math",
  "master-computer-srttu-university": "data-structures-algorithms",
  "master-computer-guilan-university": "data-structures-algorithms",
  "master-computer-noshirvani-babol-university": "artificial-intelligence",
  "master-computer-semnan-university": "artificial-intelligence",
  "master-computer-yazd-university": "computer-networks",
  "master-computer-bu-ali-sina-hamedan-university": "data-structures-algorithms",
  "master-computer-shahid-chamran-ahvaz-university": "computer-architecture",
  "master-computer-shahid-bahonar-kerman-university": "computer-architecture",
  "master-computer-shahrood-and-mazandaran-universities": "artificial-intelligence",
  "master-computer-kashan-zanjan-razi-qazvin-universities": "data-structures-algorithms",
  "master-computer-azad-science-and-research": "_guide_master_1406_changes",
  "master-computer-azad-tehran-central-north-south": "_guide_master_1406_changes",
  "master-computer-azad-karaj-mashhad-najafabad-qazvin": "_guide_master_1406_changes",
  "master-computer-pardis-sharif-tehran-amirkabir": "_guide_master_1406_changes",
  "master-registration-conditions-and-gpa-1406": "_guide_master_1406_changes",
  "master-computer-faq-1406": "_guide_master_1406_changes",
  "master-computer-period-types-comparison-1406": "_guide_master_1406_changes",
  "best-and-hardest-computer-master-orientations-1406": "artificial-intelligence",
  "master-computer-mock-exams-and-analysis-1406": "_guide_study_plan",
  "master-computer-thesis-advisor-and-credits": "_guide_study_plan",
  "master-it-orientations-1276-capacities-1406": "computer-networks",
  "master-cs-orientations-1209-guide-1406": "discrete-math",
  "master-iot-orientation-1406": "computer-networks",
  "master-emerging-orientations-games-quantum-medical-ai-1406": "artificial-intelligence",
  "master-computer-top-nonprofit-universities-1406": "_guide_master_1406_changes",
  "master-computer-east-west-south-state-universities-1406": "data-structures-algorithms",
  "dynamic-programming-and-dijkstra-konkur-guide": "data-structures-algorithms",
  "virtual-memory-paging-and-cache-konkur-guide": "operating-systems",
  "clrs-algorithms-and-data-structures-konkur-roadmap": "data-structures-algorithms",
  "silberschatz-operating-systems-konkur-roadmap": "operating-systems",
  "mano-and-patterson-architecture-konkur-roadmap": "computer-architecture",
  "russell-norvig-ai-and-linz-automata-konkur-roadmap": "artificial-intelligence",
  "linear-algebra-and-c-programming-textbooks-1406": "linear-algebra",
  "rosen-discrete-math-and-ross-probability-roadmap-1406": "discrete-math",
  "automata-cfg-pda-turing-decidability-konkur-guide": "automata",
  "cpu-scheduling-deadlock-synchronization-konkur-guide": "operating-systems",
  "trees-heaps-hashing-and-recurrences-konkur-guide": "data-structures-algorithms",
  "boolean-algebra-karnaugh-flipflops-pipeline-konkur-guide": "digital-logic",
  "master-computer-low-gpa-compensation-guide-1406": "_guide_master_1406_changes",
  "master-computer-retake-and-rank-jump-1406": "_guide_study_plan",
  "linear-algebra-eigenvalues-matrices-konkur-guide-1406": "linear-algebra",
  "c-cpp-pointers-recursion-programming-konkur-guide-1406": "programming-fundamentals",
  "ai-search-csp-games-bayesian-ml-konkur-guide-1406": "artificial-intelligence",
  "discrete-math-and-probability-formulas-konkur-guide-1406": "discrete-math",
  "amirkabir-vs-iust-vs-beheshti-computer-master": "_guide_master_1406_changes",
  "ferdowsi-vs-iut-vs-shiraz-vs-tabriz-computer-master": "_guide_master_1406_changes",
  "kntu-vs-tarbiat-modares-vs-kharazmi-computer-master": "_guide_master_1406_changes",
  "tehran-night-vs-provincial-day-computer-master-1406": "_guide_master_1406_changes",
  "master-computer-from-electrical-math-industrial-engineering": "_guide_study_plan",
  "master-computer-virtual-and-elearning-universities-1406": "_guide_master_1406_changes",
  "master-computer-study-hours-and-test-ratio-1406": "_guide_study_plan",
  "master-computer-english-reading-and-cloze-strategy-1406": "english",
  "master-computer-rank-needed-for-sharif-tehran-amirkabir-1406": "_guide_master_1406_changes",
  "master-computer-with-full-time-job-and-army-1406": "_guide_study_plan",
  "master-computer-negative-marking-and-guessing-math-1406": "_guide_study_plan",
  "master-computer-last-90-days-summary-and-mock-plan-1406": "_guide_study_plan",
  "operating-systems-deadlock-and-bankers-algorithm-konkur-1406": "operating-systems",
  "algorithms-greedy-mst-shortest-path-and-np-complete-1406": "data-structures-algorithms",
  "computer-architecture-cache-mapping-and-amat-formulas-1406": "computer-architecture",
  "phd-computer-last-45-days-sprint-bahman-1405": "_guide_study_plan",
  "which-subjects-to-skip-in-master-computer-1406": "_guide_study_plan",
  "master-computer-1406-registration-checklist-and-mistakes": "_guide_master_1406_changes",
  "digital-logic-sequential-circuits-counters-and-fsm-1406": "digital-logic",
  "computer-architecture-pipeline-hazards-and-speedup-1406": "computer-architecture",
  "probability-bayes-distributions-and-expectation-konkur-1406": "statistics",
  "automata-pumping-lemma-and-chomsky-hierarchy-konkur-1406": "automata",
  "university-academic-regulations-iran-cs-guide": "_guide_study_plan",
  "computer-engineering-new-chart-1403-vs-1396": "_guide_master_1406_changes",
  "computer-science-and-it-curriculum-chart-comparison": "_guide_master_1406_changes",
  "unit-selection-guide-computer-engineering-students": "_guide_study_plan",
  "calculus-1-2-and-differential-equations-cheat-sheet-cs": "discrete-math",
  "databases-sql-and-normalization-exam-cheat-sheet": "databases",
  "computer-networks-subnetting-and-protocols-cheat-sheet": "computer-networks",
  "compiler-design-parsing-and-ll-lr-exam-cheat-sheet": "automata",
  "software-engineering-uml-testing-and-agile-cheat-sheet": "software-engineering",
  "physics-1-2-and-electrical-circuits-exam-cheat-sheet-cs": "digital-logic",
  "linux-wsl2-and-git-github-survival-guide-cs-students": "operating-systems",
  "persian-latex-xepersian-thesis-and-lab-report-guide": "_guide_study_plan",
  "brilliant-talents-master-computer-engineering-iran-guide": "_guide_master_1406_changes",
  "computer-engineering-student-olympiad-iran-guide": "data-structures-algorithms",
  "icpc-and-competitive-programming-roadmap-iran-cs": "data-structures-algorithms",
  "best-laptop-for-computer-engineering-students-iran": "computer-architecture",
  "cs-career-roadmaps-connected-to-university-courses": "software-engineering",
  "bs-final-project-internship-resume-and-tech-interview-iran": "software-engineering",
  "apply-computer-science-checklist-cold-email-sop-cv": "_guide_master_1406_changes",
  "master-thesis-seminar-proposal-and-isi-paper-guide-cs": "_guide_study_plan",
  "msrt-tolimo-ielts-toefl-comparison-iran-cs-phd": "english",
  "military-service-knowledge-based-and-elites-cs-iran": "_guide_study_plan",
  "master-computer-registration-card-and-exam-centers-1406": "_guide_master_1406_changes",
  "master-computer-1406-results-timeline-and-selection-dates": "_guide_master_1406_changes",
  "master-computer-tuition-fees-1406-night-pardis-azad": "_guide_master_1406_changes",
  "master-computer-free-courses-and-self-study-1406": "_guide_study_plan",
  "master-computer-universities-apply-and-phd-abroad-ranking": "_guide_master_1406_changes",
  "operating-systems-process-threads-and-synchronization-1406": "operating-systems",
  "data-structures-graphs-bfs-dfs-topological-scc-1406": "data-structures-algorithms",
  "computer-architecture-memory-hierarchy-and-virtual-memory-1406": "computer-architecture",
  "digital-logic-combinational-mux-decoder-adders-1406": "digital-logic",
  "master-computer-1406-study-mistakes-and-percentage-recovery": "_guide_study_plan",
  "automata-turing-machines-decidability-and-rice-theorem-1406": "automata",
  "artificial-intelligence-heuristics-alpha-beta-and-bayesian-1406": "artificial-intelligence",
  "discrete-math-graph-theory-combinatorics-and-recurrences-1406": "discrete-math",
  "linear-algebra-orthogonality-svd-and-determinants-1406": "linear-algebra",
  "programming-fundamentals-c-memory-structs-and-recursion-1406": "programming-fundamentals",
  "master-computer-1406-exam-session-time-management-and-order": "_guide_study_plan",
  "master-computer-registration-edit-and-late-deadline-1406": "_guide_master_1406_changes",
  "phd-computer-registration-card-and-results-1406": "_guide_master_1406_changes",
  "it-1276-computer-networks-routing-tcp-and-security-1406": "computer-networks",
  "it-1276-databases-transactions-acid-indexing-and-sql-1406": "databases",
  "statistics-joint-distributions-clt-and-estimation-1406": "statistics",
  "data-structures-avl-red-black-btree-and-sorting-1406": "data-structures-algorithms",
  "operating-systems-disk-scheduling-and-inode-file-systems-1406": "operating-systems",
  "computer-architecture-addressing-modes-interrupts-and-dma-1406": "computer-architecture",
  "master-computer-english-grammar-and-cs-terms-1406": "english",
  "master-computer-dormitory-scholarship-and-living-costs-tehran-1406": "_guide_master_1406_changes",
  "master-computer-working-while-studying-and-class-schedules-1406": "_guide_study_plan",
  "master-computer-changing-orientation-and-transfer-rules-1406": "_guide_master_1406_changes",
  "computer-science-1209-mathematical-logic-and-computability-1406": "discrete-math",
  "master-computer-interview-and-portfolio-for-ta-and-labs-1406": "_guide_study_plan",
};

const STATIC_GUIDE_INFOGRAPHIC_IMAGES: Record<string, { path: string; alt: string }> = {
  "master-computer-engineering-subjects-1406": {
    path: "/brand/infographics/doroos-zarayeb-konkur-arshad-computer-1406.png",
    alt: "جدول تصویری دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (مجموعه ۱۲۷۷ با ضرایب ۱، ۲ و ۴)",
  },
};

export function guideShareImage(
  slug: string,
  subjectImages: ReadonlyMap<string, PageShareImage>,
  altOverride?: string,
): PageShareImage | undefined {
  const staticGraphic = STATIC_GUIDE_INFOGRAPHIC_IMAGES[slug];
  if (staticGraphic) {
    return {
      url: absoluteUrl(staticGraphic.path),
      width: 1200,
      height: 675,
      alt: altOverride?.trim() || staticGraphic.alt,
    };
  }
  const subjectSlug = GUIDE_SHARE_SUBJECT_SLUGS[slug];
  if (!subjectSlug) return undefined;
  const hit = subjectImages.get(subjectSlug);
  if (!hit) return undefined;
  const alt = altOverride?.trim();
  return { ...hit, ...(alt ? { alt } : {}) };
}

/**
 * Infers a canonical subject slug for a handout even when its `subjectCodes`
 * array is empty in the database (e.g. course-linked or newly imported handouts).
 */
export function inferResourceSubjectSlug(resource: ShareableResourceInput): string | null {
  const direct = resource.subjectCodes?.find((code) => Boolean(code?.trim()));
  if (direct) return direct;
  const slugTokens = [
    resource.slug ?? "",
    ...(resource.courses ?? []).map((course) => course.slug),
    ...(RESOURCE_COURSE_SLUGS[resource.slug] ? [RESOURCE_COURSE_SLUGS[resource.slug]] : []),
  ]
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  const title = (resource.title ?? "").trim();
  for (const rule of SUBJECT_METADATA_RULES) {
    if (slugTokens.some((token) => rule.slugPattern.test(token)) || (title && rule.textPattern.test(title))) {
      return rule.subjectSlug;
    }
  }
  return null;
}

/**
 * Builds a map from course slug -> absolute working cover URL (`/api/media/...`).
 */
export function buildCourseCoverMap(courses: readonly SummaryCourseCover[]): Map<string, PageShareImage> {
  const result = new Map<string, PageShareImage>();
  for (const course of courses) {
    const cover = course.coverUrl?.trim();
    if (!cover) continue;
    result.set(course.slug, {
      url: absoluteMediaUrl(cover),
      width: 1280,
      height: 720,
      alt: course.title?.trim() || undefined,
    });
  }
  return result;
}

/** Request-cached map of published course covers for handout OG / JSON-LD reuse. */
export const loadCourseCoverMap = cache(async (): Promise<Map<string, PageShareImage>> => {
  try {
    const listed = await apiGetPublic<SummaryCourseCover[]>("/courses", { revalidate: PUBLIC_PAGE_REVALIDATE });
    return buildCourseCoverMap(Array.isArray(listed) ? listed : []);
  } catch {
    return new Map();
  }
});

/**
 * Resolves a bespoke high-res share image for a canonical handout:
 * 1) its linked course's 1280x720 WebP cover (when available), or
 * 2) its subject's 1200x675 budget chart.
 */
export function resourceShareImage(
  resource: ShareableResourceInput,
  subjectImages: ReadonlyMap<string, PageShareImage>,
  courseCovers?: ReadonlyMap<string, PageShareImage>,
  altOverride?: string,
): PageShareImage | undefined {
  const alt = altOverride?.trim() || resource.title?.trim() || undefined;
  const courseCandidates = [
    ...(resource.courses ?? []).map((course) => course.slug),
    ...(RESOURCE_COURSE_SLUGS[resource.slug] ? [RESOURCE_COURSE_SLUGS[resource.slug]] : []),
  ];
  for (const courseSlug of courseCandidates) {
    const hit = courseCovers?.get(courseSlug);
    if (hit) return { ...hit, ...(alt ? { alt } : {}) };
  }
  const subjectSlug = inferResourceSubjectSlug(resource);
  if (subjectSlug) {
    const hit = subjectImages.get(subjectSlug);
    if (hit) return { ...hit, ...(alt ? { alt } : {}) };
  }
  return undefined;
}

/**
 * Extracts a map from subject slug -> bespoke 1200x675 budget chart image
 * from published summary articles (`<subject>-questions-per-year`).
 * Only high-resolution wide figures (>= 1000x500) qualify for OG / Discover / Image Sitemap.
 */
export function buildSubjectShareImageMap(
  articles: readonly SummaryArticleMedia[],
  subjectTitleBySlug?: ReadonlyMap<string, string>,
): Map<string, PageShareImage> {
  const result = new Map<string, PageShareImage>();
  for (const article of articles) {
    const key = article.slug.endsWith(BUDGET_SLUG_SUFFIX)
      ? article.slug.slice(0, -BUDGET_SLUG_SUFFIX.length)
      : ARTICLE_SHARE_KEY_BY_SLUG[article.slug];
    if (!key) continue;
    const wide = (article.assets ?? []).find(
      (asset) =>
        typeof asset.checksum === "string" &&
        asset.checksum.startsWith("sha256:") &&
        (asset.width ?? 0) >= 1000 &&
        (asset.height ?? 0) >= 500,
    );
    if (!wide) continue;
    const subjectTitle = subjectTitleBySlug?.get(key);
    result.set(key, {
      url: absoluteUrl(`/api/media/${wide.checksum.replace("sha256:", "")}`),
      width: wide.width,
      height: wide.height,
      alt: subjectTitle
        ? `بودجه‌بندی سؤالات ${subjectTitle} در کنکور ارشد کامپیوتر`
        : article.title?.trim() || undefined,
    });
  }
  return result;
}

/** Request-cached lookup of subject bespoke share images from `/articles?view=summary`. */
export const loadSubjectShareImages = cache(async (): Promise<Map<string, PageShareImage>> => {
  try {
    const listed = await apiGetPublic<SummaryArticleMedia[] | { items: SummaryArticleMedia[] }>(
      "/articles?view=summary",
      { revalidate: PUBLIC_PAGE_REVALIDATE },
    );
    const items = Array.isArray(listed) ? listed : listed?.items ?? [];
    return buildSubjectShareImageMap(items);
  } catch {
    return new Map();
  }
});

export function subjectShareImageFor(
  map: ReadonlyMap<string, PageShareImage>,
  slug: string,
  subjectTitle: string,
): PageShareImage | undefined {
  const direct = map.get(slug);
  if (direct) return { ...direct, alt: `بودجه‌بندی سؤالات ${subjectTitle} در کنکور ارشد کامپیوتر` };
  const alias = SUBJECT_SHARE_ALIAS_SLUGS[slug];
  if (alias) {
    const aliasHit = map.get(alias);
    if (aliasHit) return { ...aliasHit, alt: `بودجه‌بندی سؤالات ${subjectTitle} در کنکور ارشد کامپیوتر` };
  }
  const staticHit = STATIC_SUBJECT_SHARE_IMAGES[slug];
  if (staticHit) {
    return {
      url: absoluteUrl(staticHit.path),
      width: 1200,
      height: 675,
      alt: staticHit.alt,
    };
  }
  return undefined;
}
