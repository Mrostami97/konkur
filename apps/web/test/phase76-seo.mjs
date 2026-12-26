import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 100% GSC-Active Articles SERP Completion (Final 32 articles -> 122/122 total GSC articles covered with <=60 titles & 120..158 descriptions).
const articlePageSrc = read("../src/app/articles/[slug]/page.tsx");
const final32Slugs = [
  "rank-by-math-percentage",
  "computer-architecture-questions-per-year",
  "how-to-choose-study-resources",
  "hashing-konkur-tests",
  "operating-systems-questions-per-year",
  "pumping-lemma",
  "algorithm-practice-inline-test-review",
  "sorting-konkur-tests",
  "data-structures-algorithms-percentage-by-rank",
  "algorithm-practice-paths-huffman-dynamic-programming",
  "konkur-1404-data-structures-algorithms-solutions",
  "information-technology-1405-report-cards",
  "konkur-1405-data-structures-algorithms-solutions",
  "coefficient-code-3-architecture",
  "data-structures-practice-arrays-stacks-queues",
  "ai-courses-learning-roadmap",
  "data-structures-practice-recurrences",
  "logic-architecture-percentage-by-rank",
  "algorithm-practice-graph-traversal-and-mst",
  "math-percentage-by-rank",
  "most-tested-topics-master-computer",
  "theory-signal-percentage-by-rank",
  "algorithm-design-practice-runtime-and-heaps",
  "fewest-topics-most-questions",
  "algorithm-practice-asymptotic-growth",
  "data-structures-practice-sorting-and-monge",
  "os-network-db-percentage-by-rank",
  "algorithm-practice-sorting-networks-and-structures",
  "automata-corrected-practice",
  "waterloo-cs350-operating-systems-solved-problems",
  "algorithm-practice-recurrences-divide-conquer",
  "algorithm-practice-amortized-binary-counter",
];

for (const slug of final32Slugs) {
  const m = articlePageSrc.match(
    new RegExp(`"${slug}":\\s*\\{\\s*seoTitle:\\s*"([^"]+)",\\s*seoDescription:\\s*"([^"]+)"`),
  );
  assert.ok(m, `Missing Phase 76 override for ${slug}`);
  assert.ok(m[1].length <= 60, `Phase 76 seoTitle too long for ${slug}: ${m[1].length}`);
  assert.ok(
    m[2].length >= 120 && m[2].length <= 158,
    `Phase 76 seoDescription out of 120..158 range for ${slug}: ${m[2].length}`,
  );
}

// Verify total unique ARTICLE_SEO_OVERRIDES count >= 122 and zero banned wording.
const overridesSection = articlePageSrc.slice(
  articlePageSrc.indexOf("const ARTICLE_SEO_OVERRIDES"),
  articlePageSrc.indexOf("const ARTICLE_QUICK_ANSWER_OVERRIDES"),
);
const keys = [...overridesSection.matchAll(/^\s*"([a-z0-9-]+)":\s*\{/gm)].map((m) => m[1]);
assert.equal(new Set(keys).size, keys.length, "ARTICLE_SEO_OVERRIDES must have zero duplicate keys");
assert.ok(keys.length >= 122, `Expected >= 122 overridden articles (100% GSC coverage), got ${keys.length}`);
assert.ok(!articlePageSrc.includes("دام تستی"), "articles/[slug]/page.tsx must never contain banned wording");

console.log(
  `Phase 76 100% GSC-Active Articles SERP Completion (${keys.length} unique overrides, all 11 short practice metas fixed) tests passed.`,
);
