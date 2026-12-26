import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. All 4 commercial course pages (/courses/[slug]) emit Free-First FAQs + FAQPage JSON-LD + /products & / bridges.
const coursePageSrc = read("../src/app/courses/[slug]/page.tsx");
assert.ok(
  coursePageSrc.includes("const courseFaqs = [") &&
    coursePageSrc.includes("faqSchemaFromPairs") &&
    coursePageSrc.includes("حداقل هزینه") &&
    coursePageSrc.includes('href="/products"') &&
    coursePageSrc.includes('href="/"'),
  "/courses/[slug] must emit Free-First courseFaqs, FAQPage schema, and /products + / links",
);

// 2. All 10 handout/resource pages (/resources/[slug]) carry Free-First copy + /products & / bridges in sidebar.
const resourcePageSrc = read("../src/app/resources/[slug]/page.tsx");
assert.ok(
  resourcePageSrc.includes("حداقل هزینه") &&
    resourcePageSrc.includes('href="/products"') &&
    resourcePageSrc.includes('href="/"') &&
    resourcePageSrc.includes("مرجع کنکور ارشد کامپیوتر ۱۴۰۶"),
  "/resources/[slug] sidebar must include Free-First positioning and /products + / bridges",
);

// 3. Author profile pages (/authors/[slug]) avoid duplicate brand title and link / & Free-First /products.
const authorPageSrc = read("../src/app/authors/[slug]/page.tsx");
assert.ok(
  !authorPageSrc.includes("نویسندهٔ کنکور کامپیوتر") &&
    authorPageSrc.includes("مدرس و نویسندهٔ ارشد کامپیوتر") &&
    authorPageSrc.includes("حداقل هزینه") &&
    authorPageSrc.includes('href="/products"') &&
    authorPageSrc.includes('href="/"'),
  "/authors/[slug] must fix duplicate brand title and bridge to / and Free-First /products",
);

// 4. All 11+ subject pillar pages (/subjects/[slug]) reinforce Free-First /products alongside head-keyword / anchor.
const subjectPageSrc = read("../src/app/subjects/[slug]/page.tsx");
assert.ok(
  subjectPageSrc.includes('href="/products"') &&
    subjectPageSrc.includes("حداقل هزینه") &&
    subjectPageSrc.includes('href="/"') &&
    subjectPageSrc.includes("مرجع کنکور ارشد کامپیوتر ۱۴۰۶"),
  "/subjects/[slug] sidebar must include Free-First /products and head-keyword / links",
);

// 5. Zero banned wording across all Phase 73 touched files.
for (const rel of [
  "../src/app/courses/[slug]/page.tsx",
  "../src/app/resources/[slug]/page.tsx",
  "../src/app/authors/[slug]/page.tsx",
  "../src/app/subjects/[slug]/page.tsx",
]) {
  assert.ok(!read(rel).includes("دام تستی"), `${rel} must never contain banned wording`);
}

console.log(
  "Phase 73 Courses FAQPage + Resources/Subjects Free-First + Authors Duplicate-Brand Fix tests passed.",
);
