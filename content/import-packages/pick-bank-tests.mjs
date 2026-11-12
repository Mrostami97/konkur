// Copies chosen questions out of a published bank build into articles/data/<slug>.json,
// for the «تست‌های یک مبحث با پاسخ تشریحی» articles (lib/topic-tests.mjs):
//
//   node pick-bank-tests.mjs <bank build dir> <slug> <question id> [<question id> ...]
//
// A question id is the bank external id without its `kunkurcomputer-q-` prefix, in the
// order the article shows them. Only questions that can be printed as text are taken:
// compared with the booklet, with a key and a worked solution, and with no figure.
// The stem, options, key and solution are the bank's own; nothing is retyped.
import { createRequire } from "node:module";
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const repo = fileURLToPath(new URL("../../", import.meta.url));
const AdmZip = createRequire(`${repo}apps/api/package.json`)("adm-zip");
const [dir, slug, ...ids] = process.argv.slice(2);
if (!dir || !slug || !ids.length) throw new Error("usage: node pick-bank-tests.mjs <bank build dir> <slug> <question id> ...");

const bank = new Map();
for (const name of readdirSync(dir).filter((n) => n.startsWith("bundle-") && n.endsWith(".zip"))) {
  for (const q of JSON.parse(new AdmZip(path.join(dir, name)).readAsText("payload.json"))) bank.set(q.external_id, q);
}
const TRACK = { 1277: "ce", 1276: "it", 1209: "cs" };
const FA = "۰۱۲۳۴۵۶۷۸۹";
const plain = (blocks) => blocks.every((b) => b.type === "text");

/** Booklet lines are hard-wrapped; a wrap inside a sentence becomes a space, a bullet or a numbered item keeps its line. */
function unwrap(s) {
  const lines = s.split(/\n/).map((line) => line.trim()).filter(Boolean);
  let out = "";
  for (const line of lines) {
    const last = out.split("\n").at(-1);
    const ownLine = /^[•\-]/.test(line) || /^\(?[IVX۰-۹0-9]{1,3}[).]\s/.test(line) || /[:؟.]$/.test(last);
    out = !out ? line : ownLine ? `${out}\n${line}` : `${out} ${line}`;
  }
  return out;
}
/** Options are printed one per line: display math becomes inline, a column of two becomes a binomial. */
function inline(s) {
  return s
    .replace(/\$\$([^$]+)\$\$/g, (_, m) => "$" + m.trim() + "$")
    .replace(/\\left\(\s*\\begin\{array\}\{c\}\s*(.+?)\s*\\\\\s*(.+?)\s*\\end\{array\}\s*\\right\)/g, (_, a, b) => `\\binom{${a}}{${b}}`);
}
/** Digits inside math go to KaTeX as ASCII. */
const mathDigits = (s) => s.replace(/\$[^$]+\$/g, (m) => m.replace(/[۰-۹]/g, (d) => String(FA.indexOf(d))));
const tidy = (s) => mathDigits(inline(s)).replace(/[ \t]{2,}/g, " ").replace(/\s+،/g, "،");

const tests = ids.map((id) => {
  const q = bank.get(`kunkurcomputer-q-${id}`);
  if (!q) throw new Error(`${id}: not in this bank build`);
  const track = TRACK[q.exam.code];
  if (!track) throw new Error(`${id}: not a master's question of 1277, 1276 or 1209`);
  if (!q.review?.text_verified || !q.review?.key_verified) throw new Error(`${id}: not compared with the booklet`);
  if (!q.correct_option || !q.solution_blocks?.length) throw new Error(`${id}: no key or no worked solution`);
  if (q.assets?.length || !plain(q.stem_blocks) || !plain(q.solution_blocks) || !q.options.every((o) => plain(o.blocks))) throw new Error(`${id}: has a figure or a table`);
  return {
    id,
    track,
    year: q.exam.year,
    n: q.slot.number,
    topic_codes: q.topic_codes,
    stem: tidy(unwrap(q.stem_blocks.map((b) => b.text).join("\n"))),
    options: q.options.sort((a, b) => a.number - b.number).map((o) => tidy(unwrap(o.blocks.map((b) => b.text).join(" ")))),
    answer: q.correct_option,
    // The article prints «پاسخ: گزینهٔ N.» itself.
    solution: tidy(q.solution_blocks.map((b) => unwrap(b.text)).join(" ")).replace(/\s*(جواب|پاسخ)\s*:?\s*گزینهٔ?\s*[۱-۴1-4]\s*(است)?\.?\s*$/, "").trim(),
  };
});
mkdirSync("articles/data", { recursive: true });
writeFileSync(`articles/data/${slug}.json`, JSON.stringify({ bank_build: path.basename(dir), tests }, null, 1) + "\n");
console.log(`${tests.length} tests -> articles/data/${slug}.json`);
for (const t of tests) console.log(" ", t.track, t.year, `q${t.n}`, "key", t.answer, "|", t.stem.slice(0, 70).replace(/\n/g, " / "));
