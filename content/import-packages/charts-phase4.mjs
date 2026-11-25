// Data-driven Phase 4 bespoke 1200x675 Persian RTL editorial charts (48 articles).
// Every number is parsed directly from each article's own verified payload.json tables
// in content/import-packages/packages/<slug>/payload.json — zero hand-copied or fabricated figures.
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
    "سیستم عامل، شبکه و پایگاه داده": "سیستم، شبکه و پایگاه",
    "سیستم‌عامل، شبکه و پایگاه داده": "سیستم، شبکه و پایگاه",
    "نظریه و سیگنال": "نظریه و سیگنال",
    "منطقی و معماری": "منطقی و معماری",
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

function findTable(tables, pred) {
  return tables.find((t) => pred(t.headers || t.columns || [], t.rows || []));
}

// --- Phase 4 Reusable Visual Builders ---

function subjectBudgetDualCard({ years, ceCounts, itCounts, chapters, subjectName, fa, esc }) {
  const recentN = 10;
  const sliceStart = Math.max(0, years.length - recentN);
  const rYears = years.slice(sliceStart);
  const rCe = ceCounts.slice(sliceStart);
  const rIt = itCounts.slice(sliceStart);
  const validCe = rCe.filter((v) => v != null && v > 0);
  const lastCe = rCe[rCe.length - 1] ?? 0;
  const lastIt = rIt[rIt.length - 1] ?? 0;
  const avg5Ce = (() => {
    const last5 = rCe.slice(-5).filter((v) => v != null);
    return last5.length ? Math.round((last5.reduce((a, b) => a + b, 0) / last5.length) * 10) / 10 : 0;
  })();
  const totalAllCe = ceCounts.filter((v) => v != null).reduce((a, b) => a + b, 0);

  if (chapters && chapters.length > 0) {
    // Dual-panel: Right = 10-year CE bar chart, Left = 1406 chapter breakdown
    const maxY = Math.max(8, ...rCe.map((v) => v ?? 0), ...rIt.map((v) => v ?? 0));
    const ceilY = Math.ceil(maxY / 5) * 5;
    const W = 580, H = 320;
    const padL = 38, padR = 16, padT = 28, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const step = plotW / rYears.length;
    const barW = Math.min(34, step * 0.62);

    let grid = "";
    const yTicks = 4;
    for (let i = 0; i <= yTicks; i++) {
      const val = Math.round((ceilY / yTicks) * i);
      const y = padT + plotH - (val / ceilY) * plotH;
      grid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="${i === 0 ? "0" : "4 4"}"/>`;
      grid += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="11.5" font-weight="700" font-family="Vazirmatn">${esc(fa(val))}</text>`;
    }
    let bars = "";
    rYears.forEach((yr, idx) => {
      const cx = padL + idx * step + step / 2;
      const v = rCe[idx] ?? 0;
      const bh = (v / ceilY) * plotH;
      const by = padT + plotH - bh;
      const isLast = idx === rYears.length - 1;
      const fill = isLast ? "#0f766e" : "#0284c7";
      bars += `<rect x="${cx - barW / 2}" y="${by}" width="${barW}" height="${Math.max(2, bh)}" rx="5" fill="${fill}"/>`;
      bars += `<text x="${cx}" y="${by - 6}" text-anchor="middle" fill="${isLast ? "#0f766e" : "#0f172a"}" font-size="12" font-weight="800" font-family="Vazirmatn">${esc(fa(v))}</text>`;
      bars += `<text x="${cx}" y="${H - 10}" text-anchor="middle" fill="#334155" font-size="11.5" font-weight="700" font-family="Vazirmatn">${esc(fa(yr))}</text>`;
    });

    const topChaps = chapters.slice(0, 7);
    const maxCh = Math.max(1, ...topChaps.map((c) => c.total));
    const palette = ["#0f766e", "#0284c7", "#2563eb", "#7c3aed", "#0d9488", "#0369a1", "#475569"];
    const chapRows = topChaps.map((c, idx) => {
      const pctW = Math.max(6, Math.round((c.total / maxCh) * 100));
      return `<div class="ch-row">
        <div class="ch-top">
          <span class="ch-name">${esc(c.name)}</span>
          <span class="ch-val">${esc(fa(c.total))} تست <em>(${esc(fa(c.share))}٪)</em></span>
        </div>
        <div class="ch-track"><div class="ch-fill" style="width:${pctW}%;background:${palette[idx % palette.length]}"></div></div>
      </div>`;
    }).join("");

    return {
      bodyHtml: `<div class="p4-grid-2">
        <div class="card p4-panel">
          <div class="panel-head">
            <h2>روند ۱۰ سالهٔ تعداد تست (مهندسی کامپیوتر ۱۲۷۷)</h2>
            <div class="kpi-mini-row">
              <span class="kpi-pill teal">۱۴۰۵: <b>${esc(fa(lastCe))} تست</b></span>
              <span class="kpi-pill blue">میانگین ۵ سال: <b>${esc(fa(avg5Ce))}</b></span>
              <span class="kpi-pill slate">کل ثبت‌شده: <b>${esc(fa(totalAllCe))}</b></span>
            </div>
          </div>
          <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;direction:ltr">${grid}${bars}</svg>
        </div>
        <div class="card p4-panel">
          <div class="panel-head">
            <h2>سهم فصل‌های سرفصل ۱۴۰۶ در کنکورها</h2>
            <span class="panel-sub">${chapters.length > 7 ? `۷ فصل پرتکرار از ${fa(chapters.length)} فصل` : `تفکیک همهٔ ${fa(chapters.length)} فصل ${subjectName}`}</span>
          </div>
          <div class="ch-list">${chapRows}</div>
        </div>
      </div>`,
      extraCss: `
        .p4-grid-2 { flex: 1; display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 16px; min-height: 0; }
        .p4-panel { padding: 16px 20px; justify-content: space-between; }
        .panel-head { display: flex; flex-direction: column; gap: 8px; margin-bottom: 10px; }
        .panel-head h2 { font-size: 15.5px; font-weight: 800; color: #0f172a; }
        .panel-sub { font-size: 12px; font-weight: 600; color: #64748b; }
        .kpi-mini-row { display: flex; gap: 8px; flex-wrap: wrap; }
        .kpi-pill { font-size: 12px; font-weight: 600; padding: 3px 10px; border-radius: 999px; }
        .kpi-pill b { font-weight: 800; }
        .kpi-pill.teal { background: #ccfbf1; color: #115e59; }
        .kpi-pill.blue { background: #e0f2fe; color: #075985; }
        .kpi-pill.slate { background: #f1f5f9; color: #334155; }
        .ch-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 11px; }
        .ch-row { display: flex; flex-direction: column; gap: 4px; }
        .ch-top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
        .ch-name { font-size: 13px; font-weight: 700; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 270px; }
        .ch-val { font-size: 12.5px; font-weight: 800; color: #0f172a; flex-shrink: 0; }
        .ch-val em { font-style: normal; color: #0f766e; font-weight: 700; }
        .ch-track { height: 11px; background: #f1f5f9; border-radius: 999px; overflow: hidden; border: 1px solid #e2e8f0; }
        .ch-fill { height: 100%; border-radius: 999px; }
      `,
    };
  }

  // Full-width grouped 10-year CE vs IT vertical bars
  const maxY = Math.max(8, ...rCe.map((v) => v ?? 0), ...rIt.map((v) => v ?? 0));
  const ceilY = Math.ceil(maxY / 5) * 5;
  const W = 1080, H = 355;
  const padL = 48, padR = 20, padT = 30, padB = 36;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const step = plotW / rYears.length;
  const barW = Math.min(28, step * 0.31);
  const gap = 5;

  let grid = "";
  for (let i = 0; i <= 5; i++) {
    const val = Math.round((ceilY / 5) * i);
    const y = padT + plotH - (val / ceilY) * plotH;
    grid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="${i === 0 ? "0" : "4 4"}"/>`;
    grid += `<text x="${padL - 10}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="12.5" font-weight="700" font-family="Vazirmatn">${esc(fa(val))}</text>`;
  }
  let bars = "";
  rYears.forEach((yr, idx) => {
    const cx = padL + idx * step + step / 2;
    const v1 = rCe[idx];
    const v2 = rIt[idx];
    if (v1 != null) {
      const h1 = (v1 / ceilY) * plotH;
      const y1 = padT + plotH - h1;
      bars += `<rect x="${cx - barW - gap / 2}" y="${y1}" width="${barW}" height="${Math.max(2, h1)}" rx="5" fill="#0f766e"/>`;
      bars += `<text x="${cx - barW / 2 - gap / 2}" y="${y1 - 6}" text-anchor="middle" fill="#0f766e" font-size="12" font-weight="800" font-family="Vazirmatn">${esc(fa(v1))}</text>`;
    }
    if (v2 != null) {
      const h2 = (v2 / ceilY) * plotH;
      const y2 = padT + plotH - h2;
      bars += `<rect x="${cx + gap / 2}" y="${y2}" width="${barW}" height="${Math.max(2, h2)}" rx="5" fill="#0284c7"/>`;
      bars += `<text x="${cx + barW / 2 + gap / 2}" y="${y2 - 6}" text-anchor="middle" fill="#0369a1" font-size="12" font-weight="800" font-family="Vazirmatn">${esc(fa(v2))}</text>`;
    }
    bars += `<text x="${cx}" y="${H - 10}" text-anchor="middle" fill="#1e293b" font-size="13.5" font-weight="800" font-family="Vazirmatn">${esc(fa(yr))}</text>`;
  });

  return {
    bodyHtml: `<div class="card">
      <div class="top-bar">
        <div class="legend" style="margin:0">
          <span class="leg-item"><i class="leg-dot" style="background:#0f766e"></i>مهندسی کامپیوتر (۱۲۷۷)</span>
          <span class="leg-item"><i class="leg-dot" style="background:#0284c7"></i>فناوری اطلاعات (۱۲۷۶)</span>
        </div>
        <div class="kpi-mini-row">
          <span class="kpi-pill teal">۱۴۰۵ مهندسی: <b>${esc(fa(lastCe))} تست</b></span>
          <span class="kpi-pill blue">۱۴۰۵ IT: <b>${esc(fa(lastIt))} تست</b></span>
          <span class="kpi-pill slate">میانگین ۵ سال ۱۲۷۷: <b>${esc(fa(avg5Ce))} تست</b></span>
        </div>
      </div>
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;direction:ltr">${grid}${bars}</svg>
    </div>`,
    extraCss: `
      .top-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; gap: 12px; }
      .kpi-mini-row { display: flex; gap: 8px; }
      .kpi-pill { font-size: 12.5px; font-weight: 600; padding: 4px 12px; border-radius: 999px; }
      .kpi-pill b { font-weight: 800; }
      .kpi-pill.teal { background: #ccfbf1; color: #115e59; }
      .kpi-pill.blue { background: #e0f2fe; color: #075985; }
      .kpi-pill.slate { background: #f1f5f9; color: #334155; }
    `,
  };
}

function admissionDualCard({
  leftTitle, leftSub, rankRows, rightTitle, rightSub, pctRows, summaryBadge, fa, esc,
}) {
  const maxRank = Math.max(10, ...rankRows.map((r) => r.rank));
  const maxPct = Math.max(50, ...pctRows.map((p) => p.pct));

  const rankHtml = rankRows.map((r, idx) => {
    const w = Math.max(10, Math.round((r.rank / maxRank) * 100));
    const color = idx === 0 ? "#0f766e" : idx < 3 ? "#0284c7" : "#475569";
    return `<div class="ar-row">
      <div class="ar-lbl">
        <span class="ar-name">${esc(r.name)}</span>
        <span class="ar-n">${esc(fa(r.count))} کارنامه</span>
      </div>
      <div class="ar-track"><div class="ar-fill" style="width:${w}%;background:${color}"></div></div>
      <div class="ar-val">رتبهٔ ${esc(fa(r.rank))}</div>
    </div>`;
  }).join("");

  const pctHtml = pctRows.map((p) => {
    const w = Math.max(4, Math.round((Math.max(0, p.pct) / maxPct) * 100));
    const isAvg = p.highlight;
    const fill = isAvg ? "#0f766e" : p.pct >= 40 ? "#0284c7" : p.pct >= 20 ? "#2563eb" : "#64748b";
    return `<div class="ap-row ${isAvg ? "ap-avg" : ""}">
      <span class="ap-name">${esc(shortSubject(p.name))}</span>
      <div class="ap-track"><div class="ap-fill" style="width:${w}%;background:${fill}"></div></div>
      <span class="ap-val">${esc(fa(p.pct))}٪</span>
    </div>`;
  }).join("");

  return {
    bodyHtml: `<div class="p4-adm-grid">
      <div class="card p4-panel">
        <div class="panel-head-row">
          <div>
            <h2>${esc(leftTitle)}</h2>
            <span class="panel-sub">${esc(leftSub)}</span>
          </div>
          ${summaryBadge ? `<span class="kpi-pill teal">${esc(summaryBadge)}</span>` : ""}
        </div>
        <div class="ar-list">${rankHtml}</div>
      </div>
      <div class="card p4-panel">
        <div class="panel-head-row">
          <div>
            <h2>${esc(rightTitle)}</h2>
            <span class="panel-sub">${esc(rightSub)}</span>
          </div>
        </div>
        <div class="ap-list">${pctHtml}</div>
      </div>
    </div>`,
    extraCss: `
      .p4-adm-grid { flex: 1; display: grid; grid-template-columns: 1.08fr 0.92fr; gap: 16px; min-height: 0; }
      .p4-panel { padding: 16px 20px; }
      .panel-head-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 12px; }
      .panel-head-row h2 { font-size: 15.5px; font-weight: 800; color: #0f172a; }
      .panel-sub { font-size: 12px; font-weight: 600; color: #64748b; }
      .kpi-pill.teal { background: #ccfbf1; color: #115e59; font-size: 12px; font-weight: 800; padding: 4px 11px; border-radius: 999px; white-space: nowrap; }
      .ar-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: ${rankRows.length > 7 ? 8 : 12}px; }
      .ar-row { display: flex; align-items: center; gap: 10px; }
      .ar-lbl { width: 175px; flex-shrink: 0; display: flex; flex-direction: column; }
      .ar-name { font-size: ${rankRows.length > 7 ? 12.5 : 13.5}px; font-weight: 700; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .ar-n { font-size: 11px; font-weight: 600; color: #64748b; }
      .ar-track { flex: 1; height: ${rankRows.length > 7 ? 16 : 20}px; background: #f1f5f9; border-radius: 6px; overflow: hidden; border: 1px solid #e2e8f0; }
      .ar-fill { height: 100%; border-radius: 5px; }
      .ar-val { width: 82px; flex-shrink: 0; font-size: 13.5px; font-weight: 800; color: #0f172a; text-align: left; }
      .ap-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 12px; }
      .ap-row { display: flex; align-items: center; gap: 10px; padding: 3px 6px; border-radius: 8px; }
      .ap-row.ap-avg { background: #f0fdfa; border: 1px solid #99f6e4; padding: 6px 8px; margin-top: 2px; }
      .ap-name { width: 155px; flex-shrink: 0; font-size: 13px; font-weight: 700; color: #1e293b; }
      .ap-avg .ap-name { color: #0f766e; font-weight: 800; }
      .ap-track { flex: 1; height: 18px; background: #f1f5f9; border-radius: 6px; overflow: hidden; border: 1px solid #e2e8f0; }
      .ap-fill { height: 100%; border-radius: 5px; }
      .ap-val { width: 46px; flex-shrink: 0; font-size: 13.5px; font-weight: 800; color: #0f172a; text-align: left; }
      .ap-avg .ap-val { color: #0f766e; }
    `,
  };
}

function examAnalysisMatrixCard({ yearFa, bands, subjects, totalCards, topUnis, fa, esc }) {
  const maxVal = Math.max(55, ...bands.flatMap((b) => b.vals));
  const headCols = subjects.map((s) => `<th>${esc(shortSubject(s))}</th>`).join("");
  const rowsHtml = bands.map((b, bi) => {
    const cells = b.vals.map((v) => {
      const pct = Math.max(3, Math.round((Math.max(0, v) / maxVal) * 100));
      const bg = v >= 45 ? "#0f766e" : v >= 30 ? "#0284c7" : v >= 15 ? "#38bdf8" : "#94a3b8";
      return `<td>
        <div class="mx-cell">
          <span class="mx-num">${esc(fa(v))}٪</span>
          <div class="mx-bar"><div style="width:${pct}%;background:${bg}"></div></div>
        </div>
      </td>`;
    }).join("");
    return `<tr class="${bi === 0 ? "mx-top" : ""}">
      <td class="mx-band"><strong>${esc(b.label)}</strong><small>${esc(fa(b.count))} کارنامه</small></td>
      ${cells}
    </tr>`;
  }).join("");

  const uniChips = topUnis.slice(0, 5).map((u) => (
    `<span class="uni-chip">${esc(u.name)}: <b>رتبهٔ ${esc(fa(u.rank))}</b></span>`
  )).join("");

  return {
    bodyHtml: `<div class="card p4-mx">
      <div class="mx-top-row">
        <div>
          <h2>میانهٔ درصد هر دسته‌درس به تفکیک بازهٔ رتبه در کنکور ${esc(yearFa)}</h2>
          <span class="panel-sub">بر پایهٔ ${esc(fa(totalCards))} کارنامهٔ واقعی سهمیهٔ آزاد مجموعهٔ ۱۲۷۷</span>
        </div>
        <div class="legend" style="margin:0">
          <span class="leg-item"><i class="leg-dot" style="background:#0f766e"></i>۴۵٪ به بالا</span>
          <span class="leg-item"><i class="leg-dot" style="background:#0284c7"></i>۳۰ تا ۴۴٪</span>
          <span class="leg-item"><i class="leg-dot" style="background:#38bdf8"></i>۱۵ تا ۲۹٪</span>
          <span class="leg-item"><i class="leg-dot" style="background:#94a3b8"></i>زیر ۱۵٪</span>
        </div>
      </div>
      <table class="mx-tbl">
        <thead><tr><th style="text-align:right">بازهٔ رتبه</th>${headCols}</tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      ${uniChips ? `<div class="uni-strip"><span class="uni-lbl">میانهٔ قبولی ${esc(yearFa)}:</span>${uniChips}</div>` : ""}
    </div>`,
    extraCss: `
      .p4-mx { padding: 14px 22px; justify-content: space-between; }
      .mx-top-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 6px; }
      .mx-top-row h2 { font-size: 15.5px; font-weight: 800; color: #0f172a; }
      .panel-sub { font-size: 12px; font-weight: 600; color: #64748b; }
      .mx-tbl { width: 100%; border-collapse: separate; border-spacing: 0 5px; }
      .mx-tbl thead th { font-size: 12.5px; font-weight: 800; color: #334155; padding: 3px 8px; text-align: center; }
      .mx-tbl tbody tr { background: #f8fafc; }
      .mx-tbl tbody tr.mx-top { background: #f0fdfa; }
      .mx-tbl tbody td { padding: 6px 10px; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
      .mx-tbl tbody td:first-child { border-right: 1px solid #e2e8f0; border-radius: 0 10px 10px 0; }
      .mx-tbl tbody td:last-child { border-left: 1px solid #e2e8f0; border-radius: 10px 0 0 10px; }
      .mx-band { width: 145px; }
      .mx-band strong { display: block; font-size: 13.5px; font-weight: 800; color: #0f172a; }
      .mx-band small { font-size: 11px; font-weight: 600; color: #64748b; }
      .mx-cell { display: flex; flex-direction: column; align-items: center; gap: 4px; }
      .mx-num { font-size: 14px; font-weight: 800; color: #0f172a; }
      .mx-bar { width: 100%; height: 9px; background: #e2e8f0; border-radius: 999px; overflow: hidden; }
      .mx-bar > div { height: 100%; border-radius: 999px; }
      .uni-strip { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding-top: 8px; border-top: 1px dashed #cbd5e1; }
      .uni-lbl { font-size: 12px; font-weight: 800; color: #475569; }
      .uni-chip { font-size: 12px; font-weight: 600; background: #f1f5f9; border: 1px solid #cbd5e1; padding: 3px 10px; border-radius: 999px; color: #1e293b; }
      .uni-chip b { color: #0f766e; font-weight: 800; }
    `,
  };
}

function coeffCodeDualCard({ weights, unis, fa, esc }) {
  const maxShare = Math.max(30, ...weights.map((w) => w.share));
  const wHtml = weights.map((w) => {
    const pct = Math.max(8, Math.round((w.share / maxShare) * 100));
    const isTop = w.coeff === 4;
    const fill = isTop ? "#0f766e" : w.coeff === 3 ? "#0284c7" : "#64748b";
    return `<div class="cw-row ${isTop ? "cw-top" : ""}">
      <div class="cw-lbl">
        <span class="cw-name">${esc(shortSubject(w.name))}</span>
        <span class="cw-badge ${isTop ? "top" : ""}">ضریب ${esc(fa(w.coeff))}</span>
      </div>
      <div class="cw-track"><div class="cw-fill" style="width:${pct}%;background:${fill}"></div></div>
      <span class="cw-val">${esc(fa(w.share))}٪</span>
    </div>`;
  }).join("");

  const topUnis = unis.slice(0, 7);
  const maxR = Math.max(10, ...topUnis.map((u) => u.rank));
  const uHtml = topUnis.map((u, idx) => {
    const pct = Math.max(10, Math.round((u.rank / maxR) * 100));
    const fill = idx === 0 ? "#0f766e" : idx < 3 ? "#0284c7" : "#475569";
    return `<div class="cu-row">
      <div class="cu-lbl">
        <span class="cu-name">${esc(u.name)}</span>
        <span class="cu-n">${esc(fa(u.count))} کارنامه</span>
      </div>
      <div class="cu-track"><div class="cu-fill" style="width:${pct}%;background:${fill}"></div></div>
      <span class="cu-val">رتبهٔ ${esc(fa(u.rank))}</span>
    </div>`;
  }).join("");

  return {
    bodyHtml: `<div class="p4-adm-grid">
      <div class="card p4-panel">
        <div class="panel-head">
          <h2>سهم هر دسته‌درس در میانگین وزنی (جمع ضرایب ۱۵)</h2>
          <span class="panel-sub">درسِ با ضریب ۴ بیشترین اثر را بر تراز این کد دارد</span>
        </div>
        <div class="cw-list">${wHtml}</div>
      </div>
      <div class="card p4-panel">
        <div class="panel-head">
          <h2>میانهٔ رتبهٔ قبولی دانشگاه‌های برتر در این کد</h2>
          <span class="panel-sub">کارنامه‌های واقعی روزانه (۱۴۰۰ تا ۱۴۰۵)</span>
        </div>
        <div class="cu-list">${uHtml}</div>
      </div>
    </div>`,
    extraCss: `
      .p4-adm-grid { flex: 1; display: grid; grid-template-columns: 0.98fr 1.02fr; gap: 16px; min-height: 0; }
      .p4-panel { padding: 16px 20px; }
      .panel-head { display: flex; flex-direction: column; gap: 3px; margin-bottom: 12px; }
      .panel-head h2 { font-size: 15.5px; font-weight: 800; color: #0f172a; }
      .panel-sub { font-size: 12px; font-weight: 600; color: #64748b; }
      .cw-list, .cu-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 11px; }
      .cw-row { display: flex; align-items: center; gap: 10px; padding: 5px 8px; border-radius: 9px; }
      .cw-row.cw-top { background: #f0fdfa; border: 1px solid #99f6e4; }
      .cw-lbl { width: 195px; flex-shrink: 0; display: flex; align-items: center; justify-content: space-between; gap: 6px; }
      .cw-name { font-size: 13px; font-weight: 700; color: #0f172a; }
      .cw-badge { font-size: 11px; font-weight: 800; padding: 2px 7px; border-radius: 999px; background: #e2e8f0; color: #334155; }
      .cw-badge.top { background: #0f766e; color: #ffffff; }
      .cw-track, .cu-track { flex: 1; height: 18px; background: #f1f5f9; border-radius: 6px; overflow: hidden; border: 1px solid #e2e8f0; }
      .cw-fill, .cu-fill { height: 100%; border-radius: 5px; }
      .cw-val { width: 44px; flex-shrink: 0; font-size: 13.5px; font-weight: 800; color: #0f172a; text-align: left; }
      .cw-top .cw-val { color: #0f766e; }
      .cu-row { display: flex; align-items: center; gap: 10px; }
      .cu-lbl { width: 155px; flex-shrink: 0; display: flex; flex-direction: column; }
      .cu-name { font-size: 13.5px; font-weight: 700; color: #0f172a; }
      .cu-n { font-size: 11px; font-weight: 600; color: #64748b; }
      .cu-val { width: 82px; flex-shrink: 0; font-size: 13.5px; font-weight: 800; color: #0f172a; text-align: left; }
    `,
  };
}

function rankReportCardDual({ rankLabel, subjectRanges, gpaRow, trendYears, aiTrend, swTrend, fa, esc }) {
  const maxPct = Math.max(70, ...subjectRanges.map((s) => s.q3));
  const iqrRows = subjectRanges.map((s) => {
    const leftPct = Math.max(0, (s.q1 / maxPct) * 100);
    const widthPct = Math.max(2, ((s.q3 - s.q1) / maxPct) * 100);
    const medPct = Math.max(0, Math.min(100, (s.median / maxPct) * 100));
    return `<div class="iqr-row">
      <span class="iqr-name">${esc(shortSubject(s.name))}</span>
      <div class="iqr-track">
        <div class="iqr-band" style="left:${leftPct}%;width:${widthPct}%"></div>
        <div class="iqr-dot" style="left:${medPct}%"></div>
      </div>
      <div class="iqr-val">
        <strong>${esc(fa(s.median))}٪</strong>
        <small>(${esc(fa(s.q1))} تا ${esc(fa(s.q3))}٪)</small>
      </div>
    </div>`;
  }).join("");

  // Mini SVG trend for weighted avg across 1400..1405
  const allVals = [...aiTrend, ...swTrend].filter((v) => v != null);
  const yMax = Math.max(30, Math.ceil((Math.max(...allVals) + 8) / 10) * 10);
  const W = 450, H = 290;
  const padL = 42, padR = 20, padT = 24, padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const xPos = (i) => padL + (i / Math.max(1, trendYears.length - 1)) * plotW;
  const yPos = (v) => padT + plotH - (v / yMax) * plotH;

  let grid = "";
  for (let i = 0; i <= 4; i++) {
    const val = Math.round((yMax / 4) * i);
    const y = yPos(val);
    grid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="${i === 0 ? "0" : "4 4"}"/>`;
    grid += `<text x="${padL - 7}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="11.5" font-weight="700" font-family="Vazirmatn">${esc(fa(val))}٪</text>`;
  }
  const xSvg = trendYears.map((yr, i) => (
    `<text x="${xPos(i)}" y="${H - 10}" text-anchor="middle" fill="#1e293b" font-size="12" font-weight="800" font-family="Vazirmatn">${esc(fa(yr))}</text>`
  )).join("");

  const mkLine = (vals, color) => {
    const pts = vals.map((v, i) => (v == null ? null : `${xPos(i)},${yPos(v)}`)).filter(Boolean).join(" ");
    const dots = vals.map((v, i) => (v == null ? "" : `<circle cx="${xPos(i)}" cy="${yPos(v)}" r="5" fill="${color}" stroke="#fff" stroke-width="2"/>`)).join("");
    return `<polyline fill="none" stroke="${color}" stroke-width="3" points="${pts}"/>${dots}`;
  };
  const labels = aiTrend.map((v, i) => (
    v == null ? "" : `<text x="${xPos(i)}" y="${yPos(v) - 11}" text-anchor="middle" fill="#0f766e" font-size="12" font-weight="800" font-family="Vazirmatn" paint-order="stroke" stroke="#fff" stroke-width="4">${esc(fa(v))}٪</text>`
  )).join("");

  return {
    bodyHtml: `<div class="p4-rk-grid">
      <div class="card p4-panel">
        <div class="panel-head-row">
          <div>
            <h2>میانه و نیمهٔ وسط (چارک ۱ تا ۳) درصد دروس</h2>
            <span class="panel-sub">نقطهٔ تیره = میانهٔ واقعی · نوار رنگی = بازهٔ ۵۰٪ میانی کارنامه‌ها</span>
          </div>
          ${gpaRow ? `<span class="kpi-pill teal">میانهٔ معدل: <b>${esc(gpaRow.median)}</b></span>` : ""}
        </div>
        <div class="iqr-list">${iqrRows}</div>
      </div>
      <div class="card p4-panel">
        <div class="panel-head">
          <h2>میانگین وزنی لازم برای ${esc(rankLabel)} در ۶ سال اخیر</h2>
          <div class="legend" style="margin:4px 0 0">
            <span class="leg-item"><i class="leg-dot" style="background:#0f766e"></i>کد هوش مصنوعی</span>
            <span class="leg-item"><i class="leg-dot" style="background:#0284c7"></i>کد نرم‌افزار</span>
          </div>
        </div>
        <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;direction:ltr">${grid}${xSvg}${mkLine(swTrend, "#0284c7")}${mkLine(aiTrend, "#0f766e")}${labels}</svg>
      </div>
    </div>`,
    extraCss: `
      .p4-rk-grid { flex: 1; display: grid; grid-template-columns: 1.18fr 0.82fr; gap: 16px; min-height: 0; }
      .p4-panel { padding: 16px 20px; justify-content: space-between; }
      .panel-head-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 10px; }
      .panel-head-row h2, .panel-head h2 { font-size: 15px; font-weight: 800; color: #0f172a; }
      .panel-sub { font-size: 11.5px; font-weight: 600; color: #64748b; }
      .kpi-pill.teal { background: #ccfbf1; color: #115e59; font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 999px; white-space: nowrap; }
      .iqr-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 15px; }
      .iqr-row { display: flex; align-items: center; gap: 10px; }
      .iqr-name { width: 155px; flex-shrink: 0; font-size: 13px; font-weight: 700; color: #0f172a; }
      .iqr-track { flex: 1; height: 14px; background: #f1f5f9; border-radius: 999px; border: 1px solid #e2e8f0; position: relative; direction: ltr; }
      .iqr-band { position: absolute; top: 1px; bottom: 1px; background: rgba(14, 165, 233, 0.35); border: 1.5px solid #0284c7; border-radius: 999px; }
      .iqr-dot { position: absolute; top: 50%; width: 14px; height: 14px; border-radius: 50%; background: #0f766e; border: 2.5px solid #ffffff; transform: translate(-50%, -50%); box-shadow: 0 1px 4px rgba(15,23,42,0.35); }
      .iqr-val { width: 132px; flex-shrink: 0; display: flex; align-items: baseline; gap: 5px; }
      .iqr-val strong { font-size: 14px; font-weight: 800; color: #0f766e; }
      .iqr-val small { font-size: 11.5px; font-weight: 600; color: #64748b; }
    `,
  };
}

export function buildPhase4Charts({ pkgDir, baseHtml, hbarCard, fa, esc }) {
  const specs = [];

  // =========================================================================
  // CLUSTER A: 10 Remaining Subject Question-Budget Articles (*-questions-per-year)
  // =========================================================================
  const SUBJECT_META = [
    { slug: "artificial-intelligence-questions-per-year", name: "هوش مصنوعی" },
    { slug: "automata-questions-per-year", name: "نظریه زبان‌ها و ماشین‌ها" },
    { slug: "computer-architecture-questions-per-year", name: "معماری کامپیوتر" },
    { slug: "computer-networks-questions-per-year", name: "شبکه‌های کامپیوتری" },
    { slug: "databases-questions-per-year", name: "پایگاه داده‌ها" },
    { slug: "digital-logic-questions-per-year", name: "مدارهای منطقی" },
    { slug: "discrete-math-questions-per-year", name: "ریاضیات گسسته" },
    { slug: "english-questions-per-year", name: "زبان انگلیسی" },
    { slug: "operating-systems-questions-per-year", name: "سیستم‌های عامل" },
    { slug: "statistics-questions-per-year", name: "آمار و احتمال مهندسی" },
  ];

  for (const s of SUBJECT_META) {
    const { tables } = loadArticle(pkgDir, s.slug);
    const tYear = findTable(tables, (h) => h[0] === "سال");
    const tChap = findTable(tables, (h) => h[0]?.startsWith("فصل"));
    const years = tYear.rows.map((r) => parseNum(r[0]));
    const ceCounts = tYear.rows.map((r) => parseNum(r[1]));
    const itCounts = tYear.rows.map((r) => parseNum(r[3]));
    const chapters = tChap
      ? tChap.rows
          .map((r) => ({ name: r[0], total: parseNum(r[4]) ?? 0, share: parseNum(r[5]) ?? 0 }))
          .filter((c) => c.total > 0)
          .sort((a, b) => b.total - a.total)
      : null;

    specs.push({
      slug: s.slug,
      alt: `نمودار بودجه‌بندی سالانه و فصل‌به‌فصل درس ${s.name} در کنکور ارشد کامپیوتر (۱۳۹۶ تا ۱۴۰۵)`,
      caption: `تعداد تست ${s.name} در ۱۰ کنکور اخیر ارشد مهندسی کامپیوتر (۱۲۷۷)${chapters ? " به همراه سهم هر فصل سرفصل ۱۴۰۶" : " در مقایسه با فناوری اطلاعات (۱۲۷۶)"}.`,
      spec: () => baseHtml({
        badge: `بودجه‌بندی ${s.name} · کنکور ارشد`,
        title: `تعداد تست ${s.name} در کنکور ارشد کامپیوتر (۱۳۹۶ تا ۱۴۰۵)`,
        subtitle: chapters
          ? `روند سالانهٔ تعداد تست در مجموعهٔ ۱۲۷۷ و تفکیک سهم فصل‌های رسمی سرفصل ۱۴۰۶`
          : `مقایسهٔ ۱۰ سالهٔ تعداد تست ${s.name} در مهندسی کامپیوتر (۱۲۷۷) و فناوری اطلاعات (۱۲۷۶)`,
        source: "دفترچه‌های رسمی کنکور کارشناسی ارشد ۱۳۸۶–۱۴۰۵ و بانک سؤال کنکور کامپیوتر",
        ...subjectBudgetDualCard({ years, ceCounts, itCounts, chapters, subjectName: s.name, fa, esc }),
      }),
    });
  }

  // =========================================================================
  // CLUSTER B: 12 Top-University Admission Articles
  // =========================================================================
  const SINGLE_UNIS = [
    { slug: "master-computer-sharif-admission", name: "دانشگاه صنعتی شریف" },
    { slug: "master-computer-tehran-admission", name: "دانشگاه تهران" },
    { slug: "master-computer-amirkabir-admission", name: "دانشگاه صنعتی امیرکبیر" },
    { slug: "master-computer-iust-admission", name: "دانشگاه علم و صنعت ایران" },
    { slug: "master-computer-beheshti-admission", name: "دانشگاه شهید بهشتی" },
    { slug: "master-computer-kntu-admission", name: "دانشگاه صنعتی خواجه‌نصیر" },
    { slug: "master-computer-ferdowsi-admission", name: "دانشگاه فردوسی مشهد" },
    { slug: "master-computer-shiraz-admission", name: "دانشگاه شیراز" },
    { slug: "master-computer-iut-admission", name: "دانشگاه صنعتی اصفهان" },
    { slug: "master-computer-tmu-admission", name: "دانشگاه تربیت مدرس" },
    { slug: "master-computer-ui-admission", name: "دانشگاه اصفهان" },
  ];

  for (const u of SINGLE_UNIS) {
    const { tables } = loadArticle(pkgDir, u.slug);
    const tOrient = findTable(tables, (h) => h[0] === "گرایش" && h[2]?.includes("میانه"));
    const tPct = findTable(tables, (h) => h[0] === "درس" && h[1]?.includes("میانه"));
    const allRow = tOrient.rows.find((r) => r[0].includes("همه"));
    const rankRows = tOrient.rows
      .filter((r) => !r[0].includes("همه"))
      .map((r) => ({ name: r[0], count: parseNum(r[1]) ?? 0, rank: parseNum(r[2]) ?? 0 }))
      .filter((r) => r.rank > 0);
    const pctRows = tPct.rows
      .map((r) => ({ name: r[0], pct: parseNum(r[1]) ?? 0, highlight: r[0].includes("میانگین") }))
      .slice(0, 7);
    const totalCards = allRow ? parseNum(allRow[1]) : rankRows.reduce((a, b) => a + b.count, 0);
    const overallRank = allRow ? parseNum(allRow[2]) : null;

    specs.push({
      slug: u.slug,
      alt: `نمودار میانهٔ رتبهٔ قبولی هر گرایش و درصد دروس پذیرفته‌شدگان ارشد کامپیوتر ${u.name}`,
      caption: `رتبهٔ قبولی گرایش‌ها و میانهٔ درصد ۶ دسته‌درس پذیرفته‌شدگان روزانهٔ ${u.name} از ${fa(totalCards)} کارنامهٔ واقعی (۱۴۰۰–۱۴۰۵).`,
      spec: () => baseHtml({
        badge: `قبولی ارشد کامپیوتر · ${fa(totalCards)} کارنامهٔ واقعی`,
        title: `رتبه و درصد قبولی ارشد کامپیوتر ${u.name}`,
        subtitle: `مقایسهٔ میانهٔ رتبهٔ قبولی به تفکیک گرایش و میانگین درصد دروس پذیرفته‌شدگان (سهمیهٔ آزاد، روزانه)`,
        source: `کارنامه‌های واقعی پذیرفته‌شدگان ${u.name} در کنکور ارشد مهندسی کامپیوتر (۱۴۰۰–۱۴۰۵)`,
        ...admissionDualCard({
          leftTitle: "میانهٔ رتبهٔ قبولی هر گرایش",
          leftSub: "رتبهٔ کمتر = رقابت بالاتر در گرایش",
          rankRows,
          rightTitle: "میانهٔ درصد دروس پذیرفته‌شدگان",
          rightSub: "درصد میانه در هر ۶ دسته‌درس دفترچه",
          pctRows,
          summaryBadge: overallRank ? `میانهٔ کل: رتبهٔ ${fa(overallRank)}` : null,
          fa,
          esc,
        }),
      }),
    });
  }

  // 12th University article: Kharazmi / Alzahra / Tabriz / Malek Ashtar
  {
    const slug = "master-computer-kharazmi-alzahra-tabriz-malekashtar-admission";
    const { tables } = loadArticle(pkgDir, slug);
    const tUni = tables[0];
    const tCombos = tables[3];
    const rankRows = tUni.rows.map((r) => ({
      name: r[0].replace(/^دانشگاه\s+(صنعتی\s+)?/, ""),
      count: parseNum(r[1]) ?? 0,
      rank: parseNum(r[2]) ?? 0,
    }));
    const pctRows = tCombos.rows.map((r) => ({
      name: r[0],
      pct: parseNum(r[2]) ?? 0,
      highlight: false,
    }));
    const totalCards = rankRows.reduce((a, b) => a + b.count, 0);
    specs.push({
      slug,
      alt: "نمودار مقایسهٔ میانهٔ رتبه و میانگین تخصصی قبولی دانشگاه‌های خوارزمی، الزهرا، تبریز و مالک اشتر",
      caption: `مقایسهٔ میانهٔ رتبهٔ قبولی و میانگین درصد ۴ دسته‌درس تخصصی در خوارزمی، الزهرا، تبریز و مالک اشتر (${fa(totalCards)} کارنامه).`,
      spec: () => baseHtml({
        badge: `مقایسهٔ ۴ دانشگاه · ${fa(totalCards)} کارنامهٔ واقعی`,
        title: "رتبه و درصد قبولی خوارزمی، الزهرا، تبریز و مالک اشتر",
        subtitle: "میانهٔ رتبهٔ قبولی هر دانشگاه و میانگین چهار دسته‌درس تخصصی در گرایش‌های اصلی",
        source: "کارنامه‌های واقعی پذیرفته‌شدگان ارشد مهندسی کامپیوتر (۱۴۰۰–۱۴۰۵)",
        ...admissionDualCard({
          leftTitle: "میانهٔ رتبهٔ قبولی ۴ دانشگاه",
          leftSub: "بازهٔ رقابتی رتبه‌های ۴۸۰ تا ۶۶۰ سهمیهٔ آزاد",
          rankRows,
          rightTitle: "میانگین چهار تخصصی به تفکیک گرایش",
          rightSub: "درصد میانهٔ بستهٔ تخصصی پذیرفته‌شدگان",
          pctRows,
          summaryBadge: `${fa(totalCards)} کارنامه`,
          fa,
          esc,
        }),
      }),
    });
  }

  // =========================================================================
  // CLUSTER C: 4 Remaining Exam Year Analyses (1400..1403)
  // =========================================================================
  for (const yr of [1400, 1401, 1402, 1403]) {
    const slug = `exam-${yr}-analysis`;
    const yrFa = fa(yr);
    const { tables } = loadArticle(pkgDir, slug);
    const tBands = findTable(tables, (h) => h[0] === "گروه رتبه" && h.length >= 8);
    const tUnis = findTable(tables, (h) => h[0] === "دانشگاه" && h[2]?.includes("میانه"));
    const subjHeaders = (tBands.headers || tBands.columns).slice(2, 8);
    const bands = tBands.rows.map((r) => ({
      label: r[0],
      count: parseNum(r[1]) ?? 0,
      vals: r.slice(2, 8).map((c) => parseNum(c) ?? 0),
    }));
    const totalCards = bands.reduce((a, b) => a + b.count, 0);
    const topUnis = tUnis
      ? tUnis.rows.map((r) => ({ name: r[0], rank: parseNum(r[2]) ?? 0 })).filter((u) => u.rank > 0)
      : [];

    specs.push({
      slug,
      alt: `جدول تصویری تحلیل درصدهای کنکور ارشد مهندسی کامپیوتر ${yrFa} به تفکیک بازهٔ رتبه و درس`,
      caption: `میانهٔ درصد ۶ دسته‌درس در ۵ بازهٔ رتبه و میانهٔ قبولی دانشگاه‌های برتر در کنکور ارشد کامپیوتر ${yrFa} (${fa(totalCards)} کارنامه).`,
      spec: () => baseHtml({
        badge: `تحلیل کنکور ${yrFa} · ${fa(totalCards)} کارنامهٔ واقعی`,
        title: `کارنامه‌ها و درصدهای کنکور ارشد کامپیوتر ${yrFa}`,
        subtitle: `نقشهٔ کامل میانهٔ درصد هر دسته‌درس در ۵ بازهٔ رتبه و سطح قبولی دانشگاه‌های برتر`,
        source: `کارنامه‌های واقعی کنکور کارشناسی ارشد مهندسی کامپیوتر ${yrFa} (سهمیهٔ آزاد)`,
        ...examAnalysisMatrixCard({ yearFa: yrFa, bands, subjects: subjHeaders, totalCards, topUnis, fa, esc }),
      }),
    });
  }

  // =========================================================================
  // CLUSTER D: 4 Coefficient-Code Guides (coefficient-code-1..4)
  // =========================================================================
  const COEFF_META = [
    { slug: "coefficient-code-1-network-security", codeFa: "۱", name: "شبکه و رایانش امن" },
    { slug: "coefficient-code-2-artificial-intelligence", codeFa: "۲", name: "هوش مصنوعی و رباتیک" },
    { slug: "coefficient-code-3-architecture", codeFa: "۳", name: "معماری سیستم‌های کامپیوتری" },
    { slug: "coefficient-code-4-software", codeFa: "۴", name: "نرم‌افزار، الگوریتم و بیوانفورماتیک" },
  ];

  for (const c of COEFF_META) {
    const { tables } = loadArticle(pkgDir, c.slug);
    const tW = findTable(tables, (h) => h[0] === "درس" && h[1] === "ضریب");
    const tUni = [...tables].reverse().find((t) => (t.headers || t.columns)[0] === "دانشگاه");
    const weights = tW.rows.map((r) => ({
      name: r[0],
      coeff: parseNum(r[1]) ?? 0,
      share: parseNum(r[2]) ?? 0,
    }));
    const unis = tUni.rows.map((r) => ({
      name: r[0],
      count: parseNum(r[1]) ?? 0,
      rank: parseNum(r[2]) ?? 0,
    }));

    specs.push({
      slug: c.slug,
      alt: `نمودار ضرایب دروس و میانهٔ رتبهٔ قبولی دانشگاه‌ها در کد ضریب ${c.codeFa} (${c.name})`,
      caption: `سهم هر دسته‌درس در میانگین وزنی کد ضریب ${c.codeFa} و میانهٔ رتبهٔ قبولی دانشگاه‌های برتر در این کد (۱۴۰۰–۱۴۰۵).`,
      spec: () => baseHtml({
        badge: `کد ضریب ${c.codeFa} ارشد مهندسی کامپیوتر`,
        title: `سهم دروس و رتبه‌های قبولی کد ${c.codeFa} (${c.name})`,
        subtitle: "توزیع ضرایب میانگین وزنی در کنار میانهٔ رتبهٔ قبولی دانشگاه‌های برتر از کارنامه‌های واقعی",
        source: "کارنامه‌های واقعی کنکور کارشناسی ارشد مهندسی کامپیوتر (۱۴۰۰–۱۴۰۵)",
        ...coeffCodeDualCard({ weights, unis, fa, esc }),
      }),
    });
  }

  // =========================================================================
  // CLUSTER E: 7 Remaining Rank Report-Card Windows (10, 20, 50, 200, 300, 500, 1000)
  // =========================================================================
  for (const rk of [10, 20, 50, 200, 300, 500, 1000]) {
    const slug = `master-computer-rank-${rk}-report-card`;
    const rkFa = fa(rk);
    const { tables } = loadArticle(pkgDir, slug);
    const tTrend = findTable(tables, (h) => h[0] === "کد ضریب");
    const tSubj = findTable(tables, (h) => h[0] === "درس" && h[1] === "میانه");
    const trendYears = (tTrend.headers || tTrend.columns).slice(1).map((y) => parseNum(y));
    const aiTrend = tTrend.rows[0].slice(1).map((c) => parseNum(c));
    const swTrend = (tTrend.rows[1] || tTrend.rows[0]).slice(1).map((c) => parseNum(c));
    const subjectRanges = tSubj.rows
      .slice(0, 6)
      .map((r) => {
        const range = parseRange(r[2]) || [0, 0];
        return { name: r[0], median: parseNum(r[1]) ?? 0, q1: range[0], q3: range[1] };
      });
    const gpaEntry = tSubj.rows.find((r) => r[0].includes("معدل"));
    const gpaRow = gpaEntry ? { median: gpaEntry[1] } : null;

    specs.push({
      slug,
      alt: `نمودار بازه و میانهٔ درصد دروس و روند ۶ سالهٔ کارنامهٔ رتبهٔ ${rkFa} ارشد کامپیوتر`,
      caption: `میانه و نیمهٔ وسط درصد هر ۶ دسته‌درس برای رتبهٔ حدود ${rkFa} به همراه روند میانگین وزنی لازم در ۱۴۰۰ تا ۱۴۰۵.`,
      spec: () => baseHtml({
        badge: `کارنامهٔ رتبهٔ ${rkFa} · داده‌های ۱۴۰۰–۱۴۰۵`,
        title: `درصدها و میانگین وزنی لازم برای رتبهٔ ${rkFa} ارشد کامپیوتر`,
        subtitle: `میانه و بازهٔ ۵۰٪ میانی کارنامه‌های واقعی در کنار تغییر سطح رقابت ۶ سال اخیر`,
        source: "بانک کارنامه‌های واقعی کنکور کارشناسی ارشد مهندسی کامپیوتر (۱۴۰۰–۱۴۰۵)",
        ...rankReportCardDual({
          rankLabel: `رتبهٔ ${rkFa}`,
          subjectRanges,
          gpaRow,
          trendYears,
          aiTrend,
          swTrend,
          fa,
          esc,
        }),
      }),
    });
  }

  // =========================================================================
  // CLUSTER F: 5 Specialization Admission Articles
  // =========================================================================
  const SPEC_META = [
    { slug: "master-ai-admission-ranks", name: "هوش مصنوعی و رباتیک" },
    { slug: "master-software-admission-ranks", name: "مهندسی نرم‌افزار" },
    { slug: "master-architecture-admission-ranks", name: "معماری سیستم‌های کامپیوتری" },
    { slug: "master-networks-admission-ranks", name: "شبکه‌های کامپیوتری" },
    { slug: "master-secure-computing-admission-ranks", name: "رایانش امن" },
  ];

  for (const sp of SPEC_META) {
    const { tables } = loadArticle(pkgDir, sp.slug);
    const tUni = findTable(tables, (h) => h[0] === "دانشگاه" && h[2]?.includes("میانه"));
    const tPct = findTable(tables, (h) => h[0] === "درس" && h[1]?.includes("میانه"));
    const allRow = tUni.rows.find((r) => r[0].includes("همه"));
    const rankRows = tUni.rows
      .filter((r) => !r[0].includes("همه"))
      .map((r) => ({ name: r[0], count: parseNum(r[1]) ?? 0, rank: parseNum(r[2]) ?? 0 }))
      .filter((r) => r.rank > 0)
      .slice(0, 9);
    const pctRows = tPct.rows
      .map((r) => ({ name: r[0], pct: parseNum(r[1]) ?? 0, highlight: r[0].includes("میانگین") }))
      .slice(0, 7);
    const totalCards = allRow ? parseNum(allRow[1]) : rankRows.reduce((a, b) => a + b.count, 0);
    const overallRank = allRow ? parseNum(allRow[2]) : null;

    specs.push({
      slug: sp.slug,
      alt: `نمودار میانهٔ رتبهٔ قبولی دانشگاه‌های برتر و درصد دروس گرایش ${sp.name} ارشد کامپیوتر`,
      caption: `مقایسهٔ رتبهٔ قبولی دانشگاه‌ها و میانهٔ درصد دروس پذیرفته‌شدگان روزانهٔ گرایش ${sp.name} (${fa(totalCards)} کارنامه).`,
      spec: () => baseHtml({
        badge: `گرایش ${sp.name} · ${fa(totalCards)} کارنامه`,
        title: `رتبه و درصد قبولی ارشد ${sp.name} به تفکیک دانشگاه`,
        subtitle: "میانهٔ رتبهٔ قبولی در دانشگاه‌های برتر در کنار میانگین درصد دروس پذیرفته‌شدگان (سهمیهٔ آزاد)",
        source: `کارنامه‌های واقعی قبولی گرایش ${sp.name} در ارشد مهندسی کامپیوتر (۱۴۰۰–۱۴۰۵)`,
        ...admissionDualCard({
          leftTitle: `دانشگاه‌های برتر ${sp.name}`,
          leftSub: "میانهٔ رتبهٔ قبولی سهمیهٔ آزاد روزانه",
          rankRows,
          rightTitle: "میانهٔ درصد دروس پذیرفته‌شدگان",
          rightSub: "درصد میانه در هر ۶ دسته‌درس",
          pctRows,
          summaryBadge: overallRank ? `میانهٔ کل: رتبهٔ ${fa(overallRank)}` : null,
          fa,
          esc,
        }),
      }),
    });
  }

  // =========================================================================
  // CLUSTER G: 6 High-Demand Comparison, Admissions, Quota & IT Pillars
  // =========================================================================

  // G1: Sharif vs Tehran vs Amirkabir vs IUST comparison
  {
    const slug = "sharif-tehran-amirkabir-comparison";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0]; // گرایش | صنعتی شریف | دانشگاه تهران | صنعتی امیرکبیر | علم و صنعت
    const t3 = tables[3]; // دانشگاه | تعداد کارنامه | میانهٔ معدل | زیر ۱۶
    const tracks = t0.rows.slice(0, 5).map((r) => ({
      name: r[0],
      vals: [parseNum(r[1]), parseNum(r[2]), parseNum(r[3]), parseNum(r[4])],
    }));
    const uniColors = [
      { name: "صنعتی شریف", color: "#0f766e" },
      { name: "دانشگاه تهران", color: "#0284c7" },
      { name: "صنعتی امیرکبیر", color: "#2563eb" },
      { name: "علم و صنعت", color: "#7c3aed" },
    ];
    const maxR = Math.max(100, ...tracks.flatMap((t) => t.vals.filter((v) => v != null)));
    const groupsHtml = tracks.map((t) => {
      const bars = t.vals.map((v, idx) => {
        if (v == null) return `<div class="cmp-bar-row muted"><span class="cmp-u">${esc(uniColors[idx].name)}</span><span class="cmp-na">— دادهٔ کافی نیست</span></div>`;
        const w = Math.max(8, Math.round((v / maxR) * 100));
        return `<div class="cmp-bar-row">
          <span class="cmp-u">${esc(uniColors[idx].name)}</span>
          <div class="cmp-track"><div class="cmp-fill" style="width:${w}%;background:${uniColors[idx].color}"></div></div>
          <span class="cmp-v">رتبهٔ ${esc(fa(v))}</span>
        </div>`;
      }).join("");
      return `<div class="cmp-group"><h3>${esc(t.name)}</h3>${bars}</div>`;
    }).join("");
    const gpaPills = t3.rows.map((r) => (
      `<span class="gpa-pill">${esc(r[0])}: <b>${esc(r[1])} کارنامه</b> · میانهٔ معدل <b>${esc(r[2])}</b></span>`
    )).join("");

    specs.push({
      slug,
      alt: "مقایسهٔ میانهٔ رتبهٔ قبولی ارشد کامپیوتر در صنعتی شریف، دانشگاه تهران، امیرکبیر و علم و صنعت",
      caption: "مقایسهٔ مستقیم میانهٔ رتبهٔ قبولی در ۵ گرایش اصلی میان چهار دانشگاه برتر مهندسی کامپیوتر ایران (۱۴۰۰–۱۴۰۵).",
      spec: () => baseHtml({
        badge: "مقایسهٔ ۴ دانشگاه برتر ارشد کامپیوتر",
        title: "شریف، دانشگاه تهران، امیرکبیر و علم و صنعت در یک نگاه",
        subtitle: "میانهٔ رتبهٔ قبولی سهمیهٔ آزاد روزانه به تفکیک گرایش (رتبهٔ کمتر = رقابت فشرده‌تر)",
        source: "۳۹۱ کارنامهٔ واقعی پذیرفته‌شدگان چهار دانشگاه برتر (۱۴۰۰–۱۴۰۵)",
        bodyHtml: `<div class="card p4-cmp">
          <div class="cmp-grid">${groupsHtml}</div>
          <div class="gpa-strip">${gpaPills}</div>
        </div>`,
        extraCss: `
          .p4-cmp { padding: 14px 20px; justify-content: space-between; }
          .cmp-grid { flex: 1; display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px 22px; align-content: center; }
          .cmp-group { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 10px 14px; display: flex; flex-direction: column; gap: 5px; }
          .cmp-group:last-child { grid-column: 1 / -1; }
          .cmp-group h3 { font-size: 13.5px; font-weight: 800; color: #0f172a; margin-bottom: 2px; }
          .cmp-bar-row { display: flex; align-items: center; gap: 8px; }
          .cmp-bar-row.muted { opacity: 0.5; }
          .cmp-u { width: 105px; flex-shrink: 0; font-size: 11.5px; font-weight: 700; color: #334155; }
          .cmp-track { flex: 1; height: 13px; background: #e2e8f0; border-radius: 999px; overflow: hidden; }
          .cmp-fill { height: 100%; border-radius: 999px; }
          .cmp-v { width: 68px; flex-shrink: 0; font-size: 12px; font-weight: 800; color: #0f172a; text-align: left; }
          .cmp-na { font-size: 11px; color: #64748b; }
          .gpa-strip { display: flex; gap: 8px; flex-wrap: wrap; justify-content: space-between; padding-top: 8px; border-top: 1px dashed #cbd5e1; margin-top: 6px; }
          .gpa-pill { font-size: 11.5px; font-weight: 600; color: #334155; background: #f1f5f9; padding: 3px 10px; border-radius: 999px; }
          .gpa-pill b { color: #0f766e; font-weight: 800; }
        `,
      }),
    });
  }

  // G2: admitted-ranks-by-university (Top 12 programs IQR + median rank)
  {
    const slug = "admitted-ranks-by-university";
    const { tables } = loadArticle(pkgDir, slug);
    const t1 = tables[1]; // رشته‌محل | تعداد کارنامه | میانهٔ رتبه | نیمهٔ وسط | بالاترین...
    const rows = t1.rows.slice(0, 12).map((r) => {
      const range = parseRange(r[3]) || [parseNum(r[2]), parseNum(r[2])];
      return {
        label: r[0],
        count: parseNum(r[1]) ?? 0,
        median: parseNum(r[2]) ?? 0,
        q1: range[0],
        q3: range[1],
      };
    });
    const maxR = Math.max(...rows.map((r) => r.q3));
    const items = rows.map((r, idx) => ({
      label: r.label,
      value: r.median,
      display: `رتبهٔ ${fa(r.median)}`,
      tag: `بازه ${fa(r.q1)}–${fa(r.q3)}`,
      tagBg: idx < 4 ? "#ccfbf1" : "#e0f2fe",
      tagColor: idx < 4 ? "#115e59" : "#075985",
      color: idx < 4 ? "#0f766e" : idx < 8 ? "#0284c7" : "#2563eb",
    }));
    specs.push({
      slug,
      alt: "نمودار میانه و نیمهٔ وسط رتبهٔ قبولی ۱۲ رشته‌محل برتر کنکور ارشد مهندسی کامپیوتر",
      caption: "رتبه‌بندی ۱۲ رشته‌محل پررقابت ارشد مهندسی کامپیوتر بر اساس میانهٔ رتبهٔ قبولی و بازهٔ ۵۰٪ میانی کارنامه‌ها (۱۴۰۰–۱۴۰۵).",
      spec: () => baseHtml({
        badge: "مرجع رتبه‌های قبولی · ۲۶ رشته‌محل",
        title: "میانهٔ رتبهٔ قبولی ۱۲ رشته‌محل برتر ارشد کامپیوتر",
        subtitle: "از هوش مصنوعی شریف (میانهٔ ۱۵) تا گرایش‌های برتر تهران، امیرکبیر و علم و صنعت",
        source: "کارنامه‌های واقعی پذیرفته‌شدگان روزانه سهمیهٔ آزاد (۱۴۰۰–۱۴۰۵)",
        ...hbarCard({
          items,
          maxVal: Math.max(...rows.map((r) => r.median)) * 1.08,
          labelWidth: 235,
          rowGap: 7,
          footerNote: "اعداد داخل برچسب، «نیمهٔ وسط» (چارک اول تا سوم رتبه‌های قبولی) هر رشته‌محل را نشان می‌دهند.",
        }),
      }),
    });
  }

  // G3: admission-percentages-by-university (Top 10 programs median specialized vs math/lang)
  {
    const slug = "admission-percentages-by-university";
    const { tables } = loadArticle(pkgDir, slug);
    const t1 = tables[1]; // رشته‌محل | تعداد کارنامه | میانهٔ متوسط تخصصی | میانهٔ ریاضی | میانهٔ زبان | ریاضی صفر...
    const rows = t1.rows.slice(0, 10).map((r) => ({
      label: r[0],
      spec: parseNum(r[2]) ?? 0,
      math: parseNum(r[3]) ?? 0,
      lang: parseNum(r[4]) ?? 0,
      zeroMath: parseNum(r[5]) ?? 0,
    }));
    const items = rows.map((r, idx) => ({
      label: r.label,
      value: r.spec,
      display: `تخصصی ${fa(r.spec)}٪`,
      tag: `ریاضی ${fa(r.math)}٪ · زبان ${fa(r.lang)}٪`,
      tagBg: "#f1f5f9",
      tagColor: "#334155",
      color: idx < 3 ? "#0f766e" : idx < 7 ? "#0284c7" : "#2563eb",
    }));
    specs.push({
      slug,
      alt: "نمودار میانهٔ درصد دروس تخصصی، ریاضی و زبان برای قبولی در ۱۰ رشته‌محل برتر ارشد کامپیوتر",
      caption: "میانهٔ درصد تخصصی، ریاضی و زبان در ۱۰ رشته‌محل برتر ارشد مهندسی کامپیوتر بر اساس کارنامه‌های واقعی ۱۴۰۰ تا ۱۴۰۵.",
      spec: () => {
        const card = hbarCard({
          items,
          maxVal: 60,
          labelWidth: 215,
          rowGap: 7,
          footerNote: "میله‌ها میانهٔ میانگین چهار دسته‌درس تخصصی را نشان می‌دهند و برچسب کنار هر میله میانهٔ ریاضی و زبان را نمایش می‌دهد.",
        });
        return baseHtml({
          badge: "درصد قبولی دانشگاه‌ها · ۲۶ رشته‌محل",
          title: "میانهٔ درصد تخصصی، ریاضی و زبان در ۱۰ رشته‌محل برتر",
          subtitle: "مقایسهٔ سطح واقعی درصدها برای قبولی در شریف، دانشگاه تهران، امیرکبیر و علم و صنعت",
          source: "کارنامه‌های واقعی پذیرفته‌شدگان روزانه سهمیهٔ آزاد (۱۴۰۰–۱۴۰۵)",
          bodyHtml: card.bodyHtml,
          extraCss: `${card.extraCss}
            .hbar-track { height: 18px; }
            .hbar-val { width: 255px; white-space: nowrap; }
            .row-tag { white-space: nowrap; }
          `,
        });
      },
    });
  }

  // G4: quota-5-percent-ranks
  {
    const slug = "quota-5-percent-ranks";
    const { tables } = loadArticle(pkgDir, slug);
    const tMap = tables[1]; // میانگین وزنی | ۱۴۰۳ آزاد | ۱۴۰۳ سهمیهٔ ۵٪ | ۱۴۰۴ آزاد | ۱۴۰۴ سهمیهٔ ۵٪
    const tUni = tables[2]; // رشته‌محل (روزانه) | تعداد کارنامه | میانهٔ رتبهٔ داخل سهمیه
    const mapRows = tMap.rows.map((r) => ({
      avg: parseNum(r[0]) ?? 0,
      free1404: parseNum(r[3]) ?? 0,
      q5_1404: parseNum(r[4]) ?? 0,
      free1403: parseNum(r[1]) ?? 0,
      q5_1403: parseNum(r[2]) ?? 0,
    }));
    const uniRows = tUni.rows.slice(0, 8).map((r) => ({
      name: r[0],
      count: parseNum(r[1]) ?? 0,
      rank: parseNum(r[2]) ?? 0,
    }));
    const maxUniR = Math.max(10, ...uniRows.map((u) => u.rank));
    const mapHtml = mapRows.map((m) => (
      `<tr>
        <td><strong>${esc(fa(m.avg))}٪</strong></td>
        <td><span class="q-free">${esc(fa(m.free1403))}</span></td>
        <td><span class="q-five">${esc(fa(m.q5_1403))}</span></td>
        <td><span class="q-free">${esc(fa(m.free1404))}</span></td>
        <td><span class="q-five">${esc(fa(m.q5_1404))}</span></td>
      </tr>`
    )).join("");
    const uniHtml = uniRows.map((u, idx) => {
      const w = Math.max(10, Math.round((u.rank / maxUniR) * 100));
      return `<div class="qu-row">
        <div class="qu-lbl"><span class="qu-name">${esc(u.name)}</span><span class="qu-n">${esc(fa(u.count))} کارنامه</span></div>
        <div class="qu-track"><div class="qu-fill" style="width:${w}%;background:${idx < 3 ? "#0f766e" : "#0284c7"}"></div></div>
        <span class="qu-val">رتبهٔ ${esc(fa(u.rank))}</span>
      </div>`;
    }).join("");

    specs.push({
      slug,
      alt: "نمودار مقایسهٔ رتبهٔ سهمیهٔ ۵ درصد با سهمیهٔ آزاد و میانهٔ قبولی ۸ رشته‌محل برتر",
      caption: "تبدیل میانگین وزنی به رتبه در سهمیهٔ آزاد در برابر سهمیهٔ ۵٪ (۱۴۰۳ و ۱۴۰۴) و میانهٔ رتبهٔ داخل سهمیه در ۸ رشته‌محل برتر.",
      spec: () => baseHtml({
        badge: "سهمیهٔ ۵٪ ایثارگران · تحلیل عددی",
        title: "مقایسهٔ رتبهٔ سهمیهٔ ۵٪ با سهمیهٔ آزاد و قبولی رشته‌محل‌ها",
        subtitle: "یک میانگین وزنی یکسان در ۱۴۰۳ و ۱۴۰۴ چه رتبه‌ای در دو سهمیه ساخته و رتبه‌های قبولی چقدرند؟",
        source: "کارنامه‌های واقعی سهمیهٔ ۵٪ و سهمیهٔ آزاد ارشد مهندسی کامپیوتر (۱۴۰۰–۱۴۰۵)",
        bodyHtml: `<div class="p4-q-grid">
          <div class="card p4-panel">
            <div class="panel-head">
              <h2>میانگین وزنی یکسان: رتبهٔ آزاد در برابر ۵٪</h2>
              <span class="panel-sub">رتبهٔ داخل سهمیهٔ ۵٪ در همان میانگین وزنی (حدود ۱۰ تا ۱۲ برابر بهتر)</span>
            </div>
            <table class="q-tbl">
              <thead><tr><th>میانگین وزنی</th><th>۱۴۰۳ آزاد</th><th>۱۴۰۳ (۵٪)</th><th>۱۴۰۴ آزاد</th><th>۱۴۰۴ (۵٪)</th></tr></thead>
              <tbody>${mapHtml}</tbody>
            </table>
          </div>
          <div class="card p4-panel">
            <div class="panel-head">
              <h2>میانهٔ رتبهٔ داخل سهمیهٔ ۵٪ (روزانه)</h2>
              <span class="panel-sub">۸ رشته‌محل پررقابت در سهمیهٔ ۵٪</span>
            </div>
            <div class="qu-list">${uniHtml}</div>
          </div>
        </div>`,
        extraCss: `
          .p4-q-grid { flex: 1; display: grid; grid-template-columns: 0.92fr 1.08fr; gap: 16px; min-height: 0; }
          .p4-panel { padding: 16px 20px; }
          .panel-head { display: flex; flex-direction: column; gap: 3px; margin-bottom: 12px; }
          .panel-head h2 { font-size: 15px; font-weight: 800; color: #0f172a; }
          .panel-sub { font-size: 11.5px; font-weight: 600; color: #64748b; }
          .q-tbl { width: 100%; border-collapse: separate; border-spacing: 0 10px; margin-top: 8px; }
          .q-tbl th { font-size: 12px; font-weight: 800; color: #475569; padding: 6px; text-align: center; }
          .q-tbl td { background: #f8fafc; padding: 12px 6px; text-align: center; font-size: 14px; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
          .q-tbl td:first-child { border-right: 1px solid #e2e8f0; border-radius: 0 10px 10px 0; color: #0f172a; }
          .q-tbl td:last-child { border-left: 1px solid #e2e8f0; border-radius: 10px 0 0 10px; }
          .q-free { font-weight: 700; color: #475569; }
          .q-five { font-weight: 800; color: #0f766e; background: #ccfbf1; padding: 3px 10px; border-radius: 999px; }
          .qu-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 9px; }
          .qu-row { display: flex; align-items: center; gap: 9px; }
          .qu-lbl { width: 195px; flex-shrink: 0; display: flex; flex-direction: column; }
          .qu-name { font-size: 12.5px; font-weight: 700; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
          .qu-n { font-size: 10.5px; font-weight: 600; color: #64748b; }
          .qu-track { flex: 1; height: 15px; background: #f1f5f9; border-radius: 6px; overflow: hidden; border: 1px solid #e2e8f0; }
          .qu-fill { height: 100%; border-radius: 5px; }
          .qu-val { width: 72px; flex-shrink: 0; font-size: 13px; font-weight: 800; color: #0f172a; text-align: left; }
        `,
      }),
    });
  }

  // G5: quota-5-percent-admissions-by-university
  {
    const slug = "quota-5-percent-admissions-by-university";
    const { tables } = loadArticle(pkgDir, slug);
    const tSubj = tables[0]; // درس | سهمیهٔ ۵٪ (میانه) | سهمیهٔ آزاد (میانه)
    const tUni = tables[1]; // دانشگاه | قبولی ۵٪ | میانهٔ رتبه (۵٪) | قبولی آزاد | میانهٔ رتبه (آزاد)
    const subjRows = tSubj.rows
      .filter((r) => !r[0].includes("معدل") && !r[0].includes("رتبه") && !r[0].includes("میانگین"))
      .slice(0, 6)
      .map((r) => ({
        name: r[0],
        q5: parseNum(r[1]) ?? 0,
        free: parseNum(r[2]) ?? 0,
      }));
    const gpaRow = tSubj.rows.find((r) => r[0].includes("معدل"));
    const uniRows = tUni.rows.slice(0, 8).map((r) => ({
      name: r[0],
      q5Count: parseNum(r[1]) ?? 0,
      q5Rank: parseNum(r[2]) ?? 0,
      freeRank: parseNum(r[4]),
    }));
    const maxPct = Math.max(45, ...subjRows.flatMap((s) => [s.q5, s.free]));
    const sHtml = subjRows.map((s) => {
      const w5 = Math.max(3, Math.round((s.q5 / maxPct) * 100));
      const wf = Math.max(3, Math.round((s.free / maxPct) * 100));
      return `<div class="qs-row">
        <span class="qs-name">${esc(shortSubject(s.name))}</span>
        <div class="qs-bars">
          <div class="qs-line"><div class="qs-tr"><div class="qs-fl teal" style="width:${w5}%"></div></div><span>${esc(fa(s.q5))}٪</span></div>
          <div class="qs-line"><div class="qs-tr"><div class="qs-fl blue" style="width:${wf}%"></div></div><span>${esc(fa(s.free))}٪</span></div>
        </div>
      </div>`;
    }).join("");
    const uHtml = uniRows.map((u) => (
      `<tr>
        <td class="u-name">${esc(u.name)}</td>
        <td><span class="q-five">رتبهٔ ${esc(fa(u.q5Rank))}</span></td>
        <td class="u-free">${u.freeRank != null ? `رتبهٔ ${esc(fa(u.freeRank))}` : "—"}</td>
        <td class="u-cnt">${esc(fa(u.q5Count))} کارنامه</td>
      </tr>`
    )).join("");

    specs.push({
      slug,
      alt: "مقایسهٔ درصد دروس و میانهٔ رتبهٔ قبولی سهمیهٔ ۵٪ با سهمیهٔ آزاد در دانشگاه‌های برتر",
      caption: "مقایسهٔ میانهٔ درصد هر دسته‌درس و میانهٔ رتبهٔ قبولی دانشگاه‌های برتر بین پذیرفته‌شدگان سهمیهٔ ۵٪ و سهمیهٔ آزاد.",
      spec: () => baseHtml({
        badge: "قبولی سهمیهٔ ۵٪ به تفکیک دانشگاه",
        title: "تفاوت درصدها و رتبهٔ قبولی سهمیهٔ ۵٪ با سهمیهٔ آزاد",
        subtitle: "مقایسهٔ مستقیم ۶ دسته‌درس و ۸ دانشگاه برتر بر پایهٔ کارنامه‌های واقعی ۱۴۰۰ تا ۱۴۰۵",
        source: "کارنامه‌های واقعی پذیرفته‌شدگان سهمیهٔ ۵٪ و آزاد ارشد مهندسی کامپیوتر",
        bodyHtml: `<div class="p4-adm-grid">
          <div class="card p4-panel">
            <div class="panel-head">
              <h2>میانهٔ درصد دروس: سهمیهٔ ۵٪ در برابر آزاد</h2>
              <div class="legend" style="margin:4px 0 0">
                <span class="leg-item"><i class="leg-dot" style="background:#0f766e"></i>سهمیهٔ ۵٪</span>
                <span class="leg-item"><i class="leg-dot" style="background:#0284c7"></i>سهمیهٔ آزاد</span>
                ${gpaRow ? `<span class="kpi-gpa">میانهٔ معدل: ${esc(gpaRow[1])} در برابر ${esc(gpaRow[2])}</span>` : ""}
              </div>
            </div>
            <div class="qs-list">${sHtml}</div>
          </div>
          <div class="card p4-panel">
            <div class="panel-head">
              <h2>میانهٔ رتبهٔ قبولی در ۸ دانشگاه برتر</h2>
              <span class="panel-sub">رتبهٔ داخل سهمیهٔ ۵٪ در مقایسه با میانهٔ سهمیهٔ آزاد</span>
            </div>
            <table class="u-tbl">
              <thead><tr><th style="text-align:right">دانشگاه</th><th>میانهٔ ۵٪</th><th>میانهٔ آزاد</th><th>تعداد ۵٪</th></tr></thead>
              <tbody>${uHtml}</tbody>
            </table>
          </div>
        </div>`,
        extraCss: `
          .p4-adm-grid { flex: 1; display: grid; grid-template-columns: 1.02fr 0.98fr; gap: 16px; min-height: 0; }
          .p4-panel { padding: 15px 19px; }
          .panel-head { display: flex; flex-direction: column; gap: 3px; margin-bottom: 10px; }
          .panel-head h2 { font-size: 15px; font-weight: 800; color: #0f172a; }
          .panel-sub { font-size: 11.5px; font-weight: 600; color: #64748b; }
          .qs-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 13px; }
          .kpi-gpa { font-size: 11.5px; font-weight: 700; background: #f1f5f9; color: #334155; padding: 2px 9px; border-radius: 999px; }
          .qs-row { display: flex; align-items: center; gap: 10px; }
          .qs-name { width: 150px; flex-shrink: 0; font-size: 12.5px; font-weight: 700; color: #0f172a; }
          .qs-bars { flex: 1; display: flex; flex-direction: column; gap: 3px; }
          .qs-line { display: flex; align-items: center; gap: 6px; }
          .qs-tr { flex: 1; height: 9px; background: #f1f5f9; border-radius: 999px; overflow: hidden; }
          .qs-fl { height: 100%; border-radius: 999px; }
          .qs-fl.teal { background: #0f766e; }
          .qs-fl.blue { background: #0284c7; }
          .qs-line span { width: 34px; font-size: 11.5px; font-weight: 800; color: #334155; text-align: left; }
          .u-tbl { width: 100%; border-collapse: separate; border-spacing: 0 6px; }
          .u-tbl th { font-size: 11.5px; font-weight: 800; color: #64748b; padding: 3px 6px; text-align: center; }
          .u-tbl td { background: #f8fafc; padding: 7px 8px; text-align: center; font-size: 12.5px; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
          .u-tbl td:first-child { text-align: right; font-weight: 800; color: #0f172a; border-right: 1px solid #e2e8f0; border-radius: 0 8px 8px 0; }
          .u-tbl td:last-child { border-left: 1px solid #e2e8f0; border-radius: 8px 0 0 8px; }
          .q-five { font-weight: 800; color: #0f766e; background: #ccfbf1; padding: 2px 9px; border-radius: 999px; font-size: 12px; }
          .u-free { font-weight: 700; color: #475569; }
          .u-cnt { font-size: 11.5px; color: #64748b; font-weight: 600; }
        `,
      }),
    });
  }

  // G6: master-it-question-budget (IT 1276 question distribution + 1406 status)
  {
    const slug = "master-it-question-budget";
    const { tables } = loadArticle(pkgDir, slug);
    const t0 = tables[0]; // درس | ۱۳۹۶..۱۴۰۵ | در ۱۴۰۶
    const rows = t0.rows
      .filter((r) => !r[0].includes("کل دفترچه"))
      .map((r) => ({
        label: r[0],
        y1405: parseNum(r[r.length - 2]) ?? 0,
        kept: r[r.length - 1]?.trim() === "هست",
      }))
      .filter((r) => r.y1405 > 0)
      .sort((a, b) => b.y1405 - a.y1405);
    const items = rows.map((r) => ({
      label: r.label,
      value: r.y1405,
      display: `${fa(r.y1405)} تست`,
      tag: r.kept ? "در ۱۴۰۶ هست" : "در ۱۴۰۶ حذف شد",
      tagBg: r.kept ? "#ccfbf1" : "#fee2e2",
      tagColor: r.kept ? "#115e59" : "#991b1b",
      color: r.kept ? "#0f766e" : "#e11d48",
    }));
    const total1405 = rows.reduce((a, b) => a + b.y1405, 0);
    const kept1405 = rows.filter((r) => r.kept).reduce((a, b) => a + b.y1405, 0);

    specs.push({
      slug,
      alt: "نمودار بودجه‌بندی کنکور ارشد فناوری اطلاعات (IT 1276) در ۱۴۰۵ به تفکیک دروس باقی‌مانده و حذف‌شده در ۱۴۰۶",
      caption: `توزیع ${fa(total1405)} تست دفترچهٔ ۱۴۰۵ فناوری اطلاعات (کد ۱۲۷۶) با تفکیک ${fa(kept1405)} تست دروس باقی‌مانده در سرفصل ۱۴۰۶.`,
      spec: () => baseHtml({
        badge: "بودجه‌بندی ارشد IT · مجموعهٔ ۱۲۷۶",
        title: "تعداد تست دروس ارشد فناوری اطلاعات (۱۴۰۵) و وضعیت ۱۴۰۶",
        subtitle: `از ${fa(total1405)} تست دفترچهٔ ۱۴۰۵، ${fa(kept1405)} تست متعلق به درس‌هایی است که در ساختار ۱۴۰۶ باقی مانده‌اند`,
        source: "دفترچه‌های رسمی کنکور کارشناسی ارشد فناوری اطلاعات (۱۳۸۶–۱۴۰۵) و اصلاحیهٔ ۱۴۰۶",
        ...hbarCard({
          items,
          maxVal: 28,
          labelWidth: 235,
          rowGap: 9,
          legend: [
            { color: "#0f766e", label: "درس باقی‌مانده در کنکور ۱۴۰۶" },
            { color: "#e11d48", label: "حذف‌شده از مواد ۱۴۰۶" },
          ],
        }),
      }),
    });
  }

  return specs;
}
