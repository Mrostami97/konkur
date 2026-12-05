import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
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

const seo = loadTs("../src/lib/seo.ts");
const share = loadTs("../src/lib/subject-share-image.ts", {
  react: { cache: (fn) => fn },
  "./api": { PUBLIC_PAGE_REVALIDATE: 60, apiGetPublic: async () => [] },
  "./seo": seo,
});

// 1. Static bespoke 1200x675 practice/roadmap charts exist and map all 12 newly published articles cleanly.
for (const file of ["algorithm-practice.png", "ai-learning-roadmap.png"]) {
  assert.ok(existsSync(new URL(`../public/brand/subjects/${file}`, import.meta.url)), `Missing Phase 20 chart: ${file}`);
}

const NEW_PRACTICE_SLUGS = [
  "algorithm-practice-inline-test-review",
  "algorithm-practice-question-analysis",
  "algorithm-practice-loop-and-search",
  "algorithm-practice-sorting-and-order-statistics",
  "algorithm-practice-sorting-networks-and-structures",
  "algorithm-practice-amortized-binary-counter",
  "algorithm-practice-paths-huffman-dynamic-programming",
  "algorithm-practice-graph-traversal-and-mst",
  "algorithm-practice-recurrences-divide-conquer",
  "algorithm-practice-asymptotic-growth",
  "algorithm-design-practice-runtime-and-heaps",
  "ai-courses-learning-roadmap",
];

for (const slug of NEW_PRACTICE_SLUGS) {
  const img = share.articleFallbackShareImage(slug);
  assert.ok(img, `articleFallbackShareImage must resolve ${slug}`);
  assert.equal(img.width, 1200);
  assert.equal(img.height, 675);
}
assert.equal(
  share.articleFallbackShareImage("mock-reviewed-before-publish"),
  undefined,
  "unmapped articles must return undefined so generic mock articles never claim fake images",
);

// 2. Every ARTICLE_TOPICS entry resolves to real syllabus topics, and effectiveArticleSubjectCodes infers DSA/AI cleanly.
const syllabusTree = JSON.parse(readFileSync(new URL("../src/content/syllabus-tree.json", import.meta.url), "utf8"));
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

for (const [slug, codes] of Object.entries(articleTopics.ARTICLE_TOPICS)) {
  assert.ok(codes.length > 0, `ARTICLE_TOPICS[${slug}] must be non-empty`);
  for (const code of codes) {
    assert.ok(topicHub.findSyllabusTopic(code), `Unknown syllabus topic code ${code} in ARTICLE_TOPICS[${slug}]`);
  }
}

for (const slug of NEW_PRACTICE_SLUGS.filter((s) => s !== "ai-courses-learning-roadmap")) {
  assert.deepEqual(
    Array.from(topicHub.effectiveArticleSubjectCodes({ slug, subjectCodes: [], topicCodes: [] })),
    ["data-structures-algorithms"],
    `${slug} must infer data-structures-algorithms when subjectCodes is empty`,
  );
}

// 3. ContentBlocks marks first figures eager regardless of width, PublicContent tracks firstFigureSectionId, and sw.js excludes /cart.
const contentBlocksSrc = readFileSync(new URL("../src/components/ContentBlocks.tsx", import.meta.url), "utf8");
assert.ok(contentBlocksSrc.includes("const eager = eagerFigures || eagerFirstFigure;"), "ContentBlocks must load the first figure eagerly even when < 1000px wide");

const publicContentSrc = readFileSync(new URL("../src/components/PublicContent.tsx", import.meta.url), "utf8");
assert.ok(publicContentSrc.includes("firstFigureSectionId"), "PublicContent must propagate eagerFirstFigure to the first section holding a figure");

const swSrc = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
assert.ok(swSrc.includes("cart"), "sw.js must exclude /cart from offline shell cache");

console.log("Phase 20 SEO tests passed: 12 practice/roadmap charts, inferred DSA subject/topic graph, eager first figures, and sw.js /cart exclusion verified.");
