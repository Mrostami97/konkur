import {
  buildCourseCatalog,
  courseFormat,
  type CatalogCourse,
  type CatalogProduct,
  type CourseCatalogItem,
} from "../courses/catalog";

export interface StoreProduct extends Omit<CatalogProduct, "kind"> {
  kind: "COURSE" | "RESOURCE" | "QUESTION_BANK" | "CONSULTATION" | "BUNDLE";
  isActive?: boolean;
  questionBankGrants?: { subjectCode: string }[];
  courseGrants?: { course: { slug: string; title?: string; isPublished?: boolean } }[];
  resourceGrants?: { resource: { slug: string; title?: string; reviewStatus?: string } }[];
}

export interface BankCountsData {
  subjects: Record<string, number>;
  solved?: Record<string, number>;
  samples?: number;
}

export interface HandoutExtra {
  slug: string;
  summary?: string | null;
  subjectCodes?: string[];
  sample?: { slug: string; title: string } | null;
}

export interface BankProductItem {
  product: StoreProduct;
  href: string;
  isFullBank: boolean;
  subjectCodes: string[];
  subjects: { code: string; title: string; count: number; solved: number }[];
  totalQuestions: number;
  solvedQuestions: number;
  amountRial: number | null;
  compareAtRial: number | null;
}

export interface HandoutProductItem {
  product: StoreProduct;
  resourceSlug: string;
  href: string;
  subjectSlug: string | null;
  sampleSlug: string | null;
  sampleTitle: string | null;
  amountRial: number | null;
  compareAtRial: number | null;
}

export interface MixedBundleItem {
  product: StoreProduct;
  courseSlugs: string[];
  resourceSlugs: string[];
  subjectCodes: string[];
  amountRial: number | null;
  compareAtRial: number | null;
}

export interface ProductsCatalog {
  videoCourses: CourseCatalogItem[];
  questionBanks: BankProductItem[];
  handouts: HandoutProductItem[];
  mixedBundles: MixedBundleItem[];
  totalCount: number;
}

const HANDOUT_SUBJECT_PATTERNS: [RegExp, string][] = [
  [/operating-systems?|سیستم\s?‌?(?:های )?عامل/, "operating-systems"],
  [/data-structures|algorithms?|ds-da|ساختمان داده|داده‌ساختار|الگوریتم/, "data-structures-algorithms"],
  [/automata|atoumata|نظریه\S* زبان|ماشین‌ها|اتوماتا/, "automata"],
  [/digital-logic|logic-circuits?|مدار(?:های)? منطقی/, "digital-logic"],
  [/computer-architecture|معماری کامپیوتر/, "computer-architecture"],
  [/databases?|پایگاه\s?‌?داده/, "databases"],
  [/computer-networks?|شبکه/, "computer-networks"],
  [/artificial-intelligence|هوش مصنوعی/, "artificial-intelligence"],
  [/discrete-math|گسسته/, "discrete-math"],
  [/linear-algebra|جبر خطی/, "linear-algebra"],
  [/statistics|آمار و احتمال/, "statistics"],
  [/programming-fundamentals|مبانی\s*(?:کامپیوتر و )?برنامه‌(?:سازی|نویسی)/, "programming-fundamentals"],
  [/technical-english|general-english|زبان\s*(?:عمومی و )?تخصصی/, "english"],
];

function detectHandoutSubject(resourceSlug: string, title: string, extra?: HandoutExtra | null): string | null {
  const fromMeta = extra?.subjectCodes?.find(Boolean);
  if (fromMeta) return fromMeta;
  const hay = `${resourceSlug} ${title}`;
  return HANDOUT_SUBJECT_PATTERNS.find(([pattern]) => pattern.test(hay))?.[1] ?? null;
}

function priceOf(product: StoreProduct): { amountRial: number | null; compareAtRial: number | null } {
  const active = product.prices?.[0];
  const amountRial = typeof active?.amountRial === "number" ? active.amountRial : null;
  const compareAtRial =
    typeof active?.compareAtRial === "number" && amountRial !== null && active.compareAtRial > amountRial
      ? active.compareAtRial
      : null;
  return { amountRial, compareAtRial };
}

/**
 * Organises all active storefront items into clear shelves for `/products`:
 * - `videoCourses`: published video courses paired with their active COURSE products.
 * - `questionBanks`: QUESTION_BANK products and bank-only BUNDLE products (e.g. full test bank).
 * - `handouts`: RESOURCE products (e.g. Operating Systems handout) and resource-only bundles.
 * - `mixedBundles`: multi-kind bundles combining courses with handouts or banks.
 */
export function buildProductsCatalog({
  products,
  courses,
  bankCounts = null,
  subjectTitles = {},
  handoutExtras = {},
  productsUnavailable = false,
}: {
  products: StoreProduct[];
  courses: CatalogCourse[];
  bankCounts?: BankCountsData | null;
  subjectTitles?: Record<string, string>;
  handoutExtras?: Record<string, HandoutExtra>;
  productsUnavailable?: boolean;
}): ProductsCatalog {
  const activeProducts = products.filter((product) => product.isActive !== false);
  const courseProducts = activeProducts.filter(
    (product): product is StoreProduct & { kind: "COURSE" | "RESOURCE" | "BUNDLE" } =>
      product.kind === "COURSE" || product.kind === "RESOURCE" || product.kind === "BUNDLE",
  );

  // Lesson courses first, then test-solving courses — matching the homepage and /courses flow.
  const videoCourses = buildCourseCatalog(courses, courseProducts, productsUnavailable).sort(
    (a, b) => Number(courseFormat(a.course) === "حل تست") - Number(courseFormat(b.course) === "حل تست"),
  );

  const questionBanks: BankProductItem[] = [];
  const handouts: HandoutProductItem[] = [];
  const mixedBundles: MixedBundleItem[] = [];

  for (const product of activeProducts) {
    if (product.kind === "COURSE" || product.kind === "CONSULTATION") continue;

    const courseSlugs = (product.courseGrants ?? []).map((grant) => grant.course.slug).filter(Boolean);
    const resourceSlugs = (product.resourceGrants ?? []).map((grant) => grant.resource.slug).filter(Boolean);
    const subjectCodes = [...new Set((product.questionBankGrants ?? []).map((grant) => grant.subjectCode).filter(Boolean))];
    const { amountRial, compareAtRial } = priceOf(product);

    const hasCourses = courseSlugs.length > 0;
    const hasResources = resourceSlugs.length > 0;
    const hasBanks = subjectCodes.length > 0;

    if (hasBanks && !hasCourses && !hasResources) {
      const subjects = subjectCodes
        .map((code) => ({
          code,
          title: subjectTitles[code] ?? code,
          count: bankCounts?.subjects?.[code] ?? 0,
          solved: bankCounts?.solved?.[code] ?? 0,
        }))
        .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title, "fa"));
      const totalQuestions = subjects.reduce((sum, item) => sum + item.count, 0);
      const solvedQuestions = subjects.reduce((sum, item) => sum + item.solved, 0);
      questionBanks.push({
        product,
        href: subjectCodes.length === 1 ? `/questions/subjects/${subjectCodes[0]}` : "/questions/subjects",
        isFullBank: subjectCodes.length > 1,
        subjectCodes,
        subjects,
        totalQuestions,
        solvedQuestions,
        amountRial,
        compareAtRial,
      });
      continue;
    }

    if (hasResources && !hasCourses && !hasBanks) {
      const resourceSlug = resourceSlugs[0];
      const extra = handoutExtras[resourceSlug] ?? null;
      handouts.push({
        product,
        resourceSlug,
        href: `/resources/${resourceSlug}`,
        subjectSlug: detectHandoutSubject(resourceSlug, product.title, extra),
        sampleSlug: extra?.sample?.slug ?? null,
        sampleTitle: extra?.sample?.title ?? null,
        amountRial,
        compareAtRial,
      });
      continue;
    }

    if (hasCourses || hasResources || hasBanks) {
      mixedBundles.push({
        product,
        courseSlugs,
        resourceSlugs,
        subjectCodes,
        amountRial,
        compareAtRial,
      });
    }
  }

  // Full bank bundle first, then single-subject banks by question count.
  questionBanks.sort(
    (a, b) =>
      Number(b.isFullBank) - Number(a.isFullBank) ||
      b.subjectCodes.length - a.subjectCodes.length ||
      b.totalQuestions - a.totalQuestions,
  );

  const totalCount = videoCourses.length + questionBanks.length + handouts.length + mixedBundles.length;

  return {
    videoCourses,
    questionBanks,
    handouts,
    mixedBundles,
    totalCount,
  };
}
