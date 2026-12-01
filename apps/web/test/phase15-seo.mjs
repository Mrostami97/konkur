import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");

async function loadTs(relativePath, replacements = []) {
  let source = await readFile(new URL(relativePath, import.meta.url), "utf8");
  for (const [pattern, replacement] of replacements) {
    source = source.replace(pattern, replacement);
  }
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(js).toString("base64")}`);
}

// 1. Media URL normalization & publicBio placeholder filtering in seo.ts.
const seoMod = await loadTs("../src/lib/seo.ts");
assert.equal(
  seoMod.absoluteMediaUrl("/media/2eaa9330"),
  "https://kunkurcomputer.ir/api/media/2eaa9330",
  "API-relative /media/<sha> must rewrite to public /api/media/<sha>",
);
assert.equal(
  seoMod.absoluteMediaUrl("/api/media/2eaa9330"),
  "https://kunkurcomputer.ir/api/media/2eaa9330",
  "already-prefixed /api/media/<sha> must not double-prefix",
);
assert.equal(
  seoMod.absoluteMediaUrl("https://cdn.example.com/cover.webp"),
  "https://cdn.example.com/cover.webp",
  "absolute HTTPS URLs must pass through unchanged",
);
assert.equal(seoMod.publicMediaSrc("/media/abc"), "/api/media/abc");
assert.equal(seoMod.publicMediaSrc("/brand/mohammad-rostami-avatar.webp"), "/brand/mohammad-rostami-avatar.webp");
assert.equal(
  seoMod.publicBio("پروفایل تحریریه برای تکمیل و تأیید پیش از انتشار عمومی."),
  null,
  "seed placeholder bio must never be rendered publicly",
);
assert.equal(
  seoMod.publicBio("مدرس و مؤلف کنکور کامپیوتر"),
  "مدرس و مؤلف کنکور کامپیوتر",
  "real contributor bio must be preserved",
);

// 2. KaTeX CSS must be scoped to math-rendering components, never imported globally in layout.tsx.
const layoutSrc = await readFile(new URL("../src/app/layout.tsx", import.meta.url), "utf8");
const contentBlocksSrc = await readFile(new URL("../src/components/ContentBlocks.tsx", import.meta.url), "utf8");
const evidenceRebuildSrc = await readFile(new URL("../src/components/EvidenceRebuild.tsx", import.meta.url), "utf8");
assert.ok(!layoutSrc.includes("katex.min.css"), "layout.tsx must not load katex.min.css globally on non-math routes");
assert.ok(contentBlocksSrc.includes('import "katex/dist/katex.min.css"'), "ContentBlocks.tsx must import katex.min.css");
assert.ok(evidenceRebuildSrc.includes('import "katex/dist/katex.min.css"'), "EvidenceRebuild.tsx must import katex.min.css");

// 3. Author profile must exclude noindex booklet-archive resources & instructors must strip placeholder bios.
const authorSrc = await readFile(new URL("../src/app/authors/[slug]/page.tsx", import.meta.url), "utf8");
const instructorsSrc = await readFile(new URL("../src/app/instructors/page.tsx", import.meta.url), "utf8");
assert.ok(authorSrc.includes("isBookletArchiveResource"), "authors/[slug] must omit noindex booklet-archive PDFs");
assert.ok(authorSrc.includes('href="/instructors"'), "authors/[slug] must link to /instructors");
assert.ok(instructorsSrc.includes("publicBio("), "instructors page must strip internal seed placeholder bios");

// 4. Resource share image resolution (course cover -> subject budget chart fallback).
const seoJs = ts.transpileModule(await readFile(new URL("../src/lib/seo.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 },
}).outputText;
const seoUrl = `data:text/javascript;base64,${Buffer.from(seoJs).toString("base64")}`;
const shareMod = await loadTs("../src/lib/subject-share-image.ts", [
  [/import \{ cache \} from "react";\r?\n/, "const cache = (fn) => fn;\n"],
  [/import \{ PUBLIC_PAGE_REVALIDATE, apiGetPublic \} from "\.\/api";\r?\n/, "const PUBLIC_PAGE_REVALIDATE = 60;\nconst apiGetPublic = async () => [];\n"],
  [/from "\.\/seo"/, `from "${seoUrl}"`],
]);

const subjectImages = shareMod.buildSubjectShareImageMap([
  {
    slug: "operating-systems-questions-per-year",
    title: "بودجه‌بندی سیستم عامل",
    assets: [{ media_key: "c1", checksum: "sha256:os111", width: 1200, height: 675 }],
  },
  {
    slug: "automata-questions-per-year",
    title: "بودجه‌بندی نظریه",
    assets: [{ media_key: "c2", checksum: "sha256:au222", width: 1200, height: 675 }],
  },
]);
const courseCovers = shareMod.buildCourseCoverMap([
  { slug: "data-structures-algorithms", title: "دوره ساختمان داده", coverUrl: "/media/dsa333" },
  { slug: "theory-of-automata-and-computation-test", title: "حل تست نظریه", coverUrl: "/media/aut444" },
]);

assert.equal(
  shareMod.resourceShareImage({ slug: "ds-da-handouts", title: "جزوه ساختمان داده", subjectCodes: [] }, subjectImages, courseCovers)?.url,
  "https://kunkurcomputer.ir/api/media/dsa333",
  "course-linked handout must resolve its course's /api/media/ cover URL",
);
assert.equal(
  shareMod.resourceShareImage({ slug: "atoumata-theory-test", title: "جزوه حل تست نظریه", subjectCodes: [] }, subjectImages, courseCovers)?.url,
  "https://kunkurcomputer.ir/api/media/aut444",
);
assert.equal(
  shareMod.resourceShareImage({ slug: "automata-theory-handouts", title: "جزوه نظریه", subjectCodes: [] }, subjectImages, courseCovers)?.url,
  "https://kunkurcomputer.ir/api/media/au222",
  "handout without a matched course cover must fall back to its inferred subject's budget chart",
);
assert.equal(
  shareMod.resourceShareImage({ slug: "operating-systems-handout", title: "جزوه سیستم عامل", subjectCodes: ["operating-systems"] }, subjectImages, courseCovers)?.url,
  "https://kunkurcomputer.ir/api/media/os111",
);
assert.equal(shareMod.inferResourceSubjectSlug({ slug: "ds-da-handouts", subjectCodes: [] }), "data-structures-algorithms");
assert.equal(shareMod.inferResourceSubjectSlug({ slug: "atoumata-theory-test", subjectCodes: [] }), "automata");

console.log("Phase 15 SEO unit tests passed: /api/media/ rewrite, KaTeX scoping, author/instructor hygiene, and resource share images verified.");
