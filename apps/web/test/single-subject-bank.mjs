import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(path.join(here, rel), "utf8");

// 1. Browser API helper must bypass stale browser HTTP caches on GET requests.
const apiSrc = read("../src/lib/api.ts");
assert.ok(
  apiSrc.includes('cache: "no-store"'),
  "apiFetch must pass cache: 'no-store' on GET requests so newly granted entitlements take effect immediately",
);

// 2. /questions?subject=... must map legacy data-structures & algorithms aliases to data-structures-algorithms.
const questionsPageSrc = read("../src/app/questions/page.tsx");
assert.ok(
  questionsPageSrc.includes('"data-structures": "data-structures-algorithms"') &&
    questionsPageSrc.includes('algorithms: "data-structures-algorithms"'),
  "QuestionBankPage SUBJECT_ALIASES must resolve data-structures and algorithms to data-structures-algorithms",
);

// 3. BankTrialNote must recognize owned paidSubjects and render active paid confirmation instead of upsell banners.
const bankTrialSrc = read("../src/app/questions/BankTrial.tsx");
assert.ok(
  bankTrialSrc.includes("export function paidSubjectsOf") &&
    bankTrialSrc.includes("data-paid") &&
    bankTrialSrc.includes("فعال در حساب تو"),
  "BankTrial.tsx must expose paidSubjectsOf and render active paid confirmation for entitled subjects",
);

const subjectBankSrc = read("../src/app/questions/subjects/[subject]/SubjectBank.tsx");
assert.ok(
  subjectBankSrc.includes("subjectCode={code}") && subjectBankSrc.includes("subjectTitle={title}"),
  "SubjectBank.tsx must pass subjectCode and subjectTitle to BankTrialNote",
);

const subjectsIndexSrc = read("../src/app/questions/subjects/SubjectsIndex.tsx");
assert.ok(
  subjectsIndexSrc.includes("sb-paid-pill") && subjectsIndexSrc.includes("بانک فعال"),
  "SubjectsIndex.tsx must badge active single-subject banks on subject tiles",
);

// 4. Student panel (/account and /account/library) must surface active question banks with Persian titles and links.
const accountDashboardSrc = read("../src/app/account/page.tsx");
assert.ok(
  accountDashboardSrc.includes("questionBankSubjects") && accountDashboardSrc.includes("بانک سؤال فعال"),
  "Student dashboard (/account) must display active questionBankSubjects",
);

const accountLibrarySrc = read("../src/app/account/library/page.tsx");
assert.ok(
  accountLibrarySrc.includes("subjectName(code)") && !accountLibrarySrc.includes('dir="ltr">{code}'),
  "Student library (/account/library) must render clickable Persian subject names rather than raw English codes",
);

// 5. Admin commerce page must support direct single-subject bank activation, user search, and entitlement listing/revocation.
const adminCommerceSrc = read("../src/app/admin/commerce/page.tsx");
assert.ok(
  adminCommerceSrc.includes("/admin/entitlements/grant-subject-bank") &&
    adminCommerceSrc.includes("/admin/entitlements") &&
    adminCommerceSrc.includes("فعال‌سازی بانک تک‌درس") &&
    adminCommerceSrc.includes("لغو دسترسی"),
  "CommerceAdminPage must support direct grant-subject-bank, active entitlement listing, and revocation",
);

console.log("Single-subject question bank web invariants passed.");
