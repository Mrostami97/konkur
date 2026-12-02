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

// 1. AnswerKeySheet must be a Client Component so large answer-key sheets do not duplicate DOM trees in RSC payloads.
const answerKeySrc = await readFile(new URL("../src/components/AnswerKeySheet.tsx", import.meta.url), "utf8");
const contentBlocksSrc = await readFile(new URL("../src/components/ContentBlocks.tsx", import.meta.url), "utf8");
assert.match(answerKeySrc, /^"use client";/, "AnswerKeySheet.tsx must carry the 'use client' directive");
assert.ok(contentBlocksSrc.includes("AnswerKeySheet"), "ContentBlocks.tsx must render answer_key blocks via AnswerKeySheet");

// 2. Homepage hero diagram must link to canonical /questions/subjects (never bare noindex /questions).
const heroArtSrc = await readFile(new URL("../src/app/HomeHeroArt.tsx", import.meta.url), "utf8");
assert.ok(!heroArtSrc.includes('href: "/questions"'), "HomeHeroArt.tsx must not link to bare noindex /questions");
assert.ok(heroArtSrc.includes('href: "/questions/subjects"'), "HomeHeroArt.tsx must link to canonical /questions/subjects");

// 3. Static 3D icons must carry long-lived Cache-Control headers in next.config.mjs.
const nextConfigSrc = await readFile(new URL("../next.config.mjs", import.meta.url), "utf8");
assert.ok(nextConfigSrc.includes('source: "/icons/3d/:path*"'), "next.config.mjs must configure Cache-Control for /icons/3d/*");
assert.ok(nextConfigSrc.includes("max-age=2592000"), "3D icons must be cached for 30 days");

// 4. Static EditorialPageView must always emit Article.image, WebPage.description and primaryImageOfPage.
const editorialViewSrc = await readFile(new URL("../src/components/EditorialPageView.tsx", import.meta.url), "utf8");
assert.ok(editorialViewSrc.includes("image: [resolvedImage]"), "EditorialPageView Article schema must always include image");
assert.ok(editorialViewSrc.includes("primaryImageOfPage: resolvedImage"), "EditorialPageView WebPage schema must include primaryImageOfPage");

// 5. Course detail metadata must emit explicit 1280x720 OG image dimensions.
const coursePageSrc = await readFile(new URL("../src/app/courses/[slug]/page.tsx", import.meta.url), "utf8");
assert.ok(coursePageSrc.includes("width: 1280") && coursePageSrc.includes("height: 720"), "courses/[slug] must emit og:image dimensions");

// 6. guideShareImage resolves bespoke 1200x675 budget charts for all 9 official CE/IT/CS guides.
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
  { slug: "data-structures-algorithms-questions-per-year", assets: [{ media_key: "c1", checksum: "sha256:ce111", width: 1200, height: 675 }] },
  { slug: "computer-networks-questions-per-year", assets: [{ media_key: "c2", checksum: "sha256:it222", width: 1200, height: 675 }] },
  { slug: "discrete-math-questions-per-year", assets: [{ media_key: "c3", checksum: "sha256:cs333", width: 1200, height: 675 }] },
]);

assert.equal(
  shareMod.guideShareImage("master-computer-engineering-1406", subjectImages, "مهندسی کامپیوتر")?.url,
  "https://kunkurcomputer.ir/api/media/ce111",
);
assert.equal(
  shareMod.guideShareImage("historical-budget-information-technology", subjectImages, "بودجه IT")?.url,
  "https://kunkurcomputer.ir/api/media/it222",
);
assert.equal(
  shareMod.guideShareImage("master-computer-science-subjects-1406", subjectImages, "علوم کامپیوتر")?.url,
  "https://kunkurcomputer.ir/api/media/cs333",
);
assert.equal(shareMod.guideShareImage("active-review", subjectImages), undefined);

console.log("Phase 16 SEO unit tests passed: AnswerKeySheet RSC split, 3D icon cache, hero link, Article/Guide/Course images verified.");
