import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(path.join(here, rel), "utf8");

function loadTs(rel, imports = {}) {
  const source = read(rel);
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const mod = { exports: {} };
  const require = (name) => {
    assert.ok(Object.hasOwn(imports, name), `Unexpected dependency in ${rel}: ${name}`);
    return imports[name];
  };
  vm.runInNewContext(`(function (exports, module, require) { ${outputText}\n})(module.exports, module, require);`, {
    module: mod,
    require,
  });
  return mod.exports;
}

// 1. Validate /english-vocab dataset (120+ words across 4 categories)
const vocabMod = loadTs("../src/content/english-vocab.ts");
const vocab = vocabMod.KONKUR_ENGLISH_VOCAB;
assert.ok(Array.isArray(vocab) && vocab.length >= 120, `Expected >= 120 vocab items, got ${vocab?.length}`);

const seenIds = new Set();
const seenWords = new Set();
const catCounts = new Map();
for (const item of vocab) {
  assert.ok(item.id && !seenIds.has(item.id), `Duplicate or empty vocab id: ${item.id}`);
  seenIds.add(item.id);
  const lower = item.word.trim().toLowerCase();
  assert.ok(lower && !seenWords.has(lower), `Duplicate or empty vocab word: ${item.word}`);
  seenWords.add(lower);
  assert.ok(item.pos && item.persian && item.synonym && item.example, `Incomplete fields for vocab item: ${item.id}`);
  assert.ok(Object.hasOwn(vocabMod.VOCAB_CATEGORIES, item.category), `Invalid vocab category: ${item.category}`);
  assert.ok(["حیاتی", "پرتکرار", "تخصصی"].includes(item.tier), `Invalid vocab tier: ${item.tier}`);
  catCounts.set(item.category, (catCounts.get(item.category) ?? 0) + 1);
}
for (const cat of ["academic", "algorithms", "systems", "ai-cloze"]) {
  assert.ok((catCounts.get(cat) ?? 0) >= 20, `Category ${cat} must have >= 20 words, got ${catCounts.get(cat)}`);
}

// 2. Validate /english-vocab/page.tsx metadata, schemas, SSR tables, and trainer wiring
const vocabPageSrc = read("../src/app/english-vocab/page.tsx");
const titleMatch = vocabPageSrc.match(/const VOCAB_TITLE =\s*"([^"]+)"/);
const descMatch = vocabPageSrc.match(/const VOCAB_DESCRIPTION =\s*"([^"]+)"/);
assert.ok(titleMatch, "VOCAB_TITLE must be declared in /english-vocab/page.tsx");
assert.ok(descMatch, "VOCAB_DESCRIPTION must be declared in /english-vocab/page.tsx");
assert.ok(titleMatch[1].length <= 60, `VOCAB_TITLE exceeds 60 chars (${titleMatch[1].length})`);
assert.ok(
  descMatch[1].length >= 120 && descMatch[1].length <= 158,
  `VOCAB_DESCRIPTION must be 120..158 chars (got ${descMatch[1].length})`,
);
for (const required of [
  '"@type": "WebApplication"',
  '"@type": "Dataset"',
  "creator: datasetCreator()",
  'license: absoluteUrl("/source-policy")',
  "faqSchemaFromPairs",
  "<VocabTrainer />",
  "<table className=\"vc-table\">",
  "<CiteDataBox",
]) {
  assert.ok(vocabPageSrc.includes(required), `/english-vocab/page.tsx missing required element: ${required}`);
}

const trainerSrc = read("../src/app/english-vocab/VocabTrainer.tsx");
assert.ok(
  trainerSrc.includes("kc_english_vocab_srs_v1") &&
    trainerSrc.includes('"flashcards"') &&
    trainerSrc.includes('"quiz"'),
  "VocabTrainer.tsx must persist SRS state in localStorage and provide both flashcards and quiz modes",
);

// 3. Validate 15-subject (all 17 editorial slug) quick-review formula & exam-trap cheatsheets
const editorial = loadTs("../src/content/editorial.ts");
const cheatsheets = loadTs("../src/content/subject-cheatsheets.ts");
const uniqueCards = cheatsheets.allUniqueCheatSheetCards();
assert.ok(uniqueCards.length >= 95, `Expected >= 95 unique cheatsheet cards, got ${uniqueCards.length}`);

for (const subject of editorial.subjects) {
  const sheet = cheatsheets.getSubjectCheatSheet(subject.slug);
  assert.ok(sheet, `Missing SubjectCheatSheet for editorial subject: ${subject.slug}`);
  assert.ok(sheet.summary && sheet.summary.length >= 30, `Summary too short for ${subject.slug}`);
  const minCards = subject.slug === "data-structures-algorithms" ? 8 : 6;
  assert.ok(
    sheet.cards.length >= minCards,
    `Subject ${subject.slug} must have >= ${minCards} quick-review cards (got ${sheet.cards.length})`,
  );
  const localIds = new Set();
  for (const card of sheet.cards) {
    assert.ok(card.id && !localIds.has(card.id), `Duplicate card id ${card.id} in ${subject.slug}`);
    localIds.add(card.id);
    assert.ok(card.chapter && card.title, `Missing chapter/title in ${card.id}`);
    assert.ok(card.formulaOrRule.length >= 40, `formulaOrRule too short in ${card.id}`);
    assert.ok(card.examTrap.length >= 40, `examTrap too short in ${card.id}`);
    assert.ok(["فرمول کلیدی", "قضیه و قاعده", "اشتباه رایج"].includes(card.tag), `Invalid tag in ${card.id}: ${card.tag}`);
  }
}

// 4. Validate SubjectQuickReview component and dual mounting on /subjects/[slug]/page.tsx
const quickReviewSrc = read("../src/components/SubjectQuickReview.tsx");
assert.ok(
  quickReviewSrc.includes('id="quick-review"') &&
    quickReviewSrc.includes("kc_subject_review_v1") &&
    quickReviewSrc.includes('href="/english-vocab"'),
  "SubjectQuickReview must expose #quick-review anchor, persist progress locally, and promote /english-vocab on English",
);

const subjectPageSrc = read("../src/app/subjects/[slug]/page.tsx");
const quickReviewMounts = (subjectPageSrc.match(/<SubjectQuickReview\b/g) ?? []).length;
assert.ok(
  quickReviewMounts >= 2,
  `SubjectQuickReview must be mounted in both CanonicalSubjectPage and LegacySubjectPage (found ${quickReviewMounts})`,
);
assert.ok(subjectPageSrc.includes('href: "#quick-review"'), "SubjectAside TOC must include #quick-review");

// 5. Validate /english-vocab wiring across sitemap, llms.txt, navigation, homepage, and English strategy guide
assert.ok(read("../src/app/sitemaps/pages.xml/route.ts").includes('"/english-vocab"'), "pages.xml must include /english-vocab");
assert.ok(read("../src/app/llms.txt/route.ts").includes('"/english-vocab"'), "llms.txt must list /english-vocab");
assert.ok(read("../src/lib/site-nav.ts").includes('"/english-vocab"'), "site-nav.ts must expose /english-vocab");
assert.ok(read("../src/app/page.tsx").includes('"/english-vocab"'), "Homepage TOOLS must link to /english-vocab");
assert.ok(read("../src/content/phase33-guides.ts").includes('"/english-vocab"'), "English strategy guide must link to /english-vocab");

console.log(
  `Phase 34 SEO tests passed: ${vocab.length} English vocab words, ${editorial.subjects.length} subject cheat sheets (${uniqueCards.length} unique cards), and full discovery wiring verified.`,
);
