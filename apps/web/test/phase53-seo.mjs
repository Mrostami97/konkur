import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Google Site Name compliance: WebSite JSON-LD lives exclusively on Homepage /, uses Persian-only alternateName (zero English "kunkurcomputer").
const layoutSrc = read("../src/app/layout.tsx");
const homeSrc = read("../src/app/page.tsx");
const seoSrc = read("../src/lib/seo.ts");
const manifestSrc = read("../public/manifest.json");
const footerSrc = read("../src/components/SiteFooter.tsx");
const nextConfigSrc = read("../next.config.mjs");
const dailySrc = read("../src/app/daily/page.tsx");

assert.ok(!layoutSrc.includes('"@type": "WebSite"'), "WebSite schema must live exclusively on Homepage / (per Google Site Names guidelines), not layout.tsx");
assert.ok(!layoutSrc.includes('alternateName: "kunkurcomputer"'), "EducationalOrganization.alternateName must never be English kunkurcomputer");
assert.ok(layoutSrc.includes('<html lang="fa-IR" dir="rtl">'), "Root html element must declare explicit lang=fa-IR dir=rtl");

assert.ok(homeSrc.includes('"@type": "WebSite"'), "Homepage / must emit WebSite JSON-LD for Google Site Name selection");
assert.ok(homeSrc.includes("alternateName: [...SITE_ALTERNATE_NAMES]"), "Homepage WebSite JSON-LD must emit Persian SITE_ALTERNATE_NAMES");
assert.ok(!homeSrc.includes('alternateName: "kunkurcomputer"'), "Homepage WebSite JSON-LD must not emit English alternateName");

const homeTitle = homeSrc.match(/const HOME_PAGE_TITLE = "([^"]+)"/)?.[1] ?? "";
assert.ok(
  homeTitle.startsWith("کنکور ارشد کامپیوتر ۱۴۰۶") && homeTitle.includes("کنکور کامپیوتر") && homeTitle.length <= 60,
  `Homepage title must lead with head query AND include Persian site name (len=${homeTitle.length}): ${homeTitle}`,
);

// 2. Persian-only SITE_ALTERNATE_NAMES and hreflang="fa-IR" on every indexable page.
assert.ok(seoSrc.includes("SITE_ALTERNATE_NAMES") && seoSrc.includes("مرجع کنکور کامپیوتر"), "seo.ts must define Persian SITE_ALTERNATE_NAMES");
assert.ok(seoSrc.includes('"fa-IR": url') && seoSrc.includes('"x-default": url'), "pageMetadata() must emit hreflang fa-IR and x-default on indexable pages");

// 3. Manifest & Footer must not reinforce English domain fallback as brand name.
const manifest = JSON.parse(manifestSrc);
assert.equal(manifest.name, "کنکور کامپیوتر", "manifest.json name must be clean Persian without English domain suffix");
assert.equal(manifest.lang, "fa-IR", "manifest.json lang must be fa-IR");
assert.ok(!footerSrc.includes("kunkurcomputer.ir"), "SiteFooter brand & copyright must stay pure Persian without English domain fallback");

// 4. HTTP Content-Language: fa-IR header and /daily BreadcrumbList JSON-LD.
assert.ok(nextConfigSrc.includes('"Content-Language"') && nextConfigSrc.includes('"fa-IR"'), "next.config.mjs must send Content-Language: fa-IR");
assert.ok(dailySrc.includes('"@type": "BreadcrumbList"') && dailySrc.includes('inLanguage: "fa-IR"'), "/daily must emit Persian BreadcrumbList JSON-LD");

console.log("Phase 53 SEO tests passed: homepage-only Persian WebSite Site Name schema, zero English alternateName/manifest/footer brand fallbacks, hreflang=fa-IR, HTTP Content-Language: fa-IR, and /daily BreadcrumbList verified.");
