// Overlay of SEO/AEO upgrades (snippet-length title/description, a direct short
// answer, extra FAQ pairs, extra internal links) applied by build.mjs on top of
// each article. Kept in seo-upgrades.mjs so the article sources stay readable.
import { existsSync, readFileSync } from "node:fs";
import upgrades from "./seo-upgrades.mjs";
import { PILLARS, pillarOf } from "./lib/pillars.mjs";

const CHARTS_MANIFEST_URL = new URL("./charts/manifest.json", import.meta.url);
const CHARTS_MANIFEST = existsSync(CHARTS_MANIFEST_URL)
  ? JSON.parse(readFileSync(CHARTS_MANIFEST_URL, "utf8"))
  : {};

export function chartForSlug(slug) {
  return CHARTS_MANIFEST[slug] ?? null;
}

// Courses live on the site (checked against /api/courses before adding).
const COURSES = [
  {
    items: [
      { label: "دورهٔ درس‌نامهٔ ساختمان داده و الگوریتم", href: "/courses/data-structures-algorithms" },
      { label: "دورهٔ حل تست ساختمان داده و الگوریتم", href: "/courses/data-structures-algorithms-tests" },
    ],
    slugs: [
      "data-structures-algorithms-percentage-by-rank", "hashing-longest-chain", "recurrences-master-theorem",
      "union-find-linear-sorting", "amortized-analysis", "huffman-code-greedy", "np-complete-reductions",
      "coefficient-code-2-artificial-intelligence", "coefficient-code-4-software", "master-computer-references-1406",
      "master-computer-1406-preparation-guide", "master-computer-subjects-and-coefficients-guide",
      "small-orientations-bioinformatics-algorithms-data-science", "strongest-and-weakest-specialised-subject",
    ],
  },
];

export function applyUpgrade(slug, article) {
  // an article pulled back from the live site already carries its own text, FAQ and links
  const u = article._live ? {} : upgrades[slug] || {};
  const a = structuredClone(article);
  if (u.title) a.seo.title = u.title;
  if (u.description) a.seo.description = u.description;
  if (u.answer) a.quick_answer = u.answer;
  const blocks = a.content_blocks;
  if (u.faq?.length) {
    // insert after the last existing FAQ answer; otherwise before the final h2
    let at = -1;
    blocks.forEach((b, i) => {
      if (b.type === "heading" && b.level === 3 && /[؟?]\s*$/.test(b.text) && blocks[i + 1]?.type === "text") at = i + 1;
    });
    if (at < 0) throw new Error(`${slug}: no FAQ block to extend`);
    const extra = u.faq.flatMap(([q, ans]) => [{ type: "heading", level: 3, text: q }, { type: "text", text: ans }]);
    blocks.splice(at + 1, 0, ...extra);
  }
  if (u.links?.length) {
    const groups = blocks.filter((b) => b.type === "link_group");
    const g = groups[groups.length - 1];
    if (!g) throw new Error(`${slug}: no link_group to extend`);
    for (const [label, href] of u.links) if (!g.items.some((i) => i.href === href)) g.items.push({ label, href });
  }
  // published courses: link the articles about their subject to them (first in the list)
  for (const c of COURSES) {
    if (!c.slugs.includes(slug)) continue;
    const g = blocks.filter((b) => b.type === "link_group").pop();
    if (g) for (const item of [...c.items].reverse()) if (!g.items.some((i) => i.href === item.href)) g.items.unshift(item);
  }
  // link every cluster article back to its hub guide(s)
  if (!PILLARS.some((p) => p.slug === slug)) {
    const g = blocks.filter((b) => b.type === "link_group").pop();
    if (g) for (const p of pillarOf(slug).slice(0, 2)) if (!g.items.some((i) => i.href === `/guides/${p.slug}`)) g.items.push({ label: `راهنمای کامل: ${p.short}`, href: `/guides/${p.slug}` });
  }
  // attach bespoke 1200x675 editorial data chart when generated in charts/manifest.json
  const chart = chartForSlug(slug);
  if (chart) {
    a.assets = Array.isArray(a.assets) ? [...a.assets] : [];
    const assetEntry = {
      media_key: chart.media_key,
      filename: chart.filename,
      mime_type: chart.mime_type,
      checksum: chart.checksum,
      width: chart.width,
      height: chart.height,
    };
    const existingAssetIdx = a.assets.findIndex((item) => item.media_key === chart.media_key);
    if (existingAssetIdx >= 0) a.assets[existingAssetIdx] = assetEntry;
    else a.assets.unshift(assetEntry);

    if (!blocks.some((b) => (b.type === "image" || b.type === "chart") && b.media_key === chart.media_key)) {
      const firstH2 = blocks.findIndex((b) => b.type === "heading" && b.level === 2);
      const insertAt = firstH2 >= 0 ? firstH2 : Math.min(1, blocks.length);
      blocks.splice(insertAt, 0, {
        type: "image",
        media_key: chart.media_key,
        alt: chart.alt,
        caption: chart.caption,
      });
    }
  }
  return a;
}
