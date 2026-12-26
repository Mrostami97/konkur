import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  RelatedContentGrid,
  accessModeLabel,
  contentTypeLabel,
  resourceKindLabel,
  type PublicArticleRecord,
  type RelatedPublicItem,
} from "../../../components/PublicContent";
import { coefficientLabel, officialPlacements, Phase11SubjectEditorial } from "../../../components/Phase11SubjectEditorial";
import { ReadingHero } from "../../../components/reading/ReadingHero";
import { ReadingProgress } from "../../../components/reading/ReadingProgress";
import { StructuredData } from "../../../components/StructuredData";
import { Glyph, SUBJECT_TONE, SubjectGlyph } from "../../../components/SubjectIcon";
import { articles, findSubject, guides, type SubjectPage as EditorialSubject } from "../../../content/editorial";
import { canonicalHref, withoutMergedArticles, withoutMergedGuides } from "../../../lib/merged-pages";
import {
  phase11SubjectContent,
  type Phase11SubjectContent,
  type Phase11SubjectSlug,
} from "../../../content/phase11";
import type { CatalogCourse } from "../../courses/catalog";
import { subjectCourse, subjectSearch, subjectStudyLinks, type StudyLink } from "../discovery";
import "../subjects.css";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../../lib/api";
import { loadSamples, SubjectSamples, type SampleQuestion } from "../../../components/samples/SubjectSamples";
import { SubjectQuickReview } from "../../../components/SubjectQuickReview";
import { getSubjectCheatSheet } from "../../../content/subject-cheatsheets";
import { toPersianDigits } from "../../../lib/format";
import { absoluteUrl, pageMetadata, type PageShareImage } from "../../../lib/seo";
import { buildSubjectFaq, type SubjectFaqItem } from "../../../lib/subject-faq";
import { loadSubjectShareImages, subjectShareImageFor } from "../../../lib/subject-share-image";
import { SYLLABUS } from "../../../lib/syllabus";
import { indexableSubjectTopics, withEffectiveArticleTaxonomy, type SubjectChapterStats } from "../../../lib/topic-hub";

// Cached like the article pages: rendered once, served from cache for a minute, and dropped at
// once by /internal/revalidate after an edit or a deploy. Rendering this page on every request
// made it slow under crawler bursts (2026-10-29).
export const revalidate = 300;

interface TaxonomyReference {
  code: string;
  slug: string;
  title: string;
  description: string | null;
}

interface RelatedArticle extends Pick<PublicArticleRecord, "slug" | "title" | "summary" | "contentType" | "quickAnswer" | "publishedAt"> {
  href: string;
}

interface RelatedResource {
  slug: string;
  title: string;
  summary: string;
  kind: string;
  accessMode: string;
  publishedAt: string | null;
  href: string;
}

interface RelatedCourse {
  slug: string;
  title: string;
  description: string;
  accessMode: string;
  degreeTargets: string[];
  fieldTargets: string[];
  href: string;
}

interface PublicSubjectDetail extends TaxonomyReference {
  order: number;
  metadata: Record<string, unknown>;
  prerequisites: TaxonomyReference[];
  topics: (TaxonomyReference & { order: number })[];
  relatedContent: {
    articles: RelatedArticle[];
    resources: RelatedResource[];
    courses: RelatedCourse[];
  };
}

interface FreeLecture {
  slug: string;
  title: string;
  summary: string;
  externalUrl: string | null;
  sources?: { source?: { publisher?: string } }[];
}

interface SubjectLearning {
  slug: string;
  video: FreeLecture | null;
  course: CatalogCourse | null;
  links: StudyLink[];
  /** Past konkur questions with worked solutions, flagged as this subject's public samples. */
  samples: SampleQuestion[];
}

async function loadLearning(slug: string): Promise<SubjectLearning> {
  const cached = { revalidate: PUBLIC_PAGE_REVALIDATE };
  const [videos, courses, samples, catalog] = await Promise.all([
    apiGetPublic<FreeLecture[]>(`/resources?kind=VIDEO&subject=${encodeURIComponent(slug)}`, cached).catch(() => null),
    apiGetPublic<CatalogCourse[]>("/courses", cached).catch(() => null),
    loadSamples(slug),
    apiGetPublic<PublicArticleRecord[]>("/articles?view=summary", cached).catch(() => null),
  ]);
  return {
    slug,
    video: (videos ?? []).find((item) => item.externalUrl) ?? null,
    course: subjectCourse(slug, courses ?? []),
    samples,
    links: subjectStudyLinks(slug, (catalog ?? []).map((item) => withEffectiveArticleTaxonomy(item))),
  };
}

function lectureInstructor(title: string) {
  return title.split("—")[1]?.trim() ?? null;
}

const TOC = [
  { href: "#quick-answer", label: "پاسخ سریع" },
  { href: "#exam-status", label: "جایگاه در کنکور ۱۴۰۶" },
  { href: "#syllabus", label: "سرفصل و مباحث" },
  { href: "#study-path", label: "از کجا شروع کنم؟" },
  { href: "#learn", label: "یادگیری این درس" },
  { href: "#faq", label: "پرسش‌های پرتکرار" },
  { href: "#sources", label: "منابع" },
];

function SubjectFaqSection({ items }: { items: SubjectFaqItem[] }) {
  if (items.length < 2) return null;
  return (
    <section id="faq" className="rd-block editorial-faq" aria-labelledby="subject-faq-title">
      <div className="rd-block-head">
        <span className="eyebrow">پرسش‌های پرتکرار</span>
        <h2 id="subject-faq-title">پرسش‌های پرتکرار</h2>
      </div>
      {items.map((item) => (
        <div key={item.question}>
          <h3>{item.question}</h3>
          <p>{item.answer}</p>
        </div>
      ))}
    </section>
  );
}

function SubjectReading({ title, links }: { title: string; links: StudyLink[] }) {
  if (!links.length) return null;
  return (
    <section className="rd-block subject-reading" id="subject-study" aria-labelledby="subject-study-title">
      <div className="rd-block-head">
        <h2 id="subject-study-title">مطالعه و مرور {title}</h2>
      </div>
      <ul>
        {links.map(({ href, title: label, kind }) => (
          <li key={href}>
            <Link href={href} prefetch={false}>
              <span><Glyph name={kind === "بودجه‌بندی" ? "curve" : kind === "درس‌نامه" ? "book" : "target"} />{kind}</span>
              <strong>{label}</strong>
              <Glyph name="arrowLeft" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Start here: the free lecture, the full course and a consultant, side by side. */
function LearnBlock({ title, learning }: { title: string; learning: SubjectLearning }) {
  const publisher = learning.video?.sources?.[0]?.source?.publisher;
  return (
    <>
    <SubjectSamples subjectSlug={learning.slug} subjectTitle={title} samples={learning.samples} />
    <section id="learn" className="rd-block" aria-labelledby="learn-title">
      <div className="rd-block-head">
        <span className="eyebrow">یادگیری در کنکور کامپیوتر</span>
        <h2 id="learn-title">{title} را از همین‌جا یاد بگیر</h2>
      </div>
      <div className="rd-learn">
        {learning.video?.externalUrl && (
          <a className="rd-learn-card rd-learn-free" href={learning.video.externalUrl} target="_blank" rel="noopener noreferrer">
            <span className="rd-learn-icon"><Glyph name="play" /></span>
            <small>رایگان · {publisher ?? "سایت ناشر"}</small>
            <strong>کلاس ضبط‌شدهٔ {lectureInstructor(learning.video.title) ?? title}</strong>
            <p>{learning.video.summary}</p>
            <span className="rd-learn-go">تماشا در سایت ناشر ↗</span>
          </a>
        )}
        {learning.course && (
          <Link className="rd-learn-card rd-learn-course" href={`/courses/${learning.course.slug}`}>
            <span className="rd-learn-icon"><Glyph name="trophy" /></span>
            <small>دورهٔ کنکوری</small>
            <strong>{learning.course.title}</strong>
            <p>{learning.course.description}</p>
            <span className="rd-learn-go">مشاهدهٔ دوره ←</span>
          </Link>
        )}
        <Link className="rd-learn-card rd-learn-consult" href="/consultations">
          <span className="rd-learn-icon"><Glyph name="chat" /></span>
          <small>با مدرس</small>
          <strong>برنامهٔ هفتگی و رفع اشکال</strong>
          <p>مشاورت برایت برنامه می‌چیند و انجام هر کار را در پنلت می‌بیند.</p>
          <span className="rd-learn-go">مشاوره ←</span>
        </Link>
        {learning.slug === "automata" && (
          <Link className="rd-learn-card rd-learn-free" href="/evidence#bahmani-michigan-tech">
            <span className="rd-learn-icon"><Glyph name="shield" /></span>
            <small>شاهد صوتی و ویدیویی · PhD آمریکا</small>
            <strong>نمرهٔ A (بالای ۹۴٪) در PhD TOC میشیگان‌تک</strong>
            <p>نظر صوتی سرکار خانم بهمنی (دانشجوی دکتری هوش مصنوعی آمریکا) دربارهٔ دورهٔ نظریه و ویدیوی همایش اپلای را ببین.</p>
            <span className="rd-learn-go">شنیدن ویس و تماشای همایش ←</span>
          </Link>
        )}
      </div>
    </section>
    </>
  );
}

const SUBJECT_CONCEPTUAL_GUIDES: Record<string, readonly { href: string; label: string }[]> = {
  "linear-algebra": [
    { href: "/guides/linear-algebra-orthogonality-svd-and-determinants-1406", label: "جمع‌بندی تعامد، تجزیه SVD، چهار زیرفضا و دترمینان ۱۴۰۶" },
    { href: "/guides/linear-algebra-eigenvalues-matrices-konkur-guide-1406", label: "جمع‌بندی جبر خطی ۱۴۰۶ (ماتریس و مقادیر ویژه)" },
    { href: "/guides/linear-algebra-and-c-programming-textbooks-1406", label: "نقشهٔ منابع مرجع جبر خطی ۱۴۰۶" },
  ],
  "programming-fundamentals": [
    { href: "/guides/programming-fundamentals-c-memory-structs-and-recursion-1406", label: "جمع‌بندی حافظه پویا، Struct، بیتی و بازگشت C/C++ ۱۴۰۶" },
    { href: "/guides/c-cpp-pointers-recursion-programming-konkur-guide-1406", label: "جمع‌بندی مبانی برنامه‌سازی (اشاره‌گر و بازگشت)" },
    { href: "/guides/linear-algebra-and-c-programming-textbooks-1406", label: "نقشهٔ منابع C/C++ کنکور ۱۴۰۶" },
  ],
  "artificial-intelligence": [
    { href: "/guides/artificial-intelligence-heuristics-alpha-beta-and-bayesian-1406", label: "جمع‌بندی A*، هرس آلفا-بتا و شبکه‌های بیزین ۱۴۰۶" },
    { href: "/guides/ai-search-csp-games-bayesian-ml-konkur-guide-1406", label: "جمع‌بندی هوش مصنوعی (A*، آلفابتا، CSP و ML)" },
    { href: "/guides/russell-norvig-ai-and-linz-automata-konkur-roadmap", label: "نقشهٔ فصل‌به‌فصل راسل و نورویگ" },
  ],
  "discrete-math": [
    { href: "/guides/discrete-math-graph-theory-combinatorics-and-recurrences-1406", label: "جمع‌بندی نظریه گراف، ترکیبیات، پریش و بازگشتی ۱۴۰۶" },
    { href: "/guides/discrete-math-and-probability-formulas-konkur-guide-1406", label: "جمع‌بندی فرمول‌های گسسته و گراف ۱۴۰۶" },
    { href: "/guides/rosen-discrete-math-and-ross-probability-roadmap-1406", label: "نقشهٔ فصل‌به‌فصل کتاب کنت روزن" },
  ],
  statistics: [
    { href: "/guides/statistics-joint-distributions-clt-and-estimation-1406", label: "جمع‌بندی توزیع توأم، قضیه حد مرکزی و برآورد MLE ۱۴۰۶" },
    { href: "/guides/probability-bayes-distributions-and-expectation-konkur-1406", label: "جمع‌بندی بیز، توزیع‌ها و امید ریاضی آمار ۱۴۰۶" },
    { href: "/guides/discrete-math-and-probability-formulas-konkur-guide-1406", label: "جمع‌بندی توزیع‌ها و فرمول‌های احتمال ۱۴۰۶" },
    { href: "/guides/rosen-discrete-math-and-ross-probability-roadmap-1406", label: "نقشهٔ فصل‌به‌فصل شلدون راس" },
  ],
  "data-structures-algorithms": [
    { href: "/guides/data-structures-avl-red-black-btree-and-sorting-1406", label: "جمع‌بندی درخت AVL، سرخ-سیاه، B-Tree و مرتب‌سازی‌ها ۱۴۰۶" },
    { href: "/guides/data-structures-graphs-bfs-dfs-topological-scc-1406", label: "جمع‌بندی گراف، BFS/DFS، ترتیب توپولوژیکی و SCC ۱۴۰۶" },
    { href: "/guides/algorithms-greedy-mst-shortest-path-and-np-complete-1406", label: "جمع‌بندی حریصانه، MST، کوتاه‌ترین مسیر و NP-کامل" },
    { href: "/guides/trees-heaps-hashing-and-recurrences-konkur-guide", label: "جمع‌بندی درخت، هیپ، هش و روابط بازگشتی" },
    { href: "/guides/dynamic-programming-and-dijkstra-konkur-guide", label: "جمع‌بندی برنامه‌ریزی پویا (DP) و دایکسترا" },
    { href: "/guides/clrs-algorithms-and-data-structures-konkur-roadmap", label: "نقشهٔ فصل‌به‌فصل کتاب CLRS (کورمن)" },
  ],
  "operating-systems": [
    { href: "/guides/operating-systems-disk-scheduling-and-inode-file-systems-1406", label: "جمع‌بندی زمان‌بندی دیسک، سیستم فایل i-node و I/O ۱۴۰۶" },
    { href: "/guides/operating-systems-process-threads-and-synchronization-1406", label: "جمع‌بندی فرآیند، نخ (Thread)، سمافور و همگام‌سازی ۱۴۰۶" },
    { href: "/guides/operating-systems-deadlock-and-bankers-algorithm-konkur-1406", label: "جمع‌بندی بن‌بست، الگوریتم بانکدار و ایمنی سیستم" },
    { href: "/guides/cpu-scheduling-deadlock-synchronization-konkur-guide", label: "جمع‌بندی زمان‌بندی CPU، همگام‌سازی و بن‌بست" },
    { href: "/guides/virtual-memory-paging-and-cache-konkur-guide", label: "جمع‌بندی حافظهٔ مجازی و صفحه‌بندی" },
    { href: "/guides/silberschatz-operating-systems-konkur-roadmap", label: "نقشهٔ فصل‌به‌فصل سیلبرشاتز" },
  ],
  "computer-architecture": [
    { href: "/guides/computer-architecture-addressing-modes-interrupts-and-dma-1406", label: "جمع‌بندی مدهای آدرس‌دهی، فرمت دستور، وقفه و DMA ۱۴۰۶" },
    { href: "/guides/computer-architecture-memory-hierarchy-and-virtual-memory-1406", label: "جمع‌بندی حافظهٔ مجازی، TLB و جدول صفحه ۱۴۰۶" },
    { href: "/guides/computer-architecture-pipeline-hazards-and-speedup-1406", label: "جمع‌بندی خط لوله (Pipeline)، مخاطرات و شتاب ۱۴۰۶" },
    { href: "/guides/computer-architecture-cache-mapping-and-amat-formulas-1406", label: "جمع‌بندی نگاشت حافظهٔ نهان (Cache) و فرمول AMAT" },
    { href: "/guides/boolean-algebra-karnaugh-flipflops-pipeline-konkur-guide", label: "جمع‌بندی پایپ‌لاین، مخاطرات و مدار منطقی" },
    { href: "/guides/mano-and-patterson-architecture-konkur-roadmap", label: "نقشهٔ فصل‌به‌فصل مانو و پترسون-هنسی" },
  ],
  "digital-logic": [
    { href: "/guides/digital-logic-combinational-mux-decoder-adders-1406", label: "جمع‌بندی مدارهای ترکیبی، MUX، دیکودر و جمع‌کننده ۱۴۰۶" },
    { href: "/guides/digital-logic-sequential-circuits-counters-and-fsm-1406", label: "جمع‌بندی مدارهای ترتیبی، شمارنده‌ها و FSM ۱۴۰۶" },
    { href: "/guides/boolean-algebra-karnaugh-flipflops-pipeline-konkur-guide", label: "جمع‌بندی جبر بول، کارنو و فلیپ‌فلاپ‌ها" },
    { href: "/guides/mano-and-patterson-architecture-konkur-roadmap", label: "نقشهٔ فصل‌به‌فصل موریس مانو" },
  ],
  automata: [
    { href: "/guides/automata-turing-machines-decidability-and-rice-theorem-1406", label: "جمع‌بندی ماشین تورینگ، تصمیم‌پذیری و قضیه رایس ۱۴۰۶" },
    { href: "/guides/automata-pumping-lemma-and-chomsky-hierarchy-konkur-1406", label: "جمع‌بندی لم تزریق و سلسله‌مراتب چامسکی ۱۴۰۶" },
    { href: "/guides/automata-cfg-pda-turing-decidability-konkur-guide", label: "جمع‌بندی بستار، CFG، تورینگ و تصمیم‌پذیری" },
    { href: "/guides/russell-norvig-ai-and-linz-automata-konkur-roadmap", label: "نقشهٔ فصل‌به‌فصل پیتر لینز" },
  ],
  english: [
    { href: "/guides/master-computer-english-grammar-and-cs-terms-1406", label: "جمع‌بندی گرامر، کلوزتست و واژگان زبان تخصصی ۱۴۰۶" },
    { href: "/guides/master-computer-english-reading-and-cloze-strategy-1406", label: "روش زدن درک مطلب و کلوزتست زبان ۱۴۰۶" },
    { href: "/guides/master-computer-english-vocabulary-strategy-1406", label: "استراتژی واژگان و مطالعهٔ زبان کنکور" },
  ],
  "computer-networks": [
    { href: "/guides/it-1276-computer-networks-routing-tcp-and-security-1406", label: "جمع‌بندی شبکه‌های کامپیوتری ارشد IT (۱۲۷۶) و دکتری ۱۴۰۶" },
    { href: "/guides/computer-networks-subnetting-and-protocols-cheat-sheet", label: "تقلب‌نامهٔ Subnetting و پروتکل‌های شبکه" },
  ],
  databases: [
    { href: "/guides/it-1276-databases-transactions-acid-indexing-and-sql-1406", label: "جمع‌بندی پایگاه داده‌ها ارشد IT (۱۲۷۶)؛ 2PL، B+ و BCNF" },
    { href: "/guides/databases-sql-and-normalization-exam-cheat-sheet", label: "تقلب‌نامهٔ SQL و نرمال‌سازی پایگاه داده" },
  ],
};

function SubjectAside({
  learning,
  hasTopics = false,
  hasQuickReview = false,
}: {
  learning: SubjectLearning;
  hasTopics?: boolean;
  hasQuickReview?: boolean;
}) {
  const hasBank = Boolean(SYLLABUS[learning.slug]);
  const conceptualGuides = SUBJECT_CONCEPTUAL_GUIDES[learning.slug] ?? [];
  const tocItems = [
    ...TOC.slice(0, 3),
    ...(hasTopics ? [{ href: "#topics-title", label: "مباحث پرتکرار" }] : []),
    TOC[3],
    ...(hasQuickReview ? [{ href: "#quick-review", label: "مرور سریع و فرمول‌ها" }] : []),
    ...TOC.slice(4),
  ];
  return (
    <aside className="rd-aside" aria-label="راهنمای صفحه">
      <div className="rd-toc">
        <strong>در این صفحه</strong>
        <nav aria-label="فهرست مطالب">{tocItems.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}</nav>
      </div>
      <div className="rd-side-cta">
        <strong>همین امروز شروع کن</strong>
        {learning.slug === "english" && <Link href="/english-vocab">فلش‌کارت ۱۲۰ واژهٔ پرتکرار زبان</Link>}
        {conceptualGuides.map((guide) => (
          <Link key={guide.href} href={guide.href}>{guide.label}</Link>
        ))}
        {hasQuickReview && <a href="#quick-review">مرور سریع فرمول‌ها و اشتباهات رایج</a>}
        {learning.links.length > 0 && <a href="#subject-study">مطالعه و مرور این درس</a>}
        {hasBank && <Link href={`/questions/subjects/${learning.slug}`}>بانک تست فصل‌به‌فصل این درس</Link>}
        {learning.video?.externalUrl ? (
          <a href={learning.video.externalUrl} target="_blank" rel="noopener noreferrer">ویدیوی رایگان این درس ↗</a>
        ) : (
          <Link href="/free-videos">ویدیوهای رایگان</Link>
        )}
        {learning.course ? <Link href={`/courses/${learning.course.slug}`}>دورهٔ کامل این درس</Link> : <Link href="/courses">دوره‌ها</Link>}
        <Link href="/products">محصولات (اول رایگان، بعد حداقل هزینه)</Link>
        <Link href="/study-planner">برنامه‌ریز مطالعه و روزشمار ۱۴۰۶</Link>
        <Link href="/subject-planner">استراتژی حذف درس و ترکیب درصد ۱۴۰۶</Link>
        <Link href="/gpa-calculator">محاسبهٔ اثر معدل و تراز ۱۴۰۶</Link>
        <Link href="/selection-simulator">شبیه‌ساز انتخاب رشته ۱۴۰۶</Link>
        <Link href="/">مرجع کنکور ارشد کامپیوتر ۱۴۰۶</Link>
      </div>
    </aside>
  );
}

function heroFacts(editorial: EditorialSubject | undefined) {
  if (!editorial) return [];
  const facts = [];
  const phase11 = getPhase11Content(editorial.slug);
  const placement = phase11 ? officialPlacements(phase11.slug)[0] : undefined;
  if (placement) {
    facts.push(
      <span key="weight"><Glyph name="target" /><b>{coefficientLabel(placement.bundle)}</b> در مجموعهٔ {toPersianDigits(placement.track.collectionCode)}</span>,
    );
  }
  if (editorial.syllabus?.length) {
    facts.push(<span key="chapters"><Glyph name="list" /><b>{toPersianDigits(editorial.syllabus.length)}</b> فصل در سرفصل</span>);
  }
  if (editorial.prerequisites.length) {
    facts.push(<span key="pre"><Glyph name="flow" /><b>{toPersianDigits(editorial.prerequisites.length)}</b> پیش‌نیاز</span>);
  }
  return facts;
}

function HeroActions({ learning }: { learning: SubjectLearning }) {
  const hasBank = Boolean(SYLLABUS[learning.slug]);
  return (
    <div className="rd-cta">
      {learning.video?.externalUrl && (
        <a className="rd-btn rd-btn-light" href={learning.video.externalUrl} target="_blank" rel="noopener noreferrer">
          <Glyph name="play" />
          شروع با ویدیوی رایگان
        </a>
      )}
      {learning.course && (
        <Link className={`rd-btn ${learning.video ? "rd-btn-glass" : "rd-btn-light"}`} href={`/courses/${learning.course.slug}`}>
          <Glyph name="trophy" />
          دورهٔ کامل این درس
        </Link>
      )}
      {hasBank && (
        <Link className="rd-btn rd-btn-glass" href={`/questions/subjects/${learning.slug}`}>
          <Glyph name="target" />
          بانک تست فصل‌به‌فصل
        </Link>
      )}
      {learning.links.length > 0 && (
        <a className="rd-btn rd-btn-glass" href="#subject-study">
          <Glyph name="book" />
          مطالعه و مرور
        </a>
      )}
      <a className="rd-btn rd-btn-glass" href="#syllabus">
        <Glyph name="list" />
        سرفصل درس
      </a>
    </div>
  );
}

// Rendered on a page's first request and then served from cache for 60s.
// Returning [] avoids prerendering offline API fallbacks during Docker build
// (when the API is not running), so the first live request immediately serves
// sample questions, courses, FAQs and the bespoke 1200x675 og:image.
export function generateStaticParams() {
  return [];
}

const loadSubject = cache(async (slug: string) => {
  try {
    return { subject: await apiGetPublic<PublicSubjectDetail>(`/subjects/${encodeURIComponent(slug)}`, { revalidate: PUBLIC_PAGE_REVALIDATE }), unavailable: false };
  } catch {
    return { subject: null, unavailable: true };
  }
});

const loadSubjectChapterStats = cache(async (slug: string): Promise<SubjectChapterStats | null> => {
  if (!SYLLABUS[slug]) return null;
  try {
    return await apiGetPublic<SubjectChapterStats>(
      `/questions/chapter-stats?subjectCode=${encodeURIComponent(slug)}`,
      { revalidate: PUBLIC_PAGE_REVALIDATE },
    );
  } catch {
    return null;
  }
});

type IndexedSyllabusTopic = ReturnType<typeof indexableSubjectTopics>[number];

function SubjectTopicsSection({
  subjectTitle,
  dbTopics,
  syllabusTopics,
}: {
  subjectTitle: string;
  dbTopics?: (TaxonomyReference & { order: number })[];
  syllabusTopics: IndexedSyllabusTopic[];
}) {
  if (dbTopics && dbTopics.length > 0) {
    return (
      <section className="syllabus-panel" aria-labelledby="topics-title">
        <div className="section-heading"><div><h2 id="topics-title">مباحث {subjectTitle}</h2><p>هر مبحث صفحهٔ خودش را دارد، با توضیح و ترتیب خواندن.</p></div></div>
        <div className="article-grid">
          {dbTopics.map((topic, index) => (
            <Link className="article-card" href={`/topics/${topic.slug}`} key={topic.code}>
              <span className="article-meta">مبحث {toPersianDigits(index + 1)}</span>
              <h3>{topic.title}</h3>
              {topic.description && <p>{topic.description}</p>}
              <span className="text-link">مشاهدهٔ مسیر مبحث ←</span>
            </Link>
          ))}
        </div>
      </section>
    );
  }
  if (syllabusTopics.length === 0) return null;
  return (
    <section className="syllabus-panel" aria-labelledby="topics-title">
      <div className="section-heading">
        <div>
          <h2 id="topics-title">مباحث پرتکرار {subjectTitle}</h2>
          <p>صفحهٔ اختصاصی هر مبحث با تعداد تست کنکور، روند سال‌به‌سال، درس‌نامهٔ مرتبط و لینک تمرین مستقیم.</p>
        </div>
      </div>
      <div className="article-grid">
        {syllabusTopics.map((topic) => (
          <Link className="article-card" href={`/topics/${topic.slug}`} key={topic.code}>
            <span className="article-meta">{topic.chapterTitle} · {toPersianDigits(topic.count)} تست</span>
            <h3>{topic.title}</h3>
            <p>
              {toPersianDigits(topic.solved)} پاسخ تشریحی
              {topic.recent > 0 ? ` · ${toPersianDigits(topic.recent)} تست در ۵ کنکور اخیر` : ""}
            </p>
            <span className="text-link">آمار و تمرین مبحث ←</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function getPhase11Content(slug: string): Phase11SubjectContent | null {
  return Object.hasOwn(phase11SubjectContent, slug)
    ? phase11SubjectContent[slug as Phase11SubjectSlug]
    : null;
}

export async function generateMetadata({ params: pendingParams }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await pendingParams;
  const [result, shareImages] = await Promise.all([loadSubject(params.slug), loadSubjectShareImages()]);
  const subject = result.subject ?? findSubject(params.slug);
  if (!subject) return {};
  return pageMetadata({
    ...subjectSearch(subject.slug, subject.title, subject.description),
    path: `/subjects/${subject.slug}`,
    image: subjectShareImageFor(shareImages, subject.slug, subject.title),
  });
}

function toRelatedItems(subject: PublicSubjectDetail, links: StudyLink[]): RelatedPublicItem[] {
  const featured = new Set(links.map((item) => item.href));
  return [
    ...subject.relatedContent.articles
      .filter((item) => !featured.has(item.href) && canonicalHref(item.href) === item.href)
      .map((item) => ({ href: item.href, title: item.title, summary: item.summary, label: contentTypeLabel(item.contentType) })),
    ...subject.relatedContent.resources.map((item) => ({ href: item.href, title: item.title, summary: item.summary, label: `${resourceKindLabel(item.kind)} · ${accessModeLabel(item.accessMode)}` })),
    ...subject.relatedContent.courses.map((item) => ({ href: item.href, title: item.title, summary: item.description, label: `دوره · ${accessModeLabel(item.accessMode)}` })),
  ];
}

function placementSummaryLines(slug: Phase11SubjectSlug): string[] {
  return officialPlacements(slug).map(
    ({ track, bundle }) =>
      `مجموعهٔ ${toPersianDigits(track.collectionCode)} (${track.officialName}) در بستهٔ «${bundle.title}» با ${coefficientLabel(bundle)}`,
  );
}

function CanonicalSubjectPage({
  subject,
  learning,
  shareImage,
  syllabusTopics,
}: {
  subject: PublicSubjectDetail;
  learning: SubjectLearning;
  shareImage?: PageShareImage;
  syllabusTopics: IndexedSyllabusTopic[];
}) {
  const path = `/subjects/${subject.slug}`;
  const search = subjectSearch(subject.slug, subject.title, subject.description);
  const legacy = findSubject(subject.slug);
  const phase11 = getPhase11Content(subject.slug);
  const breadcrumbs = [{ name: "خانه", href: "/" }, { name: "درس‌ها", href: "/subjects" }, { name: subject.title }];
  const faq = buildSubjectFaq({
    title: subject.title,
    quickAnswer: phase11?.quickAnswer ?? subject.description,
    placementSummaries: phase11 ? placementSummaryLines(phase11.slug) : [],
    syllabusTitles: (legacy?.syllabus ?? []).map((item) => item.title),
    prerequisiteTitles: subject.prerequisites.length > 0
      ? subject.prerequisites.map((item) => item.title)
      : (legacy?.prerequisites ?? []).map(findSubject).filter(Boolean).map((item) => item!.title),
    sampleCount: learning.samples.length,
    hasBank: Boolean(SYLLABUS[subject.slug]),
  });
  const schemas: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${absoluteUrl(path)}#webpage`,
      name: search.title,
      description: search.description,
      url: absoluteUrl(path),
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      about: { "@id": `${absoluteUrl(path)}#term` },
      ...(shareImage
        ? {
            primaryImageOfPage: {
              "@type": "ImageObject",
              url: shareImage.url,
              ...(shareImage.width ? { width: shareImage.width } : {}),
              ...(shareImage.height ? { height: shareImage.height } : {}),
            },
          }
        : {}),
      ...(subject.relatedContent.courses.length > 0
        ? { relatedLink: subject.relatedContent.courses.map((course) => absoluteUrl(course.href)) }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "DefinedTerm",
      "@id": `${absoluteUrl(path)}#term`,
      name: subject.title,
      description: subject.description ?? undefined,
      termCode: subject.code,
      url: absoluteUrl(path),
      inLanguage: "fa-IR",
      inDefinedTermSet: { "@type": "DefinedTermSet", name: "نقشهٔ دروس کنکور کامپیوتر", url: absoluteUrl("/subjects") },
      ...(phase11 ? { citation: phase11.sources.map((source) => source.url) } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: absoluteUrl(item.href ?? path) })),
    },
    ...(faq.length >= 2
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "@id": `${absoluteUrl(path)}#faq`,
            isPartOf: { "@id": `${absoluteUrl(path)}#webpage` },
            inLanguage: "fa-IR",
            mainEntity: faq.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: { "@type": "Answer", text: item.answer },
            })),
          },
        ]
      : []),
  ];

  // Topics, the learn block, related content and FAQs sit above the sources, so
  // the page ends on its citations whichever renderer draws the rest.
  const hasTopics = subject.topics.length > 0 || syllabusTopics.length > 0;
  const hasQuickReview = Boolean(getSubjectCheatSheet(subject.slug));
  const extras = (
    <>
      <SubjectTopicsSection subjectTitle={subject.title} dbTopics={subject.topics} syllabusTopics={syllabusTopics} />
      <SubjectQuickReview subjectSlug={subject.slug} subjectTitle={subject.title} hasBank={Boolean(SYLLABUS[subject.slug])} />
      <LearnBlock title={subject.title} learning={learning} />
      <RelatedContentGrid
        title="آموزش و محتوای مرتبط"
        description="دوره‌ها، مقاله‌ها و منابعی که برای همین درس آماده کرده‌ایم."
        items={toRelatedItems(subject, learning.links)}
      />
      <SubjectFaqSection items={faq} />
    </>
  );
  const tone = SUBJECT_TONE[subject.slug] ?? "blue";

  return (
    <main className="rd-page">
      <ReadingProgress />
      <StructuredData data={schemas} />
      <ReadingHero
        tone={tone}
        crumbs={breadcrumbs}
        chips={legacy ? [legacy.status1406, ...legacy.tracks] : ["درس مرجع"]}
        title={subject.title}
        deck={subject.description ?? legacy?.description}
        meta={heroFacts(legacy)}
        art={<SubjectGlyph slug={subject.slug} />}
      >
        <HeroActions learning={learning} />
      </ReadingHero>

      <div className="rd-wrap rd-layout">
        <div className="rd-main">
          {subject.prerequisites.length > 0 && (
            <nav className="prerequisite-strip" aria-label="پیش‌نیازهای درس">
              <strong>پیش‌نیازهای ثبت‌شده</strong>
              {subject.prerequisites.map((item) => <Link href={`/subjects/${item.slug}`} key={item.code}>{item.title} ←</Link>)}
            </nav>
          )}

          <SubjectReading title={subject.title} links={learning.links} />
          {legacy && phase11 ? (
            <Phase11SubjectEditorial subject={legacy} content={phase11} beforeSources={extras} />
          ) : (
            extras
          )}
        </div>
        <SubjectAside learning={learning} hasTopics={hasTopics} hasQuickReview={hasQuickReview} />
      </div>
    </main>
  );
}

function LegacySubjectPage({
  slug,
  apiUnavailable,
  learning,
  shareImage,
  syllabusTopics,
}: {
  slug: string;
  apiUnavailable: boolean;
  learning: SubjectLearning;
  shareImage?: PageShareImage;
  syllabusTopics: IndexedSyllabusTopic[];
}) {
  const subject = findSubject(slug);
  if (!subject) notFound();
  const phase11 = getPhase11Content(slug);
  if (!phase11) notFound();
  const prerequisites = subject.prerequisites.map(findSubject).filter(Boolean);
  const related = [...withoutMergedGuides(guides), ...withoutMergedArticles(articles)]
    .filter((page) => page.relatedSubjects?.includes(subject.slug) && !learning.links.some((item) => item.href === "/articles/" + page.slug))
    .slice(0, 4);
  const path = `/subjects/${subject.slug}`;
  const search = subjectSearch(subject.slug, subject.title, subject.description);
  const breadcrumbs = [
    { name: "خانه", item: absoluteUrl("/") },
    { name: "درس‌ها", item: absoluteUrl("/subjects") },
    { name: subject.title, item: absoluteUrl(path) },
  ];
  const faq = buildSubjectFaq({
    title: subject.title,
    quickAnswer: phase11.quickAnswer,
    placementSummaries: placementSummaryLines(phase11.slug),
    syllabusTitles: (subject.syllabus ?? []).map((item) => item.title),
    prerequisiteTitles: prerequisites.map((item) => item!.title),
    sampleCount: learning.samples.length,
    hasBank: Boolean(SYLLABUS[subject.slug]),
  });
  const schemas: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${absoluteUrl(path)}#webpage`,
      name: search.title,
      description: search.description,
      url: absoluteUrl(path),
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      about: { "@id": `${absoluteUrl(path)}#term` },
      ...(shareImage
        ? {
            primaryImageOfPage: {
              "@type": "ImageObject",
              url: shareImage.url,
              ...(shareImage.width ? { width: shareImage.width } : {}),
              ...(shareImage.height ? { height: shareImage.height } : {}),
            },
          }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "DefinedTerm",
      "@id": `${absoluteUrl(path)}#term`,
      name: subject.title,
      description: phase11.quickAnswer,
      url: absoluteUrl(path),
      inLanguage: "fa-IR",
      inDefinedTermSet: { "@type": "DefinedTermSet", name: "نقشهٔ دروس کنکور کامپیوتر", url: absoluteUrl("/subjects") },
      citation: phase11.sources.map((source) => source.url),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((item, index) => ({ "@type": "ListItem", position: index + 1, ...item })),
    },
    ...(faq.length >= 2
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "@id": `${absoluteUrl(path)}#faq`,
            isPartOf: { "@id": `${absoluteUrl(path)}#webpage` },
            inLanguage: "fa-IR",
            mainEntity: faq.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: { "@type": "Answer", text: item.answer },
            })),
          },
        ]
      : []),
  ];
  return (
    <main className="rd-page">
      <ReadingProgress />
      <StructuredData data={schemas} />
      <ReadingHero
        tone={SUBJECT_TONE[subject.slug] ?? "blue"}
        crumbs={[{ name: "خانه", href: "/" }, { name: "درس‌ها", href: "/subjects" }, { name: subject.shortTitle }]}
        chips={[subject.status1406, ...subject.tracks]}
        title={subject.title}
        deck={subject.description}
        meta={heroFacts(subject)}
        art={<SubjectGlyph slug={subject.slug} />}
      >
        <HeroActions learning={learning} />
      </ReadingHero>

      <div className="rd-wrap rd-layout">
        <div className="rd-main">
          {apiUnavailable && <aside className="official-disclaimer"><strong>نسخهٔ پایدار</strong><p>اتصال زندهٔ نقشهٔ دانش برقرار نیست؛ محتوای منبع‌دار و آخرین نسخهٔ ثابت این درس همچنان در دسترس است.</p></aside>}
          {prerequisites.length > 0 && <nav className="prerequisite-strip" aria-label="پیش‌نیازها"><strong>پیش‌نیازهای پیشنهادی</strong>{prerequisites.map((item) => item && <Link href={`/subjects/${item.slug}`} key={item.slug}>{item.shortTitle} ←</Link>)}</nav>}
          <SubjectReading title={subject.title} links={learning.links} />
          <Phase11SubjectEditorial
            subject={subject}
            content={phase11}
            beforeSources={(
              <>
                <SubjectTopicsSection subjectTitle={subject.title} syllabusTopics={syllabusTopics} />
                <SubjectQuickReview subjectSlug={subject.slug} subjectTitle={subject.title} hasBank={Boolean(SYLLABUS[subject.slug])} />
                <LearnBlock title={subject.title} learning={learning} />
                <SubjectFaqSection items={faq} />
              </>
            )}
          />
          {related.length > 0 && (
            <section className="rd-block" aria-labelledby="related-guides-title">
              <div className="rd-block-head"><h2 id="related-guides-title">راهنماهای مرتبط</h2><p>راهنمای رشته‌هایی که این درس در آن‌ها می‌آید.</p></div>
              <div className="article-grid">{related.map((page) => <Link className="article-card" href={`${guides.includes(page) ? "/guides" : "/articles"}/${page.slug}`} key={page.slug}><span className="article-meta">{page.category}</span><h3>{page.title}</h3><p>{page.description}</p><span className="text-link">خواندن راهنما ←</span></Link>)}</div>
            </section>
          )}
        </div>
        <SubjectAside learning={learning} hasTopics={syllabusTopics.length > 0} hasQuickReview={Boolean(getSubjectCheatSheet(subject.slug))} />
      </div>
    </main>
  );
}

export default async function SubjectPage({ params: pendingParams }: { params: Promise<{ slug: string }> }) {
  const params = await pendingParams;
  if (findSubject(params.slug)) {
    const [result, learning, shareImages, chapterStats] = await Promise.all([
      loadSubject(params.slug),
      loadLearning(params.slug),
      loadSubjectShareImages(),
      loadSubjectChapterStats(params.slug),
    ]);
    const syllabusTopics = indexableSubjectTopics(params.slug, chapterStats);
    if (result.subject) {
      return (
        <CanonicalSubjectPage
          subject={result.subject}
          learning={learning}
          shareImage={subjectShareImageFor(shareImages, result.subject.slug, result.subject.title)}
          syllabusTopics={syllabusTopics}
        />
      );
    }
    const legacy = findSubject(params.slug);
    return (
      <LegacySubjectPage
        slug={params.slug}
        apiUnavailable={result.unavailable}
        learning={learning}
        shareImage={legacy ? subjectShareImageFor(shareImages, legacy.slug, legacy.title) : undefined}
        syllabusTopics={syllabusTopics}
      />
    );
  }
  const [result, shareImages, chapterStats] = await Promise.all([
    loadSubject(params.slug),
    loadSubjectShareImages(),
    loadSubjectChapterStats(params.slug),
  ]);
  const syllabusTopics = indexableSubjectTopics(params.slug, chapterStats);
  if (result.subject) {
    return (
      <CanonicalSubjectPage
        subject={result.subject}
        learning={await loadLearning(params.slug)}
        shareImage={subjectShareImageFor(shareImages, result.subject.slug, result.subject.title)}
        syllabusTopics={syllabusTopics}
      />
    );
  }
  if (result.unavailable) throw new Error("Public subject service is unavailable");
  notFound();
}
