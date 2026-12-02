// Data-driven Phase 5 bespoke 1200x675 Persian RTL editorial charts (47 articles).
// Completes 100% chart coverage of all remaining data-table, admissions, rank-analysis,
// report-card, 1406-weight, solution-hub, and study-roadmap articles — reading every single
// number strictly from each package's verified payload.json tables.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

function toAscii(str) {
  return String(str ?? "")
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/٫/g, ".")
    .replace(/[٬,]/g, "")
    .replace(/[−–—]/g, "-");
}

function parseNum(cell) {
  const s = toAscii(cell).trim();
  const m = s.match(/-?\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : null;
}

function parseRange(cell) {
  const s = toAscii(cell);
  const nums = [...s.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
  if (nums.length >= 2) return [nums[0], nums[1]];
  if (nums.length === 1) return [nums[0], nums[0]];
  return null;
}

function shortSubject(name) {
  const map = {
    "داده‌ساختار، الگوریتم و هوش": "داده، الگوریتم و هوش",
    "داده‌ساختارها، الگوریتم و هوش": "داده، الگوریتم و هوش",
    "داده‌ساختار و الگوریتم و هوش": "داده، الگوریتم و هوش",
    "ساختمان داده، الگوریتم و هوش مصنوعی": "داده، الگوریتم و هوش",
    "ساختمان داده، طراحی الگوریتم و هوش مصنوعی": "داده، الگوریتم و هوش",
    "داده، الگوریتم و هوش": "داده، الگوریتم و هوش",
    "سیستم عامل، شبکه و پایگاه داده": "سیستم، شبکه و پایگاه",
    "سیستم‌عامل، شبکه و پایگاه داده": "سیستم، شبکه و پایگاه",
    "مدار منطقی، معماری کامپیوتر و الکترونیک دیجیتال": "منطقی و معماری",
    "مدار منطقی، معماری و الکترونیک دیجیتال": "منطقی و معماری",
    "نظریهٔ زبان‌ها و ماشین‌ها، سیگنال‌ها و سیستم‌ها": "نظریه و سیگنال",
    "نظریهٔ زبان‌ها و سیگنال": "نظریه و سیگنال",
    "ریاضیات (ریاضی عمومی، معادلات، آمار و احتمال، گسسته)": "ریاضیات",
    "زبان عمومی و تخصصی": "زبان انگلیسی",
    "میانگین چهار تخصصی": "میانگین ۴ تخصصی",
  };
  return map[name] ?? name;
}

function loadArticle(pkgDir, slug) {
  const raw = JSON.parse(readFileSync(join(pkgDir, slug, "payload.json"), "utf8"));
  const item = Array.isArray(raw) ? raw[0] : raw;
  const tables = (item.content_blocks || []).filter((b) => b.type === "table");
  return { item, tables };
}

function cleanMath(str) {
  return String(str ?? "")
    .replace(/\$/g, "")
    .replace(/\\sqrt\s*\{([^}]+)\}/g, "√$1")
    .replace(/\\sqrt\s+([a-zA-Z0-9]+)/g, "√$1")
    .replace(/\\,/g, " ")
    .replace(/\\cdot/g, "·")
    .replace(/\\alpha/g, "α")
    .replace(/\\beta/g, "β")
    .replace(/\\log/g, "log")
    .replace(/\\Theta/g, "Θ")
    .replace(/\\le/g, "≤")
    .replace(/\\ge/g, "≥")
    .replace(/2\^m/g, "2ᵐ")
    .replace(/\\/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// --- Shared Phase 5 Visual Components ---

function pctByRankDualCard({
  years, bandRows, rightTitle, rightSub, rightItems, rightUnit = "٪", rightMax, fa, esc,
}) {
  const headCols = years.map((y) => `<th>${esc(y)}</th>`).join("");
  const rowsHtml = bandRows.map((b, idx) => {
    const cells = b.vals.map((v) => {
      if (v == null) return `<td><span class="hm-na">—</span></td>`;
      const cls = v >= 50 ? "hm-4" : v >= 35 ? "hm-3" : v >= 20 ? "hm-2" : v > 0 ? "hm-1" : "hm-0";
      return `<td><span class="hm-pill ${cls}">${esc(fa(v))}٪</span></td>`;
    }).join("");
    return `<tr class="${idx === 0 ? "hm-top" : ""}"><td class="hm-lbl">${esc(b.band)}</td>${cells}</tr>`;
  }).join("");

  const maxR = rightMax ?? Math.max(1, ...rightItems.map((x) => x.val));
  const rHtml = rightItems.map((x, idx) => {
    const w = Math.max(4, Math.round((Math.max(0, x.val) / maxR) * 100));
    const fill = idx === 0 ? "#0f766e" : idx < 3 ? "#0284c7" : "#475569";
    return `<div class="ur-row">
      <div class="ur-lbl"><span class="ur-name">${esc(x.name)}</span>${x.sub ? `<span class="ur-sub">${esc(x.sub)}</span>` : ""}</div>
      <div class="ur-track"><div class="ur-fill" style="width:${w}%;background:${fill}"></div></div>
      <span class="ur-val">${esc(x.display ?? `${fa(x.val)}${rightUnit}`)}</span>
    </div>`;
  }).join("");

  return {
    bodyHtml: `<div class="p5-grid2">
      <div class="card p5-panel">
        <div class="p5-head">
          <h2>میانهٔ درصد به تفکیک بازهٔ رتبه و سال (۱۴۰۰–۱۴۰۵)</h2>
          <span class="p5-sub">شدت رنگ = سطح درصد میانه در همان بازهٔ رتبه</span>
        </div>
        <table class="hm-tbl">
          <thead><tr><th style="text-align:right">بازهٔ رتبه</th>${headCols}</tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
      <div class="card p5-panel">
        <div class="p5-head">
          <h2>${esc(rightTitle)}</h2>
          <span class="p5-sub">${esc(rightSub)}</span>
        </div>
        <div class="ur-list">${rHtml}</div>
      </div>
    </div>`,
    extraCss: `
      .p5-grid2 { flex: 1; display: grid; grid-template-columns: 1.12fr 0.88fr; gap: 16px; min-height: 0; }
      .p5-panel { padding: 15px 19px; }
      .p5-head { display: flex; flex-direction: column; gap: 3px; margin-bottom: 10px; }
      .p5-head h2 { font-size: 14.5px; font-weight: 800; color: #0f172a; }
      .p5-sub { font-size: 11.5px; font-weight: 600; color: #64748b; }
      .hm-tbl { width: 100%; border-collapse: separate; border-spacing: 0 8px; margin-top: 6px; }
      .hm-tbl th { font-size: 12px; font-weight: 800; color: #475569; padding: 4px 5px; text-align: center; }
      .hm-tbl td { background: #f8fafc; padding: 10px 4px; text-align: center; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
      .hm-tbl tr.hm-top td { background: #f0fdfa; }
      .hm-tbl td:first-child { text-align: right; padding-right: 10px; border-right: 1px solid #e2e8f0; border-radius: 0 9px 9px 0; }
      .hm-tbl td:last-child { border-left: 1px solid #e2e8f0; border-radius: 9px 0 0 9px; }
      .hm-lbl { font-size: 12.5px; font-weight: 800; color: #0f172a; white-space: nowrap; }
      .hm-pill { display: inline-block; min-width: 44px; padding: 3px 6px; border-radius: 7px; font-size: 12.5px; font-weight: 800; }
      .hm-4 { background: #0f766e; color: #ffffff; }
      .hm-3 { background: #0284c7; color: #ffffff; }
      .hm-2 { background: #bae6fd; color: #0c4a6e; }
      .hm-1 { background: #e2e8f0; color: #334155; }
      .hm-0 { background: #f1f5f9; color: #94a3b8; }
      .hm-na { font-size: 12px; color: #94a3b8; }
      .ur-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 9px; }
      .ur-row { display: flex; align-items: center; gap: 8px; }
      .ur-lbl { width: 145px; flex-shrink: 0; display: flex; flex-direction: column; }
      .ur-name { font-size: 12.5px; font-weight: 700; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .ur-sub { font-size: 10.5px; font-weight: 600; color: #64748b; }
      .ur-track { flex: 1; height: 15px; background: #f1f5f9; border-radius: 6px; overflow: hidden; border: 1px solid #e2e8f0; }
      .ur-fill { height: 100%; border-radius: 5px; }
      .ur-val { width: 52px; flex-shrink: 0; font-size: 13px; font-weight: 800; color: #0f172a; text-align: left; }
    `,
  };
}

function rankByPctDualCard({ bucketLabel, buckets, yrCompare, fa, esc }) {
  const maxR = Math.max(100, ...buckets.map((b) => b.rank));
  const bHtml = buckets.map((b, idx) => {
    const w = Math.max(7, Math.round((b.rank / maxR) * 100));
    const fill = idx === buckets.length - 1 ? "#0f766e" : idx >= buckets.length - 2 ? "#0284c7" : "#475569";
    return `<div class="rb-row">
      <div class="rb-lbl"><span class="rb-name">${esc(b.bucket)}</span><span class="rb-n">${esc(fa(b.count))} کارنامه</span></div>
      <div class="rb-track"><div class="rb-fill" style="width:${w}%;background:${fill}"></div></div>
      <div class="rb-val"><strong>رتبهٔ ${esc(fa(b.rank))}</strong><small>${esc(b.iqr)}</small></div>
    </div>`;
  }).join("");

  const yHtml = yrCompare.map((r) => (
    `<tr>
      <td class="yt-lbl">${esc(r.bucket)}</td>
      <td><span class="yt-b">${r.r1403 != null ? `رتبهٔ ${esc(fa(r.r1403))}` : "—"}</span></td>
      <td><span class="yt-t">${r.r1404 != null ? `رتبهٔ ${esc(fa(r.r1404))}` : "—"}</span></td>
    </tr>`
  )).join("");

  return {
    bodyHtml: `<div class="p5-grid2">
      <div class="card p5-panel">
        <div class="p5-head">
          <h2>میانهٔ بهترین رتبه بر حسب ${esc(bucketLabel)}</h2>
          <span class="p5-sub">رتبهٔ کمتر = جایگاه بهتر (با بازهٔ ۵۰٪ میانی کارنامه‌ها)</span>
        </div>
        <div class="rb-list">${bHtml}</div>
      </div>
      <div class="card p5-panel">
        <div class="p5-head">
          <h2>مقایسهٔ ۱۴۰۳ در برابر ۱۴۰۴</h2>
          <span class="p5-sub">تغییر میانهٔ رتبه در دو کنکور اخیر با همان درصد</span>
        </div>
        <table class="yt-tbl">
          <thead><tr><th style="text-align:right">بازهٔ درصد</th><th>میانهٔ ۱۴۰۳</th><th>میانهٔ ۱۴۰۴</th></tr></thead>
          <tbody>${yHtml}</tbody>
        </table>
      </div>
    </div>`,
    extraCss: `
      .p5-grid2 { flex: 1; display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 16px; min-height: 0; }
      .p5-panel { padding: 15px 19px; }
      .p5-head { display: flex; flex-direction: column; gap: 3px; margin-bottom: 10px; }
      .p5-head h2 { font-size: 14.5px; font-weight: 800; color: #0f172a; }
      .p5-sub { font-size: 11.5px; font-weight: 600; color: #64748b; }
      .rb-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 12px; }
      .rb-row { display: flex; align-items: center; gap: 9px; }
      .rb-lbl { width: 122px; flex-shrink: 0; display: flex; flex-direction: column; }
      .rb-name { font-size: 13px; font-weight: 800; color: #0f172a; }
      .rb-n { font-size: 10.5px; font-weight: 600; color: #64748b; }
      .rb-track { flex: 1; height: 18px; background: #f1f5f9; border-radius: 6px; overflow: hidden; border: 1px solid #e2e8f0; }
      .rb-fill { height: 100%; border-radius: 5px; }
      .rb-val { width: 135px; flex-shrink: 0; display: flex; flex-direction: column; align-items: flex-start; }
      .rb-val strong { font-size: 13.5px; font-weight: 800; color: #0f172a; }
      .rb-val small { font-size: 10.5px; font-weight: 600; color: #64748b; }
      .yt-tbl { width: 100%; border-collapse: separate; border-spacing: 0 8px; margin-top: 4px; }
      .yt-tbl th { font-size: 12px; font-weight: 800; color: #475569; padding: 4px 6px; text-align: center; }
      .yt-tbl td { background: #f8fafc; padding: 10px 8px; text-align: center; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
      .yt-tbl td:first-child { text-align: right; font-weight: 800; color: #0f172a; font-size: 12.5px; border-right: 1px solid #e2e8f0; border-radius: 0 9px 9px 0; }
      .yt-tbl td:last-child { border-left: 1px solid #e2e8f0; border-radius: 9px 0 0 9px; }
      .yt-b { font-size: 12.5px; font-weight: 800; color: #0369a1; background: #e0f2fe; padding: 3px 9px; border-radius: 999px; }
      .yt-t { font-size: 12.5px; font-weight: 800; color: #115e59; background: #ccfbf1; padding: 3px 9px; border-radius: 999px; }
    `,
  };
}

function matrixCard({ title, sub, headers, rows, cellUnit = "", colorFn, footerChips = [], fa, esc }) {
  const ths = headers.map((h, i) => `<th style="${i === 0 ? "text-align:right" : "text-align:center"}">${esc(shortSubject(h))}</th>`).join("");
  const trs = rows.map((r, ri) => {
    const tds = r.cells.map((c, ci) => {
      const style = colorFn ? colorFn(c, ci, ri) : "";
      const txt = c.display ?? (c.val != null ? `${fa(c.val)}${cellUnit}` : "—");
      return `<td><span class="mc-pill" style="${style}">${esc(txt)}</span></td>`;
    }).join("");
    return `<tr class="${ri === 0 ? "mc-top" : ""}"><td class="mc-lbl"><strong>${esc(r.label)}</strong>${r.sub ? `<small>${esc(r.sub)}</small>` : ""}</td>${tds}</tr>`;
  }).join("");
  const footHtml = footerChips.length
    ? `<div class="mc-foot">${footerChips.map((ch) => `<span class="mc-chip">${esc(ch)}</span>`).join("")}</div>`
    : "";
  return {
    bodyHtml: `<div class="card p5-mc">
      <div class="p5-head"><h2>${esc(title)}</h2><span class="p5-sub">${esc(sub)}</span></div>
      <table class="mc-tbl"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>
      ${footHtml}
    </div>`,
    extraCss: `
      .p5-mc { padding: 15px 22px; justify-content: space-between; }
      .p5-head { display: flex; flex-direction: column; gap: 3px; margin-bottom: 6px; }
      .p5-head h2 { font-size: 15.5px; font-weight: 800; color: #0f172a; }
      .p5-sub { font-size: 12px; font-weight: 600; color: #64748b; }
      .mc-tbl { width: 100%; border-collapse: separate; border-spacing: 0 ${rows.length > 6 ? 4 : 7}px; }
      .mc-tbl th { font-size: 12px; font-weight: 800; color: #475569; padding: 2px 6px; }
      .mc-tbl td { background: #f8fafc; padding: ${rows.length > 6 ? "4.5px 6px" : "9px 8px"}; text-align: center; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
      .mc-tbl tr.mc-top td { background: #f0fdfa; }
      .mc-tbl td:first-child { text-align: right; padding-right: 10px; border-right: 1px solid #e2e8f0; border-radius: 0 9px 9px 0; }
      .mc-tbl td:last-child { border-left: 1px solid #e2e8f0; border-radius: 9px 0 0 9px; }
      .mc-lbl strong { display: block; font-size: 13px; font-weight: 800; color: #0f172a; }
      .mc-lbl small { font-size: 11px; font-weight: 600; color: #64748b; }
      .mc-pill { display: inline-block; padding: 3px 9px; border-radius: 7px; font-size: 12.5px; font-weight: 800; }
      .mc-foot { display: flex; gap: 8px; flex-wrap: wrap; padding-top: 8px; border-top: 1px dashed #cbd5e1; }
      .mc-chip { font-size: 11.5px; font-weight: 700; color: #334155; background: #f1f5f9; border: 1px solid #cbd5e1; padding: 3px 10px; border-radius: 999px; }
    `,
  };
}

function decisionTableCard({ title, sub, headers, rows, accentIdx = 0, note = "", esc }) {
  const ths = headers.map((h) => `<th>${esc(h)}</th>`).join("");
  const trs = rows.map((r) => {
    const tds = r.map((cell, ci) => `<td class="${ci === accentIdx ? "dt-acc" : ""}">${esc(cell)}</td>`).join("");
    return `<tr>${tds}</tr>`;
  }).join("");
  return {
    bodyHtml: `<div class="card p5-dt">
      <div class="p5-head"><h2>${esc(title)}</h2><span class="p5-sub">${esc(sub)}</span></div>
      <table class="dt-tbl"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>
      ${note ? `<div class="dt-note">${esc(note)}</div>` : ""}
    </div>`,
    extraCss: `
      .p5-dt { padding: 15px 22px; justify-content: space-between; }
      .p5-head { display: flex; flex-direction: column; gap: 3px; margin-bottom: 8px; }
      .p5-head h2 { font-size: 15.5px; font-weight: 800; color: #0f172a; }
      .p5-sub { font-size: 12px; font-weight: 600; color: #64748b; }
      .dt-tbl { width: 100%; border-collapse: separate; border-spacing: 0 7px; }
      .dt-tbl th { font-size: 12.5px; font-weight: 800; color: #0f766e; text-align: right; padding: 4px 10px; }
      .dt-tbl td { background: #f8fafc; padding: ${rows.length > 5 ? "7px 10px" : "10px 12px"}; font-size: ${rows.length > 5 ? "12px" : "12.5px"}; font-weight: 600; color: #1e293b; line-height: 1.45; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; vertical-align: middle; }
      .dt-tbl td:first-child { border-right: 1px solid #e2e8f0; border-radius: 0 10px 10px 0; }
      .dt-tbl td:last-child { border-left: 1px solid #e2e8f0; border-radius: 10px 0 0 10px; }
      .dt-acc { font-weight: 800 !important; color: #0f172a !important; background: #f0fdfa !important; }
      .dt-note { margin-top: 8px; padding-top: 8px; border-top: 1px dashed #cbd5e1; font-size: 12px; font-weight: 700; color: #475569; }
    `,
  };
}

export function buildPhase5Charts({ pkgDir, baseHtml, hbarCard, fa, esc }) {
  const specs = [];

  // =========================================================================
  // CLUSTER H: 6 *-percentage-by-rank Articles
  // =========================================================================
  const PCT_BY_RANK = [
    { slug: "data-structures-algorithms-percentage-by-rank", name: "داده‌ساختار، الگوریتم و هوش" },
    { slug: "language-percentage-by-rank", name: "زبان انگلیسی" },
    { slug: "logic-architecture-percentage-by-rank", name: "مدار منطقی و معماری" },
    { slug: "math-percentage-by-rank", name: "ریاضیات" },
    { slug: "os-network-db-percentage-by-rank", name: "سیستم‌عامل، شبکه و پایگاه داده" },
    { slug: "theory-signal-percentage-by-rank", name: "نظریه زبان‌ها و سیگنال" },
  ];

  for (const p of PCT_BY_RANK) {
    const { tables } = loadArticle(pkgDir, p.slug);
    const t0 = tables[0];
    const years = (t0.headers || t0.columns).slice(1);
    const bandRows = t0.rows.map((r) => ({
      band: r[0],
      vals: r.slice(1).map((c) => parseNum(c)),
    }));
    const tUni = tables.find((t) => (t.headers || t.columns)[0] === "دانشگاه");
    const tCorr = tables.find((t) => ["جعبه", "بخش درسی"].includes((t.headers || t.columns)[0]));

    let rightTitle, rightSub, rightItems, rightUnit, rightMax;
    if (tUni) {
      rightTitle = `میانهٔ ${shortSubject(p.name)} در ۸ دانشگاه برتر`;
      rightSub = "پذیرفته‌شدگان روزانه سهمیهٔ آزاد (۱۴۰۰–۱۴۰۵)";
      rightItems = tUni.rows.slice(0, 8).map((r) => ({
        name: r[0],
        sub: `${r[1]} کارنامه`,
        val: parseNum(r[2]) ?? 0,
      }));
      rightUnit = "٪";
      rightMax = Math.max(40, ...rightItems.map((x) => x.val));
    } else {
      rightTitle = "همبستگی هر دسته‌درس با رتبهٔ بهتر";
      rightSub = "مقایسهٔ نقش زبان با سایر دروس در کارنامه‌های واقعی";
      rightItems = tCorr.rows.map((r) => ({
        name: shortSubject(r[0]),
        val: parseNum(r[1]) ?? 0,
        display: r[1],
      }));
      rightUnit = "";
      rightMax = 0.8;
    }

    specs.push({
      slug: p.slug,
      alt: `نمودار میانهٔ درصد ${p.name} به تفکیک بازهٔ رتبه و سال (۱۴۰۰ تا ۱۴۰۵)`,
      caption: `نقشهٔ ۶ سالهٔ میانهٔ درصد ${p.name} در ۵ بازهٔ رتبه همراه با ${tUni ? "میانهٔ پذیرفته‌شدگان ۸ دانشگاه برتر" : "همبستگی هر دسته‌درس با رتبهٔ بهتر"}.`,
      spec: () => baseHtml({
        badge: `درصد به تفکیک رتبه · ${shortSubject(p.name)}`,
        title: `برای هر رتبه چند درصد ${shortSubject(p.name)} لازم بوده است؟`,
        subtitle: "مقایسهٔ ۶ سالهٔ کارنامه‌های واقعی کنکور ارشد مهندسی کامپیوتر (۱۴۰۰ تا ۱۴۰۵)",
        source: "بانک کارنامه‌های واقعی کنکور کارشناسی ارشد مهندسی کامپیوتر (۱۴۰۰–۱۴۰۵)",
        ...pctByRankDualCard({ years, bandRows, rightTitle, rightSub, rightItems, rightUnit, rightMax, fa, esc }),
      }),
    });
  }

  // =========================================================================
  // CLUSTER I: 3 rank-by-*-percentage Articles
  // =========================================================================
  const RANK_BY_PCT = [
    { slug: "rank-by-language-percentage", name: "درصد زبان انگلیسی" },
    { slug: "rank-by-math-percentage", name: "درصد ریاضیات" },
    { slug: "rank-by-specialised-percentage", name: "درصد بستهٔ تخصصی" },
  ];

  for (const r of RANK_BY_PCT) {
    const { tables } = loadArticle(pkgDir, r.slug);
    const t0 = tables[0];
    const t1 = tables[1];
    const buckets = t0.rows.map((row) => ({
      bucket: row[0],
      count: parseNum(row[1]) ?? 0,
      rank: parseNum(row[2]) ?? 0,
      iqr: `بازه ${row[3]}`,
    }));
    const yrCompare = t1.rows.map((row) => ({
      bucket: row[0],
      r1403: parseNum(row[2]),
      r1404: parseNum(row[4]),
    }));

    specs.push({
      slug: r.slug,
      alt: `نمودار میانهٔ رتبه بر اساس ${r.name} و مقایسهٔ ۱۴۰۳ با ۱۴۰۴`,
      caption: `رابطهٔ ${r.name} با میانه و نیمهٔ وسط رتبه در کارنامه‌های واقعی و مقایسهٔ دو سال ۱۴۰۳ و ۱۴۰۴.`,
      spec: () => baseHtml({
        badge: `رابطهٔ درصد و رتبه · ${r.name}`,
        title: `با هر ${r.name} چه رتبه‌ای در ارشد کامپیوتر به دست آمده؟`,
        subtitle: "میانهٔ بهترین رتبه و بازهٔ ۵۰٪ میانی کارنامه‌ها در کنار مقایسهٔ ۱۴۰۳ و ۱۴۰۴",
        source: "کارنامه‌های واقعی کنکور کارشناسی ارشد مهندسی کامپیوتر (۱۴۰۰–۱۴۰۵)",
        ...rankByPctDualCard({ bucketLabel: r.name, buckets, yrCompare, fa, esc }),
      }),
    });
  }

  // =========================================================================
  // CLUSTER J: 2 Solution Year Hubs + Answer Keys Hub
  // =========================================================================
  for (const yr of [1404, 1405]) {
    const slug = `konkur-${yr}-computer-engineering-solutions`;
    const yrFa = fa(yr);
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0];
    const items = t0.rows.map((r) => {
      const qCount = parseNum(r[2]) ?? 0;
      const status1406 = r[4] || "";
      const isSpec = status1406.includes("تخصصی");
      const isMath = status1406.includes("ریاضی");
      const color = isSpec ? "#0f766e" : isMath ? "#0284c7" : "#475569";
      const note = r[3] && !r[3].includes("بدون تغییر") ? r[3] : `سؤال ${r[1]}`;
      return {
        label: r[0],
        sub: `شمارهٔ ${r[1]} · ${status1406}`,
        value: qCount,
        display: `${fa(qCount)} سؤال`,
        tag: note,
        tagBg: r[3] && !r[3].includes("بدون تغییر") ? "#fef3c7" : "#f1f5f9",
        tagColor: r[3] && !r[3].includes("بدون تغییر") ? "#92400e" : "#475569",
        color,
      };
    });
    const totalQ = items.reduce((a, b) => a + b.value, 0);
    specs.push({
      slug,
      alt: `نمودار ترکیب سؤالات و کلید کنکور ارشد مهندسی کامپیوتر ${yrFa} به تفکیک ۹ درس`,
      caption: `تفکیک ${fa(totalQ)} سؤال تشریح‌شدهٔ کنکور ارشد مهندسی کامپیوتر ${yrFa} (شمارهٔ سؤالات، تغییرات کلید سنجش و جایگاه در ۱۴۰۶).`,
      spec: () => {
        const card = hbarCard({
          items,
          maxVal: 28,
          labelWidth: 245,
          rowGap: 7,
          legend: [
            { color: "#0f766e", label: "بستهٔ تخصصی ۱۴۰۶ (ضریب ۴)" },
            { color: "#0284c7", label: "بستهٔ ریاضیات ۱۴۰۶ (ضریب ۲)" },
            { color: "#475569", label: "زبان انگلیسی (ضریب ۱)" },
          ],
        });
        return baseHtml({
          badge: `پاسخ تشریحی کنکور ${yrFa} · ۹ درس کلیدی`,
          title: `ترکیب سؤالات و نکات کلید کنکور ارشد کامپیوتر ${yrFa}`,
          subtitle: `پوشش ${fa(totalQ)} سؤال کلیدی دفترچهٔ مجموعهٔ ۱۲۷۷ منطبق بر سرفصل ۱۴۰۶`,
          source: `دفترچهٔ سؤالات و کلید رسمی سازمان سنجش برای کنکور ارشد ${yrFa}`,
          bodyHtml: card.bodyHtml,
          extraCss: `${card.extraCss} .hbar-val { width: 225px; white-space: nowrap; } .hbar-track { height: 20px; }`,
        });
      },
    });
  }

  // master-computer-answer-keys
  {
    const slug = "master-computer-answer-keys";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0];
    const rows = t0.rows.map((r) => ({
      label: `کنکور ${r[0]}`,
      cells: [
        { display: r[1], val: r[1].includes("نهایی") ? 1 : 0 },
        { display: r[2], val: r[2].includes("نهایی") ? 1 : 0 },
      ],
    }));
    specs.push({
      slug,
      alt: "جدول وضعیت کلید اولیه و نهایی کنکور ارشد مهندسی کامپیوتر و IT از ۱۴۰۰ تا ۱۴۰۵",
      caption: "مرجع ۶ سالهٔ وضعیت کلیدهای رسمی سازمان سنجش (نهایی و اولیه) همراه با تعداد سؤالات حذف‌شده در ۱۲۷۷ و ۱۲۷۶.",
      spec: () => baseHtml({
        badge: "مرجع کلید کنکور · ۱۴۰۰ تا ۱۴۰۵",
        title: "وضعیت کلید رسمی ارشد کامپیوتر (۱۲۷۷) و IT (۱۲۷۶)",
        subtitle: "تفکیک کلید نهایی در برابر کلید اولیه و تعداد سؤالات حذف‌شده در شش دورهٔ اخیر",
        source: "دفترچه و کلیدهای رسمی منتشرشده توسط سازمان سنجش آموزش کشور (۱۴۰۰–۱۴۰۵)",
        ...matrixCard({
          title: "کدام سال‌ها کلید نهایی دارند و چند سؤال حذف شده است؟",
          sub: "سبز = کلید نهایی رسمی منتشرشده · آبی = کلید اولیه",
          headers: ["دورهٔ آزمون", "مهندسی کامپیوتر (۱۲۷۷)", "فناوری اطلاعات (۱۲۷۶)"],
          rows,
          colorFn: (c) => (c.val === 1 ? "background:#ccfbf1;color:#115e59" : "background:#e0f2fe;color:#075985"),
          footerChips: ["همهٔ کلیدها سؤال‌به‌سؤال با دفترچهٔ همان سال تطبیق داده شده‌اند"],
          fa,
          esc,
        }),
      }),
    });
  }

  // =========================================================================
  // CLUSTER K: 9 Admissions, Zero-Math, Low-GPA, Night/Parallel & Small-Orientations
  // =========================================================================

  // K1: admission-with-zero-math-by-university
  {
    const slug = "admission-with-zero-math-by-university";
    const { tables } = loadArticle(pkgDir, slug);
    const tUni = tables[0];
    const tYr = tables[1];
    const uniItems = tUni.rows.slice(0, 10).map((r) => ({
      name: r[0],
      sub: `${r[1]} کارنامه · زبان صفر ${r[3]}`,
      val: parseNum(r[2]) ?? 0,
    }));
    const yrRows = tYr.rows.map((r) => ({
      label: r[0],
      sub: `${r[1]} قبولی`,
      cells: [
        { val: parseNum(r[2]) ?? 0 },
        { val: parseNum(r[3]) ?? 0 },
        { val: parseNum(r[4]) ?? 0 },
      ],
    }));
    specs.push({
      slug,
      alt: "نمودار سهم پذیرفته‌شدگان با ریاضی صفر یا منفی در دانشگاه‌های برتر و روند ۱۴۰۰ تا ۱۴۰۴",
      caption: "درصد پذیرفته‌شدگان روزانه با ریاضی صفر یا منفی در ۱۰ دانشگاه و روند پنج‌سالهٔ ۱۴۰۰ تا ۱۴۰۴.",
      spec: () => baseHtml({
        badge: "قبولی با ریاضی یا زبان صفر · ۱۵ دانشگاه",
        title: "چند درصد قبول‌شده‌های هر دانشگاه ریاضی صفر یا منفی داشتند؟",
        subtitle: "مقایسهٔ دانشگاه‌ها (راست) در کنار روند پنج‌سالهٔ ۱۴۰۰ تا ۱۴۰۴ (چپ)",
        source: "کارنامه‌های واقعی پذیرفته‌شدگان روزانه سهمیهٔ آزاد (۱۴۰۰–۱۴۰۴)",
        bodyHtml: `<div class="p5-grid2">
          <div class="card p5-panel">
            <div class="p5-head"><h2>سهم ریاضی صفر یا منفی به تفکیک دانشگاه</h2><span class="p5-sub">۱۰ دانشگاه با بیشترین سهم قبولی بدون درصد ریاضی</span></div>
            <div class="ur-list">${uniItems.map((x, idx) => `<div class="ur-row"><div class="ur-lbl" style="width:165px"><span class="ur-name">${esc(x.name)}</span><span class="ur-sub">${esc(x.sub)}</span></div><div class="ur-track"><div class="ur-fill" style="width:${x.val}%;background:${idx < 3 ? "#0f766e" : "#0284c7"}"></div></div><span class="ur-val">${esc(fa(x.val))}٪</span></div>`).join("")}</div>
          </div>
          <div class="card p5-panel">
            <div class="p5-head"><h2>روند سالانهٔ قبولی با ریاضی یا زبان صفر</h2><span class="p5-sub">کاهش محسوس در ۱۴۰۴ نسبت به ۱۴۰۰</span></div>
            <table class="hm-tbl">
              <thead><tr><th style="text-align:right">سال</th><th>ریاضی ≤ ۰</th><th>زبان ≤ ۰</th><th>هر دو ≤ ۰</th></tr></thead>
              <tbody>${yrRows.map((r) => `<tr><td class="hm-lbl">${esc(r.label)} <small style="color:#64748b">(${esc(r.sub)})</small></td>${r.cells.map((c) => `<td><span class="hm-pill ${c.val >= 50 ? "hm-4" : c.val >= 30 ? "hm-3" : "hm-2"}">${esc(fa(c.val))}٪</span></td>`).join("")}</tr>`).join("")}</tbody>
            </table>
          </div>
        </div>`,
        extraCss: `
          .p5-grid2 { flex: 1; display: grid; grid-template-columns: 1.08fr 0.92fr; gap: 16px; min-height: 0; }
          .p5-panel { padding: 15px 19px; }
          .p5-head { display: flex; flex-direction: column; gap: 3px; margin-bottom: 10px; }
          .p5-head h2 { font-size: 14.5px; font-weight: 800; color: #0f172a; }
          .p5-sub { font-size: 11.5px; font-weight: 600; color: #64748b; }
          .ur-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
          .ur-row { display: flex; align-items: center; gap: 8px; }
          .ur-lbl { flex-shrink: 0; display: flex; flex-direction: column; }
          .ur-name { font-size: 12px; font-weight: 800; color: #0f172a; }
          .ur-sub { font-size: 10px; font-weight: 600; color: #64748b; }
          .ur-track { flex: 1; height: 13px; background: #f1f5f9; border-radius: 5px; overflow: hidden; border: 1px solid #e2e8f0; }
          .ur-fill { height: 100%; border-radius: 4px; }
          .ur-val { width: 42px; flex-shrink: 0; font-size: 12.5px; font-weight: 800; color: #0f172a; text-align: left; }
          .hm-tbl { width: 100%; border-collapse: separate; border-spacing: 0 9px; margin-top: 8px; }
          .hm-tbl th { font-size: 11.5px; font-weight: 800; color: #475569; padding: 4px; text-align: center; }
          .hm-tbl td { background: #f8fafc; padding: 11px 5px; text-align: center; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
          .hm-tbl td:first-child { text-align: right; padding-right: 10px; border-right: 1px solid #e2e8f0; border-radius: 0 9px 9px 0; }
          .hm-tbl td:last-child { border-left: 1px solid #e2e8f0; border-radius: 9px 0 0 9px; }
          .hm-lbl { font-size: 12.5px; font-weight: 800; color: #0f172a; }
          .hm-pill { display: inline-block; min-width: 44px; padding: 3px 7px; border-radius: 7px; font-size: 12.5px; font-weight: 800; }
          .hm-4 { background: #0f766e; color: #fff; } .hm-3 { background: #0284c7; color: #fff; } .hm-2 { background: #bae6fd; color: #0c4a6e; }
        `,
      }),
    });
  }

  // K2: admissions-1404-by-university
  {
    const slug = "admissions-1404-by-university";
    const { tables } = loadArticle(pkgDir, slug);
    const tUni = tables[0];
    const tProg = tables[1];
    const uRows = tUni.rows.slice(0, 10).map((r) => ({ name: r[0], count: parseNum(r[1]) ?? 0, rank: parseNum(r[2]) ?? 0 }));
    const pRows = tProg.rows.slice(0, 9).map((r) => ({ name: r[0], count: parseNum(r[2]) ?? 0, rank: parseNum(r[3]) ?? 0 }));
    const maxU = Math.max(...uRows.map((x) => x.rank));
    const maxP = Math.max(...pRows.map((x) => x.rank));
    specs.push({
      slug,
      alt: "نمودار میانهٔ رتبهٔ قبولی ارشد کامپیوتر ۱۴۰۴ به تفکیک دانشگاه و رشته‌محل",
      caption: "مقایسهٔ میانهٔ رتبهٔ قبولی ۱۰ دانشگاه برتر و ۹ رشته‌محل پررقابت در کنکور ارشد مهندسی کامپیوتر ۱۴۰۴.",
      spec: () => baseHtml({
        badge: "قبولی‌های کنکور ۱۴۰۴ · ۱۶ دانشگاه",
        title: "میانهٔ رتبهٔ قبولی ارشد کامپیوتر ۱۴۰۴ در دانشگاه‌ها و گرایش‌ها",
        subtitle: "از دانشگاه تهران (۵۳) و شریف (۷۴) تا سایر دانشگاه‌های روزانه در سهمیهٔ آزاد",
        source: "کارنامه‌های واقعی پذیرفته‌شدگان کنکور کارشناسی ارشد مهندسی کامپیوتر ۱۴۰۴",
        bodyHtml: `<div class="p5-grid2">
          <div class="card p5-panel">
            <div class="p5-head"><h2>میانهٔ رتبهٔ قبولی ۱۰ دانشگاه برتر (۱۴۰۴)</h2><span class="p5-sub">روزانه سهمیهٔ آزاد</span></div>
            <div class="ur-list">${uRows.map((x, idx) => `<div class="ur-row"><div class="ur-lbl" style="width:155px"><span class="ur-name">${esc(x.name)}</span><span class="ur-sub">${esc(fa(x.count))} کارنامه</span></div><div class="ur-track"><div class="ur-fill" style="width:${Math.max(8, Math.round((x.rank / maxU) * 100))}%;background:${idx < 3 ? "#0f766e" : "#0284c7"}"></div></div><span class="ur-val">رتبهٔ ${esc(fa(x.rank))}</span></div>`).join("")}</div>
          </div>
          <div class="card p5-panel">
            <div class="p5-head"><h2>میانهٔ رتبهٔ ۹ رشته‌محل پررقابت (۱۴۰۴)</h2><span class="p5-sub">به تفکیک گرایش و دانشگاه</span></div>
            <div class="ur-list">${pRows.map((x, idx) => `<div class="ur-row"><div class="ur-lbl" style="width:180px"><span class="ur-name">${esc(x.name)}</span><span class="ur-sub">${esc(fa(x.count))} کارنامه</span></div><div class="ur-track"><div class="ur-fill" style="width:${Math.max(8, Math.round((x.rank / maxP) * 100))}%;background:${idx < 3 ? "#0f766e" : "#2563eb"}"></div></div><span class="ur-val">رتبهٔ ${esc(fa(x.rank))}</span></div>`).join("")}</div>
          </div>
        </div>`,
        extraCss: `
          .p5-grid2 { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 16px; min-height: 0; }
          .p5-panel { padding: 15px 19px; }
          .p5-head { display: flex; flex-direction: column; gap: 2px; margin-bottom: 10px; }
          .p5-head h2 { font-size: 14.5px; font-weight: 800; color: #0f172a; }
          .p5-sub { font-size: 11.5px; font-weight: 600; color: #64748b; }
          .ur-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 6.5px; }
          .ur-row { display: flex; align-items: center; gap: 8px; }
          .ur-lbl { flex-shrink: 0; display: flex; flex-direction: column; }
          .ur-name { font-size: 12px; font-weight: 800; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
          .ur-sub { font-size: 10px; font-weight: 600; color: #64748b; }
          .ur-track { flex: 1; height: 14px; background: #f1f5f9; border-radius: 5px; overflow: hidden; border: 1px solid #e2e8f0; }
          .ur-fill { height: 100%; border-radius: 4px; }
          .ur-val { width: 72px; flex-shrink: 0; font-size: 12.5px; font-weight: 800; color: #0f172a; text-align: left; }
        `,
      }),
    });
  }

  // K3: master-admission-low-gpa
  {
    const slug = "master-admission-low-gpa";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0];
    const items = t0.rows.slice(0, 12).map((r, idx) => ({
      label: r[0],
      value: parseNum(r[2]) ?? 16,
      display: `میانه ${r[2]}`,
      tag: `زیر ۱۶: ${r[4]} · زیر ۱۷: ${r[5]}`,
      tagBg: idx < 4 ? "#e0f2fe" : "#ccfbf1",
      tagColor: idx < 4 ? "#075985" : "#115e59",
      color: idx < 4 ? "#0284c7" : "#0f766e",
    }));
    specs.push({
      slug,
      alt: "نمودار میانهٔ معدل و سهم پذیرفته‌شدگان با معدل زیر ۱۶ و ۱۷ در ۱۲ دانشگاه ارشد کامپیوتر",
      caption: "مقایسهٔ میانهٔ معدل کارشناسی و درصد پذیرفته‌شدگان با معدل زیر ۱۶ و زیر ۱۷ در ۱۲ دانشگاه برتر کشور.",
      spec: () => {
        const card = hbarCard({
          items,
          maxVal: 20,
          labelWidth: 185,
          rowGap: 6,
          footerNote: "حتی در دانشگاه تهران (۱۴٪ زیر ۱۶) و صنعتی شریف (۱۱٪ زیر ۱۶)، معدل پایین با درصدهای قوی جبران شده است.",
        });
        return baseHtml({
          badge: "معدل کارشناسی در قبولی · ۱۵ دانشگاه",
          title: "میانهٔ معدل و سهم قبولی با معدل زیر ۱۶ و ۱۷ در دانشگاه‌ها",
          subtitle: "بررسی واقعی اثر معدل در پذیرش روزانهٔ ارشد مهندسی کامپیوتر (۱۴۰۰–۱۴۰۵)",
          source: "کارنامه‌های واقعی پذیرفته‌شدگان روزانه سهمیهٔ آزاد ارشد مهندسی کامپیوتر",
          bodyHtml: card.bodyHtml,
          extraCss: `${card.extraCss} .hbar-track { height: 17px; } .hbar-val { width: 255px; white-space: nowrap; }`,
        });
      },
    });
  }

  // K4: master-computer-admitted-ranks-full-table
  {
    const slug = "master-computer-admitted-ranks-full-table";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0];
    // Pick 16 representative programs spanning top to bottom of the 49-row full table
    const picks = [0, 1, 2, 4, 6, 8, 11, 14, 18, 22, 26, 30, 35, 40, 44, t0.rows.length - 1]
      .filter((i, idx, arr) => i < t0.rows.length && arr.indexOf(i) === idx)
      .map((i) => t0.rows[i]);
    const left = picks.slice(0, 8);
    const right = picks.slice(8, 16);
    const maxR = Math.max(...picks.map((r) => parseNum(r[2]) ?? 0));
    const renderCol = (rows, startIdx) => rows.map((r, i) => {
      const rk = parseNum(r[2]) ?? 0;
      const w = Math.max(8, Math.round((rk / maxR) * 100));
      const color = startIdx + i < 4 ? "#0f766e" : startIdx + i < 10 ? "#0284c7" : "#475569";
      return `<div class="ft-row">
        <div class="ft-lbl"><span class="ft-name">${esc(r[0])}</span><span class="ft-n">${esc(r[1])} کارنامه${r[3] && r[3] !== "—" ? ` · بازه ${esc(r[3])}` : ""}</span></div>
        <div class="ft-track"><div class="ft-fill" style="width:${w}%;background:${color}"></div></div>
        <span class="ft-val">رتبهٔ ${esc(r[2])}</span>
      </div>`;
    }).join("");
    specs.push({
      slug,
      alt: "نمای طیف رتبهٔ قبولی ۴۹ رشته‌محل روزانهٔ ارشد مهندسی کامپیوتر از رتبه ۱۵ تا ۹۲۷",
      caption: "برشی از جدول کامل ۴۹ رشته‌محل روزانهٔ ارشد کامپیوتر: از هوش مصنوعی شریف (میانهٔ ۱۵) تا دانشگاه‌های سراسری استان‌ها.",
      spec: () => baseHtml({
        badge: "جدول کامل قبولی · ۴۹ رشته‌محل روزانه",
        title: "طیف کامل رتبهٔ قبولی ارشد کامپیوتر: از رتبهٔ ۱۵ تا ۹۲۷",
        subtitle: "نمایی از ۱۶ رشته‌محل شاخص در سرتاسر طیف ۴۹ رشته‌محل روزانه (سهمیهٔ آزاد، ۱۴۰۰–۱۴۰۵)",
        source: "کارنامه‌های واقعی پذیرفته‌شدگان روزانه سهمیهٔ آزاد ارشد مهندسی کامپیوتر",
        bodyHtml: `<div class="p5-grid2">
          <div class="card p5-panel"><div class="p5-head"><h2>رشته‌محل‌های ردهٔ اول (رتبه‌های ۱۵ تا ۲۳۰)</h2></div><div class="ft-list">${renderCol(left, 0)}</div></div>
          <div class="card p5-panel"><div class="p5-head"><h2>رشته‌محل‌های میانی تا استان‌ها (۲۵۰ تا ۹۲۷)</h2></div><div class="ft-list">${renderCol(right, 8)}</div></div>
        </div>`,
        extraCss: `
          .p5-grid2 { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 16px; min-height: 0; }
          .p5-panel { padding: 14px 18px; }
          .p5-head h2 { font-size: 14px; font-weight: 800; color: #0f172a; margin-bottom: 8px; }
          .ft-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 8px; }
          .ft-row { display: flex; align-items: center; gap: 8px; }
          .ft-lbl { width: 205px; flex-shrink: 0; display: flex; flex-direction: column; }
          .ft-name { font-size: 12px; font-weight: 800; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
          .ft-n { font-size: 10px; font-weight: 600; color: #64748b; }
          .ft-track { flex: 1; height: 14px; background: #f1f5f9; border-radius: 5px; overflow: hidden; border: 1px solid #e2e8f0; }
          .ft-fill { height: 100%; border-radius: 4px; }
          .ft-val { width: 72px; flex-shrink: 0; font-size: 12.5px; font-weight: 800; color: #0f172a; text-align: left; }
        `,
      }),
    });
  }

  // K5: rank-300-to-1000-admissions
  {
    const slug = "rank-300-to-1000-admissions";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0];
    const picked = t0.rows.filter((_, i) => i % 3 === 0).slice(0, 11);
    const items = picked.map((r) => {
      const isNight = r[1]?.includes("شبانه") || r[1]?.includes("پردیس");
      return {
        label: r[0],
        value: parseNum(r[4]) ?? 0,
        display: `رتبهٔ ${r[4]}`,
        tag: `${r[1]} · ${r[3]} کارنامه`,
        tagBg: isNight ? "#fef3c7" : "#ccfbf1",
        tagColor: isNight ? "#92400e" : "#115e59",
        color: isNight ? "#d97706" : "#0f766e",
      };
    });
    specs.push({
      slug,
      alt: "نمودار رشته‌محل‌های قبولی با رتبهٔ ۳۰۰ تا ۱۰۰۰ ارشد مهندسی کامپیوتر",
      caption: "برشی از ۳۳ رشته‌محل واقعی قبولی با رتبه‌های ۳۰۰ تا ۱۰۰۰ به تفکیک روزانه و شبانه (سهمیهٔ آزاد).",
      spec: () => {
        const card = hbarCard({
          items,
          maxVal: 1000,
          labelWidth: 235,
          rowGap: 6,
          legend: [
            { color: "#0f766e", label: "دورهٔ روزانه" },
            { color: "#d97706", label: "دورهٔ شبانه / نوبت دوم" },
          ],
        });
        return baseHtml({
          badge: "انتخاب رشته · رتبه‌های ۳۰۰ تا ۱۰۰۰",
          title: "با رتبهٔ ۳۰۰ تا ۱۰۰۰ ارشد کامپیوتر کدام دانشگاه‌ها قبول شدند؟",
          subtitle: "نمونه‌های شاخص از ۳۳ رشته‌محل ثبت‌شده در کارنامه‌های واقعی ۱۴۰۰ تا ۱۴۰۵",
          source: "کارنامه‌های واقعی پذیرفته‌شدگان سهمیهٔ آزاد ارشد مهندسی کامپیوتر",
          bodyHtml: card.bodyHtml,
          extraCss: `${card.extraCss} .hbar-track { height: 17px; } .hbar-val { width: 225px; white-space: nowrap; }`,
        });
      },
    });
  }

  // K6: master-computer-orientations
  {
    const slug = "master-computer-orientations";
    const { tables } = loadArticle(pkgDir, slug);
    const tShare = tables[1];
    const tTop = tables[2];
    const shareItems = tShare.rows.map((r) => ({ name: r[0], val: parseNum(r[1]) ?? 0 }));
    const maxS = Math.max(...shareItems.map((x) => x.val));
    const topRows = tTop.rows.slice(0, 6).map((r) => (
      `<tr><td class="ot-lbl">${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`
    )).join("");
    specs.push({
      slug,
      alt: "نمودار سهم هر گرایش از قبولی‌های ارشد کامپیوتر و مقایسهٔ رتبه در شریف، تهران و امیرکبیر",
      caption: "توزیع سهم ۸ گرایش ارشد مهندسی کامپیوتر از کل قبولی‌ها به همراه مقایسهٔ میانهٔ رتبه در سه دانشگاه برتر.",
      spec: () => baseHtml({
        badge: "راهنمای گرایش‌های ارشد کامپیوتر",
        title: "سهم هر گرایش از قبولی‌ها و سطح رقابت در ۳ دانشگاه برتر",
        subtitle: "هوش مصنوعی (۳۷٪) و نرم‌افزار (۲۴٪) بیش از ۶۰٪ کل قبولی‌های ارشد کامپیوتر را می‌سازند",
        source: "کارنامه‌های واقعی پذیرفته‌شدگان ارشد مهندسی کامپیوتر (۱۴۰۰–۱۴۰۵)",
        bodyHtml: `<div class="p5-grid2">
          <div class="card p5-panel">
            <div class="p5-head"><h2>سهم هر گرایش از کل قبولی‌ها</h2><span class="p5-sub">درصد فراوانی در بانک کارنامه‌های قبولی</span></div>
            <div class="ur-list">${shareItems.map((x, idx) => `<div class="ur-row"><span class="ur-name" style="width:155px">${esc(x.name)}</span><div class="ur-track"><div class="ur-fill" style="width:${Math.max(6, Math.round((x.val / maxS) * 100))}%;background:${idx === 0 ? "#0f766e" : idx < 3 ? "#0284c7" : "#475569"}"></div></div><span class="ur-val">${esc(fa(x.val))}٪</span></div>`).join("")}</div>
          </div>
          <div class="card p5-panel">
            <div class="p5-head"><h2>میانهٔ رتبهٔ قبولی در ۳ دانشگاه اول</h2><span class="p5-sub">مقایسهٔ مستقیم گرایش‌ها (سهمیهٔ آزاد روزانه)</span></div>
            <table class="ot-tbl"><thead><tr><th style="text-align:right">گرایش</th><th>شریف</th><th>تهران</th><th>امیرکبیر</th></tr></thead><tbody>${topRows}</tbody></table>
          </div>
        </div>`,
        extraCss: `
          .p5-grid2 { flex: 1; display: grid; grid-template-columns: 0.98fr 1.02fr; gap: 16px; min-height: 0; }
          .p5-panel { padding: 15px 19px; }
          .p5-head { display: flex; flex-direction: column; gap: 2px; margin-bottom: 10px; }
          .p5-head h2 { font-size: 14.5px; font-weight: 800; color: #0f172a; }
          .p5-sub { font-size: 11.5px; font-weight: 600; color: #64748b; }
          .ur-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 9px; }
          .ur-row { display: flex; align-items: center; gap: 8px; }
          .ur-name { flex-shrink: 0; font-size: 12.5px; font-weight: 800; color: #0f172a; }
          .ur-track { flex: 1; height: 16px; background: #f1f5f9; border-radius: 5px; overflow: hidden; border: 1px solid #e2e8f0; }
          .ur-fill { height: 100%; border-radius: 4px; }
          .ur-val { width: 42px; flex-shrink: 0; font-size: 13px; font-weight: 800; color: #0f172a; text-align: left; }
          .ot-tbl { width: 100%; border-collapse: separate; border-spacing: 0 7px; margin-top: 6px; }
          .ot-tbl th { font-size: 12px; font-weight: 800; color: #0f766e; padding: 4px 6px; text-align: center; }
          .ot-tbl td { background: #f8fafc; padding: 9px 6px; text-align: center; font-size: 12.5px; font-weight: 700; color: #1e293b; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
          .ot-tbl td:first-child { text-align: right; padding-right: 10px; font-weight: 800; color: #0f172a; border-right: 1px solid #e2e8f0; border-radius: 0 8px 8px 0; }
          .ot-tbl td:last-child { border-left: 1px solid #e2e8f0; border-radius: 8px 0 0 8px; }
        `,
      }),
    });
  }

  // K7: night-and-parallel-admissions-report-cards
  {
    const slug = "night-and-parallel-admissions-report-cards";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0]; // دوره | تعداد | میانه رتبه | نیمه وسط | میانگین چهار تخصصی | میانه معدل | ریاضی صفر
    const t2 = tables[2]; // رشته‌محل | روزانه: تعداد | روزانه: میانه رتبه | شبانه: تعداد | شبانه: میانه رتبه | ...
    const cardsHtml = t0.rows.map((r, idx) => {
      const cls = idx === 0 ? "teal" : idx === 1 ? "blue" : "amber";
      return `<div class="np-card ${cls}">
        <div class="np-top"><strong>${esc(r[0])}</strong><span>${esc(r[1])} کارنامه</span></div>
        <div class="np-rank">میانهٔ رتبه: <b>${esc(r[2])}</b> <small>(بازه ${esc(r[3])})</small></div>
        <div class="np-meta"><span>تخصصی: <b>${esc(r[4])}</b></span><span>معدل: <b>${esc(r[5])}</b></span><span>ریاضی≤۰: <b>${esc(r[6])}</b></span></div>
      </div>`;
    }).join("");
    const cmpRows = t2.rows.map((r) => (
      `<tr><td class="ot-lbl">${esc(r[0])}</td><td><span class="p-d">رتبهٔ ${esc(r[2])}</span></td><td><span class="p-n">رتبهٔ ${esc(r[4])}</span></td></tr>`
    )).join("");
    specs.push({
      slug,
      alt: "مقایسهٔ کارنامه، رتبه و درصد قبولی روزانه، شبانه و پردیس خودگردان ارشد کامپیوتر",
      caption: "مقایسهٔ مستقیم میانهٔ رتبه، میانگین تخصصی و معدل در سه دورهٔ روزانه، شبانه و پردیس به همراه ۶ رشته‌محل مشترک.",
      spec: () => baseHtml({
        badge: "مقایسهٔ دوره‌ها · روزانه، شبانه و پردیس",
        title: "تفاوت واقعی کارنامه‌های شبانه و پردیس با دورهٔ روزانه",
        subtitle: "مقایسهٔ شاخص‌های کلیدی سه دوره و اختلاف رتبهٔ قبولی در رشته‌محل‌های هم‌نام",
        source: "کارنامه‌های واقعی پذیرفته‌شدگان سهمیهٔ آزاد ارشد مهندسی کامپیوتر (۱۴۰۰–۱۴۰۵)",
        bodyHtml: `<div class="p5-grid2">
          <div class="card p5-panel">
            <div class="p5-head"><h2>شاخص کلیدی سه دورهٔ پذیرش</h2><span class="p5-sub">میانهٔ رتبه، میانگین ۴ تخصصی و معدل</span></div>
            <div class="np-list">${cardsHtml}</div>
          </div>
          <div class="card p5-panel">
            <div class="p5-head"><h2>مقایسهٔ رشته‌محل‌های مشترک روزانه و شبانه</h2><span class="p5-sub">در همان دانشگاه و گرایش</span></div>
            <table class="ot-tbl"><thead><tr><th style="text-align:right">رشته‌محل</th><th>میانهٔ روزانه</th><th>میانهٔ شبانه</th></tr></thead><tbody>${cmpRows}</tbody></table>
          </div>
        </div>`,
        extraCss: `
          .p5-grid2 { flex: 1; display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 16px; min-height: 0; }
          .p5-panel { padding: 15px 19px; }
          .p5-head { display: flex; flex-direction: column; gap: 2px; margin-bottom: 10px; }
          .p5-head h2 { font-size: 14.5px; font-weight: 800; color: #0f172a; }
          .p5-sub { font-size: 11.5px; font-weight: 600; color: #64748b; }
          .np-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 11px; }
          .np-card { padding: 12px 14px; border-radius: 12px; border: 1px solid #e2e8f0; background: #f8fafc; display: flex; flex-direction: column; gap: 5px; }
          .np-card.teal { background: #f0fdfa; border-color: #99f6e4; }
          .np-card.blue { background: #f0f9ff; border-color: #bae6fd; }
          .np-card.amber { background: #fffbeb; border-color: #fde68a; }
          .np-top { display: flex; justify-content: space-between; align-items: center; }
          .np-top strong { font-size: 14px; font-weight: 800; color: #0f172a; }
          .np-top span { font-size: 11.5px; font-weight: 700; color: #475569; }
          .np-rank { font-size: 13px; font-weight: 700; color: #1e293b; }
          .np-rank b { font-size: 15px; font-weight: 800; color: #0f766e; }
          .np-rank small { color: #64748b; font-size: 11.5px; }
          .np-meta { display: flex; gap: 14px; font-size: 12px; color: #334155; }
          .np-meta b { color: #0f172a; font-weight: 800; }
          .ot-tbl { width: 100%; border-collapse: separate; border-spacing: 0 7px; margin-top: 6px; }
          .ot-tbl th { font-size: 12px; font-weight: 800; color: #475569; padding: 4px 6px; text-align: center; }
          .ot-tbl td { background: #f8fafc; padding: 9px 6px; text-align: center; font-size: 12.5px; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
          .ot-tbl td:first-child { text-align: right; padding-right: 10px; font-weight: 800; color: #0f172a; border-right: 1px solid #e2e8f0; border-radius: 0 8px 8px 0; }
          .ot-tbl td:last-child { border-left: 1px solid #e2e8f0; border-radius: 8px 0 0 8px; }
          .p-d { background: #ccfbf1; color: #115e59; font-weight: 800; padding: 2px 9px; border-radius: 999px; font-size: 12px; }
          .p-n { background: #e0f2fe; color: #075985; font-weight: 800; padding: 2px 9px; border-radius: 999px; font-size: 12px; }
        `,
      }),
    });
  }

  // K8: night-course-admission-ranks
  {
    const slug = "night-course-admission-ranks";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0]; // رشته‌محل | دوره | میانه رتبه روزانه | میانه رتبه دوره دیگر | چند برابر
    const rows = t0.rows.map((r) => ({
      name: `${r[0]} (${r[1]})`,
      day: parseNum(r[2]) ?? 0,
      other: parseNum(r[3]) ?? 0,
      ratio: r[4],
    }));
    const maxR = Math.max(...rows.flatMap((r) => [r.day, r.other]));
    specs.push({
      slug,
      alt: "نمودار مقایسهٔ میانهٔ رتبهٔ قبولی شبانه و پردیس با روزانه در ۷ رشته‌محل ارشد کامپیوتر",
      caption: "اختلاف واقعی رتبهٔ قبولی دورهٔ شبانه و پردیس نسبت به روزانه در ۷ رشته‌محل هم‌نام (از ۱٫۴ تا ۲٫۶ برابر).",
      spec: () => baseHtml({
        badge: "رتبهٔ قبولی شبانه و پردیس · ۸۵۸ کارنامه",
        title: "نسبت رتبهٔ قبولی شبانه و پردیس به دورهٔ روزانه",
        subtitle: "مقایسهٔ مستقیم میانهٔ رتبهٔ قبولی در ۷ رشته‌محل هم‌نام (سهمیهٔ آزاد)",
        source: "۸۵۸ کارنامهٔ واقعی پذیرفته‌شدگان روزانه، شبانه و پردیس (۱۴۰۰–۱۴۰۵)",
        bodyHtml: `<div class="card p5-nc">
          <div class="legend"><span class="leg-item"><i class="leg-dot" style="background:#0f766e"></i>دورهٔ روزانه</span><span class="leg-item"><i class="leg-dot" style="background:#0284c7"></i>شبانه یا پردیس</span></div>
          <div class="nc-list">${rows.map((r) => `<div class="nc-row">
            <span class="nc-lbl">${esc(r.name)}</span>
            <div class="nc-bars">
              <div class="nc-line"><div class="nc-tr"><div class="nc-fl teal" style="width:${Math.max(4, Math.round((r.day / maxR) * 100))}%"></div></div><span>روزانه: ${esc(fa(r.day))}</span></div>
              <div class="nc-line"><div class="nc-tr"><div class="nc-fl blue" style="width:${Math.max(4, Math.round((r.other / maxR) * 100))}%"></div></div><span>دورهٔ دوم: ${esc(fa(r.other))}</span></div>
            </div>
            <span class="nc-ratio">${esc(r.ratio)} برابر</span>
          </div>`).join("")}</div>
        </div>`,
        extraCss: `
          .p5-nc { padding: 16px 22px; }
          .nc-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 10px; }
          .nc-row { display: flex; align-items: center; gap: 12px; }
          .nc-lbl { width: 235px; flex-shrink: 0; font-size: 13px; font-weight: 800; color: #0f172a; }
          .nc-bars { flex: 1; display: flex; flex-direction: column; gap: 4px; }
          .nc-line { display: flex; align-items: center; gap: 8px; }
          .nc-tr { flex: 1; height: 11px; background: #f1f5f9; border-radius: 999px; overflow: hidden; }
          .nc-fl { height: 100%; border-radius: 999px; }
          .nc-fl.teal { background: #0f766e; } .nc-fl.blue { background: #0284c7; }
          .nc-line span { width: 92px; font-size: 11.5px; font-weight: 700; color: #334155; }
          .nc-ratio { width: 84px; text-align: center; font-size: 12px; font-weight: 800; color: #115e59; background: #ccfbf1; padding: 4px 8px; border-radius: 999px; flex-shrink: 0; }
        `,
      }),
    });
  }

  // K9: small-orientations-bioinformatics-algorithms-data-science
  {
    const slug = "small-orientations-bioinformatics-algorithms-data-science";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0];
    const t1 = tables[1];
    const cardsHtml = t0.rows.map((r, idx) => {
      const cls = idx === 0 ? "teal" : idx === 1 ? "blue" : "amber";
      return `<div class="np-card ${cls}">
        <div class="np-top"><strong>${esc(r[0])}</strong><span>${esc(r[1])} کارنامه</span></div>
        <div class="np-rank">میانهٔ رتبه: <b>${esc(r[2])}</b> <small>(نیمهٔ وسط: ${esc(r[3])})</small></div>
        <div class="np-meta"><span>${esc(r[4])}</span></div>
      </div>`;
    }).join("");
    const subjRows = t1.rows.slice(0, 7).map((r) => (
      `<tr><td class="ot-lbl">${esc(shortSubject(r[0]))}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`
    )).join("");
    specs.push({
      slug,
      alt: "مقایسهٔ رتبه و درصد قبولی گرایش‌های بیوانفورماتیک، الگوریتم و محاسبات و علم داده",
      caption: "میانهٔ رتبهٔ قبولی و مقایسهٔ درصد ۶ دسته‌درس در سه گرایش کم‌ظرفیت‌تر ارشد مهندسی کامپیوتر.",
      spec: () => baseHtml({
        badge: "گرایش‌های تخصصی · کد ضریب ۴",
        title: "رتبه و درصد قبولی بیوانفورماتیک، الگوریتم و علم داده",
        subtitle: "تفاوت شدید سطح رقابت سه گرایش از رتبهٔ ۶۶ (بیوانفورماتیک شریف) تا ۵۱۴ (علم داده)",
        source: "کارنامه‌های واقعی پذیرفته‌شدگان روزانه سهمیهٔ آزاد (۱۴۰۰–۱۴۰۵)",
        bodyHtml: `<div class="p5-grid2">
          <div class="card p5-panel">
            <div class="p5-head"><h2>میانهٔ رتبه و دانشگاه‌های اصلی هر گرایش</h2></div>
            <div class="np-list">${cardsHtml}</div>
          </div>
          <div class="card p5-panel">
            <div class="p5-head"><h2>میانهٔ درصد دروس پذیرفته‌شدگان</h2></div>
            <table class="ot-tbl"><thead><tr><th style="text-align:right">درس</th><th>بیوانفورماتیک</th><th>الگوریتم</th><th>علم داده</th></tr></thead><tbody>${subjRows}</tbody></table>
          </div>
        </div>`,
        extraCss: `
          .p5-grid2 { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 16px; min-height: 0; }
          .p5-panel { padding: 15px 19px; }
          .p5-head h2 { font-size: 14.5px; font-weight: 800; color: #0f172a; margin-bottom: 10px; }
          .np-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 11px; }
          .np-card { padding: 12px 14px; border-radius: 12px; border: 1px solid #e2e8f0; display: flex; flex-direction: column; gap: 5px; }
          .np-card.teal { background: #f0fdfa; border-color: #99f6e4; }
          .np-card.blue { background: #f0f9ff; border-color: #bae6fd; }
          .np-card.amber { background: #fffbeb; border-color: #fde68a; }
          .np-top { display: flex; justify-content: space-between; }
          .np-top strong { font-size: 14px; font-weight: 800; color: #0f172a; }
          .np-top span { font-size: 11.5px; font-weight: 700; color: #475569; }
          .np-rank { font-size: 13px; font-weight: 700; color: #1e293b; }
          .np-rank b { font-size: 15px; font-weight: 800; color: #0f766e; }
          .np-rank small { color: #64748b; font-size: 11.5px; }
          .np-meta { font-size: 11.5px; color: #334155; font-weight: 600; }
          .ot-tbl { width: 100%; border-collapse: separate; border-spacing: 0 6px; }
          .ot-tbl th { font-size: 11.5px; font-weight: 800; color: #0f766e; padding: 4px; text-align: center; }
          .ot-tbl td { background: #f8fafc; padding: 8px 5px; text-align: center; font-size: 12.5px; font-weight: 700; color: #1e293b; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
          .ot-tbl td:first-child { text-align: right; padding-right: 9px; font-weight: 800; color: #0f172a; border-right: 1px solid #e2e8f0; border-radius: 0 8px 8px 0; }
          .ot-tbl td:last-child { border-left: 1px solid #e2e8f0; border-radius: 8px 0 0 8px; }
        `,
      }),
    });
  }

  // =========================================================================
  // CLUSTER L: 15 1406-Weight, Report-Card Profile, Skip/Strongest, Net-Tests & Taraz
  // =========================================================================

  // L1: admitted-averages-under-1406-weights
  {
    const slug = "admitted-averages-under-1406-weights";
    const { tables } = loadArticle(pkgDir, slug);
    const rows = tables[0].rows.slice(0, 10).map((r) => ({
      name: r[0],
      oldV: parseNum(r[2]) ?? 0,
      newV: parseNum(r[3]) ?? 0,
      diff: r[4],
    }));
    const maxV = Math.max(45, ...rows.map((r) => r.oldV));
    specs.push({
      slug,
      alt: "مقایسهٔ میانگین وزنی پذیرفته‌شدگان ۱۰ دانشگاه برتر با وزن‌های قدیم در برابر ضرایب ۱۴۰۶",
      caption: "بازمحاسبهٔ میانگین وزنی کارنامه‌های قبولی ۱۰ دانشگاه برتر با ساختار ضرایب ۱۴۰۶ (زبان ۱، ریاضی ۲، تخصصی ۴).",
      spec: () => baseHtml({
        badge: "شبیه‌سازی ضرایب ۱۴۰۶ · ۱۴ دانشگاه",
        title: "میانگین وزنی پذیرفته‌شدگان دانشگاه‌ها زیر ضرایب ۱۴۰۶",
        subtitle: "مقایسهٔ میانگین وزنی با ساختار قدیم (جمع ۱۵) در برابر ساختار ۱۴۰۶ (جمع ۷)",
        source: "بازمحاسبهٔ کارنامه‌های واقعی پذیرفته‌شدگان روزانه سهمیهٔ آزاد (۱۴۰۳–۱۴۰۵)",
        bodyHtml: `<div class="card p5-nc">
          <div class="legend"><span class="leg-item"><i class="leg-dot" style="background:#64748b"></i>وزن‌های قدیم (۱۴۰۰–۱۴۰۵)</span><span class="leg-item"><i class="leg-dot" style="background:#0f766e"></i>وزن‌های ۱۴۰۶ (زبان ۱ · ریاضی ۲ · تخصصی ۴)</span></div>
          <div class="nc-list">${rows.map((r) => `<div class="nc-row">
            <span class="nc-lbl">${esc(r.name)}</span>
            <div class="nc-bars">
              <div class="nc-line"><div class="nc-tr"><div class="nc-fl slate" style="width:${Math.round((r.oldV / maxV) * 100)}%"></div></div><span>قدیم: ${esc(fa(r.oldV))}٪</span></div>
              <div class="nc-line"><div class="nc-tr"><div class="nc-fl teal" style="width:${Math.round((r.newV / maxV) * 100)}%"></div></div><span>۱۴۰۶: ${esc(fa(r.newV))}٪</span></div>
            </div>
            <span class="nc-diff">${esc(r.diff)}</span>
          </div>`).join("")}</div>
        </div>`,
        extraCss: `
          .p5-nc { padding: 14px 22px; }
          .nc-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
          .nc-row { display: flex; align-items: center; gap: 12px; }
          .nc-lbl { width: 170px; flex-shrink: 0; font-size: 12.5px; font-weight: 800; color: #0f172a; }
          .nc-bars { flex: 1; display: flex; flex-direction: column; gap: 3px; }
          .nc-line { display: flex; align-items: center; gap: 8px; }
          .nc-tr { flex: 1; height: 9px; background: #f1f5f9; border-radius: 999px; overflow: hidden; }
          .nc-fl { height: 100%; border-radius: 999px; }
          .nc-fl.slate { background: #64748b; } .nc-fl.teal { background: #0f766e; }
          .nc-line span { width: 82px; font-size: 11px; font-weight: 700; color: #334155; }
          .nc-diff { width: 58px; text-align: center; font-size: 12px; font-weight: 800; color: #991b1b; background: #fee2e2; padding: 3px 6px; border-radius: 999px; flex-shrink: 0; }
        `,
      }),
    });
  }

  // L2: who-wins-under-1406-weights
  {
    const slug = "who-wins-under-1406-weights";
    const { tables } = loadArticle(pkgDir, slug);
    const t2 = tables[2]; // سال و گروه | تعداد | زبان | ریاضی | تخصصی
    const t1 = tables[1];
    const rows = t2.rows.map((r) => ({
      label: r[0],
      sub: `${r[1]} کارنامه`,
      cells: [
        { val: parseNum(r[2]) ?? 0 },
        { val: parseNum(r[3]) ?? 0 },
        { val: parseNum(r[4]) ?? 0 },
      ],
    }));
    const chips = t1.rows.map((r) => `سال ${r[0]}: ${r[3]} در ۱۰٪ برتر می‌مانند · همبستگی ترتیب ${r[6]}`);
    specs.push({
      slug,
      alt: "مقایسهٔ درصد زبان، ریاضی و تخصصی کسانی که با ضرایب ۱۴۰۶ وارد یا خارج از ۱۰ درصد برتر می‌شوند",
      caption: "بررسی دقیق برندگان و بازندگان تغییر ضرایب ۱۴۰۶ در شبیه‌سازی کارنامه‌های ۱۴۰۳ و ۱۴۰۴.",
      spec: () => baseHtml({
        badge: "شبیه‌سازی ضرایب ۱۴۰۶ · ۱۰٪ برتر",
        title: "با ضرایب ۱۴۰۶ چه کسانی وارد یا خارج از ۱۰٪ برتر می‌شوند؟",
        subtitle: "مقایسهٔ درصد زبان، ریاضی و تخصصی سه گروه: واردشوندگان، خارج‌شوندگان و ماندگاران",
        source: "شبیه‌سازی ۸۰۳ کارنامهٔ واقعی کنکور ارشد مهندسی کامپیوتر ۱۴۰۳ و ۱۴۰۴",
        ...matrixCard({
          title: "الگوی درصدهای برندگان و بازندگان در تغییر ضرایب ۱۴۰۶",
          sub: "سهم ریاضی و زبان در ۱۴۰۶ دو برابر شده است؛ کسانی که هر دو را صفر زدند بیشترین افت را داشتند",
          headers: ["سال و وضعیت در ۱۰٪ برتر", "میانهٔ زبان", "میانهٔ ریاضی", "میانهٔ تخصصی"],
          rows,
          cellUnit: "٪",
          colorFn: (c) => (c.val >= 50 ? "background:#0f766e;color:#fff" : c.val >= 25 ? "background:#0284c7;color:#fff" : c.val > 0 ? "background:#e0f2fe;color:#075985" : "background:#fee2e2;color:#991b1b"),
          footerChips: chips,
          fa,
          esc,
        }),
      }),
    });
  }

  // L3: value-of-a-test-1406
  {
    const slug = "value-of-a-test-1406";
    const { tables } = loadArticle(pkgDir, slug);
    const rows = tables[0].rows.map((r) => ({
      name: r[0],
      qCount: r[1],
      oldV: parseNum(r[2]) ?? 0,
      newV: parseNum(r[3]) ?? 0,
      mult: r[4],
    }));
    const maxV = 1.6;
    specs.push({
      slug,
      alt: "نمودار مقایسهٔ ارزش هر یک تست زبان، ریاضی و تخصصی قبل از ۱۴۰۶ در برابر کنکور ۱۴۰۶",
      caption: "مقایسهٔ اثر هر یک تست درست در میانگین وزنی پیش و پس از تغییر ضرایب ۱۴۰۶ (رشد ۲٫۱ برابری زبان و ریاضی).",
      spec: () => baseHtml({
        badge: "ارزش ریاضی هر تست در ۱۴۰۶",
        title: "ارزش هر تست زبان، ریاضی و تخصصی قبل و بعد از ۱۴۰۶",
        subtitle: "در ۱۴۰۶ هر تست ریاضی ۱٫۴۳ واحد و هر تست تخصصی ۰٫۸۲ واحد به میانگین وزنی اضافه می‌کند",
        source: "محاسبهٔ مستقیم از ضرایب رسمی دفترچهٔ کنکور ارشد مهندسی کامپیوتر ۱۴۰۶",
        bodyHtml: `<div class="card p5-vt">
          <div class="legend"><span class="leg-item"><i class="leg-dot" style="background:#64748b"></i>قبل از ۱۴۰۶ (واحد میانگین وزنی)</span><span class="leg-item"><i class="leg-dot" style="background:#0f766e"></i>کنکور ۱۴۰۶ (ضرایب ۱، ۲ و ۴)</span></div>
          <div class="vt-grid">${rows.map((r, idx) => {
            const up = r.newV > r.oldV;
            return `<div class="vt-card ${up ? "up" : "dn"}">
              <div class="vt-head"><h3>${esc(r.name)}</h3><span class="vt-q">${esc(r.qCount)} تست</span></div>
              <div class="vt-bars">
                <div class="vt-row"><span>قبل از ۱۴۰۶</span><div class="vt-tr"><div class="vt-fl slate" style="width:${Math.round((r.oldV / maxV) * 100)}%"></div></div><b>${esc(fa(r.oldV))}</b></div>
                <div class="vt-row"><span>در ۱۴۰۶</span><div class="vt-tr"><div class="vt-fl ${up ? "teal" : "rose"}" style="width:${Math.round((r.newV / maxV) * 100)}%"></div></div><b>${esc(fa(r.newV))}</b></div>
              </div>
              <div class="vt-mult">${up ? "▲" : "▼"} ${esc(r.mult)} برابر نسبت به ساختار قدیم</div>
            </div>`;
          }).join("")}</div>
        </div>`,
        extraCss: `
          .p5-vt { padding: 18px 24px; justify-content: space-between; }
          .vt-grid { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; align-items: stretch; }
          .vt-card { border-radius: 16px; border: 1.5px solid #e2e8f0; background: #f8fafc; padding: 18px; display: flex; flex-direction: column; justify-content: space-between; gap: 14px; }
          .vt-card.up { background: #f0fdfa; border-color: #99f6e4; }
          .vt-card.dn { background: #fff1f2; border-color: #fecdd3; }
          .vt-head { display: flex; justify-content: space-between; align-items: center; }
          .vt-head h3 { font-size: 15px; font-weight: 800; color: #0f172a; }
          .vt-q { font-size: 12px; font-weight: 700; background: #ffffff; border: 1px solid #cbd5e1; padding: 2px 9px; border-radius: 999px; color: #334155; }
          .vt-bars { display: flex; flex-direction: column; gap: 12px; }
          .vt-row { display: flex; flex-direction: column; gap: 4px; }
          .vt-row span { font-size: 12px; font-weight: 700; color: #475569; }
          .vt-row b { font-size: 17px; font-weight: 800; color: #0f172a; }
          .vt-tr { height: 16px; background: #e2e8f0; border-radius: 999px; overflow: hidden; }
          .vt-fl { height: 100%; border-radius: 999px; }
          .vt-fl.slate { background: #64748b; } .vt-fl.teal { background: #0f766e; } .vt-fl.rose { background: #e11d48; }
          .vt-mult { font-size: 14px; font-weight: 800; text-align: center; padding: 8px; border-radius: 10px; background: #ffffff; border: 1px solid #cbd5e1; color: #0f172a; }
        `,
      }),
    });
  }

  // L4: questions-and-coefficients
  {
    const slug = "questions-and-coefficients";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0];
    const t1 = tables[1];
    const pkgCards = t0.rows.map((r, idx) => {
      const share = idx === 0 ? "۱۴٪" : idx === 1 ? "۲۹٪" : "۵۷٪";
      const cls = idx === 2 ? "teal" : idx === 1 ? "blue" : "slate";
      return `<div class="qc-card ${cls}">
        <div class="qc-top"><strong>بستهٔ ${esc(r[0])}</strong><span class="qc-c">ضریب ${esc(r[3])} · سهم ${share}</span></div>
        <p><b>۱۲۷۷:</b> ${esc(r[1])}</p>
        <p><b>۱۲۷۶:</b> ${esc(r[2])}</p>
      </div>`;
    }).join("");
    const yrHeaders = (t1.headers || t1.columns).slice(1).map(shortSubject);
    const lastYr = t1.rows[t1.rows.length - 1];
    specs.push({
      slug,
      alt: "نمودار ۳ بستهٔ درسی، ضرایب ۱۴۰۶ و تعداد سؤالات هر بخش در کنکور ارشد کامپیوتر و IT",
      caption: "ساختار ۳ بستهٔ رسمی کنکور ۱۴۰۶ (زبان ۱، ریاضی ۲، تخصصی ۴) برای مجموعه‌های ۱۲۷۷ و ۱۲۷۶ و تعداد تست‌های سال‌های اخیر.",
      spec: () => baseHtml({
        badge: "سرفصل و ضرایب ۱۴۰۶ · ۱۲۷۷ و ۱۲۷۶",
        title: "سه بستهٔ امتحانی، ضرایب ۱۴۰۶ و تعداد سؤالات هر درس",
        subtitle: "جمع ضرایب در ۱۴۰۶ برابر ۷ است: زبان ۱۴٪، ریاضیات ۲۹٪ و بستهٔ تخصصی ۵۷٪",
        source: "دفترچه و اطلاعیهٔ رسمی سازمان سنجش برای کنکور کارشناسی ارشد ۱۴۰۶",
        bodyHtml: `<div class="card p5-qc">
          <div class="qc-grid">${pkgCards}</div>
          <div class="qc-bar">
            <span class="qc-bar-lbl">تعداد تست آخرین دفترچه (${esc(lastYr[0])}):</span>
            ${yrHeaders.map((h, i) => `<span class="qc-pill">${esc(h)}: <b>${esc(lastYr[i + 1])}</b></span>`).join("")}
          </div>
        </div>`,
        extraCss: `
          .p5-qc { padding: 16px 20px; justify-content: space-between; }
          .qc-grid { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 11px; }
          .qc-card { padding: 12px 16px; border-radius: 12px; border: 1.5px solid #e2e8f0; background: #f8fafc; display: flex; flex-direction: column; gap: 4px; }
          .qc-card.teal { background: #f0fdfa; border-color: #99f6e4; }
          .qc-card.blue { background: #f0f9ff; border-color: #bae6fd; }
          .qc-top { display: flex; justify-content: space-between; align-items: center; }
          .qc-top strong { font-size: 14.5px; font-weight: 800; color: #0f172a; }
          .qc-c { font-size: 12px; font-weight: 800; background: #0f766e; color: #fff; padding: 3px 10px; border-radius: 999px; }
          .qc-card.blue .qc-c { background: #0284c7; } .qc-card.slate .qc-c { background: #475569; }
          .qc-card p { font-size: 12px; font-weight: 600; color: #334155; line-height: 1.45; }
          .qc-card p b { color: #0f172a; font-weight: 800; }
          .qc-bar { display: flex; gap: 7px; flex-wrap: wrap; align-items: center; padding-top: 8px; border-top: 1px dashed #cbd5e1; }
          .qc-bar-lbl { font-size: 12px; font-weight: 800; color: #475569; }
          .qc-pill { font-size: 11.5px; font-weight: 600; background: #f1f5f9; border: 1px solid #cbd5e1; padding: 3px 9px; border-radius: 999px; color: #1e293b; }
          .qc-pill b { color: #0f766e; font-weight: 800; }
        `,
      }),
    });
  }

  // L5 & L6: top-100-report-card-types & rank-101-to-1000-report-card-types
  for (const cfg of [
    { slug: "top-100-report-card-types", band: "زیر ۱۰۰" },
    { slug: "rank-101-to-1000-report-card-types", band: "۱۰۱ تا ۱۰۰۰" },
  ]) {
    const { tables } = loadArticle(pkgDir, cfg.slug);
    const t0 = tables[0];
    const t1 = tables[1];
    const rows = t0.rows.map((r, idx) => ({
      label: r[0],
      sub: `${r[1]} کارنامه (${r[2]})`,
      cells: [
        { display: `رتبهٔ ${r[3]}`, val: 1 },
        { display: r[4], val: parseNum(r[4]) ?? 0 },
        { display: r[5], val: parseNum(r[5]) ?? 0 },
        { display: r[6], val: parseNum(r[6]) ?? 0 },
        { display: t1.rows[idx]?.[1] ?? "—", val: -1 },
        { display: t1.rows[idx]?.[2] ?? "—", val: -2 },
      ],
    }));
    specs.push({
      slug: cfg.slug,
      alt: `نمودار چهار الگوی کارنامه در رتبه‌های ${cfg.band} ارشد کامپیوتر و تغییر سهم در ۱۴۰۴–۱۴۰۵`,
      caption: `مقایسهٔ ۴ نوع کارنامه در رتبه‌های ${cfg.band} (سهم، میانهٔ رتبه، تخصصی، ریاضی و زبان) و تغییر سهم آن‌ها در ۱۴۰۴ و ۱۴۰۵.`,
      spec: () => baseHtml({
        badge: `الگوهای کارنامه · رتبه‌های ${cfg.band}`,
        title: `چهار نوع کارنامه در رتبه‌های ${cfg.band} ارشد کامپیوتر`,
        subtitle: "مقایسهٔ درصد دروس هر الگو و جهش سهم کارنامه‌های «ریاضی و زبان قوی» در ۱۴۰۴ و ۱۴۰۵",
        source: "کارنامه‌های واقعی کنکور کارشناسی ارشد مهندسی کامپیوتر (۱۴۰۰–۱۴۰۵)",
        ...matrixCard({
          title: `مشخصات ۴ تیپ کارنامه در رتبه‌های ${cfg.band}`,
          sub: "مقایسهٔ دورهٔ ۱۴۰۰–۱۴۰۳ در برابر دو سال اخیر ۱۴۰۴ و ۱۴۰۵",
          headers: ["نوع کارنامه", "میانهٔ رتبه", "تخصصی", "ریاضی", "زبان", "۱۴۰۰ تا ۱۴۰۳", "۱۴۰۴ و ۱۴۰۵"],
          rows,
          colorFn: (c, ci) => {
            if (ci === 0) return "background:#f1f5f9;color:#0f172a";
            if (ci >= 4) return ci === 5 ? "background:#ccfbf1;color:#115e59" : "background:#e0f2fe;color:#075985";
            return c.val >= 40 ? "background:#0f766e;color:#fff" : c.val >= 20 ? "background:#0284c7;color:#fff" : "background:#f1f5f9;color:#475569";
          },
          fa,
          esc,
        }),
      }),
    });
  }

  // L7: top-rank-percentages
  {
    const slug = "top-rank-percentages";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0];
    const t1 = tables[1];
    const bHtml = t0.rows.map((r, idx) => {
      const med = parseNum(r[2]) ?? 0;
      return `<div class="ur-row">
        <div class="ur-lbl" style="width:125px"><span class="ur-name">${esc(r[0])}</span><span class="ur-sub">${esc(r[1])} کارنامه</span></div>
        <div class="ur-track"><div class="ur-fill" style="width:${Math.max(8, Math.round((med / 65) * 100))}%;background:${idx < 2 ? "#0f766e" : idx < 4 ? "#0284c7" : "#64748b"}"></div></div>
        <span class="ur-val" style="width:115px">${esc(r[2])} <small style="color:#64748b;font-weight:600">(${esc(r[3])})</small></span>
      </div>`;
    }).join("");
    const wsHtml = t1.rows.map((r) => (
      `<tr><td class="ot-lbl">${esc(shortSubject(r[0]))}</td><td><span class="p-w">${esc(r[1])} نفر</span></td><td><span class="p-s">${esc(r[2])} نفر</span></td></tr>`
    )).join("");
    specs.push({
      slug,
      alt: "نمودار میانهٔ میانگین تخصصی در ۶ بازهٔ رتبه و قوی‌ترین و ضعیف‌ترین درس رتبه‌های زیر ۱۰۰",
      caption: "تحلیل ۱٬۵۱۷ کارنامهٔ واقعی: میانگین درصد تخصصی هر بازهٔ رتبه و فراوانی قوی‌ترین/ضعیف‌ترین درس رتبه‌های برتر.",
      spec: () => baseHtml({
        badge: "تحلیل ۱٬۵۱۷ کارنامهٔ واقعی",
        title: "درصد تخصصی هر بازهٔ رتبه و نقطهٔ قوت رتبه‌های زیر ۱۰۰",
        subtitle: "از ۵۸٫۶٪ برای رتبه‌های تک‌رقمی تا ۱۰٪ برای بالای ۱۰۰۰، به همراه درس‌های قوی و ضعیف برترها",
        source: "۱٬۵۱۷ کارنامهٔ واقعی کنکور کارشناسی ارشد مهندسی کامپیوتر (۱۴۰۰–۱۴۰۵)",
        bodyHtml: `<div class="p5-grid2">
          <div class="card p5-panel">
            <div class="p5-head"><h2>میانهٔ میانگین تخصصی بر حسب بازهٔ رتبه</h2><span class="p5-sub">عدد داخل پرانتز = نیمهٔ وسط (چارک ۱ تا ۳)</span></div>
            <div class="ur-list">${bHtml}</div>
          </div>
          <div class="card p5-panel">
            <div class="p5-head"><h2>قوی‌ترین و ضعیف‌ترین درس رتبه‌های زیر ۱۰۰</h2><span class="p5-sub">تعداد کارنامه‌هایی که این درس بدترین یا بهترینشان بود</span></div>
            <table class="ot-tbl"><thead><tr><th style="text-align:right">دسته‌درس</th><th>ضعیف‌ترین درس</th><th>قوی‌ترین درس</th></tr></thead><tbody>${wsHtml}</tbody></table>
          </div>
        </div>`,
        extraCss: `
          .p5-grid2 { flex: 1; display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 16px; min-height: 0; }
          .p5-panel { padding: 15px 19px; }
          .p5-head { display: flex; flex-direction: column; gap: 2px; margin-bottom: 10px; }
          .p5-head h2 { font-size: 14.5px; font-weight: 800; color: #0f172a; }
          .p5-sub { font-size: 11.5px; font-weight: 600; color: #64748b; }
          .ur-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 13px; }
          .ur-row { display: flex; align-items: center; gap: 8px; }
          .ur-lbl { flex-shrink: 0; display: flex; flex-direction: column; }
          .ur-name { font-size: 13px; font-weight: 800; color: #0f172a; }
          .ur-sub { font-size: 10.5px; font-weight: 600; color: #64748b; }
          .ur-track { flex: 1; height: 18px; background: #f1f5f9; border-radius: 6px; overflow: hidden; border: 1px solid #e2e8f0; }
          .ur-fill { height: 100%; border-radius: 5px; }
          .ur-val { flex-shrink: 0; font-size: 12.5px; font-weight: 800; color: #0f172a; text-align: left; }
          .ot-tbl { width: 100%; border-collapse: separate; border-spacing: 0 7px; margin-top: 6px; }
          .ot-tbl th { font-size: 11.5px; font-weight: 800; color: #475569; padding: 4px; text-align: center; }
          .ot-tbl td { background: #f8fafc; padding: 9px 6px; text-align: center; font-size: 12.5px; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
          .ot-tbl td:first-child { text-align: right; padding-right: 9px; font-weight: 800; color: #0f172a; border-right: 1px solid #e2e8f0; border-radius: 0 8px 8px 0; }
          .ot-tbl td:last-child { border-left: 1px solid #e2e8f0; border-radius: 8px 0 0 8px; }
          .p-w { background: #fee2e2; color: #991b1b; font-weight: 800; padding: 2px 9px; border-radius: 999px; font-size: 12px; }
          .p-s { background: #ccfbf1; color: #115e59; font-weight: 800; padding: 2px 9px; border-radius: 999px; font-size: 12px; }
        `,
      }),
    });
  }

  // L8: net-tests-per-rank
  {
    const slug = "net-tests-per-rank";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0];
    const t1 = tables[1];
    const headers = ["بازهٔ رتبه", ...(t0.headers || t0.columns).slice(2), "کل تست خالص"];
    const rows = t0.rows.map((r, idx) => ({
      label: r[0],
      sub: `${r[1]} کارنامه`,
      cells: [
        ...r.slice(2).map((c) => ({ val: parseNum(c) ?? 0, display: c })),
        { val: parseNum(t1.rows[idx]?.[1]) ?? 0, display: `${t1.rows[idx]?.[1] ?? "—"} از ۱۱۵` },
      ],
    }));
    specs.push({
      slug,
      alt: "جدول تصویری تعداد تست خالص لازم در هر درس برای رتبه‌های ۳۰، ۱۰۰، ۳۰۰ و ۱۰۰۰",
      caption: "تبدیل درصدهای کارنامه‌های واقعی به تعداد تست خالص در هر ۶ دسته‌درس و کل دفترچهٔ ۱۱۵ سؤالی.",
      spec: () => baseHtml({
        badge: "تست خالص برای هر رتبه · از ۱۱۵ سؤال",
        title: "برای رتبهٔ ۳۰، ۱۰۰، ۳۰۰ و ۱۰۰۰ چند تست خالص لازم است؟",
        subtitle: "میانهٔ تعداد تست خالص (با کسر نمرهٔ منفی) در هر بخش دفترچهٔ مهندسی کامپیوتر",
        source: "کارنامه‌های واقعی کنکور کارشناسی ارشد مهندسی کامپیوتر (۱۴۰۳–۱۴۰۵)",
        ...matrixCard({
          title: "تعداد تست خالص میانه در هر دسته‌درس به تفکیک بازهٔ رتبه",
          sub: "هر ۳ پاسخ غلط معادل ۱ پاسخ درست از تست خالص کم می‌کند",
          headers,
          rows,
          colorFn: (c, ci) => {
            if (ci === 6) return "background:#0f766e;color:#fff";
            return c.val >= 9 ? "background:#0284c7;color:#fff" : c.val >= 4 ? "background:#bae6fd;color:#0c4a6e" : "background:#f1f5f9;color:#475569";
          },
          fa,
          esc,
        }),
      }),
    });
  }

  // L9: quota-5-percent-report-cards-by-rank
  {
    const slug = "quota-5-percent-report-cards-by-rank";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0];
    const headers = ["رتبهٔ داخل سهمیه ۵٪", "زبان", "ریاضی", "نظریه و سیگنال", "داده، الگوریتم و هوش", "منطقی و معماری", "سیستم، شبکه و پایگاه", "میانگین تخصصی"];
    const rows = t0.rows.map((r) => ({
      label: r[0],
      sub: `${r[1]} کارنامه · معدل ${r[9]}`,
      cells: r.slice(2, 9).map((c) => ({ val: parseNum(c) ?? 0, display: c })),
    }));
    specs.push({
      slug,
      alt: "جدول تصویری درصد دروس کارنامه‌های سهمیه ۵ درصد برای رتبه‌های ۱۰، ۳۰، ۱۰۰ و ۳۰۰",
      caption: "میانهٔ درصد هر ۶ دسته‌درس، میانگین ۴ تخصصی و معدل در ۵ بازهٔ رتبهٔ داخل سهمیهٔ ۵٪ ایثارگران.",
      spec: () => baseHtml({
        badge: "کارنامه‌های سهمیهٔ ۵٪ · ۵ بازهٔ رتبه",
        title: "درصد دروس کارنامه‌های سهمیهٔ ۵٪ برای رتبه‌های ۱۰ تا ۱۰۰۰",
        subtitle: "میانهٔ درصد هر بخش و میانگین چهار دسته‌درس تخصصی بر حسب رتبهٔ داخل سهمیهٔ ۵٪",
        source: "کارنامه‌های واقعی سهمیهٔ ۵٪ کنکور کارشناسی ارشد مهندسی کامپیوتر (۱۴۰۰–۱۴۰۵)",
        ...matrixCard({
          title: "میانهٔ درصد دروس به تفکیک رتبهٔ داخل سهمیهٔ ۵٪",
          sub: "معدل میانهٔ هر بازه زیر عنوان ردیف آمده است",
          headers,
          rows,
          colorFn: (c, ci) => {
            if (ci === 6) return "background:#0f766e;color:#fff";
            return c.val >= 40 ? "background:#0284c7;color:#fff" : c.val >= 20 ? "background:#bae6fd;color:#0c4a6e" : "background:#f1f5f9;color:#475569";
          },
          fa,
          esc,
        }),
      }),
    });
  }

  // L10: rank-from-percentages
  {
    const slug = "rank-from-percentages";
    const { tables } = loadArticle(pkgDir, slug);
    const t1 = tables[1];
    const t2 = tables[2];
    const headers = (t1.headers || t1.columns);
    const rows = t1.rows.map((r) => ({
      label: r[0],
      cells: r.slice(1).map((c) => ({ val: parseNum(c) ?? 9999, display: c })),
    }));
    const chips = t2.rows.slice(0, 2).map((r) => `${r[0]}: معدل ≥۱۸٫۵ ← رتبهٔ ${r[1]} در برابر معدل <۱۷٫۵ ← رتبهٔ ${r[2]}`);
    specs.push({
      slug,
      alt: "جدول تبدیل میانگین وزنی به رتبه در کنکورهای ۱۴۰۰ تا ۱۴۰۴ ارشد کامپیوتر",
      caption: "تبدیل هر بازهٔ میانگین وزنی به میانهٔ رتبه در پنج سال ۱۴۰۰ تا ۱۴۰۴ به همراه اثر نمرهٔ معدل.",
      spec: () => baseHtml({
        badge: "تبدیل میانگین وزنی به رتبه · ۵ سال",
        title: "با هر میانگین وزنی در ۱۴۰۰ تا ۱۴۰۴ چه رتبه‌ای می‌آمد؟",
        subtitle: "نشان‌دهندهٔ اختلاف سطح دشواری سال‌ها: یک درصد ثابت در ۱۴۰۱ و ۱۴۰۴ رتبه‌های کاملاً متفاوتی داده است",
        source: "کارنامه‌های واقعی سهمیهٔ آزاد کنکور کارشناسی ارشد مهندسی کامپیوتر (۱۴۰۰–۱۴۰۴)",
        ...matrixCard({
          title: "میانهٔ رتبه در هر بازهٔ میانگین وزنی (سهمیهٔ آزاد)",
          sub: "سبز پررنگ = زیر ۱۰۰ · آبی = ۱۰۰ تا ۳۰۰",
          headers,
          rows,
          colorFn: (c) => (c.val <= 100 ? "background:#0f766e;color:#fff" : c.val <= 300 ? "background:#0284c7;color:#fff" : c.val <= 700 ? "background:#e0f2fe;color:#075985" : "background:#f1f5f9;color:#475569"),
          footerChips: chips,
          fa,
          esc,
        }),
      }),
    });
  }

  // L11: taraz-and-rank-1403
  {
    const slug = "taraz-and-rank-1403";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0];
    const t1 = tables[1];
    const r0Html = t0.rows.map((r) => (
      `<tr><td class="ot-lbl">رتبهٔ ${esc(r[0])}</td><td>${esc(r[1])}</td><td><b>${esc(r[2])}</b></td><td>${esc(r[3])}</td><td>${esc(r[4])}</td></tr>`
    )).join("");
    const r1Html = t1.rows.slice(0, 7).map((r) => (
      `<tr><td class="ot-lbl">${esc(r[0])}</td><td><span class="p-d">${esc(r[1])}</span></td><td>${esc(r[2])}</td><td><span class="p-n">${esc(r[3])}</span></td></tr>`
    )).join("");
    specs.push({
      slug,
      alt: "نمودار تبدیل تراز و رتبه در چهار کد ضریب و مقایسه سهمیه آزاد با ۵ درصد در کنکور ۱۴۰۳",
      caption: "رابطهٔ نمرهٔ کل (تراز) با رتبه در هر چهار کد ضریب ارشد مهندسی کامپیوتر ۱۴۰۳ برای سهمیهٔ آزاد و ۵٪.",
      spec: () => baseHtml({
        badge: "تراز و رتبه · کارنامه‌های ۱۴۰۳",
        title: "هر تراز در کنکور ارشد کامپیوتر ۱۴۰۳ چه رتبه‌ای می‌داد؟",
        subtitle: "مقایسهٔ تراز لازم در ۴ کد ضریب (راست) و تبدیل تراز به رتبهٔ آزاد و ۵٪ (چپ)",
        source: "کارنامه‌های واقعی کنکور کارشناسی ارشد مهندسی کامپیوتر ۱۴۰۳",
        bodyHtml: `<div class="p5-grid2">
          <div class="card p5-panel">
            <div class="p5-head"><h2>تراز لازم برای هر رتبه در ۴ کد ضریب (آزاد)</h2></div>
            <table class="ot-tbl"><thead><tr><th style="text-align:right">رتبه</th><th>کد ۱</th><th>کد ۲ هوش</th><th>کد ۳</th><th>کد ۴</th></tr></thead><tbody>${r0Html}</tbody></table>
          </div>
          <div class="card p5-panel">
            <div class="p5-head"><h2>رتبهٔ متناظر هر تراز (آزاد در برابر ۵٪)</h2></div>
            <table class="ot-tbl"><thead><tr><th style="text-align:right">تراز</th><th>آزاد هوش</th><th>آزاد نرم</th><th>۵٪ هوش</th></tr></thead><tbody>${r1Html}</tbody></table>
          </div>
        </div>`,
        extraCss: `
          .p5-grid2 { flex: 1; display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 16px; min-height: 0; }
          .p5-panel { padding: 15px 19px; }
          .p5-head h2 { font-size: 14px; font-weight: 800; color: #0f172a; margin-bottom: 10px; }
          .ot-tbl { width: 100%; border-collapse: separate; border-spacing: 0 7px; }
          .ot-tbl th { font-size: 11.5px; font-weight: 800; color: #0f766e; padding: 4px; text-align: center; }
          .ot-tbl td { background: #f8fafc; padding: 8px 5px; text-align: center; font-size: 12.5px; font-weight: 700; color: #1e293b; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
          .ot-tbl td:first-child { text-align: right; padding-right: 9px; font-weight: 800; color: #0f172a; border-right: 1px solid #e2e8f0; border-radius: 0 8px 8px 0; }
          .ot-tbl td:last-child { border-left: 1px solid #e2e8f0; border-radius: 8px 0 0 8px; }
          .p-d { background: #e0f2fe; color: #075985; font-weight: 800; padding: 2px 8px; border-radius: 999px; font-size: 12px; }
          .p-n { background: #ccfbf1; color: #115e59; font-weight: 800; padding: 2px 8px; border-radius: 999px; font-size: 12px; }
        `,
      }),
    });
  }

  // L12: which-subject-to-skip
  {
    const slug = "which-subject-to-skip";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0];
    const t1 = tables[1];
    const headers = ["بازهٔ رتبه", ...(t0.headers || t0.columns).slice(2)];
    const rows = t0.rows.map((r) => ({
      label: r[0],
      sub: `${r[1]} کارنامه`,
      cells: r.slice(2).map((c) => ({ val: parseNum(c) ?? 0, display: c })),
    }));
    const chips = [
      `جریمهٔ حذف در زیر ۱۰۰ — داده/الگوریتم: ${t1.rows[0]?.[4]} · منطقی/معماری: ${t1.rows[0]?.[5]} · سیستم/شبکه: ${t1.rows[0]?.[6]}`,
    ];
    specs.push({
      slug,
      alt: "نمودار درصد داوطلبانی که هر درس را صفر یا منفی زدند به تفکیک بازهٔ رتبه (۱٬۴۹۰ کارنامه)",
      caption: "سهم کارنامه‌هایی که هر دسته‌درس را صفر یا منفی زدند: در رتبه‌های زیر ۱۰۰ تقریباً هیچ‌کس تخصصی را حذف نکرده است.",
      spec: () => baseHtml({
        badge: "حذف درس در کنکور · ۱٬۴۹۰ کارنامه",
        title: "کدام درس‌ها را در هر بازهٔ رتبه صفر یا منفی زده‌اند؟",
        subtitle: "درصد کارنامه‌های دارای نمرهٔ ≤ ۰ در هر دسته‌درس (۱۴۰۰ تا ۱۴۰۵، سهمیهٔ آزاد)",
        source: "۱٬۴۹۰ کارنامهٔ واقعی کنکور کارشناسی ارشد مهندسی کامپیوتر",
        ...matrixCard({
          title: "سهم درصد صفر یا منفی در هر دسته‌درس به تفکیک بازهٔ رتبه",
          sub: "قرمز = ریسک بالای حذف (در رتبه‌های برتر نزدیک به ۰٪ بوده است)",
          headers,
          rows,
          colorFn: (c) => (c.val <= 5 ? "background:#fee2e2;color:#991b1b" : c.val <= 25 ? "background:#fef3c7;color:#92400e" : "background:#ccfbf1;color:#115e59"),
          footerChips: chips,
          fa,
          esc,
        }),
      }),
    });
  }

  // L13: strongest-and-weakest-specialised-subject
  {
    const slug = "strongest-and-weakest-specialised-subject";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0]; // قوی‌ترین درس
    const t1 = tables[1]; // ضعیف‌ترین درس
    const subjs = (t0.headers || t0.columns).slice(1).map(shortSubject);
    const mkTbl = (tbl, highColor) => tbl.rows.map((r) => (
      `<tr><td class="ot-lbl">${esc(r[0])}</td>${r.slice(1).map((c) => {
        const v = parseNum(c) ?? 0;
        const bg = v >= 30 ? highColor : "background:#f1f5f9;color:#334155";
        return `<td><span class="mc-pill" style="${bg}">${esc(c)}</span></td>`;
      }).join("")}</tr>`
    )).join("");
    specs.push({
      slug,
      alt: "نمودار قوی‌ترین و ضعیف‌ترین درس تخصصی در کارنامهٔ رتبه‌های ۱ تا ۱۰۰۰ ارشد کامپیوتر",
      caption: "سهم هر یک از چهار دسته‌درس تخصصی به‌عنوان قوی‌ترین (راست) و ضعیف‌ترین (چپ) درس در سه بازهٔ رتبه.",
      spec: () => baseHtml({
        badge: "توزیع دروس تخصصی · رتبه‌های ۱ تا ۱۰۰۰",
        title: "قوی‌ترین و ضعیف‌ترین درس تخصصی داوطلبان برتر کدام است؟",
        subtitle: "مقایسهٔ فراوانی بالاترین و پایین‌ترین درصد تخصصی میان چهار دسته‌درس اصلی",
        source: "کارنامه‌های واقعی کنکور کارشناسی ارشد مهندسی کامپیوتر (۱۴۰۰–۱۴۰۵)",
        bodyHtml: `<div class="p5-grid2">
          <div class="card p5-panel">
            <div class="p5-head"><h2>قوی‌ترین درس تخصصی هر بازهٔ رتبه</h2><span class="p5-sub">درصد کارنامه‌هایی که بیشترین نمره را در این درس گرفتند</span></div>
            <table class="ot-tbl"><thead><tr><th style="text-align:right">رتبه</th>${subjs.map((s) => `<th>${esc(s)}</th>`).join("")}</tr></thead><tbody>${mkTbl(t0, "background:#0f766e;color:#fff")}</tbody></table>
          </div>
          <div class="card p5-panel">
            <div class="p5-head"><h2>ضعیف‌ترین درس تخصصی هر بازهٔ رتبه</h2><span class="p5-sub">درصد کارنامه‌هایی که کمترین نمره را در این درس گرفتند</span></div>
            <table class="ot-tbl"><thead><tr><th style="text-align:right">رتبه</th>${subjs.map((s) => `<th>${esc(s)}</th>`).join("")}</tr></thead><tbody>${mkTbl(t1, "background:#e11d48;color:#fff")}</tbody></table>
          </div>
        </div>`,
        extraCss: `
          .p5-grid2 { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 16px; min-height: 0; }
          .p5-panel { padding: 16px 18px; }
          .p5-head { display: flex; flex-direction: column; gap: 3px; margin-bottom: 14px; }
          .p5-head h2 { font-size: 14.5px; font-weight: 800; color: #0f172a; }
          .p5-sub { font-size: 11.5px; font-weight: 600; color: #64748b; }
          .ot-tbl { width: 100%; border-collapse: separate; border-spacing: 0 12px; margin-top: 8px; }
          .ot-tbl th { font-size: 11px; font-weight: 800; color: #475569; padding: 4px 3px; text-align: center; }
          .ot-tbl td { background: #f8fafc; padding: 14px 4px; text-align: center; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
          .ot-tbl td:first-child { text-align: right; padding-right: 9px; font-size: 12.5px; font-weight: 800; color: #0f172a; border-right: 1px solid #e2e8f0; border-radius: 0 9px 9px 0; white-space: nowrap; }
          .ot-tbl td:last-child { border-left: 1px solid #e2e8f0; border-radius: 9px 0 0 9px; }
          .mc-pill { display: inline-block; padding: 4px 8px; border-radius: 7px; font-size: 12.5px; font-weight: 800; }
        `,
      }),
    });
  }

  // L14: information-technology-1405-report-cards
  {
    const slug = "information-technology-1405-report-cards";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0];
    const t1 = tables[1];
    const rows = t0.rows.map((r) => ({
      label: `رتبهٔ ${r[0]}`,
      sub: `${r[1]} کارنامه`,
      cells: r.slice(2).map((c) => ({ val: parseNum(c) ?? 0, display: `${c}٪` })),
    }));
    const chips = t1.rows.map((r) => `ساختار ۱۴۰۶ — ${r[0]} (ضریب ${r[2]}): ${r[1]}`);
    specs.push({
      slug,
      alt: "نمودار درصدهای رتبه‌های زیر ۱۰۰ ارشد فناوری اطلاعات (IT) در ۱۴۰۵ و تغییر ضرایب ۱۴۰۶",
      caption: "میانهٔ درصد زبان، دروس مشترک، مدیریت و تخصصی در رتبه‌های ۱ تا ۹۹ ارشد فناوری اطلاعات ۱۴۰۵.",
      spec: () => baseHtml({
        badge: "کارنامه‌های ارشد IT ۱۴۰۵ · زیر ۱۰۰",
        title: "رتبه‌های زیر ۱۰۰ ارشد فناوری اطلاعات ۱۴۰۵ چند درصد زدند؟",
        subtitle: "مقایسهٔ سه بازهٔ رتبه و تفکیک بسته‌های جدید مجموعهٔ ۱۲۷۶ در ۱۴۰۶ (حذف مدیریت)",
        source: "کارنامه‌های واقعی رتبه‌های برتر ارشد فناوری اطلاعات ۱۴۰۵ و اصلاحیهٔ ۱۴۰۶",
        ...matrixCard({
          title: "میانهٔ درصد دروس در سه بازهٔ رتبه‌های زیر ۱۰۰ (ارشد IT ۱۴۰۵)",
          sub: "توجه: درس اصول مدیریت در ۱۴۰۵ عملاً میانهٔ ۰٪ داشت و در ۱۴۰۶ از دفترچه حذف شد",
          headers: ["بازهٔ رتبه", "زبان", "دروس مشترک", "مدیریت (حذف ۱۴۰۶)", "تخصصی IT"],
          rows,
          colorFn: (c, ci) => (ci === 2 ? "background:#fee2e2;color:#991b1b" : c.val >= 45 ? "background:#0f766e;color:#fff" : c.val >= 25 ? "background:#0284c7;color:#fff" : "background:#e0f2fe;color:#075985"),
          footerChips: chips,
          fa,
          esc,
        }),
      }),
    });
  }

  // L15: read-exam-report-card
  {
    const slug = "read-exam-report-card";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0];
    const t2 = tables[2];
    const pHtml = t0.rows.map((r) => {
      const v = parseNum(r[1]) ?? 0;
      return `<div class="ur-row">
        <span class="ur-name" style="width:170px">${esc(shortSubject(r[0]))}</span>
        <div class="ur-track"><div class="ur-fill" style="width:${Math.round((v / 70) * 100)}%;background:${v >= 45 ? "#0f766e" : v >= 30 ? "#0284c7" : "#64748b"}"></div></div>
        <span class="ur-val">${esc(r[1])}٪</span>
      </div>`;
    }).join("");
    const cHtml = t2.rows.map((r) => (
      `<tr><td class="ot-lbl">کد ${esc(r[0])}</td><td><b>${esc(r[1])}</b></td><td><span class="p-d">${esc(r[2])}</span></td><td>${esc(r[3])}</td><td>${esc(r[4])}</td></tr>`
    )).join("");
    specs.push({
      slug,
      alt: "راهنمای تصویری خواندن کارنامهٔ واقعی کنکور ارشد کامپیوتر: درصدها، نمره کل و رتبه در چهار کد",
      caption: "نمونهٔ تحلیل‌شدهٔ یک کارنامهٔ واقعی ارشد مهندسی کامپیوتر: رابطهٔ درصد ۶ بخش با تراز و رتبهٔ ۴ کد ضریب.",
      spec: () => baseHtml({
        badge: "راهنمای خواندن کارنامه · نمونهٔ واقعی",
        title: "یک کارنامهٔ واقعی کنکور ارشد کامپیوتر، ستون به ستون",
        subtitle: "چگونه ۶ درصد دروس به چهار نمرهٔ کل (تراز)، رتبه در سهمیه و حد مجاز انتخاب رشته تبدیل می‌شوند؟",
        source: "نمونهٔ کارنامهٔ واقعی کنکور کارشناسی ارشد مجموعهٔ ۱۲۷۷",
        bodyHtml: `<div class="p5-grid2">
          <div class="card p5-panel">
            <div class="p5-head"><h2>بخش اول کارنامه: درصدهای دروس</h2><span class="p5-sub">درصد هر دسته‌درس با لحاظ نمرهٔ منفی</span></div>
            <div class="ur-list">${pHtml}</div>
          </div>
          <div class="card p5-panel">
            <div class="p5-head"><h2>بخش دوم: نمرهٔ کل و رتبه در ۴ کد ضریب</h2><span class="p5-sub">ستون‌های کلیدی برای انتخاب رشته</span></div>
            <table class="ot-tbl"><thead><tr><th style="text-align:right">کد</th><th>نمرهٔ کل</th><th>رتبه سهمیه</th><th>بدون سهمیه</th><th>آخرین مجاز</th></tr></thead><tbody>${cHtml}</tbody></table>
          </div>
        </div>`,
        extraCss: `
          .p5-grid2 { flex: 1; display: grid; grid-template-columns: 0.98fr 1.02fr; gap: 16px; min-height: 0; }
          .p5-panel { padding: 15px 19px; }
          .p5-head { display: flex; flex-direction: column; gap: 2px; margin-bottom: 12px; }
          .p5-head h2 { font-size: 14.5px; font-weight: 800; color: #0f172a; }
          .p5-sub { font-size: 11.5px; font-weight: 600; color: #64748b; }
          .ur-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 14px; }
          .ur-row { display: flex; align-items: center; gap: 8px; }
          .ur-name { flex-shrink: 0; font-size: 12.5px; font-weight: 800; color: #0f172a; }
          .ur-track { flex: 1; height: 18px; background: #f1f5f9; border-radius: 6px; overflow: hidden; border: 1px solid #e2e8f0; }
          .ur-fill { height: 100%; border-radius: 5px; }
          .ur-val { width: 58px; flex-shrink: 0; font-size: 13px; font-weight: 800; color: #0f172a; text-align: left; }
          .ot-tbl { width: 100%; border-collapse: separate; border-spacing: 0 11px; margin-top: 8px; }
          .ot-tbl th { font-size: 11.5px; font-weight: 800; color: #0f766e; padding: 4px; text-align: center; }
          .ot-tbl td { background: #f8fafc; padding: 13px 5px; text-align: center; font-size: 13px; font-weight: 700; color: #1e293b; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
          .ot-tbl td:first-child { text-align: right; padding-right: 10px; font-weight: 800; color: #0f172a; border-right: 1px solid #e2e8f0; border-radius: 0 9px 9px 0; }
          .ot-tbl td:last-child { border-left: 1px solid #e2e8f0; border-radius: 9px 0 0 9px; }
          .p-d { background: #ccfbf1; color: #115e59; font-weight: 800; padding: 3px 10px; border-radius: 999px; }
        `,
      }),
    });
  }

  // =========================================================================
  // CLUSTER M: 11 Strategy, Methodology, Deleted/Repeated, PhD DSA, CPU & Recurrences
  // =========================================================================

  // M1: deleted-and-multi-key-questions
  {
    const slug = "deleted-and-multi-key-questions";
    const { tables } = loadArticle(pkgDir, slug);
    const items = [
      { label: "سؤال‌های حذف‌شده — مهندسی کامپیوتر (۱۲۷۷)", value: tables[0].rows.length, color: "#e11d48", tag: "۱۳۸۹ تا ۱۴۰۵", tagBg: "#fee2e2", tagColor: "#991b1b" },
      { label: "سؤال‌های با تأثیر مثبت — مهندسی کامپیوتر (۱۲۷۷)", value: tables[2].rows.length, color: "#0f766e", tag: "تأثیر مثبت", tagBg: "#ccfbf1", tagColor: "#115e59" },
      { label: "تغییر کلید اولیه به نهایی (۱۴۰۳–۱۴۰۵)", value: tables[6].rows.length, color: "#d97706", tag: "اصلاح کلید", tagBg: "#fef3c7", tagColor: "#92400e" },
      { label: "سؤال‌های دوکلیدی — مهندسی کامپیوتر (۱۲۷۷)", value: tables[1].rows.length, color: "#0284c7", tag: "بیش از ۱ گزینه", tagBg: "#e0f2fe", tagColor: "#075985" },
      { label: "سؤال‌های حذف‌شده — فناوری اطلاعات (۱۲۷۶)", value: tables[3].rows.length, color: "#be123c", tag: "مجموعهٔ IT", tagBg: "#fee2e2", tagColor: "#991b1b" },
      { label: "سؤال‌های دوکلیدی — فناوری اطلاعات (۱۲۷۶)", value: tables[4].rows.length, color: "#2563eb", tag: "مجموعهٔ IT", tagBg: "#e0f2fe", tagColor: "#075985" },
      { label: "سؤال‌های با تأثیر مثبت — فناوری اطلاعات (۱۲۷۶)", value: tables[5].rows.length, color: "#0d9488", tag: "مجموعهٔ IT", tagBg: "#ccfbf1", tagColor: "#115e59" },
    ];
    const totalAll = items.reduce((a, b) => a + b.value, 0);
    specs.push({
      slug,
      alt: "نمودار آمار کل سؤالات حذف‌شده، دوکلیدی و تغییرکلید کنکور ارشد کامپیوتر و IT در همه سال‌ها",
      caption: `جمع‌بندی ${fa(totalAll)} مورد ثبت‌شده از سؤالات حذفی، دوکلیدی، با تأثیر مثبت و تغییر کلید اولیه به نهایی در ۱۲۷۷ و ۱۲۷۶.`,
      spec: () => {
        const card = hbarCard({
          items: items.map((x) => ({ ...x, display: `${fa(x.value)} سؤال` })),
          maxVal: 40,
          labelWidth: 335,
          rowGap: 12,
          footerNote: "همهٔ شمارش‌ها مستقیماً از مقایسهٔ کلید اولیه و نهایی سازمان سنجش در بانک سؤال کنکور کامپیوتر استخراج شده است.",
        });
        return baseHtml({
          badge: `آمار تغییرات کلید سنجش · ${fa(totalAll)} مورد ثبت‌شده`,
          title: "آمار سؤالات حذفی، دوکلیدی و تغییر کلید ارشد کامپیوتر و IT",
          subtitle: "تفکیک کامل تغییرات کلید رسمی سازمان سنجش در دو مجموعهٔ ۱۲۷۷ و ۱۲۷۶",
          source: "کلیدهای اولیه و نهایی رسمی سازمان سنجش آموزش کشور (۱۳۸۹–۱۴۰۵)",
          bodyHtml: card.bodyHtml,
          extraCss: `${card.extraCss} .hbar-val { width: 195px; white-space: nowrap; }`,
        });
      },
    });
  }

  // M2: repeated-master-computer-questions
  {
    const slug = "repeated-master-computer-questions";
    const { tables } = loadArticle(pkgDir, slug);
    const bySubj = new Map();
    for (const r of [...tables[0].rows, ...tables[1].rows]) {
      const s = r[0];
      bySubj.set(s, (bySubj.get(s) || 0) + 1);
    }
    const items = [...bySubj.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([label, value], idx) => ({
        label,
        value,
        display: `${fa(value)} جفت تکرار`,
        color: idx < 2 ? "#0f766e" : idx < 4 ? "#0284c7" : "#475569",
      }));
    specs.push({
      slug,
      alt: "نمودار توزیع سؤالات تکراری کنکور ارشد کامپیوتر و IT به تفکیک درس و نوع تکرار",
      caption: `بررسی ${fa(tables[0].rows.length)} تکرار عینی، ${fa(tables[1].rows.length)} تکرار با تغییر عدد/سؤال و ${fa(tables[2].rows.length)} سؤال مشترک بین دفترچهٔ IT و کامپیوتر.`,
      spec: () => baseHtml({
        badge: "تست‌های تکراری سنجش · ۲۷ نمونهٔ مستند",
        title: "توزیع سؤالات تکراری کنکور ارشد کامپیوتر و IT در دروس مختلف",
        subtitle: "کدام درس‌ها بیشترین سؤالات تکراری یا بازطراحی‌شده را بین دوره‌های مختلف داشته‌اند؟",
        source: "تطبیق بانک سؤال کنکور ارشد مهندسی کامپیوتر و IT (۱۳۸۶–۱۴۰۵)",
        bodyHtml: `<div class="p5-rep">
          <div class="rep-kpis">
            <div class="rep-k teal"><b>${esc(fa(tables[0].rows.length))}</b><span>جفت تکرار عینی یا بسیار نزدیک</span></div>
            <div class="rep-k blue"><b>${esc(fa(tables[1].rows.length))}</b><span>جفت تکرار با نسخهٔ تازه/تغییر داده</span></div>
            <div class="rep-k slate"><b>${esc(fa(tables[2].rows.length))}</b><span>سؤال مشترک هم‌سال بین IT و ۱۲۷۷</span></div>
          </div>
          <div class="card p5-panel" style="flex:1">
            <div class="p5-head"><h2>تعداد جفت‌های تکراری کشف‌شده به تفکیک درس</h2></div>
            <div class="ur-list">${items.map((x) => `<div class="ur-row"><span class="ur-name" style="width:210px">${esc(x.label)}</span><div class="ur-track"><div class="ur-fill" style="width:${Math.round((x.value / Math.max(...items.map((i) => i.value))) * 100)}%;background:${x.color}"></div></div><span class="ur-val" style="width:95px">${esc(x.display)}</span></div>`).join("")}</div>
          </div>
        </div>`,
        extraCss: `
          .p5-rep { flex: 1; display: flex; flex-direction: column; gap: 14px; min-height: 0; }
          .rep-kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
          .rep-k { padding: 12px 16px; border-radius: 14px; display: flex; align-items: center; gap: 12px; border: 1.5px solid #e2e8f0; background: #fff; }
          .rep-k.teal { background: #f0fdfa; border-color: #99f6e4; }
          .rep-k.blue { background: #f0f9ff; border-color: #bae6fd; }
          .rep-k b { font-size: 28px; font-weight: 900; color: #0f766e; }
          .rep-k.blue b { color: #0284c7; } .rep-k.slate b { color: #334155; }
          .rep-k span { font-size: 13px; font-weight: 700; color: #1e293b; }
          .p5-panel { padding: 14px 20px; }
          .p5-head h2 { font-size: 14.5px; font-weight: 800; color: #0f172a; margin-bottom: 8px; }
          .ur-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 8px; }
          .ur-row { display: flex; align-items: center; gap: 10px; }
          .ur-name { flex-shrink: 0; font-size: 13px; font-weight: 800; color: #0f172a; }
          .ur-track { flex: 1; height: 18px; background: #f1f5f9; border-radius: 6px; overflow: hidden; border: 1px solid #e2e8f0; }
          .ur-fill { height: 100%; border-radius: 5px; }
          .ur-val { flex-shrink: 0; font-size: 13px; font-weight: 800; color: #0f172a; text-align: left; }
        `,
      }),
    });
  }

  // M3: phd-data-structures-algorithms-questions
  {
    const slug = "phd-data-structures-algorithms-questions";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0];
    const rows = t0.rows.map((r) => ({
      label: r[0],
      sub: r[1],
      cells: r.slice(2).map((c) => ({ val: parseNum(c) ?? 0, display: `${c} تست` })),
    }));
    specs.push({
      slug,
      alt: "نمودار تعداد تست داده‌ساختار و الگوریتم در مجموعه‌های کنکور دکتری کامپیوتر ۱۴۰۳ تا ۱۴۰۵",
      caption: "مقایسهٔ تعداد تست داده‌ساختارها و الگوریتم‌ها در مجموعه‌های دکتری ۲۳۵۴، ۲۳۵۸ و ۲۲۴۷ طی سال‌های ۱۴۰۳ تا ۱۴۰۵.",
      spec: () => baseHtml({
        badge: "کنکور دکتری کامپیوتر · ۱۴۰۳ تا ۱۴۰۵",
        title: "تعداد تست داده‌ساختار و الگوریتم در مجموعه‌های دکتری",
        subtitle: "مقایسهٔ دفترچه‌های ۲۳۵۴ مهندسی کامپیوتر، ۲۳۵۸ فناوری اطلاعات و ۲۲۴۷ علوم کامپیوتر و بیوانفورماتیک",
        source: "دفترچه‌های رسمی کنکور دکتری سازمان سنجش (۱۳۹۱–۱۴۰۵)",
        ...matrixCard({
          title: "سهم داده‌ساختار و الگوریتم در سه مجموعهٔ رسمی دکتری",
          sub: "در ۲۳۵۴، ۲۳۵۸ و ۲۲۴۷ الگوریتم ستون ثابت آزمون کتبی است",
          headers: ["مجموعهٔ دکتری و بخش", "۱۴۰۳", "۱۴۰۴", "۱۴۰۵"],
          rows,
          colorFn: (c) => (c.val >= 20 ? "background:#0f766e;color:#fff" : c.val >= 12 ? "background:#0284c7;color:#fff" : "background:#e0f2fe;color:#075985"),
          fa,
          esc,
        }),
      }),
    });
  }

  // M4: cpu-scheduling
  {
    const slug = "cpu-scheduling";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0]; // فرایند | زمان ورود | زمان اجرا
    const t1 = tables[1]; // الگوریتم | میانگین انتظار | میانگین بازگشت | تعویض متن
    const algos = t1.rows.map((r) => ({
      name: r[0],
      wait: parseNum(r[1]) ?? 0,
      turn: parseNum(r[2]) ?? 0,
      ctx: r[3],
    }));
    const maxV = Math.max(...algos.map((a) => a.turn));
    specs.push({
      slug,
      alt: "مقایسهٔ میانگین زمان انتظار و بازگشت ۵ الگوریتم زمان‌بندی پردازنده (FCFS, SJF, SRTF, RR)",
      caption: "مقایسهٔ عددی ۵ الگوریتم زمان‌بندی CPU روی یک مثال ۵ فرایندی: SRTF کمترین میانگین زمان انتظار (۴٫۸) و بازگشت (۹٫۴) را دارد.",
      spec: () => baseHtml({
        badge: "درس‌نامهٔ سیستم‌های عامل · زمان‌بندی CPU",
        title: "مقایسهٔ ۵ الگوریتم زمان‌بندی پردازنده روی مثال استاندارد",
        subtitle: "میانگین زمان انتظار، زمان بازگشت و تعداد تعویض متن برای FCFS، SJF، SRTF و Round Robin",
        source: "درس‌نامهٔ زمان‌بندی پردازندهٔ کنکور کامپیوتر (مثال ۵ فرایند P1 تا P5)",
        bodyHtml: `<div class="p5-grid2">
          <div class="card p5-panel">
            <div class="p5-head">
              <h2>میانگین زمان انتظار و بازگشت ۵ الگوریتم</h2>
              <div class="legend" style="margin:4px 0 0"><span class="leg-item"><i class="leg-dot" style="background:#0f766e"></i>میانگین انتظار</span><span class="leg-item"><i class="leg-dot" style="background:#0284c7"></i>میانگین بازگشت</span></div>
            </div>
            <div class="nc-list">${algos.map((a) => `<div class="nc-row">
              <div class="nc-lbl"><span class="a-n">${esc(a.name)}</span><small>${esc(a.ctx)} تعویض متن</small></div>
              <div class="nc-bars">
                <div class="nc-line"><div class="nc-tr"><div class="nc-fl teal" style="width:${Math.round((a.wait / maxV) * 100)}%"></div></div><span>${esc(fa(a.wait))}</span></div>
                <div class="nc-line"><div class="nc-tr"><div class="nc-fl blue" style="width:${Math.round((a.turn / maxV) * 100)}%"></div></div><span>${esc(fa(a.turn))}</span></div>
              </div>
            </div>`).join("")}</div>
          </div>
          <div class="card p5-panel">
            <div class="p5-head"><h2>ورودی مثال مشترک (۵ فرایند)</h2><span class="p5-sub">همهٔ الگوریتم‌ها روی همین جدول سنجیده شده‌اند</span></div>
            <table class="ot-tbl"><thead><tr><th>فرایند</th><th>زمان ورود</th><th>زمان اجرا</th></tr></thead><tbody>${t0.rows.map((r) => `<tr><td class="ot-lbl" style="text-align:center">${esc(r[0])}</td><td>${esc(r[1])}</td><td><b>${esc(r[2])}</b></td></tr>`).join("")}</tbody></table>
          </div>
        </div>`,
        extraCss: `
          .p5-grid2 { flex: 1; display: grid; grid-template-columns: 1.25fr 0.75fr; gap: 16px; min-height: 0; }
          .p5-panel { padding: 15px 19px; }
          .p5-head { display: flex; flex-direction: column; gap: 2px; margin-bottom: 10px; }
          .p5-head h2 { font-size: 14.5px; font-weight: 800; color: #0f172a; }
          .p5-sub { font-size: 11.5px; font-weight: 600; color: #64748b; }
          .nc-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 11px; }
          .nc-row { display: flex; align-items: center; gap: 10px; }
          .nc-lbl { width: 155px; flex-shrink: 0; display: flex; flex-direction: column; }
          .a-n { font-size: 13px; font-weight: 800; color: #0f172a; }
          .nc-lbl small { font-size: 10.5px; color: #64748b; font-weight: 600; }
          .nc-bars { flex: 1; display: flex; flex-direction: column; gap: 4px; }
          .nc-line { display: flex; align-items: center; gap: 7px; }
          .nc-tr { flex: 1; height: 11px; background: #f1f5f9; border-radius: 999px; overflow: hidden; }
          .nc-fl { height: 100%; border-radius: 999px; }
          .nc-fl.teal { background: #0f766e; } .nc-fl.blue { background: #0284c7; }
          .nc-line span { width: 38px; font-size: 12px; font-weight: 800; color: #0f172a; text-align: left; }
          .ot-tbl { width: 100%; border-collapse: separate; border-spacing: 0 9px; margin-top: 8px; }
          .ot-tbl th { font-size: 12px; font-weight: 800; color: #0f766e; padding: 4px; text-align: center; }
          .ot-tbl td { background: #f8fafc; padding: 11px 6px; text-align: center; font-size: 13.5px; font-weight: 700; color: #1e293b; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
          .ot-tbl td:first-child { font-weight: 800; color: #0f172a; border-right: 1px solid #e2e8f0; border-radius: 0 9px 9px 0; }
          .ot-tbl td:last-child { border-left: 1px solid #e2e8f0; border-radius: 9px 0 0 9px; }
        `,
      }),
    });
  }

  // M5: recurrence-relations-konkur-tests
  {
    const slug = "recurrence-relations-konkur-tests";
    const { tables } = loadArticle(pkgDir, slug);
    const rows = tables[0].rows.map((r) => [cleanMath(r[0]), cleanMath(r[1]), `تست ${r[2]}`]);
    specs.push({
      slug,
      alt: "نقشهٔ سریع ۶ شکل رابطهٔ بازگشتی و روش حل هر کدام در تست‌های کنکور ارشد کامپیوتر",
      caption: "جدول مرجع انتخاب روش حل برای ۶ الگوی پرتکرار روابط بازگشتی در کنکور ارشد مهندسی کامپیوتر.",
      spec: () => {
        const card = decisionTableCard({
          title: "تطبیق شکل رابطهٔ بازگشتی با سریع‌ترین روش حل کنکوری",
          sub: "هر ردیف به تست تشریح‌شدهٔ متناظر در همین مقاله ارجاع می‌دهد",
          headers: ["شکل رابطهٔ بازگشتی", "روش حل استاندارد", "تست نمونه"],
          rows,
          accentIdx: 0,
          esc,
        });
        return baseHtml({
          badge: "حل تست الگوریتم · روابط بازگشتی",
          title: "کدام رابطهٔ بازگشتی با کدام روش حل می‌شود؟ (۶ الگوی کنکوری)",
          subtitle: "راهنمای سریع تشخیص روش حل (قضیهٔ اصلی، درخت بازگشت، تغییر متغیر و مقایسهٔ ضرایب)",
          source: "تحلیل ۷ تست رسمی کنکور ارشد مهندسی کامپیوتر و IT",
          bodyHtml: card.bodyHtml,
          extraCss: `${card.extraCss} .dt-acc { direction: ltr; unicode-bidi: isolate; text-align: right; font-family: 'Vazirmatn', ui-monospace, monospace; font-size: 13.5px !important; }`,
        });
      },
    });
  }

  // M6: how-we-analyse-report-cards
  {
    const slug = "how-we-analyse-report-cards";
    const { tables } = loadArticle(pkgDir, slug);
    const items = tables[0].rows.map((r, idx) => ({
      label: r[0],
      value: parseNum(r[1]) ?? 0,
      display: `${r[1]} کارنامه`,
      color: idx === 0 ? "#0f766e" : idx === 1 ? "#0284c7" : idx === 2 ? "#2563eb" : "#7c3aed",
    }));
    specs.push({
      slug,
      alt: "نمودار حجم دیتاست کارنامه‌های واقعی تحلیل‌شده در کنکور کامپیوتر (۲٬۳۲۹ کارنامه یکتا)",
      caption: "تفکیک ۴ لایهٔ دیتاست کارنامه‌های واقعی ارشد مهندسی کامپیوتر از ۲٬۳۲۹ کارنامهٔ یکتا تا ۷۱۲ قبولی روزانهٔ آزاد کامل.",
      spec: () => {
        const card = hbarCard({
          items,
          maxVal: 2500,
          labelWidth: 420,
          rowGap: 20,
          footerNote: "تمام گزارش‌های عددی، تخمین رتبه و رتبه‌های قبولی سایت بر پایهٔ همین دیتاست پاک‌سازی‌شده (۱۴۰۰–۱۴۰۵) ساخته شده‌اند.",
        });
        return baseHtml({
          badge: "شفافیت روش‌شناسی · ۲٬۳۲۹ کارنامه",
          title: "ساختار دیتاست کارنامه‌های واقعی کنکور کامپیوتر (۱۴۰۰–۱۴۰۵)",
          subtitle: "از ۲٬۳۲۹ کارنامهٔ یکتا تا ۷۱۲ قبولی روزانهٔ سهمیهٔ آزاد با هر شش درصد کامل",
          source: "گزارش روش‌شناسی تحلیل کارنامه‌های کنکور کامپیوتر",
          bodyHtml: card.bodyHtml,
          extraCss: `${card.extraCss} .hbar-track { height: 28px; } .hbar-val { width: 140px; white-space: nowrap; }`,
        });
      },
    });
  }

  // M7: master-without-exam-top-students
  {
    const slug = "master-without-exam-top-students";
    const { tables } = loadArticle(pkgDir, slug);
    const rows = tables[0].rows;
    specs.push({
      slug,
      alt: "نمودار سقف ظرفیت پذیرش بدون کنکور (استعداد درخشان) ارشد کامپیوتر در روزانه و غیرروزانه",
      caption: "سقف ظرفیت پذیرش استعدادهای درخشان ارشد بر اساس آیین‌نامه: ۴۰٪ ظرفیت باآزمون در روزانه و ۱۰٪ در دوره‌های غیرروزانه.",
      spec: () => baseHtml({
        badge: "استعدادهای درخشان · بدون کنکور ۱۴۰۶",
        title: "سقف ظرفیت و سهمیه‌بندی ارشد بدون آزمون (استعداد درخشان)",
        subtitle: "سهم ظرفیت مازاد بر پذیرش با آزمون و نسبت پذیرش از دانشجویان خود دانشگاه در برابر سایر دانشگاه‌ها",
        source: "آیین‌نامهٔ پذیرش بدون آزمون استعدادهای درخشان وزارت علوم",
        ...decisionTableCard({
          title: "توزیع رسمی سقف ظرفیت پذیرش بدون آزمون",
          sub: "ارقام سقف مجاز آیین‌نامه است؛ جزئیات فراخوان هر دانشگاه را جداگانه بررسی کن",
          headers: (tables[0].headers || tables[0].columns),
          rows,
          accentIdx: 0,
          note: "در دورهٔ روزانه حداقل دوسوم ظرفیت استعداد درخشان به دانشجویان همان دانشگاه و حداکثر یک‌سوم به سایر دانشگاه‌ها اختصاص می‌یابد.",
          esc,
        }),
      }),
    });
  }

  // M8: rank-under-100-plan-1406
  {
    const slug = "rank-under-100-plan-1406";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0];
    const t1 = tables[1];
    specs.push({
      slug,
      alt: "نقشهٔ هدف‌گذاری درصدها و برنامهٔ سه‌فصلی برای کسب رتبهٔ زیر ۱۰۰ ارشد کامپیوتر ۱۴۰۶",
      caption: "اهداف عددی درصد تخصصی، ریاضی و زبان بر پایهٔ کارنامه‌های واقعی در کنار برنامهٔ ۳۲ هفته‌ای رسیدن به رتبهٔ زیر ۱۰۰.",
      spec: () => baseHtml({
        badge: "نقشهٔ رتبهٔ زیر ۱۰۰ · کنکور ۱۴۰۶",
        title: "هدف درصدها و زمان‌بندی ۳۲ هفته‌ای رتبهٔ زیر ۱۰۰",
        subtitle: "پلی مستقیم میان ارقام کارنامه‌های واقعی ۱۴۰۴–۱۴۰۵ و سه فاز اجرایی تا روز آزمون",
        source: "تحلیل کارنامه‌های واقعی و برنامهٔ مطالعاتی ۱۴۰۶ کنکور کامپیوتر",
        bodyHtml: `<div class="p5-rep">
          <div class="rep-kpis">${t0.rows.map((r, i) => `<div class="rep-k ${i === 0 ? "teal" : i === 1 ? "blue" : "slate"}">
            <div class="rk-t"><strong>رتبهٔ ${esc(r[0])}</strong><span>${esc(r[1])} کارنامه</span></div>
            <div class="rk-m"><span>تخصصی: <b>${esc(r[2])}٪</b></span><span>ریاضی: <b>${esc(r[3])}٪</b></span><span>زبان: <b>${esc(r[4])}٪</b></span></div>
          </div>`).join("")}</div>
          <div class="card p5-panel" style="flex:1">
            <div class="p5-head"><h2>برنامهٔ سه‌فاز اجرایی (۳۲ هفته تا کنکور)</h2></div>
            <table class="dt-tbl"><thead><tr><th>بازهٔ زمانی</th><th>مدت</th><th>تمرکز اصلی</th><th>خروجی پایان بازه</th></tr></thead><tbody>${t1.rows.map((r) => `<tr><td class="dt-acc">${esc(r[0])}</td><td><b>${esc(r[1])} هفته</b></td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join("")}</tbody></table>
          </div>
        </div>`,
        extraCss: `
          .p5-rep { flex: 1; display: flex; flex-direction: column; gap: 14px; min-height: 0; }
          .rep-kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
          .rep-k { padding: 11px 14px; border-radius: 13px; border: 1.5px solid #e2e8f0; background: #fff; display: flex; flex-direction: column; gap: 6px; }
          .rep-k.teal { background: #f0fdfa; border-color: #99f6e4; }
          .rep-k.blue { background: #f0f9ff; border-color: #bae6fd; }
          .rk-t { display: flex; justify-content: space-between; align-items: center; }
          .rk-t strong { font-size: 14px; font-weight: 800; color: #0f172a; }
          .rk-t span { font-size: 11px; font-weight: 700; color: #64748b; }
          .rk-m { display: flex; flex-direction: column; gap: 2px; font-size: 11.5px; color: #334155; font-weight: 600; }
          .rk-m b { color: #0f766e; font-weight: 800; }
          .p5-panel { padding: 14px 18px; }
          .p5-head h2 { font-size: 14.5px; font-weight: 800; color: #0f172a; margin-bottom: 6px; }
          .dt-tbl { width: 100%; border-collapse: separate; border-spacing: 0 7px; }
          .dt-tbl th { font-size: 12px; font-weight: 800; color: #0f766e; text-align: right; padding: 3px 8px; }
          .dt-tbl td { background: #f8fafc; padding: 9px 10px; font-size: 12px; font-weight: 600; color: #1e293b; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
          .dt-tbl td:first-child { border-right: 1px solid #e2e8f0; border-radius: 0 9px 9px 0; }
          .dt-tbl td:last-child { border-left: 1px solid #e2e8f0; border-radius: 9px 0 0 9px; }
          .dt-acc { font-weight: 800 !important; color: #0f172a !important; background: #f0fdfa !important; white-space: nowrap; }
        `,
      }),
    });
  }

  // M9: study-plan-from-zero
  {
    const slug = "study-plan-from-zero";
    const { tables } = loadArticle(pkgDir, slug);
    specs.push({
      slug,
      alt: "نقشهٔ عیب‌یابی پایه و شروع از صفر در ۴ هفتهٔ اول کنکور ارشد کامپیوتر",
      caption: "جدول تشخیص نقطهٔ ضعف پایه و اولین گام درست برای داوطلبانی که از صفر یا پس از وقفه شروع می‌کنند.",
      spec: () => baseHtml({
        badge: "شروع از صفر · ۴ هفتهٔ اول",
        title: "با پایهٔ ضعیف از کجا شروع کنیم؟ جدول عیب‌یابی و گام اول",
        subtitle: "به‌جای پراکنده خواندن، دقیقاً بر اساس نشانهٔ ضعفت از درس درست شروع کن",
        source: "راهنمای شروع از صفر کنکور ارشد مهندسی کامپیوتر و IT",
        ...decisionTableCard({
          title: "۵ نشانهٔ رایج ضعف پایه و اولین حرکت عملی",
          sub: "پایه‌سازی هدفمند در چهار هفتهٔ نخست مسیر",
          headers: (tables[0].headers || tables[0].columns),
          rows: tables[0].rows,
          accentIdx: 1,
          esc,
        }),
      }),
    });
  }

  // M10: change-major-to-computer
  {
    const slug = "change-major-to-computer";
    const { tables } = loadArticle(pkgDir, slug);
    specs.push({
      slug,
      alt: "راهنمای تصویری مقایسهٔ سه مجموعهٔ ۱۲۷۷، ۱۲۷۶ و ۱۲۰۹ برای داوطلبان تغییر رشته به ارشد کامپیوتر",
      caption: "مقایسهٔ درس‌های تخصصی و تناسب سه مجموعهٔ مهندسی کامپیوتر، IT و علوم کامپیوتر برای داوطلبان تغییررشته‌ای.",
      spec: () => baseHtml({
        badge: "تغییر رشته به کامپیوتر · ۱۴۰۶",
        title: "انتخاب مجموعهٔ درست برای تغییر رشته به ارشد کامپیوتر",
        subtitle: "مقایسهٔ سه مسیر ۱۲۷۷ (مهندسی کامپیوتر)، ۱۲۷۶ (IT) و ۱۲۰۹ (علوم کامپیوتر)",
        source: "دفترچه و سرفصل رسمی ۱۴۰۶ سازمان سنجش و راهنمای تغییر رشته",
        ...decisionTableCard({
          title: "کدام مجموعهٔ ارشد کامپیوتر به پیش‌زمینهٔ تو بیشتر می‌خورد؟",
          sub: "مقایسهٔ مواد تخصصی و پروفایل مناسب هر مجموعه",
          headers: (tables[0].headers || tables[0].columns),
          rows: tables[0].rows,
          accentIdx: 0,
          esc,
        }),
      }),
    });
  }

  // M11: how-to-choose-study-resources
  {
    const slug = "how-to-choose-study-resources";
    const { tables } = loadArticle(pkgDir, slug);
    specs.push({
      slug,
      alt: "مقایسهٔ نقش فیلم کلاس، کتاب مرجع، جزوه و بانک تست در انتخاب منبع کنکور کامپیوتر",
      caption: "کارکرد واقعی چهار نوع منبع کنکور ارشد کامپیوتر و خطایی که باعث کم‌آوردن هر منبع می‌شود.",
      spec: () => baseHtml({
        badge: "انتخاب منابع مطالعه · ۴ ابزار اصلی",
        title: "فیلم کلاس، کتاب، جزوه یا بانک تست؟ کارکرد و مرز هر منبع",
        subtitle: "چه زمانی هر منبع بیشترین بازده را دارد و کدام خطا بازده آن را از بین می‌برد؟",
        source: "راهنمای انتخاب منابع کنکور ارشد و دکتری کامپیوتر",
        ...decisionTableCard({
          title: "مقایسهٔ نقش ۴ نوع منبع مطالعاتی کنکور کامپیوتر",
          sub: "ترکیب درست منبع به سطح پایه و زمان باقی‌مانده بستگی دارد",
          headers: (tables[0].headers || tables[0].columns),
          rows: tables[0].rows,
          accentIdx: 0,
          esc,
        }),
      }),
    });
  }

  return specs;
}
