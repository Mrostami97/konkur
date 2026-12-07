import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function loadTs(path, imports = {}) {
  const source = readFileSync(new URL(path, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  const require = (name) => {
    assert.ok(Object.hasOwn(imports, name), `Unexpected dependency in ${path}: ${name}`);
    return imports[name];
  };
  vm.runInNewContext(`(function (exports, module, require) { ${outputText}\n})(module.exports, module, require);`, {
    module,
    require,
    process: { env: { NEXT_PUBLIC_SITE_URL: "https://kunkurcomputer.ir" } },
  });
  return module.exports;
}

const syllabusTree = JSON.parse(readFileSync(new URL("../src/content/syllabus-tree.json", import.meta.url), "utf8"));
const seo = loadTs("../src/lib/seo.ts");
const format = loadTs("../src/lib/format.ts");
const syllabus = loadTs("../src/lib/syllabus.ts", { "../content/syllabus-tree.json": { default: syllabusTree } });
const editorial = loadTs("../src/content/editorial.ts", {
  "./phase11": { phase11SubjectContent: {} },
  "../lib/guide-reviews": { guideReviews: {} },
});
const articleTopics = loadTs("../src/content/article-topics.ts", { "../lib/syllabus": syllabus });
const topicHub = loadTs("../src/lib/topic-hub.ts", {
  "../content/editorial": editorial,
  "../content/article-topics": articleTopics,
  "./format": format,
  "./syllabus": syllabus,
});
const share = loadTs("../src/lib/subject-share-image.ts", {
  react: { cache: (fn) => fn },
  "./api": { PUBLIC_PAGE_REVALIDATE: 60, apiGetPublic: async () => [] },
  "./seo": seo,
});

const titleBySlug = new Map(editorial.subjects.map((item) => [item.slug, item.title]));
const subjectImages = share.buildSubjectShareImageMap(
  [
    "english",
    "discrete-math",
    "statistics",
    "digital-logic",
    "computer-architecture",
    "data-structures-algorithms",
    "automata",
    "operating-systems",
    "artificial-intelligence",
    "computer-networks",
    "databases",
  ].map((subject, idx) => ({
    slug: `${subject}-questions-per-year`,
    title: `بودجه‌بندی ${subject}`,
    assets: [{ media_key: `c-${idx}`, checksum: `sha256:${String(idx + 1).padStart(64, "0")}`, width: 1200, height: 675 }],
  })).concat([
    {
      slug: "phd-software-algorithms-study-guide",
      title: "نرم‌افزار دکتری",
      assets: [{ media_key: "c-se", checksum: `sha256:${"e".repeat(64)}`, width: 1200, height: 675 }],
    },
    {
      slug: "phd-information-technology-study-guide",
      title: "فناوری اطلاعات دکتری",
      assets: [{ media_key: "c-it", checksum: `sha256:${"f".repeat(64)}`, width: 1200, height: 675 }],
    },
  ]),
  titleBySlug,
);

// 1. All 11 newly published practice articles resolve exact syllabus topics, canonical subjects, and 1200x675 share charts.
const NEW_DEC7_PRACTICE_ARTICLES = [
  { slug: "data-structures-practice-tree-traversals", subject: "data-structures-algorithms", tags: ["ساختمان داده", "تمرین تشریحی"] },
  { slug: "data-structures-practice-bst-rotations", subject: "data-structures-algorithms", tags: ["ساختمان داده", "تمرین تشریحی"] },
  { slug: "data-structures-practice-recurrences", subject: "data-structures-algorithms", tags: ["ساختمان داده", "تمرین تشریحی"] },
  { slug: "data-structures-practice-growth-analysis", subject: "data-structures-algorithms", tags: ["ساختمان داده", "تمرین تشریحی"] },
  { slug: "data-structures-practice-heaps-deap", subject: "data-structures-algorithms", tags: ["ساختمان داده", "تمرین تشریحی"] },
  { slug: "data-structures-practice-linked-lists-hashing", subject: "data-structures-algorithms", tags: ["ساختمان داده", "تمرین تشریحی"] },
  { slug: "data-structures-practice-arrays-stacks-queues", subject: "data-structures-algorithms", tags: ["ساختمان داده", "تمرین تشریحی"] },
  { slug: "data-structures-practice-sorting-and-monge", subject: "data-structures-algorithms", tags: ["ساختمان داده", "تمرین تشریحی"] },
  { slug: "computer-architecture-corrected-practice", subject: "computer-architecture", tags: ["معماری کامپیوتر", "تمرین تشریحی"] },
  { slug: "digital-logic-clock-feedback-practice", subject: "digital-logic", tags: ["مدارهای منطقی", "تمرین تشریحی"] },
  { slug: "automata-corrected-practice", subject: "automata", tags: ["نظریه زبان‌ها و ماشین‌ها", "تمرین تشریحی"] },
];

for (const item of NEW_DEC7_PRACTICE_ARTICLES) {
  const mappedTopics = articleTopics.ARTICLE_TOPICS[item.slug];
  assert.ok(Array.isArray(mappedTopics) && mappedTopics.length > 0, `Missing ARTICLE_TOPICS entry for ${item.slug}`);
  for (const code of mappedTopics) {
    const loc = topicHub.findSyllabusTopic(code);
    assert.ok(loc, `Unknown topic code ${code} in ${item.slug}`);
    assert.equal(loc.subjectCode, item.subject);
  }
  const effectiveSubjects = Array.from(
    topicHub.effectiveArticleSubjectCodes({ slug: item.slug, subjectCodes: [], topicCodes: [], taxonomyTags: item.tags }),
  );
  assert.deepEqual(effectiveSubjects, [item.subject], `${item.slug} must resolve subject ${item.subject}`);

  const chart = share.resolveArticleFallbackShareImage(
    { slug: item.slug, title: `عنوان ${item.slug}`, subjectCodes: [], topicCodes: [], taxonomyTags: item.tags },
    subjectImages,
    effectiveSubjects,
    titleBySlug,
  );
  assert.ok(chart, `${item.slug} must resolve a bespoke 1200x675 fallback chart`);
  assert.equal(chart.width, 1200);
  assert.equal(chart.height, 675);
  assert.equal(chart.alt, `عنوان ${item.slug}`);
}

// 2. Future unmapped CMS articles automatically infer subjects & 1200x675 charts from slug prefixes OR Persian taxonomyTags.
const FUTURE_ARTICLE_CASES = [
  { slug: "data-structures-practice-b-trees-future", tags: [], expected: "data-structures-algorithms" },
  { slug: "operating-systems-paging-practice-future", tags: [], expected: "operating-systems" },
  { slug: "databases-sql-joins-practice-future", tags: [], expected: "databases" },
  { slug: "computer-networks-tcp-practice-future", tags: [], expected: "computer-networks" },
  { slug: "linear-algebra-eigenvalues-practice-future", tags: [], expected: "linear-algebra" },
  { slug: "programming-fundamentals-pointers-future", tags: [], expected: "programming-fundamentals" },
  { slug: "discrete-math-graphs-practice-future", tags: [], expected: "discrete-math" },
  { slug: "engineering-statistics-bayes-future", tags: [], expected: "statistics" },
  { slug: "technical-english-cloze-future", tags: [], expected: "english" },
  { slug: "software-engineering-testing-future", tags: [], expected: "software-engineering" },
  { slug: "it-management-governance-future", tags: [], expected: "it-management" },
  { slug: "solved-practice-set-1406-dl", tags: ["مدارهای منطقی", "تمرین تشریحی"], expected: "digital-logic" },
  { slug: "solved-practice-set-1406-ai", tags: ["هوش مصنوعی", "تمرین تشریحی"], expected: "artificial-intelligence" },
];

for (const tc of FUTURE_ARTICLE_CASES) {
  const inferred = Array.from(
    topicHub.effectiveArticleSubjectCodes({ slug: tc.slug, subjectCodes: [], topicCodes: [], taxonomyTags: tc.tags }),
  );
  assert.deepEqual(inferred, [tc.expected], `Future article ${tc.slug} must auto-infer ${tc.expected}`);
  const chart = share.resolveArticleFallbackShareImage(
    { slug: tc.slug, title: `آینده ${tc.slug}`, subjectCodes: [], topicCodes: [], taxonomyTags: tc.tags },
    subjectImages,
    inferred,
    titleBySlug,
  );
  assert.ok(chart, `Future article ${tc.slug} must auto-inherit a 1200x675 chart`);
  assert.equal(chart.width, 1200);
  assert.equal(chart.height, 675);
}

// 3. Safety guards: OS banker's-algorithm never mis-infers DSA, and untagged mock routing stubs never claim images.
assert.deepEqual(
  Array.from(articleTopics.inferArticleSubjectCodesFromMetadata({ slug: "deadlock-bankers-algorithm", taxonomyTags: ["سیستم‌عامل"] })),
  ["operating-systems"],
  "slugs ending in -algorithm (like banker's algorithm) must not mis-infer DSA",
);
assert.deepEqual(
  Array.from(topicHub.effectiveArticleSubjectCodes({ slug: "study-plan-from-zero", subjectCodes: [], topicCodes: [], taxonomyTags: ["برنامه مطالعه"] })),
  [],
  "general planning articles without subject tags must not invent a subject",
);
for (const mockSlug of ["mock-reviewed-before-publish", "mock-article", "mock-guide"]) {
  assert.equal(
    share.resolveArticleFallbackShareImage(
      { slug: mockSlug, title: "مقالهٔ آزمایشی", subjectCodes: ["automata"], topicCodes: [], taxonomyTags: [] },
      subjectImages,
      ["automata"],
      titleBySlug,
    ),
    undefined,
    `${mockSlug} untagged routing stub must not claim a representative image`,
  );
}

// 4. Both new Digital Logic handouts and future handouts across all subjects resolve subject slugs & 1200x675 share images.
for (const slug of ["logic-circuits-handout", "logic-circuits-handout-chapter-1"]) {
  assert.equal(
    share.inferResourceSubjectSlug({ slug, title: "جزوهٔ مدار منطقی برای کنکور کامپیوتر", subjectCodes: [] }),
    "digital-logic",
    `${slug} must infer digital-logic`,
  );
  const resImg = share.resourceShareImage(
    { slug, title: "جزوهٔ مدار منطقی برای کنکور کامپیوتر", subjectCodes: [] },
    subjectImages,
  );
  assert.ok(resImg, `${slug} must resolve digital-logic's 1200x675 budget chart`);
  assert.equal(resImg.width, 1200);
  assert.equal(resImg.height, 675);
}

assert.equal(
  share.inferResourceSubjectSlug({ slug: "handout-1406-sample", title: "جزوهٔ جبر خطی کنکور کامپیوتر", subjectCodes: [] }),
  "linear-algebra",
);
assert.equal(
  share.inferResourceSubjectSlug({ slug: "computer-architecture-handout", title: "جزوه معماری", subjectCodes: [] }),
  "computer-architecture",
);

console.log("Phase 21 SEO tests passed: 11 new practice articles, 2 logic-circuits handouts, and 15-subject zero-deploy taxonomy/chart inference verified.");
