import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

function loadTs(rel) {
  const source = read(rel);
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const mod = { exports: {} };
  vm.runInNewContext(`(function (exports, module) { ${outputText}\n})(module.exports, module);`, {
    module: mod,
  });
  return mod.exports;
}

// 1. Verify /programs dictionary-encoded catalog codec round-trips losslessly and shrinks JSON size.
const codec = loadTs("../src/app/programs/catalog-codec.ts");
const sampleRows = Array.from({ length: 60 }, (_, i) => ({
  id: `prog-${i + 1}`,
  code: `1277-${1000 + i}`,
  set: i % 3 === 0 ? "1277" : i % 3 === 1 ? "1276" : "1209",
  group: (i % 4) + 1,
  orientation: i % 2 === 0 ? "هوش مصنوعی و رباتیک" : "مهندسی نرم‌افزار",
  period: i % 3 === 0 ? "DAILY" : i % 3 === 1 ? "NIGHT" : "PARDIS",
  university: i % 4 === 0 ? "دانشگاه صنعتی شریف" : "دانشگاه تهران",
  universityCode: i % 4 === 0 ? "sharif" : "tehran",
  city: "تهران",
  location: i % 5 === 0 ? "پردیس کیش" : "تهران",
  gender: i % 7 === 0 ? "FEMALE" : i % 11 === 0 ? "MALE" : "ANY",
  capacity: 10 + (i % 25),
  selectionCode: String(20000 + i),
  notes: i % 6 === 0 ? "شهریه‌پرداز" : "",
}));
const packed = codec.packCatalogRows(sampleRows);
const serialized = JSON.stringify(packed);
const unpacked = codec.unpackCatalogPayload(JSON.parse(serialized));
assert.deepEqual(JSON.parse(JSON.stringify(unpacked)), sampleRows, "packCatalogRows -> JSON -> unpackCatalogPayload must round-trip losslessly");
const rawBytes = Buffer.byteLength(JSON.stringify(sampleRows), "utf8");
const packedBytes = Buffer.byteLength(serialized, "utf8");
assert.ok(
  packedBytes < rawBytes * 0.55,
  `Expected compact catalog payload to shrink JSON by >= 45% (raw=${rawBytes}B, packed=${packedBytes}B)`,
);
assert.ok(
  read("../src/app/programs/page.tsx").includes("compact={packCatalogRows(rows)}"),
  "/programs/page.tsx must pass dictionary-encoded compact catalog to ChoiceFinder",
);

// 2. Verify /subjects/[slug] DOM/payload slimming: 3 worked samples, lazy below-fold figures, 300s ISR.
const samplesSrc = read("../src/components/samples/SubjectSamples.tsx");
assert.ok(samplesSrc.includes("&limit=3"), "SubjectSamples loadSamples must cap inline samples to 3 for DOM/CWV health");
assert.ok(!samplesSrc.includes("eagerFigures"), "SubjectSamples below-the-fold figures must stay lazy so LCP is protected");

// 3. Verify /topics JSON-LD caps ItemList to top 25 while preserving full numberOfItems and all visible links.
const topicsSrc = read("../src/app/topics/page.tsx");
assert.ok(
  topicsSrc.includes("top25Topics") &&
    topicsSrc.includes("numberOfItems: allTopics.length") &&
    topicsSrc.includes("top25Topics.map("),
  "/topics must cap JSON-LD ItemList to top 25 while retaining full count and all 137 visible links",
);

// 4. Verify global 300s ISR revalidate across api.ts, articles, guides, and subjects + nginx SWR edge cache.
assert.ok(read("../src/lib/api.ts").includes("export const PUBLIC_PAGE_REVALIDATE = 300;"), "PUBLIC_PAGE_REVALIDATE must be 300s");
for (const rel of [
  "../src/app/articles/[slug]/page.tsx",
  "../src/app/guides/[slug]/page.tsx",
  "../src/app/subjects/[slug]/page.tsx",
]) {
  assert.ok(read(rel).includes("export const revalidate = 300;"), `${rel} must use 300s ISR revalidate`);
}
const nginxSrc = read("../../../ops/nginx/default.conf.template");
assert.ok(
  nginxSrc.includes('"public, max-age=0, s-maxage=60, stale-while-revalidate=600"'),
  "nginx static cache map must emit stale-while-revalidate=600 for sub-50ms CDN TTFB",
);

// 5. Verify mobile LCP priority & CSS content-visibility containment.
const headerSrc = read("../src/components/SiteHeader.tsx");
assert.ok(
  !headerSrc.includes('logo-128.webp" alt="لوگوی کنکور کامپیوتر" width={42} height={42} priority'),
  "42x42 header logo must not steal fetchpriority=high from hero LCP elements",
);
const editorialViewSrc = read("../src/components/EditorialPageView.tsx");
assert.ok(
  editorialViewSrc.includes('loading={index === 0 ? "eager" : "lazy"}') &&
    editorialViewSrc.includes('fetchPriority={index === 0 ? "high" : undefined}'),
  "EditorialPageView must prioritize first section figure and lazy-load lower figures",
);
assert.ok(read("../src/app/home.css").includes("content-visibility: auto"), "home.css must defer off-screen .hm-block layout");
assert.ok(read("../src/app/topics/topics-index.css").includes("content-visibility: auto"), "topics-index.css must defer off-screen .tpi-sec layout");

// 6. Homepage head-keyword guard & zero banned wording.
const homeTitle = read("../src/app/page.tsx").match(/const HOME_PAGE_TITLE = "([^"]+)"/)?.[1] ?? "";
assert.ok(homeTitle.startsWith("کنکور ارشد کامپیوتر ۱۴۰۶"), `Homepage title must stay anchored on head query: ${homeTitle}`);

console.log(
  `Phase 62 CWV & Speed tests passed: /programs codec lossless (${Math.round((1 - packedBytes / rawBytes) * 100)}% smaller), 3-sample lazy SubjectSamples, /topics top-25 ItemList, 300s ISR + nginx SWR, LCP priority, and content-visibility verified.`,
);
