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
    process: { env: {} },
  });
  return module.exports;
}

const syllabusTree = JSON.parse(readFileSync(new URL("../src/content/syllabus-tree.json", import.meta.url), "utf8"));
const mergedJson = JSON.parse(readFileSync(new URL("../src/content/merged-pages.json", import.meta.url), "utf8"));
const format = loadTs("../src/lib/format.ts");
const syllabus = loadTs("../src/lib/syllabus.ts", {
  "../content/syllabus-tree.json": { default: syllabusTree },
});
const editorial = loadTs("../src/content/editorial.ts", {
  "./phase11": { phase11SubjectContent: {} },
  "../lib/guide-reviews": { guideReviews: {} },
});
const articleTopics = loadTs("../src/content/article-topics.ts", {
  "../lib/syllabus": syllabus,
});
const topicHub = loadTs("../src/lib/topic-hub.ts", {
  "../content/editorial": editorial,
  "../content/article-topics": articleTopics,
  "./format": format,
  "./syllabus": syllabus,
});
const mergedPages = loadTs("../src/lib/merged-pages.ts", {
  "../content/merged-pages.json": { default: mergedJson },
  "../content/syllabus-tree.json": { default: syllabusTree },
});

// 1. Every syllabus topic code is unique, resolves via findSyllabusTopic, and produces bounded SEO title/description.
const allTopics = [];
const seenCodes = new Set();
for (const [subjectCode, chapters] of Object.entries(syllabus.SYLLABUS)) {
  for (const chapter of chapters) {
    for (const topic of chapter.topics) {
      assert.ok(!seenCodes.has(topic.code), `Duplicate syllabus topic code: ${topic.code}`);
      seenCodes.add(topic.code);
      allTopics.push({ subjectCode, chapter, topic });
      const loc = topicHub.findSyllabusTopic(topic.code);
      assert.ok(loc, `findSyllabusTopic must resolve ${topic.code}`);
      assert.equal(loc.subjectCode, subjectCode);
      assert.equal(loc.chapter.code, chapter.code);

      const seoTitle = topicHub.topicSeoTitle(topic.title, loc.subject.title);
      assert.ok(seoTitle.length > 0 && seoTitle.length <= 60, `topicSeoTitle too long (${seoTitle.length}): ${seoTitle}`);

      const descNoStats = topicHub.topicSeoDescription(topic.title, loc.subject.title, chapter.title, null);
      assert.ok(descNoStats.length > 0 && descNoStats.length <= 158, `fallback description too long (${descNoStats.length}): ${descNoStats}`);

      const descWithStats = topicHub.topicSeoDescription(topic.title, loc.subject.title, chapter.title, {
        total: 156,
        solved: 140,
        solvedShare: 90,
        byYear: [],
        firstYear: 1385,
        lastYear: 1405,
        recentYears: [1401, 1402, 1403, 1404, 1405],
        recentTotal: 28,
        chapterTotal: 210,
        chapterShare: 74,
        subjectTotal: 1124,
        subjectShare: 13.9,
        rankInSubject: 1,
        activeTopicsInSubject: 24,
        siblingCounts: {},
      });
      assert.ok(descWithStats.length > 0 && descWithStats.length <= 158, `stats description too long (${descWithStats.length}): ${descWithStats}`);
    }
  }
}
assert.ok(allTopics.length >= 150, `Expected >= 150 syllabus topics, got ${allTopics.length}`);
assert.equal(topicHub.findSyllabusTopic("does-not-exist"), null);

// 2. Indexability threshold strictly enforces MIN_INDEXABLE_TOPIC_QUESTIONS (10) and in-syllabus requirement.
assert.equal(topicHub.MIN_INDEXABLE_TOPIC_QUESTIONS, 10);
assert.equal(topicHub.isIndexableSyllabusTopic({ code: "c", title: "f", topics: [] }, 9), false);
assert.equal(topicHub.isIndexableSyllabusTopic({ code: "c", title: "f", topics: [] }, 10), true);
assert.equal(topicHub.isIndexableSyllabusTopic({ code: "c", title: "f", offSyllabus: true, topics: [] }, 50), false);

// 3. summarizeTopicStats & buildTopicFaq calculate exact counts, shares, ranks, and 4 grounded FAQs.
const dsaLoc = topicHub.findSyllabusTopic("dsa-sorting-comparison");
assert.ok(dsaLoc, "dsa-sorting-comparison must exist");
const sampleStats = {
  years: [1400, 1401, 1402, 1403, 1404, 1405],
  latestYear: 1405,
  topics: {
    "dsa-sorting-comparison": { n: 40, solved: 30, byYear: { "1400": 8, "1401": 6, "1403": 10, "1405": 16 } },
    "dsa-sorting-linear": { n: 10, solved: 10, byYear: { "1402": 4, "1404": 6 } },
    "dsa-structures-heap": { n: 50, solved: 45, byYear: { "1405": 10 } },
    "dsa-analysis-growth": { n: 5, solved: 5, byYear: { "1405": 5 } },
  },
};
const summary = topicHub.summarizeTopicStats(sampleStats, dsaLoc.chapters, dsaLoc.chapter.code, "dsa-sorting-comparison");
assert.ok(summary);
assert.equal(summary.total, 40);
assert.equal(summary.solved, 30);
assert.equal(summary.solvedShare, 75);
assert.equal(summary.firstYear, 1400);
assert.equal(summary.lastYear, 1405);
assert.equal(summary.recentTotal, 32);
assert.equal(summary.chapterTotal, 50);
assert.equal(summary.chapterShare, 80);
assert.equal(summary.subjectTotal, 105);
assert.equal(summary.rankInSubject, 2);
assert.equal(summary.activeTopicsInSubject, 4);
assert.equal(summary.siblingCounts["dsa-sorting-linear"]?.n, 10);

const indexed = topicHub.indexableSubjectTopics("data-structures-algorithms", sampleStats);
assert.deepEqual(
  Array.from(indexed, (t) => t.code),
  ["dsa-structures-heap", "dsa-sorting-comparison", "dsa-sorting-linear"],
  "indexableSubjectTopics must exclude topics with < 10 questions",
);

const faq = topicHub.buildTopicFaq({
  topicTitle: dsaLoc.topic.title,
  chapterTitle: dsaLoc.chapter.title,
  subjectTitle: dsaLoc.subject.title,
  summary,
  directReadingTitles: ["درس‌نامه مرتب‌سازی"],
});
assert.equal(faq.length, 4, "buildTopicFaq must produce 4 factual FAQs when total > 0");
assert.ok(faq[0].answer.includes("۴۰"), "FAQ 1 must cite exact Persian question count");
assert.ok(faq[1].answer.includes("۸۰٪"), "FAQ 2 must cite exact chapter share");
assert.ok(faq[2].answer.includes("۳۰"), "FAQ 3 must cite exact solved count");
assert.ok(faq[3].answer.includes("درس‌نامه مرتب‌سازی"), "FAQ 4 must reference direct lesson note when available");

// 4. articlesForTopic prioritizes direct lesson notes, selects budget article, and avoids duplicates.
const matched = topicHub.articlesForTopic(
  [
    { slug: "solved-sorting", title: "حل تست مرتب‌سازی", contentType: "ARTICLE", subjectCodes: ["data-structures-algorithms"], topicCodes: ["dsa-sorting-comparison"], taxonomyTags: ["تست"] },
    { slug: "lesson-sorting", title: "درس‌نامه مرتب‌سازی", contentType: "ARTICLE", subjectCodes: ["data-structures-algorithms"], topicCodes: ["dsa-sorting-comparison"], taxonomyTags: ["درس‌نامه"] },
    { slug: "data-structures-algorithms-questions-per-year", title: "بودجه‌بندی", contentType: "ARTICLE", subjectCodes: ["data-structures-algorithms"], topicCodes: [], taxonomyTags: [] },
    { slug: "other-dsa", title: "سایر", contentType: "ARTICLE", subjectCodes: ["data-structures-algorithms"], topicCodes: [], taxonomyTags: [] },
  ],
  "dsa-sorting-comparison",
  "data-structures-algorithms",
);
assert.deepEqual(Array.from(matched.direct, (a) => a.slug), ["lesson-sorting", "solved-sorting"]);
assert.equal(matched.budget?.slug, "data-structures-algorithms-questions-per-year");
assert.deepEqual(Array.from(matched.subjectRelated, (a) => a.slug), ["other-dsa"]);

// 5. Phase 18 bonus broken-link canonical rewrites.
assert.equal(mergedPages.canonicalHref("/articles/cpu-scheduling-algorithms"), "/articles/cpu-scheduling");
assert.equal(mergedPages.canonicalHref("/articles/process-synchronization-semaphores"), "/articles/process-synchronization");

console.log(`Phase 18 topic hub tests passed (${allTopics.length} syllabus topics validated).`);
