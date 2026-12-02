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

// 1. Static bespoke 1200x675 subject charts exist on disk and resolve cleanly.
for (const file of ["programming-fundamentals.png", "linear-algebra.png"]) {
  assert.ok(existsSync(new URL(`../public/brand/subjects/${file}`, import.meta.url)), `Missing static subject chart: ${file}`);
}

const map = share.buildSubjectShareImageMap([
  {
    slug: "data-structures-algorithms-questions-per-year",
    title: "بودجه‌بندی DSA",
    assets: [{ media_key: "chart", checksum: "sha256:1111", width: 1200, height: 675 }],
  },
  {
    slug: "phd-software-algorithms-study-guide",
    title: "نرم‌افزار دکتری",
    assets: [{ media_key: "chart", checksum: "sha256:2222", width: 1200, height: 675 }],
  },
  {
    slug: "phd-information-technology-study-guide",
    title: "فناوری اطلاعات دکتری",
    assets: [{ media_key: "chart", checksum: "sha256:3333", width: 1200, height: 675 }],
  },
  {
    slug: "computer-it-cs-comparison",
    title: "مقایسه ۱۴۰۶",
    assets: [{ media_key: "chart", checksum: "sha256:4444", width: 1200, height: 675 }],
  },
  {
    slug: "study-plan-from-zero",
    title: "شروع از صفر",
    assets: [{ media_key: "chart", checksum: "sha256:5555", width: 1200, height: 675 }],
  },
]);

assert.equal(share.subjectShareImageFor(map, "algorithms", "الگوریتم")?.url, "https://kunkurcomputer.ir/api/media/1111");
assert.equal(share.subjectShareImageFor(map, "data-structures", "ساختمان داده")?.url, "https://kunkurcomputer.ir/api/media/1111");
assert.equal(share.subjectShareImageFor(map, "software-engineering", "مهندسی نرم‌افزار")?.url, "https://kunkurcomputer.ir/api/media/2222");
assert.equal(share.subjectShareImageFor(map, "it-management", "مدیریت فناوری اطلاعات")?.url, "https://kunkurcomputer.ir/api/media/3333");
assert.equal(
  share.subjectShareImageFor(map, "programming-fundamentals", "مبانی برنامه‌سازی")?.url,
  "https://kunkurcomputer.ir/brand/subjects/programming-fundamentals.png",
);
assert.equal(
  share.subjectShareImageFor(map, "linear-algebra", "جبر خطی")?.url,
  "https://kunkurcomputer.ir/brand/subjects/linear-algebra.png",
);
assert.equal(share.guideShareImage("master-exam-changes-1406", map, "تغییرات ۱۴۰۶")?.url, "https://kunkurcomputer.ir/api/media/4444");
assert.equal(share.guideShareImage("twelve-month-study-plan", map, "برنامه ۱۲ ماهه")?.url, "https://kunkurcomputer.ir/api/media/5555");

// 2. relatedTopicItemsForArticle resolves indexable topic hubs (>=10 Qs) from direct mappings and subject fallbacks, excluding <10 Qs topics.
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

const statsMap = new Map([
  [
    "data-structures-algorithms",
    {
      years: [1404, 1405],
      latestYear: 1405,
      topics: {
        "dsa-sorting-comparison": { n: 156, solved: 140, byYear: { "1405": 10 } },
        "dsa-structures-heap": { n: 104, solved: 90, byYear: { "1405": 8 } },
        "dsa-basics-adt": { n: 4, solved: 3, byYear: { "1405": 2 } },
      },
    },
  ],
]);

const directMatch = topicHub.relatedTopicItemsForArticle(
  { slug: "custom-article", subjectCodes: ["data-structures-algorithms"], topicCodes: ["dsa-sorting-comparison", "dsa-basics-adt"] },
  statsMap,
  4,
);
assert.deepEqual(
  Array.from(directMatch, (item) => item.href),
  ["/topics/dsa-sorting-comparison"],
  "direct topic matcher must include >=10 Qs topics and exclude <10 Qs noindex topics",
);

const subjectFallback = topicHub.relatedTopicItemsForArticle(
  { slug: "data-structures-algorithms-questions-per-year", subjectCodes: ["data-structures-algorithms"], topicCodes: [] },
  statsMap,
  4,
);
assert.deepEqual(
  Array.from(subjectFallback, (item) => item.href),
  ["/topics/dsa-sorting-comparison", "/topics/dsa-structures-heap"],
  "subject-level articles must fall back to top indexable topics ordered by question count",
);

// 3. OwnerPhoto loads eagerly (no lazy LCP warning on top bylines) and /products SEO title stays compact (<= 60 chars).
const ownerBylineSrc = readFileSync(new URL("../src/components/OwnerByline.tsx", import.meta.url), "utf8");
assert.ok(ownerBylineSrc.includes('loading="eager"'), "OwnerPhoto must render with loading=eager");

const productsSrc = readFileSync(new URL("../src/app/products/page.tsx", import.meta.url), "utf8");
const productsTitleMatch = productsSrc.match(/title:\s*"([^"]+)"/);
assert.ok(productsTitleMatch && productsTitleMatch[1].length <= 60, `Products title must be <= 60 chars, got: ${productsTitleMatch?.[1]}`);

const llmsSrc = readFileSync(new URL("../src/app/llms.txt/route.ts", import.meta.url), "utf8");
assert.ok(llmsSrc.includes('absoluteUrl("/products")'), "llms.txt must list /products");
assert.ok(llmsSrc.includes("indexableSubjectTopics"), "llms.txt must list live indexable syllabus topics");

console.log("Phase 19 SEO tests passed: 100% subject/guide share images, article->topic mesh, eager OwnerPhoto, compact /products title, and llms.txt coverage verified.");
