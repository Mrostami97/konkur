import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. GEO (/llms.txt) includes Free-First policy, Michigan Tech proof, and all CC BY 4.0 DOI/dataset mirrors while preserving no-store.
const llmsSrc = read("../src/app/llms.txt/route.ts");
for (const token of [
  "حداقل هزینه",
  "/evidence#bahmani-michigan-tech",
  "https://doi.org/10.5281/zenodo.25643550",
  "https://doi.org/10.5281/zenodo.25452641",
  "https://huggingface.co/datasets/error1997/iran-cs-apply-1136-decisions",
  "https://www.kaggle.com/datasets/muhammadrostami/iran-cs-apply-1136-decisions-and-137-konkur-topics",
  "https://github.com/Mrostami97/iran-cs-apply-1136-open-data",
  '"Cache-Control": "no-store"',
]) {
  assert.ok(llmsSrc.includes(token), `llms.txt/route.ts missing required GEO token: ${token}`);
}

// 2. /report-cards caches public API reads via PUBLIC_PAGE_REVALIDATE (300s Data Cache).
const reportCardsSrc = read("../src/app/report-cards/page.tsx");
assert.ok(
  reportCardsSrc.includes("PUBLIC_PAGE_REVALIDATE") &&
    reportCardsSrc.includes("{ revalidate: PUBLIC_PAGE_REVALIDATE }"),
  "/report-cards must cache apiGetPublic calls with PUBLIC_PAGE_REVALIDATE",
);

// 3. /free-videos description suffix fits cleanly without mid-word truncation.
const freeVideosSrc = read("../src/app/free-videos/page.tsx");
assert.ok(
  freeVideosSrc.includes("اول رایگان ببین، بعد اگر راضی بودی با حداقل هزینه دوره بخر.") &&
    freeVideosSrc.includes("baseDesc.length < 100"),
  "/free-videos metadata must avoid mid-word clipping and carry Free-First pitch",
);

// 4. /admissions and /exams carry bounded 1406 SERP titles/descriptions, FAQPage JSON-LD, and Free-First /products bridges.
const admissionsSrc = read("../src/app/admissions/page.tsx");
const admTitle = admissionsSrc.match(/const ADMISSIONS_TITLE = "([^"]+)"/)?.[1] ?? "";
const admDesc = admissionsSrc.match(/const ADMISSIONS_DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(admTitle.length > 20 && admTitle.length <= 60, `/admissions title out of bounds (${admTitle.length}): ${admTitle}`);
assert.ok(admDesc.length >= 120 && admDesc.length <= 158, `/admissions description out of 120..158 (${admDesc.length})`);
assert.ok(
  admissionsSrc.includes("ADMISSIONS_FAQS") &&
    admissionsSrc.includes("faqSchemaFromPairs") &&
    admissionsSrc.includes('href="/products"') &&
    admissionsSrc.includes("حداقل هزینه"),
  "/admissions must render FAQPage JSON-LD and Free-First /products bridge",
);

const examsSrc = read("../src/app/exams/page.tsx");
const exTitle = examsSrc.match(/const EXAMS_TITLE = "([^"]+)"/)?.[1] ?? "";
const exDesc = examsSrc.match(/const EXAMS_DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(exTitle.length > 20 && exTitle.length <= 60, `/exams title out of bounds (${exTitle.length}): ${exTitle}`);
assert.ok(exDesc.length >= 120 && exDesc.length <= 158, `/exams description out of 120..158 (${exDesc.length})`);
assert.ok(
  examsSrc.includes("EXAMS_FAQS") &&
    examsSrc.includes("faqSchemaFromPairs") &&
    examsSrc.includes('href="/products"') &&
    examsSrc.includes("حداقل هزینه"),
  "/exams must render FAQPage JSON-LD and Free-First /products bridge",
);

// 5. Rising high-CTR Secure Computing guide matches exact query «دانشگاه‌های دارای رشته رایانش امن».
const phase36Src = read("../src/content/phase36-guides.ts");
const secMatch = phase36Src.match(
  /slug:\s*"master-secure-computing-and-forensics-1406"[\s\S]*?seoTitle:\s*"([^"]+)"[\s\S]*?description:\s*\n?\s*"([^"]+)"/,
);
assert.ok(secMatch, "master-secure-computing-and-forensics-1406 must define bounded seoTitle & description");
assert.ok(
  secMatch[1].includes("دانشگاه‌های دارای رشته رایانش امن") && secMatch[1].length <= 60,
  `Secure computing seoTitle invalid (${secMatch[1].length}): ${secMatch[1]}`,
);
assert.ok(secMatch[2].length >= 120 && secMatch[2].length <= 158, `Secure computing description out of 120..158 (${secMatch[2].length})`);

// 6. Next-tier Top-30 GSC articles carry bounded seoTitle (<= 60) and seoDescription (120..158).
const articlesSrc = read("../src/app/articles/[slug]/page.tsx");
for (const slug of [
  "master-computer-beheshti-admission",
  "change-major-to-computer",
  "master-computer-answer-keys",
  "coefficient-code-4-software",
  "master-secure-computing-admission-ranks",
  "master-computer-amirkabir-admission",
  "master-computer-engineering-question-budget",
  "master-computer-ferdowsi-admission",
]) {
  const m = articlesSrc.match(
    new RegExp(`"${slug}":\\s*\\{[\\s\\S]*?seoTitle:\\s*"([^"]+)"[\\s\\S]*?seoDescription:\\s*\\n?\\s*"([^"]+)"`),
  );
  assert.ok(m, `Missing Phase 68 ARTICLE_SEO_OVERRIDES for ${slug}`);
  assert.ok(m[1].length > 20 && m[1].length <= 60, `${slug} seoTitle out of bounds (${m[1].length}): ${m[1]}`);
  assert.ok(m[2].length >= 120 && m[2].length <= 158, `${slug} seoDescription out of 120..158 (${m[2].length})`);
}

// 7. Zero banned wording anywhere in Phase 68 touched files.
for (const rel of [
  "../src/app/llms.txt/route.ts",
  "../src/app/report-cards/page.tsx",
  "../src/app/free-videos/page.tsx",
  "../src/app/admissions/page.tsx",
  "../src/app/exams/page.tsx",
  "../src/content/phase36-guides.ts",
  "../src/app/articles/[slug]/page.tsx",
]) {
  assert.ok(!read(rel).includes("دام تستی"), `${rel} must never contain banned wording`);
}

console.log(
  "Phase 68 GEO, Low-CTR Hubs (/admissions, /exams), Next-Tier Top-30 GSC Articles & /report-cards Cache tests passed.",
);
