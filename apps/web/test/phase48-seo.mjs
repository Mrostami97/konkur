import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(path.join(here, rel), "utf8");

// 1. /gpa-calculator interactive GPA impact & Taraz simulator: SEO bounds, schemas, 3 tabs, zero prohibited phrasing.
const gcPage = read("../src/app/gpa-calculator/page.tsx");
const gcClient = read("../src/app/gpa-calculator/GpaCalculatorClient.tsx");
const title = gcPage.match(/const TITLE = "([^"]+)"/)?.[1] ?? "";
const desc = gcPage.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(title.includes("معدل") && title.includes("تراز") && title.length <= 60, `gpa-calculator title invalid (${title.length})`);
assert.ok(desc.length >= 120 && desc.length <= 158, `gpa-calculator description out of bounds (${desc.length})`);
for (const token of ['"@type": "WebApplication"', '"@type": "BreadcrumbList"', "faqSchemaFromPairs", "CiteDataBox"]) {
  assert.ok(gcPage.includes(token), `gpa-calculator/page.tsx missing ${token}`);
}
for (const tabKey of ['"gpa"', '"taraz"', '"compare"']) {
  assert.ok(gcClient.includes(tabKey), `GpaCalculatorClient missing tab ${tabKey}`);
}
assert.ok(!gcPage.includes("دام تستی") && !gcClient.includes("دام تستی"), "gpa-calculator must never use prohibited phrasing");

// 2. Full discovery wiring for /gpa-calculator.
assert.ok(read("../src/app/sitemaps/pages.xml/route.ts").includes('"/gpa-calculator"'), "pages.xml missing /gpa-calculator");
assert.ok(read("../src/lib/public-sitemaps.ts").includes('map.set("/gpa-calculator"'), "public-sitemaps.ts missing /gpa-calculator");
assert.ok(read("../src/app/robots.ts").includes('"/gpa-calculator"'), "robots.ts missing /gpa-calculator");
assert.ok(read("../src/app/llms.txt/route.ts").includes('"/gpa-calculator"'), "llms.txt missing /gpa-calculator");
assert.ok(read("../src/lib/site-nav.ts").includes('href: "/gpa-calculator"'), "site-nav.ts missing /gpa-calculator");

// 3. All 11 official 1406 subjects in /subjects/[slug] cross-link conceptual master guides + /study-planner + /gpa-calculator + /.
const subjSrc = read("../src/app/subjects/[slug]/page.tsx");
for (const slug of [
  "linear-algebra",
  "programming-fundamentals",
  "artificial-intelligence",
  "discrete-math",
  "statistics",
  "data-structures-algorithms",
  "operating-systems",
  "computer-architecture",
  "digital-logic",
  "automata",
  "english",
]) {
  assert.ok(subjSrc.includes(slug), `SUBJECT_CONCEPTUAL_GUIDES missing 1406 subject ${slug}`);
}
assert.ok(
  subjSrc.includes('href="/study-planner"') &&
    subjSrc.includes('href="/gpa-calculator"') &&
    subjSrc.includes('href="/"'),
  "SubjectRail must link /study-planner, /gpa-calculator, and Homepage /",
);

console.log("Phase 48 SEO tests passed: /gpa-calculator interactive GPA/Taraz tool + 11-subject conceptual link mesh & upward / funnel verified.");
