import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Author E-E-A-T Knowledge Graph: OWNER_SAME_AS defines 10 verified profiles and is wired in /about & /authors/[slug].
const seoSrc = read("../src/lib/seo.ts");
for (const profile of [
  "https://t.me/kunkurcomputer",
  "https://github.com/Mrostami97",
  "https://www.youtube.com/@kunkurcomputer",
  "https://www.aparat.com/kunkurcomputer",
  "https://www.kaggle.com/muhammadrostami",
  "https://huggingface.co/error1997",
  "https://dev.to/mrostami97",
  "https://kunkurcomputer.hashnode.dev",
  "https://pypi.org/project/konkur-computer-rank-1406/",
  "https://zenodo.org/records/25643550",
]) {
  assert.ok(seoSrc.includes(profile), `seo.ts OWNER_SAME_AS missing verified author profile: ${profile}`);
}
const aboutSrc = read("../src/app/about/page.tsx");
assert.ok(
  aboutSrc.includes("sameAs: [...OWNER_SAME_AS]") &&
    aboutSrc.includes("/evidence#bahmani-michigan-tech") &&
    aboutSrc.includes('href="/products"') &&
    aboutSrc.includes("حداقل هزینه"),
  "/about must emit OWNER_SAME_AS, Michigan Tech proof link, and Free-First /products bridge",
);
const authorSrc = read("../src/app/authors/[slug]/page.tsx");
assert.ok(
  authorSrc.includes("OWNER_SAME_AS") && authorSrc.includes("mergedSameAs"),
  "/authors/[slug] must merge OWNER_SAME_AS onto OWNER_PROFILE_SLUG Person JSON-LD",
);

// 2. /lesson-notes carries bounded 1406 title/description, FAQPage JSON-LD, and Free-First /products bridge.
const notesSrc = read("../src/app/lesson-notes/page.tsx");
const lnTitle = notesSrc.match(/const LESSON_NOTES_TITLE = "([^"]+)"/)?.[1] ?? "";
const lnDesc = notesSrc.match(/const LESSON_NOTES_DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(lnTitle.length > 20 && lnTitle.length <= 60, `/lesson-notes title out of bounds (${lnTitle.length}): ${lnTitle}`);
assert.ok(lnDesc.length >= 120 && lnDesc.length <= 158, `/lesson-notes description out of 120..158 (${lnDesc.length})`);
assert.ok(
  notesSrc.includes("LESSON_NOTES_FAQS") &&
    notesSrc.includes("faqSchemaFromPairs") &&
    notesSrc.includes('href="/products"') &&
    notesSrc.includes("حداقل هزینه"),
  "/lesson-notes must render FAQPage JSON-LD and Free-First /products bridge",
);

// 3. /daily carries bounded 1406 title/description and Free-First /products bridge.
const dailySrc = read("../src/app/daily/page.tsx");
const dTitle = dailySrc.match(/const DAILY_TITLE = "([^"]+)"/)?.[1] ?? "";
const dDesc = dailySrc.match(/const DAILY_DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(dTitle.length > 20 && dTitle.length <= 60, `/daily title out of bounds (${dTitle.length}): ${dTitle}`);
assert.ok(dDesc.length >= 120 && dDesc.length <= 158, `/daily description out of 120..158 (${dDesc.length})`);
assert.ok(
  dailySrc.includes('href="/products"') && dailySrc.includes("حداقل هزینه"),
  "/daily must include Free-First /products bridge",
);

// 4. /results links Michigan Tech proof and Free-First /products.
const resultsSrc = read("../src/app/results/page.tsx");
assert.ok(
  resultsSrc.includes("/evidence#bahmani-michigan-tech") &&
    resultsSrc.includes('href="/products"') &&
    resultsSrc.includes("حداقل هزینه"),
  "/results must link Michigan Tech PhD proof and Free-First /products",
);

// 5. Top-50 GSC articles wave (10 more Tier-3 articles) carry bounded seoTitle (<= 60) & seoDescription (120..158).
const articlesSrc = read("../src/app/articles/[slug]/page.tsx");
for (const slug of [
  "konkur-1404-operating-systems-solutions",
  "master-computer-ui-admission",
  "master-computer-tmu-admission",
  "konkur-1405-operating-systems-solutions",
  "konkur-1405-automata-solutions",
  "master-networks-admission-ranks",
  "deleted-and-multi-key-questions",
  "master-admission-low-gpa",
  "cpu-scheduling",
  "konkur-1405-digital-logic-solutions",
]) {
  const m = articlesSrc.match(
    new RegExp(`"${slug}":\\s*\\{[\\s\\S]*?seoTitle:\\s*"([^"]+)"[\\s\\S]*?seoDescription:\\s*\\n?\\s*"([^"]+)"`),
  );
  assert.ok(m, `Missing Phase 70 ARTICLE_SEO_OVERRIDES for ${slug}`);
  assert.ok(m[1].length > 20 && m[1].length <= 60, `${slug} seoTitle out of bounds (${m[1].length}): ${m[1]}`);
  assert.ok(m[2].length >= 120 && m[2].length <= 158, `${slug} seoDescription out of 120..158 (${m[2].length})`);
}

// 6. Zero banned wording across all Phase 70 touched files.
for (const rel of [
  "../src/lib/seo.ts",
  "../src/app/about/page.tsx",
  "../src/app/authors/[slug]/page.tsx",
  "../src/app/lesson-notes/page.tsx",
  "../src/app/daily/page.tsx",
  "../src/app/results/page.tsx",
  "../src/app/articles/[slug]/page.tsx",
]) {
  assert.ok(!read(rel).includes("دام تستی"), `${rel} must never contain banned wording`);
}

console.log(
  "Phase 70 Author E-E-A-T Knowledge Graph (10 sameAs), /lesson-notes + /daily + /results Hubs, and Top-50 GSC Articles tests passed.",
);
