// Generates bespoke 1200x675 Persian RTL editorial data charts (PNG) for flagship
// articles and guides, derived strictly from each page's verified data tables.
// Renders via local headless Chrome with the site's Vazirmatn variable font and
// brand mark so Persian ligatures and numbers are razor-sharp.
//
// Usage (from content/import-packages/):
//   node generate-charts.mjs
import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { buildPhase4Charts } from "./charts-phase4.mjs";
import { buildPhase5Charts } from "./charts-phase5.mjs";
import { buildPhase6Charts } from "./charts-phase6.mjs";
import { buildPhase8Charts } from "./charts-phase8.mjs";
import { buildPhase17Charts } from "./charts-phase17.mjs";
import { buildPhase17bCharts } from "./charts-phase17b.mjs";

const execFileAsync = promisify(execFile);
const HERE = fileURLToPath(new URL(".", import.meta.url));
const REPO = resolve(HERE, "../..");
const OUT_DIR = join(HERE, "charts");
const PKG_DIR = join(HERE, "packages");
mkdirSync(OUT_DIR, { recursive: true });

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);

const CHROME = CHROME_CANDIDATES.find((p) => existsSync(p));
if (!CHROME) throw new Error("No local Chrome/Edge/Chromium binary found.");

const fontB64 = readFileSync(join(REPO, "apps/web/public/fonts/Vazirmatn-Variable.woff2")).toString("base64");
const logoB64 = readFileSync(join(REPO, "apps/web/public/brand/logo-128.webp")).toString("base64");

const fa = (v) => String(v).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]).replace(/\./g, "٫");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function baseHtml({ badge, title, subtitle, source, bodyHtml, extraCss = "" }) {
  return `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<style>
@font-face {
  font-family: 'Vazirmatn';
  src: url('data:font/woff2;base64,${fontB64}') format('woff2');
  font-weight: 100 900;
  font-style: normal;
  font-display: block;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: 1200px;
  height: 675px;
  overflow: hidden;
  font-family: 'Vazirmatn', system-ui, sans-serif;
  background: #f1f5f9;
  color: #0f172a;
  -webkit-font-smoothing: antialiased;
}
.canvas {
  width: 1200px;
  height: 675px;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
}
.hdr {
  height: 112px;
  padding: 18px 34px;
  background: radial-gradient(circle at 12% 10%, #106a66 0%, #0a3346 46%, #07192c 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  position: relative;
}
.hdr::after {
  content: "";
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 3px;
  background: linear-gradient(90deg, #2dd4bf, #38bdf8, #0ea5e9);
}
.hdr-right {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  flex: 1;
}
.badge-row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 12px;
  border-radius: 999px;
  background: rgba(142, 243, 215, 0.16);
  border: 1px solid rgba(142, 243, 215, 0.45);
  color: #8ef3d7;
  font-size: 13px;
  font-weight: 700;
}
.hdr h1 {
  font-size: 25px;
  font-weight: 800;
  line-height: 1.25;
  letter-spacing: -0.01em;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.hdr .sub {
  font-size: 14px;
  font-weight: 500;
  color: #cbd5e1;
}
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.16);
  padding: 8px 14px 8px 12px;
  border-radius: 16px;
  flex-shrink: 0;
}
.brand-text {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  line-height: 1.25;
}
.brand-name { font-size: 15px; font-weight: 800; color: #ffffff; }
.brand-url { font-size: 12px; font-weight: 600; color: #8ef3d7; direction: ltr; }
.brand-logo {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #ffffff;
  padding: 2px;
  object-fit: contain;
}
.main {
  flex: 1;
  padding: 18px 28px 14px;
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.card {
  flex: 1;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 18px 22px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.ftr {
  height: 44px;
  padding: 0 32px;
  background: #e2e8f0;
  border-top: 1px solid #cbd5e1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
  font-weight: 600;
  color: #334155;
}
.ftr-left {
  color: #0f766e;
  font-weight: 700;
}
.legend {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.leg-item {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 13.5px;
  font-weight: 700;
  color: #334155;
}
.leg-dot {
  width: 12px;
  height: 12px;
  border-radius: 4px;
  display: inline-block;
}
${extraCss}
</style>
</head>
<body>
<div class="canvas">
  <header class="hdr">
    <div class="hdr-right">
      <div class="badge-row"><span class="badge">${esc(badge)}</span></div>
      <h1>${esc(title)}</h1>
      <div class="sub">${esc(subtitle)}</div>
    </div>
    <div class="brand">
      <div class="brand-text">
        <span class="brand-name">کنکور کامپیوتر</span>
        <span class="brand-url">kunkurcomputer.ir</span>
      </div>
      <img class="brand-logo" src="data:image/webp;base64,${logoB64}" alt="" />
    </div>
  </header>
  <main class="main">${bodyHtml}</main>
  <footer class="ftr">
    <span>منبع: ${esc(source)}</span>
    <span class="ftr-left">تحلیل داده‌محور کنکور ارشد و دکتری کامپیوتر</span>
  </footer>
</div>
</body>
</html>`;
}

// --- Reusable Chart Templates ---

function hbarCard({ items, maxVal, unit = "", legend = [], footerNote = "", labelWidth = 230, rowGap = 9 }) {
  const max = maxVal ?? Math.max(...items.map((x) => x.value));
  const legHtml = legend.length
    ? `<div class="legend">${legend.map((l) => `<span class="leg-item"><i class="leg-dot" style="background:${l.color}"></i>${esc(l.label)}</span>`).join("")}</div>`
    : "";
  const rows = items.map((item) => {
    const pct = Math.max(2, Math.round((item.value / max) * 1000) / 10);
    const color = item.color || "#0d9488";
    const subTag = item.tag ? `<span class="row-tag" style="background:${item.tagBg || "#f1f5f9"};color:${item.tagColor || "#475569"}">${esc(item.tag)}</span>` : "";
    return `<div class="hbar-row">
      <div class="hbar-lbl" style="width:${labelWidth}px">
        <span class="hbar-name">${esc(item.label)}</span>
        ${item.sub ? `<span class="hbar-sub">${esc(item.sub)}</span>` : ""}
      </div>
      <div class="hbar-track">
        <div class="hbar-fill" style="width:${pct}%;background:${color}"></div>
      </div>
      <div class="hbar-val">${esc(item.display ?? `${fa(item.value)}${unit}`)} ${subTag}</div>
    </div>`;
  }).join("");
  return {
    bodyHtml: `<div class="card">
      ${legHtml}
      <div class="hbar-list" style="gap:${rowGap}px">${rows}</div>
      ${footerNote ? `<div class="card-note">${esc(footerNote)}</div>` : ""}
    </div>`,
    extraCss: `
      .hbar-list { flex: 1; display: flex; flex-direction: column; justify-content: center; }
      .hbar-row { display: flex; align-items: center; gap: 14px; }
      .hbar-lbl { flex-shrink: 0; display: flex; flex-direction: column; text-align: right; }
      .hbar-name { font-size: 14px; font-weight: 700; color: #0f172a; line-height: 1.25; }
      .hbar-sub { font-size: 11.5px; font-weight: 500; color: #64748b; }
      .hbar-track { flex: 1; height: 22px; background: #f1f5f9; border-radius: 7px; overflow: hidden; border: 1px solid #e2e8f0; }
      .hbar-fill { height: 100%; border-radius: 6px; }
      .hbar-val { width: 155px; flex-shrink: 0; font-size: 14px; font-weight: 800; color: #0f172a; display: flex; align-items: center; justify-content: flex-start; gap: 6px; }
      .row-tag { font-size: 11px; font-weight: 700; padding: 2px 7px; border-radius: 999px; }
      .card-note { margin-top: 10px; padding-top: 8px; border-top: 1px dashed #cbd5e1; font-size: 12.5px; color: #475569; font-weight: 600; }
    `,
  };
}

function multiLineChart({ xLabels, series, yMax, yStep, yUnit = "٪", callouts = [] }) {
  const W = 1080, H = 370;
  const padL = 58, padR = 32, padT = 24, padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const xPos = (i) => padL + (i / (xLabels.length - 1)) * plotW;
  const yPos = (v) => padT + plotH - (v / yMax) * plotH;

  let gridSvg = "";
  for (let y = 0; y <= yMax; y += yStep) {
    const py = yPos(y);
    gridSvg += `<line x1="${padL}" y1="${py}" x2="${W - padR}" y2="${py}" stroke="#e2e8f0" stroke-dasharray="${y === 0 ? "0" : "4 4"}" stroke-width="1.2"/>`;
    gridSvg += `<text x="${padL - 10}" y="${py + 5}" text-anchor="end" fill="#64748b" font-size="13" font-weight="700" font-family="Vazirmatn">${esc(fa(y) + yUnit)}</text>`;
  }
  const xSvg = xLabels.map((lbl, i) => {
    const px = xPos(i);
    return `<text x="${px}" y="${H - 12}" text-anchor="middle" fill="#1e293b" font-size="14" font-weight="800" font-family="Vazirmatn">${esc(lbl)}</text>`;
  }).join("");

  // Compute collision-free label Y positions per column (top-to-bottom greedy spacing)
  const labelPos = series.map((s) => s.values.map(() => null));
  for (let col = 0; col < xLabels.length; col++) {
    const colItems = series
      .map((s, si) => (s.values[col] == null ? null : { si, v: s.values[col], dotY: yPos(s.values[col]) }))
      .filter(Boolean)
      .sort((a, b) => a.dotY - b.dotY);
    let lastTextY = -Infinity;
    for (let k = 0; k < colItems.length; k++) {
      const cur = colItems[k];
      // Prefer placing slightly above the dot; if too close to previous text, shift down or horizontally
      let tx = xPos(col);
      let ty = cur.dotY - 12;
      if (ty - lastTextY < 16) {
        // Place cleanly to the right (or left on last column) of the dot, centered vertically
        tx = xPos(col) + (col === xLabels.length - 1 ? -28 : 28);
        ty = cur.dotY + 4;
      } else {
        lastTextY = ty;
      }
      labelPos[cur.si][col] = { tx, ty };
    }
  }

  const pathsAndDotsSvg = series.map((s) => {
    const pts = s.values.map((v, i) => (v == null ? null : { x: xPos(i), y: yPos(v) })).filter(Boolean);
    const poly = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const dots = pts.map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5.5" fill="#ffffff" stroke="${s.color}" stroke-width="3"/>`).join("");
    return `<polyline fill="none" stroke="${s.color}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" points="${poly}"/>${dots}`;
  }).join("");

  const labelsLayerSvg = series.map((s, si) =>
    s.values.map((v, i) => {
      if (v == null) return "";
      const pos = labelPos[si][i];
      return `<text x="${pos.tx.toFixed(1)}" y="${pos.ty.toFixed(1)}" text-anchor="middle" fill="${s.color}" stroke="#ffffff" stroke-width="4.5" paint-order="stroke" font-size="12" font-weight="800" font-family="Vazirmatn">${esc(fa(v) + yUnit)}</text>`;
    }).join("")
  ).join("");

  const linesSvg = `${pathsAndDotsSvg}<g>${labelsLayerSvg}</g>`;

  const legHtml = `<div class="legend">${series.map((s) => `<span class="leg-item"><i class="leg-dot" style="background:${s.color}"></i>${esc(s.label)}</span>`).join("")}</div>`;
  const calloutHtml = callouts.length
    ? `<div class="kpi-strip">${callouts.map((c) => `<div class="kpi-box"><span class="kpi-k">${esc(c.label)}</span><span class="kpi-v" style="color:${c.color || "#0f766e"}">${esc(c.value)}</span></div>`).join("")}</div>`
    : "";

  return {
    bodyHtml: `<div class="card">
      ${legHtml}
      <div class="svg-wrap" dir="ltr"><svg viewBox="0 0 ${W} ${H}" width="100%" height="${callouts.length ? "340" : "400"}">${gridSvg}${xSvg}${linesSvg}</svg></div>
      ${calloutHtml}
    </div>`,
    extraCss: `
      .svg-wrap { flex: 1; display: flex; align-items: center; justify-content: center; }
      .kpi-strip { display: grid; grid-template-columns: repeat(${Math.max(1, callouts.length)}, 1fr); gap: 12px; margin-top: 8px; }
      .kpi-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 8px 14px; display: flex; align-items: center; justify-content: space-between; }
      .kpi-k { font-size: 13px; font-weight: 600; color: #475569; }
      .kpi-v { font-size: 16px; font-weight: 800; }
    `,
  };
}

function rangeDumbbellCard({ items, maxVal = 65, kpis = [] }) {
  const rows = items.map((it) => {
    const leftPct = (it.low / maxVal) * 100;
    const widthPct = Math.max(2, ((it.high - it.low) / maxVal) * 100);
    const medPct = (it.median / maxVal) * 100;
    return `<div class="rng-row">
      <div class="rng-lbl">${esc(it.label)}</div>
      <div class="rng-track">
        <div class="rng-bar" style="right:${leftPct}%;width:${widthPct}%;background:${it.color || "#0d9488"}33;border-color:${it.color || "#0d9488"}"></div>
        <div class="rng-dot" style="right:calc(${medPct}% - 8px);background:${it.color || "#0d9488"}"></div>
      </div>
      <div class="rng-val"><b>${esc(fa(it.median))}٪</b> <span>(${esc(fa(it.low))} تا ${esc(fa(it.high))}٪)</span></div>
    </div>`;
  }).join("");
  const kpiHtml = kpis.length
    ? `<div class="kpi-strip">${kpis.map((k) => `<div class="kpi-box"><span class="kpi-k">${esc(k.label)}</span><span class="kpi-v" style="color:${k.color || "#0f766e"}">${esc(k.value)}</span></div>`).join("")}</div>`
    : "";
  return {
    bodyHtml: `<div class="card">
      <div class="legend">
        <span class="leg-item"><i class="leg-dot" style="background:#0d9488;border-radius:50%"></i>میانهٔ درصد رتبه‌های حدود ۱۰۰</span>
        <span class="leg-item"><i class="leg-dot" style="background:#0d948833;border:1.5px solid #0d9488"></i>بازهٔ نیمهٔ وسط کارنامه‌ها (چارک اول تا سوم)</span>
      </div>
      <div class="rng-list">${rows}</div>
      ${kpiHtml}
    </div>`,
    extraCss: `
      .rng-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 15px; }
      .rng-row { display: flex; align-items: center; gap: 16px; }
      .rng-lbl { width: 255px; flex-shrink: 0; font-size: 14.5px; font-weight: 700; color: #0f172a; }
      .rng-track { flex: 1; height: 26px; background: linear-gradient(90deg, #f8fafc 0%, #f1f5f9 100%); border-radius: 13px; position: relative; border: 1px solid #e2e8f0; }
      .rng-bar { position: absolute; top: 4px; height: 16px; border-radius: 8px; border: 2px solid; }
      .rng-dot { position: absolute; top: 4px; width: 16px; height: 16px; border-radius: 50%; border: 2.5px solid #ffffff; box-shadow: 0 1px 4px rgba(0,0,0,0.25); }
      .rng-val { width: 175px; flex-shrink: 0; font-size: 14px; color: #334155; }
      .rng-val b { font-size: 16px; font-weight: 800; color: #0f172a; }
      .rng-val span { font-size: 12.5px; color: #64748b; }
      .kpi-strip { display: grid; grid-template-columns: repeat(${Math.max(1, kpis.length)}, 1fr); gap: 12px; margin-top: 12px; }
      .kpi-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 16px; display: flex; align-items: center; justify-content: space-between; }
      .kpi-k { font-size: 13.5px; font-weight: 600; color: #475569; }
      .kpi-v { font-size: 17px; font-weight: 800; }
    `,
  };
}

function splitCapacityCard({ totalLabel, totalVal, courses, tracks, note }) {
  const maxC = Math.max(...courses.map((c) => c.value));
  const maxT = Math.max(...tracks.map((t) => t.value));
  const leftRows = courses.map((c) => {
    const w = Math.max(3, (c.value / maxC) * 100);
    return `<div class="cap-row">
      <div class="cap-lbl">${esc(c.label)}</div>
      <div class="cap-track"><div class="cap-fill" style="width:${w}%;background:${c.color}"></div></div>
      <div class="cap-val"><b>${esc(fa(c.value))}</b> <span>(${esc(c.pct)})</span></div>
    </div>`;
  }).join("");
  const rightRows = tracks.map((t) => {
    const w = Math.max(3, (t.value / maxT) * 100);
    const wDay = Math.max(0, (t.daily / maxT) * 100);
    return `<div class="cap-row">
      <div class="cap-lbl cap-lbl-t">${esc(t.label)}</div>
      <div class="cap-track">
        <div class="cap-fill" style="width:${w}%;background:#cbd5e1"></div>
        <div class="cap-fill cap-fill-ov" style="width:${wDay}%;background:#0284c7"></div>
      </div>
      <div class="cap-val"><b>${esc(fa(t.value))}</b> <span>(روزانه ${esc(fa(t.daily))})</span></div>
    </div>`;
  }).join("");
  return {
    bodyHtml: `<div class="split-grid">
      <div class="card">
        <div class="panel-head"><span>تفکیک بر اساس دورهٔ آموزشی</span><span class="total-pill">${esc(totalLabel)}: ${esc(fa(totalVal))} نفر</span></div>
        <div class="cap-list">${leftRows}</div>
      </div>
      <div class="card">
        <div class="panel-head"><span>ظرفیت کل و روزانهٔ گرایش‌های اصلی</span><span class="leg-mini"><i class="leg-dot" style="background:#0284c7"></i>روزانه <i class="leg-dot" style="background:#cbd5e1;margin-right:6px"></i>سایر دوره‌ها</span></div>
        <div class="cap-list">${rightRows}</div>
        ${note ? `<div class="card-note">${esc(note)}</div>` : ""}
      </div>
    </div>`,
    extraCss: `
      .split-grid { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 16px; min-height: 0; }
      .panel-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; font-size: 14.5px; font-weight: 800; color: #0f172a; padding-bottom: 8px; border-bottom: 1px solid #e2e8f0; }
      .total-pill { background: #ecfdf5; color: #0f766e; border: 1px solid #99f6e4; padding: 2px 10px; border-radius: 999px; font-size: 12.5px; font-weight: 800; }
      .leg-mini { font-size: 11.5px; font-weight: 700; color: #475569; display: flex; align-items: center; gap: 4px; }
      .cap-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 12px; }
      .cap-row { display: flex; align-items: center; gap: 10px; }
      .cap-lbl { width: 120px; flex-shrink: 0; font-size: 13px; font-weight: 700; color: #1e293b; }
      .cap-lbl-t { width: 145px; }
      .cap-track { flex: 1; height: 18px; background: #f1f5f9; border-radius: 6px; overflow: hidden; position: relative; border: 1px solid #e2e8f0; }
      .cap-fill { height: 100%; border-radius: 5px; }
      .cap-fill-ov { position: absolute; top: 0; right: 0; }
      .cap-val { width: 122px; flex-shrink: 0; font-size: 12.5px; color: #475569; }
      .cap-val b { font-size: 13.5px; font-weight: 800; color: #0f172a; }
      .card-note { margin-top: 10px; padding-top: 8px; border-top: 1px dashed #cbd5e1; font-size: 12px; color: #475569; font-weight: 600; }
    `,
  };
}

function groupedPairCard({ rows, leftLabel, rightLabel, leftColor, rightColor, maxVal, unit = "", note = "", invertBetter = false }) {
  const max = maxVal ?? Math.max(...rows.flatMap((r) => [r.a, r.b]));
  const itemsHtml = rows.map((r) => {
    const wa = Math.max(3, (r.a / max) * 100);
    const wb = Math.max(3, (r.b / max) * 100);
    return `<div class="gp-row">
      <div class="gp-lbl">${esc(r.label)}</div>
      <div class="gp-bars">
        <div class="gp-line"><div class="gp-fill" style="width:${wa}%;background:${leftColor}"></div><span class="gp-num" style="color:${leftColor}">${esc(fa(r.a) + unit)}</span></div>
        <div class="gp-line"><div class="gp-fill" style="width:${wb}%;background:${rightColor}"></div><span class="gp-num" style="color:${rightColor}">${esc(fa(r.b) + unit)}</span></div>
      </div>
      ${r.delta ? `<div class="gp-delta">${esc(r.delta)}</div>` : ""}
    </div>`;
  }).join("");
  return {
    bodyHtml: `<div class="card">
      <div class="legend">
        <span class="leg-item"><i class="leg-dot" style="background:${leftColor}"></i>${esc(leftLabel)}</span>
        <span class="leg-item"><i class="leg-dot" style="background:${rightColor}"></i>${esc(rightLabel)}</span>
        ${invertBetter ? `<span class="leg-item" style="color:#0f766e;margin-right:auto">← رتبهٔ عددی کمتر = نتیجهٔ بهتر</span>` : ""}
      </div>
      <div class="gp-list">${itemsHtml}</div>
      ${note ? `<div class="card-note">${esc(note)}</div>` : ""}
    </div>`,
    extraCss: `
      .gp-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 11px; }
      .gp-row { display: flex; align-items: center; gap: 14px; }
      .gp-lbl { width: 215px; flex-shrink: 0; font-size: 13.5px; font-weight: 700; color: #0f172a; }
      .gp-bars { flex: 1; display: flex; flex-direction: column; gap: 4px; }
      .gp-line { display: flex; align-items: center; gap: 8px; }
      .gp-fill { height: 14px; border-radius: 5px; }
      .gp-num { font-size: 13px; font-weight: 800; white-space: nowrap; }
      .gp-delta { width: 120px; flex-shrink: 0; font-size: 12.5px; font-weight: 800; color: #0f766e; background: #f0fdfa; border: 1px solid #99f6e4; padding: 4px 8px; border-radius: 8px; text-align: center; }
      .card-note { margin-top: 10px; padding-top: 8px; border-top: 1px dashed #cbd5e1; font-size: 12.5px; color: #475569; font-weight: 600; }
    `,
  };
}

function pillarHubCard({ totalArticles, sections, accent = "#0d9488", highlights = [] }) {
  const maxN = Math.max(...sections.map((s) => s.count));
  const cards = sections.map((s, idx) => {
    const pct = Math.round((s.count / totalArticles) * 100);
    const barW = Math.max(12, Math.round((s.count / maxN) * 100));
    const colors = ["#0d9488", "#0284c7", "#4f46e5", "#d97706"];
    const c = s.color || colors[idx % colors.length];
    return `<div class="hub-sec" style="border-top:4px solid ${c}">
      <div class="hub-top">
        <span class="hub-idx" style="background:${c}1a;color:${c}">بخش ${fa(idx + 1)}</span>
        <span class="hub-cnt" style="color:${c}">${fa(s.count)} مطلب</span>
      </div>
      <h3>${esc(s.title)}</h3>
      <p>${esc(s.question)}</p>
      <div class="hub-bar-wrap">
        <div class="hub-bar"><div style="width:${barW}%;background:${c}"></div></div>
        <span>${fa(pct)}٪ از کل راهنما</span>
      </div>
    </div>`;
  }).join("");
  const cols = sections.length === 3 ? 3 : 2;
  const hlHtml = highlights.length
    ? `<div class="hl-row">${highlights.map((h) => `<div class="hl-pill"><span>${esc(h.k)}</span><b>${esc(h.v)}</b></div>`).join("")}</div>`
    : "";
  return {
    bodyHtml: `<div class="card">
      ${hlHtml}
      <div class="hub-grid" style="grid-template-columns:repeat(${cols},1fr)">${cards}</div>
    </div>`,
    extraCss: `
      .hl-row { display: flex; gap: 12px; margin-bottom: 14px; }
      .hl-pill { flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 9px 14px; display: flex; align-items: center; justify-content: space-between; }
      .hl-pill b { font-size: 16px; font-weight: 800; color: ${accent}; }
      .hl-pill span { font-size: 12.5px; font-weight: 600; color: #475569; }
      .hub-grid { flex: 1; display: grid; gap: 14px; align-content: stretch; }
      .hub-sec { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 16px; display: flex; flex-direction: column; justify-content: space-between; gap: 8px; }
      .hub-top { display: flex; align-items: center; justify-content: space-between; }
      .hub-idx { font-size: 12px; font-weight: 800; padding: 2px 9px; border-radius: 999px; }
      .hub-cnt { font-size: 15px; font-weight: 800; }
      .hub-sec h3 { font-size: 17px; font-weight: 800; color: #0f172a; line-height: 1.3; }
      .hub-sec p { font-size: 13.5px; font-weight: 500; color: #475569; line-height: 1.5; }
      .hub-bar-wrap { display: flex; align-items: center; gap: 10px; font-size: 12px; font-weight: 700; color: #64748b; }
      .hub-bar { flex: 1; height: 8px; background: #e2e8f0; border-radius: 999px; overflow: hidden; }
      .hub-bar > div { height: 100%; border-radius: 999px; }
    `,
  };
}

// --- The 24 Bespoke Flagship Chart Specs (100% verified numbers from each article's tables) ---

const CHARTS = [
  {
    slug: "master-computer-engineering-question-budget",
    alt: "نمودار بودجه‌بندی تعداد تست هر درس کنکور ارشد مهندسی کامپیوتر و وضعیت حضور در ۱۴۰۶",
    caption: "تعداد سؤال هر ۱۴ درس در دفترچهٔ ۱۴۰۵ (مجموع ۱۱۵ سؤال) با تفکیک ۹ درس حاضر در سرفصل ۱۴۰۶ و ۵ درس حذف‌شده.",
    spec: () => baseHtml({
      badge: "بودجه‌بندی رسمی · ارشد مهندسی کامپیوتر (۱۲۷۷)",
      title: "تعداد تست هر درس در کنکور ارشد کامپیوتر و تغییرات ۱۴۰۶",
      subtitle: "مقایسهٔ تعداد سؤال‌های دفترچهٔ ۱۴۰۵ (۱۱۵ تست) با تفکیک ۹ درس حاضر در ۱۴۰۶ و ۵ درس حذف‌شده",
      source: "دفترچهٔ آزمون ارشد مهندسی کامپیوتر ۱۴۰۵ و جدول مجموعه‌های امتحانی ۱۴۰۶ سازمان سنجش",
      ...hbarCard({
        maxVal: 26,
        unit: " تست",
        labelWidth: 235,
        rowGap: 6,
        legend: [
          { color: "#0d9488", label: "حاضر در سرفصل ۱۴۰۶ (۹ درس — ۸۴ تست از ۱۱۵)" },
          { color: "#94a3b8", label: "حذف‌شده در سرفصل ۱۴۰۶ (۵ درس — ۳۱ تست)" },
        ],
        items: [
          { label: "زبان عمومی و تخصصی", value: 25, color: "#0d9488", tag: "۱۴۰۶ هست", tagBg: "#ccfbf1", tagColor: "#0f766e" },
          { label: "داده‌ساختارها و الگوریتم‌ها", value: 12, color: "#0d9488", tag: "۱۴۰۶ هست", tagBg: "#ccfbf1", tagColor: "#0f766e" },
          { label: "هوش مصنوعی", value: 8, color: "#0d9488", tag: "۱۴۰۶ هست", tagBg: "#ccfbf1", tagColor: "#0f766e" },
          { label: "آمار و احتمال مهندسی", value: 7, color: "#0d9488", tag: "۱۴۰۶ هست", tagBg: "#ccfbf1", tagColor: "#0f766e" },
          { label: "مدار منطقی", value: 7, color: "#0d9488", tag: "۱۴۰۶ هست", tagBg: "#ccfbf1", tagColor: "#0f766e" },
          { label: "معماری کامپیوتر", value: 7, color: "#0d9488", tag: "۱۴۰۶ هست", tagBg: "#ccfbf1", tagColor: "#0f766e" },
          { label: "سیستم‌های عامل", value: 7, color: "#0d9488", tag: "۱۴۰۶ هست", tagBg: "#ccfbf1", tagColor: "#0f766e" },
          { label: "ریاضیات گسسته", value: 6, color: "#0d9488", tag: "۱۴۰۶ هست", tagBg: "#ccfbf1", tagColor: "#0f766e" },
          { label: "نظریه زبان‌ها و ماشین‌ها", value: 5, color: "#0d9488", tag: "۱۴۰۶ هست", tagBg: "#ccfbf1", tagColor: "#0f766e" },
          { label: "ریاضی عمومی ۱ و ۲", value: 7, color: "#94a3b8", tag: "نیست", tagBg: "#f1f5f9", tagColor: "#64748b" },
          { label: "پایگاه داده", value: 7, color: "#94a3b8", tag: "نیست", tagBg: "#f1f5f9", tagColor: "#64748b" },
          { label: "شبکه‌های کامپیوتری", value: 6, color: "#94a3b8", tag: "نیست", tagBg: "#f1f5f9", tagColor: "#64748b" },
          { label: "الکترونیک دیجیتال", value: 6, color: "#94a3b8", tag: "نیست", tagBg: "#f1f5f9", tagColor: "#64748b" },
          { label: "سیگنال‌ها و سیستم‌ها", value: 5, color: "#94a3b8", tag: "نیست", tagBg: "#f1f5f9", tagColor: "#64748b" },
        ],
      }),
    }),
  },

  {
    slug: "exam-1405-analysis",
    alt: "نمودار مقایسهٔ تعداد سؤال مؤثر هر دسته درسی کنکور ارشد کامپیوتر ۱۴۰۴ و ۱۴۰۵",
    caption: "مقایسهٔ تعداد سؤال‌های شمارش‌شده در کارنامهٔ ۱۴۰۴ و ۱۴۰۵ (پس از اعمال سؤال‌های حذفی) همراه با شاخص‌های کلیدی ۱۴۰۵.",
    spec: () => baseHtml({
      badge: "تحلیل آزمون ۱۴۰۵ · ارشد مهندسی کامپیوتر",
      title: "ساختار و شاخص‌های کلیدی کنکور ارشد کامپیوتر ۱۴۰۵ در مقایسه با ۱۴۰۴",
      subtitle: "تعداد سؤال‌های مؤثر در هر شش بستهٔ کارنامه پس از حذفی‌ها + تغییر درصد رتبهٔ زیر ۱۰۰",
      source: "دفترچه و کلید نهایی سنجش ۱۴۰۴ و ۱۴۰۵ و تحلیل کارنامه‌های منتشرشدهٔ ارشد کامپیوتر",
      ...groupedPairCard({
        leftLabel: "کنکور ۱۴۰۴ (کل مؤثر: ۱۱۵ سؤال)",
        rightLabel: "کنکور ۱۴۰۵ (کل مؤثر: ۱۱۰ سؤال پس از ۵ حذفی)",
        leftColor: "#0284c7",
        rightColor: "#0d9488",
        maxVal: 27,
        unit: " سؤال",
        rows: [
          { label: "زبان عمومی و تخصصی", a: 25, b: 25, delta: "بدون حذفی" },
          { label: "ریاضیات (عمومی، آمار، گسسته)", a: 20, b: 19, delta: "۱ حذفی در ۱۴۰۵" },
          { label: "داده‌ساختار، الگوریتم و هوش", a: 20, b: 19, delta: "۱ حذفی در ۱۴۰۵" },
          { label: "مدار منطقی و معماری کامپیوتر", a: 20, b: 19, delta: "۱ حذفی در ۱۴۰۵" },
          { label: "سیستم عامل، شبکه و پایگاه داده", a: 20, b: 18, delta: "۲ حذفی در ۱۴۰۵" },
          { label: "نظریه زبان‌ها و سیگنال‌ها", a: 10, b: 10, delta: "بدون حذفی" },
        ],
        note: "شاخص ۱۴۰۵: میانگین وزنی لازم برای رتبهٔ ۱۰۰ حدود ۴۳٪ (مشابه ۱۴۰۴) · سهم ریاضی صفر/منفی در رتبه‌های زیر ۱۰۰ فقط ۲٪ (در برابر ۳۴٪ در ۱۴۰۳).",
      }),
    }),
  },

  {
    slug: "exam-1404-analysis",
    alt: "نمودار مقایسهٔ تعداد سؤال مؤثر هر دسته درسی کنکور ارشد کامپیوتر ۱۴۰۳ و ۱۴۰۴",
    caption: "مقایسهٔ تعداد تست‌های مؤثر شش بستهٔ درسی در کنکور ۱۴۰۳ و ۱۴۰۴ و جهش میانگین وزنی رتبهٔ ۱۰۰ از ۳۵٪ به ۴۳٪.",
    spec: () => baseHtml({
      badge: "تحلیل آزمون ۱۴۰۴ · ارشد مهندسی کامپیوتر",
      title: "ساختار کنکور ارشد کامپیوتر ۱۴۰۴ در مقایسه با ۱۴۰۳",
      subtitle: "تعداد سؤال‌های مؤثر در هر بستهٔ کارنامه و جهش درصد لازم برای رتبه‌های برتر",
      source: "دفترچه و کلید نهایی سنجش ۱۴۰۳ و ۱۴۰۴ و ۴۸۲ کارنامهٔ منتشرشدهٔ سال ۱۴۰۴",
      ...groupedPairCard({
        leftLabel: "کنکور ۱۴۰۳ (۱۱۳ سؤال مؤثر · رتبه ۱۰۰: ۳۵٪)",
        rightLabel: "کنکور ۱۴۰۴ (۱۱۵ سؤال مؤثر · رتبه ۱۰۰: ۴۳٪)",
        leftColor: "#6366f1",
        rightColor: "#0d9488",
        maxVal: 27,
        unit: " سؤال",
        rows: [
          { label: "زبان عمومی و تخصصی", a: 25, b: 25, delta: "میانه زیر ۱۰۰: ۵۹٪" },
          { label: "ریاضیات (عمومی، آمار، گسسته)", a: 20, b: 20, delta: "ریاضی≤۰: ۱۱٪" },
          { label: "داده‌ساختار، الگوریتم و هوش", a: 20, b: 20, delta: "۲۰ سؤال" },
          { label: "مدار منطقی و معماری کامپیوتر", a: 20, b: 20, delta: "۲۰ سؤال" },
          { label: "سیستم عامل، شبکه و پایگاه داده", a: 19, b: 20, delta: "+۱ نسبت به ۱۴۰۳" },
          { label: "نظریه زبان‌ها و سیگنال‌ها", a: 9, b: 10, delta: "+۱ نسبت به ۱۴۰۳" },
        ],
        note: "در سال ۱۴۰۴ (بر پایهٔ ۴۸۲ کارنامه)، میانگین وزنی رتبهٔ ۱۰۰ به ۴۳٪ و رتبهٔ ۱۰ به ۵۹٪ رسید؛ یکی از بالاترین کف‌های درصدی شش سال اخیر.",
      }),
    }),
  },

  {
    slug: "hardest-master-exam-year",
    alt: "نمودار روند میانگین وزنی لازم برای رتبه‌های ۱۰، ۳۰، ۱۰۰، ۳۰۰ و ۱۰۰۰ در شش سال ۱۴۰۰ تا ۱۴۰۵",
    caption: "روند میانگین وزنی لازم برای پنج رتبهٔ شاخص در شش سال اخیر؛ ۱۴۰۱ سخت‌ترین سال (۲۷٪ برای رتبهٔ ۱۰۰) و ۱۴۰۴–۱۴۰۵ بالاترین درصدها (۴۳٪).",
    spec: () => baseHtml({
      badge: "مقایسهٔ ۶ ساله · ۱۴۰۰ تا ۱۴۰۵",
      title: "سخت‌ترین کنکور ارشد کامپیوتر کدام سال بود؟ (روند میانگین وزنی رتبه‌ها)",
      subtitle: "هرچه درصد لازم برای یک رتبهٔ ثابت پایین‌تر باشد، آزمون آن سال سخت‌تر بوده است (مبنا: ۱٬۵۶۰ کارنامه)",
      source: "تحلیل ۱٬۵۶۰ کارنامهٔ منتشرشدهٔ ارشد مهندسی کامپیوتر در سال‌های ۱۴۰۰ تا ۱۴۰۵",
      ...multiLineChart({
        xLabels: ["۱۴۰۰", "۱۴۰۱ (سخت‌ترین)", "۱۴۰۲", "۱۴۰۳", "۱۴۰۴", "۱۴۰۵"],
        yMax: 65,
        yStep: 15,
        yUnit: "٪",
        series: [
          { label: "رتبهٔ ۱۰", color: "#0f766e", values: [45, 42, 56, 47, 59, 55] },
          { label: "رتبهٔ ۳۰", color: "#0284c7", values: [38, 36, 48, 42, 52, 51] },
          { label: "رتبهٔ ۱۰۰", color: "#6366f1", values: [29, 27, 37, 35, 43, 43] },
          { label: "رتبهٔ ۳۰۰", color: "#d97706", values: [20, 20, 27, 25, 34, 32] },
          { label: "رتبهٔ ۱۰۰۰", color: "#dc2626", values: [11, 11, 14, 14, 20, null] },
        ],
        callouts: [
          { label: "سخت‌ترین آزمون (رتبهٔ ۱۰۰)", value: "۱۴۰۱ (۲۷٪)", color: "#dc2626" },
          { label: "بیشترین ریاضی صفر/منفی زیر ۱۰۰", value: "۱۴۰۰ (۶۲٪)", color: "#d97706" },
          { label: "بالاترین کف درصد (رتبهٔ ۱۰۰)", value: "۱۴۰۴ و ۱۴۰۵ (۴۳٪)", color: "#0f766e" },
        ],
      }),
    }),
  },

  {
    slug: "most-tested-topics-master-computer",
    alt: "نمودار سهم پرتکرارترین مبحث هر درس تخصصی در کنکورهای ۱۴۰۱ تا ۱۴۰۵ ارشد کامپیوتر",
    caption: "سهم پرتکرارترین مبحث هر یک از ۷ درس تخصصی در کنکورهای ۱۴۰۱ تا ۱۴۰۵ (بیشترین تمرکز: جست‌وجو در هوش مصنوعی با ۴۷٪).",
    spec: () => baseHtml({
      badge: "پرتکرارترین مباحث · ۱۴۰۱ تا ۱۴۰۵",
      title: "سهم پرتکرارترین مبحث در هر ۷ درس تخصصی ارشد کامپیوتر",
      subtitle: "درصد سهمِ تک‌مبحثِ شمارهٔ یکِ هر درس از کل تست‌های پنج سال اخیر (۱۴۰۱ تا ۱۴۰۵)",
      source: "برچسب‌گذاری موضوعی سؤالات کنکور ارشد مهندسی کامپیوتر ۱۴۰۱ تا ۱۴۰۵",
      ...hbarCard({
        maxVal: 52,
        unit: "٪",
        labelWidth: 320,
        rowGap: 14,
        items: [
          { label: "هوش مصنوعی", sub: "جست‌وجوی ناآگاهانه و آگاهانه", value: 47, display: "۴۷٪", tag: "۳۱ تست", tagBg: "#ccfbf1", tagColor: "#0f766e", color: "#0d9488" },
          { label: "ریاضیات گسسته", sub: "شمارش و ترکیبیات", value: 38, display: "۳۸٪", tag: "۲۳ تست", tagBg: "#e0f2fe", tagColor: "#0369a1", color: "#0284c7" },
          { label: "سیستم‌های عامل", sub: "زمان‌بندی پردازنده", value: 36, display: "۳۶٪", tag: "۱۶ تست", tagBg: "#e0f2fe", tagColor: "#0369a1", color: "#0284c7" },
          { label: "معماری کامپیوتر", sub: "نمایش داده و حساب کامپیوتر", value: 27, display: "۲۷٪", tag: "۹ تست", tagBg: "#eef2ff", tagColor: "#4338ca", color: "#4f46e5" },
          { label: "مدار منطقی", sub: "شمارنده و ثبات", value: 21, display: "۲۱٪", tag: "۷ تست", tagBg: "#eef2ff", tagColor: "#4338ca", color: "#6366f1" },
          { label: "نظریه زبان‌ها و ماشین‌ها", sub: "تصمیم‌پذیری و بازگشتی‌شمارش‌پذیر", value: 18, display: "۱۸٪", tag: "۴ تست", tagBg: "#fef3c7", tagColor: "#b45309", color: "#d97706" },
          { label: "داده‌ساختارها و الگوریتم‌ها", sub: "مرتب‌سازی‌های مقایسه‌ای (توزیع متوازن‌تر)", value: 12, display: "۱۲٪", tag: "۱۳ تست", tagBg: "#f1f5f9", tagColor: "#475569", color: "#64748b" },
        ],
        footerNote: "در هوش مصنوعی، گسسته و سیستم عامل فقط یک مبحث بیش از یک‌سوم تست‌های پنج سال اخیر را به خود اختصاص داده است.",
      }),
    }),
  },

  {
    slug: "fewest-topics-most-questions",
    alt: "نمودار بازدهی مبحث‌ها: سهم تست‌های ۱۴۰۱ تا ۱۴۰۵ از فهرست کوتاه مباحث هر درس",
    caption: "با تسلط بر فهرست کوتاه مباحث پربازده در هر درس، بین ۶۱٪ تا ۷۱٪ تست‌های پنج سال اخیر (۱۴۰۱–۱۴۰۵) پوشش داده می‌شود.",
    spec: () => baseHtml({
      badge: "قانون پارتو · بیشترین تست با کمترین حجم",
      title: "چند مبحث از هر درس، ۶۱٪ تا ۷۱٪ تست‌های کنکور را می‌سازند؟",
      subtitle: "مقایسهٔ تعداد مباحث فهرست کوتاه (نسبت به کل سرفصل) و سهم آن‌ها از تست‌های ۱۴۰۱ تا ۱۴۰۵",
      source: "تحلیل موضوعی تست‌های کنکور ارشد مهندسی کامپیوتر ۱۴۰۱ تا ۱۴۰۵",
      ...hbarCard({
        maxVal: 80,
        unit: "٪",
        labelWidth: 270,
        rowGap: 14,
        items: [
          { label: "مدار منطقی", sub: "۴ مبحث از ۹ مبحث سرفصل", value: 71, display: "۷۱٪ تست‌ها", tag: "۴ از ۹", tagBg: "#ccfbf1", tagColor: "#0f766e", color: "#0d9488" },
          { label: "هوش مصنوعی", sub: "۳ مبحث از ۷ مبحث سرفصل", value: 71, display: "۷۱٪ تست‌ها", tag: "۳ از ۷", tagBg: "#ccfbf1", tagColor: "#0f766e", color: "#0d9488" },
          { label: "نظریه زبان‌ها و ماشین‌ها", sub: "۵ مبحث از ۲۲ مبحث سرفصل", value: 68, display: "۶۸٪ تست‌ها", tag: "۵ از ۲۲", tagBg: "#e0f2fe", tagColor: "#0369a1", color: "#0284c7" },
          { label: "ریاضیات گسسته", sub: "۳ مبحث از ۹ مبحث سرفصل", value: 68, display: "۶۸٪ تست‌ها", tag: "۳ از ۹", tagBg: "#e0f2fe", tagColor: "#0369a1", color: "#0284c7" },
          { label: "سیستم‌های عامل", sub: "۳ مبحث از ۹ مبحث سرفصل", value: 67, display: "۶۷٪ تست‌ها", tag: "۳ از ۹", tagBg: "#e0f2fe", tagColor: "#0369a1", color: "#0284c7" },
          { label: "داده‌ساختارها و الگوریتم‌ها", sub: "۹ مبحث از ۴۱ مبحث سرفصل", value: 63, display: "۶۳٪ تست‌ها", tag: "۹ از ۴۱", tagBg: "#eef2ff", tagColor: "#4338ca", color: "#4f46e5" },
          { label: "معماری کامپیوتر", sub: "۳ مبحث از ۹ مبحث سرفصل", value: 61, display: "۶۱٪ تست‌ها", tag: "۳ از ۹", tagBg: "#eef2ff", tagColor: "#4338ca", color: "#6366f1" },
        ],
        footerNote: "بیشترین اهرم بازدهی: در نظریه زبان‌ها فقط ۵ مبحث از ۲۲ مبحث (۲۳٪ حجم) ۶۸٪ تست‌ها و در داده‌ساختار ۹ از ۴۱ مبحث ۶۳٪ تست‌ها را پوشش داده‌اند.",
      }),
    }),
  },

  {
    slug: "master-computer-rank-100-report-card",
    alt: "نمودار میانه و بازهٔ نیمهٔ وسط درصدهای کارنامهٔ رتبهٔ ۱۰۰ ارشد مهندسی کامپیوتر",
    caption: "میانه و بازهٔ چارک اول تا سوم (نیمهٔ وسط) درصدهای داوطلبان رتبهٔ حدود ۱۰۰ در شش دستهٔ درسی کنکور ارشد کامپیوتر.",
    spec: () => baseHtml({
      badge: "کارنامهٔ واقعی · رتبهٔ ۱۰۰ ارشد کامپیوتر",
      title: "پروفایل درصدهای رتبهٔ ۱۰۰ ارشد مهندسی کامپیوتر در هر درس",
      subtitle: "میانه و بازهٔ نیمهٔ وسط (چارک اول تا سوم) کارنامه‌های واقعی رتبه‌های نزدیک به ۱۰۰",
      source: "تحلیل کارنامه‌های واقعی کنکور ارشد مهندسی کامپیوتر (۱۴۰۰ تا ۱۴۰۵)",
      ...rangeDumbbellCard({
        maxVal: 62,
        items: [
          { label: "مدار منطقی و معماری کامپیوتر", low: 35, median: 46, high: 55, color: "#0d9488" },
          { label: "داده‌ساختار، الگوریتم و هوش مصنوعی", low: 27, median: 38, high: 48, color: "#0284c7" },
          { label: "سیستم عامل، شبکه و پایگاه داده", low: 26, median: 37, high: 46, color: "#0284c7" },
          { label: "نظریه زبان‌ها و سیگنال‌ها", low: 23, median: 33, high: 50, color: "#4f46e5" },
          { label: "زبان عمومی و تخصصی", low: 0, median: 17, high: 53, color: "#d97706" },
          { label: "ریاضیات (عمومی، آمار، گسسته)", low: 0, median: 5, high: 18, color: "#dc2626" },
        ],
        kpis: [
          { label: "میانگین چهار بستهٔ تخصصی", value: "۳۸٪ (۳۳ تا ۴۳٪)", color: "#0f766e" },
          { label: "میانهٔ معدل مؤثر", value: "۱۸٫۲ (۱۶٫۹ تا ۱۹٫۴)", color: "#0284c7" },
          { label: "میانگین وزنی در ۱۴۰۴ و ۱۴۰۵", value: "۴۳٪ تا ۴۴٪", color: "#4f46e5" },
        ],
      }),
    }),
  },

  {
    slug: "rank-500-to-3000-percentages",
    alt: "نمودار روند میانگین وزنی لازم برای رتبه‌های ۵۰۰، ۱۰۰۰، ۱۵۰۰، ۲۰۰۰ و ۳۰۰۰ در کد هوش مصنوعی",
    caption: "مقایسهٔ میانگین وزنی لازم برای رتبه‌های ۵۰۰ تا ۳۰۰۰ در کد ضریب هوش مصنوعی طی سال‌های ۱۴۰۰ تا ۱۴۰۴.",
    spec: () => baseHtml({
      badge: "رتبه و درصد · بازهٔ ۵۰۰ تا ۳۰۰۰",
      title: "برای رتبه‌های ۵۰۰ تا ۳۰۰۰ ارشد کامپیوتر چند درصد لازم بوده است؟",
      subtitle: "روند میانگین وزنی در کد ضریب هوش مصنوعی (۱۴۰۰ تا ۱۴۰۴) بر پایهٔ کارنامه‌های واقعی",
      source: "تحلیل کارنامه‌های منتشرشدهٔ ارشد مهندسی کامپیوتر ۱۴۰۰ تا ۱۴۰۴",
      ...multiLineChart({
        xLabels: ["۱۴۰۰", "۱۴۰۱", "۱۴۰۲", "۱۴۰۳", "۱۴۰۴"],
        yMax: 35,
        yStep: 5,
        yUnit: "٪",
        series: [
          { label: "رتبهٔ ۵۰۰", color: "#0f766e", values: [17, 16, 21, 20, 29] },
          { label: "رتبهٔ ۱۰۰۰", color: "#0284c7", values: [11, 11, 14, 14, 20] },
          { label: "رتبهٔ ۱۵۰۰", color: "#6366f1", values: [9, 9, 11, 11, 15] },
          { label: "رتبهٔ ۲۰۰۰", color: "#d97706", values: [7, 7, 9, 9, 12] },
          { label: "رتبهٔ ۳۰۰۰", color: "#dc2626", values: [null, 5, 6, 5, 9] },
        ],
        callouts: [
          { label: "بازهٔ ۴۰۰ تا ۶۵۰ (میانهٔ تخصصی)", value: "۲۸٪", color: "#0f766e" },
          { label: "بازهٔ ۸۰۰ تا ۱۳۰۰ (میانهٔ تخصصی)", value: "۱۸٪", color: "#0284c7" },
          { label: "سهم ریاضی صفر/منفی در این بازه‌ها", value: "۵۹٪ تا ۶۴٪", color: "#d97706" },
        ],
      }),
    }),
  },

  {
    slug: "master-computer-engineering-capacity-1405",
    alt: "نمودار ظرفیت پذیرش کنکور ارشد مهندسی کامپیوتر ۱۴۰۵ به تفکیک دوره و گرایش",
    caption: "توزیع ۵٬۱۷۳ نفر ظرفیت ارشد مهندسی کامپیوتر ۱۴۰۵ میان دوره‌های آموزشی (۴۹۵ کد رشته‌محل در ۱۷۴ دانشگاه) و گرایش‌های اصلی.",
    spec: () => baseHtml({
      badge: "ظرفیت رسمی ۱۴۰۵ · مجموعهٔ ۱۲۷۷ (مهندسی کامپیوتر)",
      title: "ظرفیت پذیرش ارشد مهندسی کامپیوتر ۱۴۰۵ به تفکیک دوره و گرایش",
      subtitle: "مجموع ۵٬۱۷۳ نفر در ۴۹۵ کد رشته‌محل و ۱۷۴ دانشگاه یا مؤسسهٔ آموزش عالی",
      source: "دفترچهٔ انتخاب‌رشتهٔ کارشناسی ارشد ۱۴۰۵ سازمان سنجش آموزش کشور",
      ...splitCapacityCard({
        totalLabel: "کل ظرفیت",
        totalVal: 5173,
        courses: [
          { label: "غیرانتفاعی", value: 2137, pct: "۴۱٫۳٪", color: "#64748b" },
          { label: "روزانه", value: 1897, pct: "۳۶٫۷٪", color: "#0d9488" },
          { label: "مجازی", value: 387, pct: "۷٫۵٪", color: "#0284c7" },
          { label: "مجازی غیرانتفاعی", value: 304, pct: "۵٫۹٪", color: "#94a3b8" },
          { label: "نوبت دوم", value: 248, pct: "۴٫۸٪", color: "#4f46e5" },
          { label: "پردیس خودگردان", value: 104, pct: "۲٪", color: "#d97706" },
          { label: "پیام نور (عادی و مجازی)", value: 96, pct: "۱٫۹٪", color: "#a855f7" },
        ],
        tracks: [
          { label: "نرم‌افزار (کد ۴)", value: 1885, daily: 507 },
          { label: "هوش مصنوعی (کد ۲)", value: 1664, daily: 725 },
          { label: "شبکه‌های کامپیوتری (کد ۱)", value: 686, daily: 226 },
          { label: "معماری سیستم‌ها (کد ۳)", value: 401, daily: 206 },
          { label: "رایانش امن (کد ۱)", value: 212, daily: 66 },
          { label: "علم داده (کد ۴)", value: 124, daily: 47 },
          { label: "بیوانفورماتیک و الگوریتم", value: 83, daily: 44 },
        ],
        note: "بیشترین ظرفیت روزانه در کل مهندسی کامپیوتر متعلق به گرایش هوش مصنوعی (۷۲۵ نفر) و پس از آن نرم‌افزار (۵۰۷ نفر) است.",
      }),
    }),
  },

  {
    slug: "master-it-capacity-1405",
    alt: "نمودار ظرفیت پذیرش کنکور ارشد مهندسی فناوری اطلاعات ۱۴۰۵ به تفکیک دوره و گرایش",
    caption: "توزیع ۱٬۰۴۷ نفر ظرفیت ارشد فناوری اطلاعات ۱۴۰۵ در ۹۵ کد رشته‌محل و ۵۱ دانشگاه، همراه با گرایش‌های اصلی.",
    spec: () => baseHtml({
      badge: "ظرفیت رسمی ۱۴۰۵ · مجموعهٔ ۱۲۷۶ (فناوری اطلاعات)",
      title: "ظرفیت پذیرش ارشد مهندسی فناوری اطلاعات ۱۴۰۵ به تفکیک دوره و گرایش",
      subtitle: "مجموع ۱٬۰۴۷ نفر در ۹۵ کد رشته‌محل و ۵۱ دانشگاه یا مؤسسهٔ آموزش عالی",
      source: "دفترچهٔ انتخاب‌رشتهٔ کارشناسی ارشد ۱۴۰۵ سازمان سنجش آموزش کشور",
      ...splitCapacityCard({
        totalLabel: "کل ظرفیت IT",
        totalVal: 1047,
        courses: [
          { label: "غیرانتفاعی", value: 389, pct: "۳۷٫۲٪", color: "#64748b" },
          { label: "روزانه", value: 315, pct: "۳۰٫۱٪", color: "#0d9488" },
          { label: "مجازی", value: 140, pct: "۱۳٫۴٪", color: "#0284c7" },
          { label: "مجازی غیرانتفاعی", value: 101, pct: "۹٫۶٪", color: "#94a3b8" },
          { label: "پردیس خودگردان", value: 51, pct: "۴٫۹٪", color: "#d97706" },
          { label: "نوبت دوم", value: 27, pct: "۲٫۶٪", color: "#4f46e5" },
          { label: "پیام نور", value: 24, pct: "۲٫۳٪", color: "#a855f7" },
        ],
        tracks: [
          { label: "تجارت الکترونیکی", value: 465, daily: 90 },
          { label: "تحول دیجیتال", value: 360, daily: 68 },
          { label: "فناوری و علم شبکه", value: 83, daily: 67 },
          { label: "بدون گرایش", value: 69, daily: 48 },
          { label: "معماری سازمانی", value: 35, daily: 14 },
          { label: "فناوری اطلاعات و امنیت", value: 19, daily: 19 },
          { label: "مهندسی اطلاعات پزشکی", value: 14, daily: 8 },
        ],
        note: "دو گرایش تجارت الکترونیکی و تحول دیجیتال روی هم ۷۹٪ کل ظرفیت فناوری اطلاعات ۱۴۰۵ را تشکیل می‌دهند.",
      }),
    }),
  },

  {
    slug: "master-computer-science-capacity-1405",
    alt: "نمودار ظرفیت پذیرش کنکور ارشد علوم کامپیوتر ۱۴۰۵ به تفکیک دوره و گرایش",
    caption: "توزیع ۶۷۰ نفر ظرفیت ارشد علوم کامپیوتر ۱۴۰۵ — بیش از سه‌چهارم کل ظرفیت (۷۷٫۸٪) در دورهٔ روزانه است.",
    spec: () => baseHtml({
      badge: "ظرفیت رسمی ۱۴۰۵ · مجموعهٔ ۱۲۰۹ (علوم کامپیوتر)",
      title: "ظرفیت پذیرش ارشد علوم کامپیوتر ۱۴۰۵ به تفکیک دوره و گرایش",
      subtitle: "مجموع ۶۷۰ نفر در ۹۵ کد رشته‌محل و ۳۹ دانشگاه؛ سهم چشمگیر ۷۷٫۸ درصدی دورهٔ روزانه",
      source: "دفترچهٔ انتخاب‌رشتهٔ کارشناسی ارشد ۱۴۰۵ سازمان سنجش آموزش کشور",
      ...splitCapacityCard({
        totalLabel: "کل ظرفیت CS",
        totalVal: 670,
        courses: [
          { label: "روزانه", value: 521, pct: "۷۷٫۸٪", color: "#0d9488" },
          { label: "مجازی", value: 50, pct: "۷٫۵٪", color: "#0284c7" },
          { label: "نوبت دوم", value: 49, pct: "۷٫۳٪", color: "#4f46e5" },
          { label: "غیرانتفاعی", value: 28, pct: "۴٫۲٪", color: "#64748b" },
          { label: "پردیس خودگردان", value: 12, pct: "۱٫۸٪", color: "#d97706" },
          { label: "مجازی غیرانتفاعی", value: 10, pct: "۱٫۵٪", color: "#94a3b8" },
        ],
        tracks: [
          { label: "محاسبات نرم و هوش مصنوعی", value: 163, daily: 148 },
          { label: "داده‌کاوی", value: 117, daily: 76 },
          { label: "بیوانفورماتیک", value: 91, daily: 65 },
          { label: "محاسبات علمی", value: 79, daily: 73 },
          { label: "الگوریتم و نظریه محاسبه", value: 77, daily: 47 },
          { label: "علوم تصمیم و دانش", value: 70, daily: 48 },
          { label: "نظریه سیستم‌ها", value: 35, daily: 31 },
        ],
        note: "برخلاف مهندسی کامپیوتر و IT، نزدیک به ۷۸٪ ظرفیت علوم کامپیوتر در دورهٔ روزانهٔ دانشگاه‌های دولتی متمرکز است.",
      }),
    }),
  },

  {
    slug: "negative-marking-and-guessing",
    alt: "نمودار امید ریاضی نمرهٔ منفی و درصد کارنامه‌های دارای درس منفی در گروه‌های رتبهٔ ارشد",
    caption: "سمت راست: میانگین تست خالص به ازای هر تست در چهار وضعیت قطعیت · سمت چپ: سهم کارنامه‌های دارای دست‌کم یک درس منفی در هر بازهٔ رتبه.",
    spec: () => baseHtml({
      badge: "آمار و استراتژی آزمون · نمرهٔ منفی (۱ به ۳)",
      title: "نمرهٔ منفی در کنکور ارشد: ریاضیات حدس زدن و واقعیت کارنامه‌ها",
      subtitle: "سود میانگین پاسخ‌دهی بر پایهٔ حذف گزینه در برابر نرخ واقعی درس منفی در کارنامه‌های رتبه‌های ۱ تا ۳۰۰۰",
      source: "قاعدهٔ نمرهٔ منفی سنجش (۳ غلط = ۱ درست) و تحلیل ۸۰۳ کارنامهٔ واقعی ارشد کامپیوتر",
      bodyHtml: `<div class="two-col">
        <div class="card">
          <div class="panel-head"><span>امید ریاضی هر تست (تست خالص)</span></div>
          <div class="mini-bars">
            ${[
              { lbl: "حدس کور بین ۴ گزینه (۲۵٪)", v: 0, disp: "۰٫۰۰ (بی‌فایده + ریسک)", c: "#94a3b8" },
              { lbl: "حذف مطمئن ۱ گزینه (۳۳٪)", v: 11, disp: "+۰٫۱۱ تست خالص", c: "#d97706" },
              { lbl: "حذف مطمئن ۲ گزینه (۵۰٪)", v: 33, disp: "+۰٫۳۳ تست خالص", c: "#0284c7" },
              { lbl: "پاسخ مطمئن (۱۰۰٪)", v: 100, disp: "+۱٫۰۰ تست خالص", c: "#0d9488" },
            ].map((x) => `<div class="mb-item">
              <div class="mb-top"><span>${esc(x.lbl)}</span><b style="color:${x.c}">${esc(x.disp)}</b></div>
              <div class="mb-track"><div class="mb-fill" style="width:${Math.max(3, x.v)}%;background:${x.c}"></div></div>
            </div>`).join("")}
          </div>
        </div>
        <div class="card">
          <div class="panel-head"><span>سهم کارنامه‌های دارای دست‌کم یک درس منفی</span></div>
          <div class="mini-bars">
            ${[
              { lbl: "رتبهٔ ۱ تا ۳۰ (۴۲ کارنامه)", v: 2, disp: "۲٪", c: "#0d9488" },
              { lbl: "رتبهٔ ۳۱ تا ۱۰۰ (۷۳ کارنامه)", v: 4, disp: "۴٪", c: "#0d9488" },
              { lbl: "رتبهٔ ۱۰۱ تا ۳۰۰ (۲۱۶ کارنامه)", v: 5, disp: "۵٪", c: "#0284c7" },
              { lbl: "رتبهٔ ۳۰۱ تا ۱۰۰۰ (۳۱۸ کارنامه)", v: 14, disp: "۱۴٪", c: "#d97706" },
              { lbl: "رتبهٔ ۱۰۰۱ تا ۳۰۰۰ (۱۵۴ کارنامه)", v: 27, disp: "۲۷٪", c: "#dc2626" },
            ].map((x) => `<div class="mb-item">
              <div class="mb-top"><span>${esc(x.lbl)}</span><b style="color:${x.c}">${esc(x.disp)}</b></div>
              <div class="mb-track"><div class="mb-fill" style="width:${Math.max(4, (x.v / 30) * 100)}%;background:${x.c}"></div></div>
            </div>`).join("")}
          </div>
        </div>
      </div>`,
      extraCss: `
        .two-col { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .panel-head { font-size: 15px; font-weight: 800; color: #0f172a; padding-bottom: 10px; margin-bottom: 14px; border-bottom: 1px solid #e2e8f0; }
        .mini-bars { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 18px; }
        .mb-item { display: flex; flex-direction: column; gap: 6px; }
        .mb-top { display: flex; justify-content: space-between; font-size: 13.5px; font-weight: 700; color: #1e293b; }
        .mb-track { height: 18px; background: #f1f5f9; border-radius: 7px; overflow: hidden; border: 1px solid #e2e8f0; }
        .mb-fill { height: 100%; border-radius: 6px; }
      `,
    }),
  },

  {
    slug: "gpa-effect-on-rank",
    alt: "نمودار مقایسهٔ میانهٔ رتبهٔ داوطلبان با معدل بالای ۱۸٫۵ در برابر معدل زیر ۱۷ در میانگین وزنی یکسان",
    caption: "تأثیر واقعی معدل مؤثر در میانگین وزنی یکسان (کارنامه‌های ۱۴۰۳ و ۱۴۰۴): هر ۱ نمره معدل معادل ۰٫۶ تا ۰٫۹ درصد میانگین وزنی است.",
    spec: () => baseHtml({
      badge: "تحلیل معدل مؤثر · کارنامه‌های ۱۴۰۳ و ۱۴۰۴",
      title: "تفاوت واقعی رتبه میان معدل ۱۸٫۵ به بالا و معدل زیر ۱۷ (در درصد یکسان)",
      subtitle: "مقایسهٔ میانهٔ رتبهٔ داوطلبانی که میانگین وزنیِ تقریباً یکسان زده‌اند ولی معدل متفاوت داشته‌اند",
      source: "تحلیل کارنامه‌های واقعی کنکور ارشد مهندسی کامپیوتر ۱۴۰۳ و ۱۴۰۴",
      ...groupedPairCard({
        leftLabel: "میانهٔ رتبه با معدل ۱۸٫۵ به بالا",
        rightLabel: "میانهٔ رتبه با معدل زیر ۱۷",
        leftColor: "#0d9488",
        rightColor: "#dc2626",
        maxVal: 920,
        invertBetter: true,
        rows: [
          { label: "۱۴۰۴ · میانگین وزنی ۳۵ تا ۴۰٪", a: 154, b: 233, delta: "اختلاف ۷۹ رتبه" },
          { label: "۱۴۰۴ · میانگین وزنی ۳۰ تا ۳۵٪", a: 310, b: 428, delta: "اختلاف ۱۱۸ رتبه" },
          { label: "۱۴۰۴ · میانگین وزنی ۲۵ تا ۳۰٪", a: 481, b: 665, delta: "اختلاف ۱۸۴ رتبه" },
          { label: "۱۴۰۴ · میانگین وزنی ۲۰ تا ۲۵٪", a: 680, b: 875, delta: "اختلاف ۱۹۵ رتبه" },
          { label: "۱۴۰۳ · میانگین وزنی ۳۰ تا ۳۵٪", a: 121, b: 181, delta: "اختلاف ۶۰ رتبه" },
          { label: "۱۴۰۳ · میانگین وزنی ۲۰ تا ۲۵٪", a: 354, b: 451, delta: "اختلاف ۹۷ رتبه" },
        ],
        note: "ارزش هر ۱ نمره معدل مؤثر در شش سال اخیر (۱۴۰۰–۱۴۰۵): حدود ۰٫۶۰ تا ۰٫۹۰ درصد میانگین وزنی در سهمیهٔ آزاد.",
      }),
    }),
  },

  {
    slug: "coefficient-codes-explained",
    alt: "ماتریس ضرایب کدهای ۱ تا ۴ کنکور ارشد مهندسی کامپیوتر برای هر شش بستهٔ درسی",
    caption: "ماتریس ضرایب رسمی کدهای ۱ (شبکه)، ۲ (هوش)، ۳ (معماری) و ۴ (نرم‌افزار/علوم داده) به همراه میانهٔ اختلاف رتبه میان کدها.",
    spec: () => baseHtml({
      badge: "ضرایب رسمی · کدهای ۱ تا ۴ ارشد کامپیوتر",
      title: "ماتریس ضرایب چهار کد گرایش ارشد مهندسی کامپیوتر",
      subtitle: "وزن هر بستهٔ درسی در محاسبهٔ تراز و رتبهٔ چهار کد ضریب (ضریب ۴ بیشترین اثر را دارد)",
      source: "دفترچهٔ رسمی کنکور ارشد مهندسی کامپیوتر و تحلیل ۱٬۴۹۰ کارنامه برای نسبت رتبه بین کدها",
      bodyHtml: `<div class="card">
        <table class="hm">
          <thead>
            <tr>
              <th style="width:270px;text-align:right">کد ضریب و گرایش‌ها</th>
              <th>زبان</th>
              <th>ریاضی</th>
              <th>نظریه و سیگنال</th>
              <th>داده، الگوریتم و هوش</th>
              <th>منطقی و معماری</th>
              <th>سیستم عامل، شبکه و پایگاه</th>
            </tr>
          </thead>
          <tbody>
            ${[
              ["کد ۱ · شبکه، رایانش امن", [1, 2, 2, 3, 3, 4]],
              ["کد ۲ · هوش مصنوعی", [1, 2, 3, 4, 2, 3]],
              ["کد ۳ · معماری سیستم‌ها", [1, 2, 2, 3, 4, 3]],
              ["کد ۴ · نرم‌افزار، علم داده، الگوریتم", [1, 2, 2, 4, 3, 3]],
            ].map(([name, vals]) => `<tr>
              <td class="hm-name">${esc(name)}</td>
              ${vals.map((v) => `<td class="hm-cell hm-${v}">${fa(v)}</td>`).join("")}
            </tr>`).join("")}
          </tbody>
        </table>
        <div class="kpi-strip">
          <div class="kpi-box"><span class="kpi-k">میانهٔ نسبت بدترین به بهترین رتبه (زیر ۱۰۰)</span><span class="kpi-v" style="color:#0f766e">۱٫۴۱ برابر</span></div>
          <div class="kpi-box"><span class="kpi-k">سهم کارنامه‌های زیر ۱۰۰ با اختلاف ≥ ۱٫۵ برابر</span><span class="kpi-v" style="color:#0284c7">۴۰٪</span></div>
          <div class="kpi-box"><span class="kpi-k">سهم کارنامه‌های زیر ۱۰۰ با اختلاف ≥ ۲ برابر</span><span class="kpi-v" style="color:#4f46e5">۱۴٪</span></div>
        </div>
      </div>`,
      extraCss: `
        .hm { width: 100%; border-collapse: separate; border-spacing: 8px; flex: 1; }
        .hm th { font-size: 13px; font-weight: 800; color: #334155; padding: 8px 6px; background: #f8fafc; border-radius: 8px; }
        .hm-name { font-size: 14.5px; font-weight: 800; color: #0f172a; padding: 14px 12px; background: #f8fafc; border-radius: 10px; border: 1px solid #e2e8f0; }
        .hm-cell { text-align: center; font-size: 22px; font-weight: 900; border-radius: 10px; }
        .hm-1 { background: #f1f5f9; color: #64748b; }
        .hm-2 { background: #e0f2fe; color: #0369a1; }
        .hm-3 { background: #99f6e4; color: #0f766e; }
        .hm-4 { background: #0f766e; color: #ffffff; box-shadow: 0 3px 10px rgba(15,118,110,0.28); }
        .kpi-strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 12px; }
        .kpi-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 14px; display: flex; align-items: center; justify-content: space-between; }
        .kpi-k { font-size: 12.5px; font-weight: 600; color: #475569; }
        .kpi-v { font-size: 16px; font-weight: 800; }
      `,
    }),
  },

  {
    slug: "data-structures-algorithms-questions-per-year",
    alt: "نمودار توزیع ۴۶۱ تست داده‌ساختارها و الگوریتم‌ها به تفکیک ۶ فصل سرفصل ۱۴۰۶",
    caption: "توزیع فصل‌به‌فصل ۴۶۱ سؤال کنکور ارشد داده‌ساختارها و الگوریتم‌ها (۱۳۸۶ تا ۱۴۰۵) بر پایهٔ سرفصل ۱۴۰۶ و تعداد تست پنج سال اخیر.",
    spec: () => baseHtml({
      badge: "بودجه‌بندی فصلی · داده‌ساختارها و الگوریتم‌ها (۴۶۱ تست)",
      title: "سهم هر فصلِ سرفصل ۱۴۰۶ در تست‌های داده‌ساختارها و الگوریتم‌ها",
      subtitle: "توزیع ۴۶۱ سؤال ۲۰ دورهٔ کنکور ارشد (۱۳۸۶ تا ۱۴۰۵) همراه با سهم پنج سال اخیر (۱۴۰۱ تا ۱۴۰۵)",
      source: "بانک سؤالات کنکور ارشد مهندسی کامپیوتر و IT (۱۳۸۶ تا ۱۴۰۵) بر پایهٔ سرفصل ۱۴۰۶",
      ...hbarCard({
        maxVal: 130,
        labelWidth: 325,
        rowGap: 16,
        items: [
          { label: "طراحی الگوریتم (حریصانه، پویا، درخت پوشا و…)", sub: "۲۹ تست در ۱۴۰۱–۱۴۰۵", value: 117, display: "۱۱۷ تست", tag: "۲۵٪", tagBg: "#ccfbf1", tagColor: "#0f766e", color: "#0d9488" },
          { label: "مرتب‌سازی و انتخاب", sub: "۲۶ تست در ۱۴۰۱–۱۴۰۵", value: 98, display: "۹۸ تست", tag: "۲۱٪", tagBg: "#e0f2fe", tagColor: "#0369a1", color: "#0284c7" },
          { label: "داده‌ساختارهای پایه (پشته، صف، درخت)", sub: "۱۵ تست در ۱۴۰۱–۱۴۰۵", value: 87, display: "۸۷ تست", tag: "۱۹٪", tagBg: "#e0f2fe", tagColor: "#0369a1", color: "#0284c7" },
          { label: "تحلیل الگوریتم (رشد توابع، بازگشتی)", sub: "۲۷ تست در ۱۴۰۱–۱۴۰۵", value: 82, display: "۸۲ تست", tag: "۱۸٪", tagBg: "#eef2ff", tagColor: "#4338ca", color: "#4f46e5" },
          { label: "داده‌ساختارهای پیشرفته و گراف", sub: "۱۰ تست در ۱۴۰۱–۱۴۰۵", value: 69, display: "۶۹ تست", tag: "۱۵٪", tagBg: "#eef2ff", tagColor: "#4338ca", color: "#6366f1" },
          { label: "مقدمات", sub: "۳ تست در ۱۴۰۱–۱۴۰۵", value: 8, display: "۸ تست", tag: "۲٪", tagBg: "#f1f5f9", tagColor: "#64748b", color: "#94a3b8" },
        ],
        footerNote: "چهار فصل اصلی (طراحی الگوریتم، مرتب‌سازی، تحلیل الگوریتم و داده‌ساختارهای پایه) روی هم ۸۳٪ کل تست‌های ۲۰ سال اخیر را تشکیل می‌دهند.",
      }),
    }),
  },

  {
    slug: "registration-calendar-1406",
    alt: "نمودار خط زمانی تقویم رسمی ثبت‌نام و برگزاری کنکور ارشد و دکتری ۱۴۰۶",
    caption: "خط زمانی رسمی کنکور دکتری و کارشناسی ارشد ۱۴۰۶ از ۱ مهر ۱۴۰۵ تا روز برگزاری آزمون و فاصلهٔ هفتگی هر مرحله.",
    spec: () => baseHtml({
      badge: "تقویم رسمی سازمان سنجش · ۱۴۰۶",
      title: "خط زمانی ثبت‌نام و برگزاری کنکور ارشد و دکتری ۱۴۰۶",
      subtitle: "مقایسهٔ دقیق بازه‌های ثبت‌نام، فاصلهٔ باقی‌مانده تا روز آزمون و زمان برگزاری دو مقطع",
      source: "اطلاعیهٔ زمان‌بندی آزمون‌های تحصیلات تکمیلی ۱۴۰۶ سازمان سنجش آموزش کشور",
      bodyHtml: `<div class="card">
        <div class="tl-months">
          ${["مهر ۱۴۰۵", "آبان ۱۴۰۵", "آذر ۱۴۰۵", "دی ۱۴۰۵", "بهمن ۱۴۰۵", "اسفند ۱۴۰۵", "فروردین ۱۴۰۶", "اردیبهشت ۱۴۰۶"].map((m) => `<span>${m}</span>`).join("")}
        </div>
        <div class="tl-tracks">
          <div class="tl-box">
            <div class="tl-title"><b>کنکور دکتری ۱۴۰۶</b><span>مجموع از ۱ مهر تا آزمون: ۱۳۵ روز (۱۹ هفته)</span></div>
            <div class="tl-lane">
              <div class="tl-seg" style="right:13%;width:4%;background:#4f46e5"></div>
              <div class="tl-seg tl-span" style="right:17%;width:40%;background:#eef2ff;border:2px dashed #6366f1;color:#4338ca">۹۷ روز (حدود ۱۴ هفته)</div>
              <div class="tl-pin" style="right:57%;background:#4f46e5">آزمون: ۱۶ بهمن ۱۴۰۵</div>
            </div>
            <div class="tl-meta">
              <span>ثبت‌نام: <b>۳ تا ۹ آبان ۱۴۰۵</b></span>
              <span>برگزاری: <b>جمعه ۱۶ بهمن ۱۴۰۵</b></span>
            </div>
          </div>
          <div class="tl-box">
            <div class="tl-title"><b>کنکور کارشناسی ارشد ۱۴۰۶</b><span>مجموع از ۱ مهر تا آزمون: ۲۲۵ روز (۳۲ هفته)</span></div>
            <div class="tl-lane">
              <div class="tl-seg" style="right:31%;width:4%;background:#0d9488"></div>
              <div class="tl-seg tl-span" style="right:35.5%;width:39.5%;background:#f0fdfa;border:2px dashed #0d9488;color:#0f766e">۱۴۴ روز (حدود ۲۰ هفته تا آزمون)</div>
              <div class="tl-pin" style="right:75.5%;background:#0d9488">آزمون: ۱۶ و ۱۷ اردیبهشت ۱۴۰۶</div>
            </div>
            <div class="tl-meta">
              <span>ثبت‌نام: <b>۱۶ تا ۲۲ آذر ۱۴۰۵</b></span>
              <span>برگزاری: <b>پنج‌شنبه ۱۶ و جمعه ۱۷ اردیبهشت ۱۴۰۶</b></span>
            </div>
          </div>
        </div>
        <div class="card-note">پیشنهاد تقسیم زمان مرور: دست‌کم ۶ هفتهٔ آخر برای دکتری و ۸ هفتهٔ آخر برای ارشد را به جمع‌بندی و آزمون جامع زمان‌دار اختصاص دهید.</div>
      </div>`,
      extraCss: `
        .tl-months { display: grid; grid-template-columns: repeat(8, 1fr); text-align: center; font-size: 13px; font-weight: 800; color: #475569; padding-bottom: 10px; border-bottom: 2px solid #e2e8f0; margin-bottom: 18px; }
        .tl-tracks { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 22px; }
        .tl-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px 20px; display: flex; flex-direction: column; gap: 12px; }
        .tl-title { display: flex; justify-content: space-between; align-items: center; }
        .tl-title b { font-size: 17px; font-weight: 800; color: #0f172a; }
        .tl-title span { font-size: 13px; font-weight: 700; color: #64748b; }
        .tl-lane { position: relative; height: 42px; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; }
        .tl-seg { position: absolute; top: 5px; height: 30px; border-radius: 7px; }
        .tl-span { display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 800; }
        .tl-pin { position: absolute; top: 5px; height: 30px; padding: 0 12px; border-radius: 7px; color: #fff; font-size: 12.5px; font-weight: 800; display: flex; align-items: center; white-space: nowrap; }
        .tl-meta { display: flex; gap: 28px; font-size: 13.5px; color: #334155; }
        .tl-meta b { color: #0f172a; }
        .card-note { margin-top: 12px; padding-top: 8px; border-top: 1px dashed #cbd5e1; font-size: 12.5px; color: #475569; font-weight: 600; }
      `,
    }),
  },

  {
    slug: "exam-time-management",
    alt: "نمودار سود میانگین پاسخ‌گویی در جلسهٔ کنکور ارشد و استراتژی سه دور مدیریت زمان",
    caption: "سود میانگین پاسخ دادن به تست در ۵ وضعیت حذف گزینه (از +۰٫۳۳ تا −۰٫۰۷) همراه با قانون سه‌دوری مدیریت زمان جلسه.",
    spec: () => baseHtml({
      badge: "مهارت آزمون · مدیریت زمان و تصمیم‌گیری",
      title: "چه زمانی در جلسهٔ کنکور جواب بدهیم و چه زمانی رد شویم؟",
      subtitle: "سود میانگین پاسخ دادن بر حسب یک پاسخ درست + الگوی سه‌دوری مدیریت زمان دفترچه",
      source: "تحلیل ریاضی قاعدهٔ نمرهٔ منفی کنکور ارشد (۱ به ۳)",
      bodyHtml: `<div class="card">
        <div class="tm-bars">
          ${[
            { lbl: "دو گزینه را با اطمینان حذف کرده‌ای", p: "احتمال ۵۰٪", v: "+۰٫۳۳", w: 100, c: "#0d9488", pos: true },
            { lbl: "دو گزینه حذف ولی ۲۰٪ احتمال خطا در حذف", p: "احتمال ۴۰٪", v: "+۰٫۲۰", w: 61, c: "#0284c7", pos: true },
            { lbl: "یک گزینه را با اطمینان حذف کرده‌ای", p: "احتمال ۳۳٪", v: "+۰٫۱۱", w: 33, c: "#4f46e5", pos: true },
            { lbl: "هیچ گزینه‌ای را نمی‌توانی رد کنی (حدس کور)", p: "احتمال ۲۵٪", v: "۰٫۰۰", w: 4, c: "#94a3b8", pos: true },
            { lbl: "یک گزینه حذف ولی ۴۰٪ احتمال خطا در حذف", p: "احتمال ۲۰٪", v: "−۰٫۰۷", w: 22, c: "#dc2626", pos: false },
          ].map((r) => `<div class="tm-row">
            <div class="tm-lbl"><b>${esc(r.lbl)}</b><span>${esc(r.p)}</span></div>
            <div class="tm-track">
              <div class="tm-zero"></div>
              <div class="tm-bar" style="${r.pos ? `right:25%;width:${r.w * 0.7}%` : `right:${25 - r.w * 0.7}%;width:${r.w * 0.7}%`};background:${r.c}"></div>
            </div>
            <div class="tm-val" style="color:${r.c}">${esc(r.v)}</div>
          </div>`).join("")}
        </div>
        <div class="rounds">
          <div class="rd-step"><b>دور ۱ · تست‌های روشن</b><span>حداکثر زمان استاندارد · رد شدن فوری از مبهم‌ها</span></div>
          <div class="rd-step"><b>دور ۲ · تست‌های محاسبه‌ای</b><span>مسیر مشخص ولی وقت‌گیر · سقف ۲ برابر زمان میانگین</span></div>
          <div class="rd-step"><b>دور ۳ · بازگشت گزینشی</b><span>فقط تست‌های دودل با حذف مطمئنِ حداقل ۱ تا ۲ گزینه</span></div>
        </div>
      </div>`,
      extraCss: `
        .tm-bars { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 14px; }
        .tm-row { display: flex; align-items: center; gap: 14px; }
        .tm-lbl { width: 345px; flex-shrink: 0; display: flex; flex-direction: column; }
        .tm-lbl b { font-size: 13.5px; font-weight: 800; color: #0f172a; }
        .tm-lbl span { font-size: 11.5px; font-weight: 600; color: #64748b; }
        .tm-track { flex: 1; height: 24px; background: #f1f5f9; border-radius: 8px; position: relative; border: 1px solid #e2e8f0; }
        .tm-zero { position: absolute; right: 25%; top: -3px; bottom: -3px; width: 2px; background: #475569; z-index: 2; }
        .tm-bar { position: absolute; top: 3px; height: 16px; border-radius: 5px; }
        .tm-val { width: 70px; flex-shrink: 0; font-size: 16px; font-weight: 900; direction: ltr; text-align: left; }
        .rounds { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 14px; padding-top: 12px; border-top: 1px dashed #cbd5e1; }
        .rd-step { background: #f8fafc; border: 1px solid #e2e8f0; border-right: 4px solid #0d9488; border-radius: 10px; padding: 9px 12px; display: flex; flex-direction: column; gap: 3px; }
        .rd-step b { font-size: 13.5px; font-weight: 800; color: #0f172a; }
        .rd-step span { font-size: 12px; color: #475569; font-weight: 600; }
      `,
    }),
  },

  {
    slug: "master-computer-references-1406",
    alt: "نقشهٔ منابع دانشگاهی استاندارد کنکور ارشد کامپیوتر و IT ۱۴۰۶ به تفکیک درس و مجموعه",
    caption: "کتاب‌های مرجع اصلی برای هر درس کنکور ارشد ۱۴۰۶ با تفکیک دروس مشترک (۱۲۷۷ و ۱۲۷۶)، اختصاصی ۱۲۷۷ و اختصاصی ۱۲۷۶.",
    spec: () => baseHtml({
      badge: "منابع اصلی · کنکور ارشد ۱۴۰۶ (۱۲۷۷ و ۱۲۷۶)",
      title: "نقشهٔ کتاب‌های مرجع کنکور ارشد کامپیوتر و فناوری اطلاعات ۱۴۰۶",
      subtitle: "مهم‌ترین مراجع دانشگاهی هر درس به تفکیک مجموعهٔ امتحانی (مشترک، اختصاصی ۱۲۷۷، اختصاصی ۱۲۷۶)",
      source: "جدول مجموعه‌های امتحانی ۱۴۰۶ سازمان سنجش و مراجع استاندارد دانشگاهی",
      bodyHtml: `<div class="card">
        <div class="ref-grid">
          ${[
            ["داده‌ساختار و الگوریتم", "CLRS (کورمن)", "۱۲۷۷ و ۱۲۷۶", "#0d9488"],
            ["سیستم‌های عامل", "سیلبرشاتز (Silberschatz)", "۱۲۷۷ و ۱۲۷۶", "#0d9488"],
            ["هوش مصنوعی", "راسل و نورویگ (AIMA)", "۱۲۷۷ و ۱۲۷۶", "#0d9488"],
            ["ریاضیات گسسته", "کنت روزن (Rosen)", "۱۲۷۷ و ۱۲۷۶", "#0d9488"],
            ["آمار و احتمال مهندسی", "شلدون راس (Ross)", "۱۲۷۷ و ۱۲۷۶", "#0d9488"],
            ["مبانی برنامه‌سازی", "دایتل (C How to Program)", "۱۲۷۷ و ۱۲۷۶", "#0d9488"],
            ["نظریه زبان‌ها و ماشین‌ها", "لینز / سیپسر (Linz / Sipser)", "فقط ۱۲۷۷", "#0284c7"],
            ["مدارهای منطقی", "موریس مانو (Mano)", "فقط ۱۲۷۷", "#0284c7"],
            ["معماری کامپیوتر", "مانو + پترسون و هنسی", "فقط ۱۲۷۷", "#0284c7"],
            ["جبر خطی", "گیلبرت استرنگ / دیوید لی", "فقط ۱۲۷۷", "#0284c7"],
            ["شبکه‌های کامپیوتری", "کوروس و راس (Kurose)", "فقط ۱۲۷۶", "#4f46e5"],
            ["طراحی پایگاه داده‌ها", "سیلبرشاتز / الماسری", "فقط ۱۲۷۶", "#4f46e5"],
          ].map(([subj, book, set, c]) => `<div class="ref-card" style="border-right:4px solid ${c}">
            <div class="ref-top"><b>${esc(subj)}</b><span style="background:${c}18;color:${c}">${esc(set)}</span></div>
            <div class="ref-book">${esc(book)}</div>
          </div>`).join("")}
        </div>
      </div>`,
      extraCss: `
        .ref-grid { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 11px; align-content: center; }
        .ref-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 11px; padding: 11px 14px; display: flex; flex-direction: column; gap: 6px; }
        .ref-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
        .ref-top b { font-size: 14px; font-weight: 800; color: #0f172a; }
        .ref-top span { font-size: 11px; font-weight: 800; padding: 2px 8px; border-radius: 999px; white-space: nowrap; }
        .ref-book { font-size: 13px; font-weight: 600; color: #475569; }
      `,
    }),
  },

  // --- 6 Flagship Pillar Hub Guides ---
  {
    slug: "master-computer-1406-preparation-guide",
    alt: "نقشهٔ ۴ بخش راهنمای جامع آمادگی کنکور ارشد کامپیوتر ۱۴۰۶ (۲۶ مطلب)",
    caption: "ساختار ۲۶ مطلب راهنمای آمادگی ۱۴۰۶ ارشد کامپیوتر در ۴ بخش: تقویم و ضرایب، برنامه و هدف‌گذاری، منابع و ۱۳ درس‌نامهٔ پرتکرار.",
    spec: () => baseHtml({
      badge: "راهنمای جامع ۱۴۰۶ · ۲۶ مطلب ساختاریافته",
      title: "نقشهٔ کامل آمادگی کنکور ارشد کامپیوتر ۱۴۰۶",
      subtitle: "چهار ایستگاه کلیدی برای برنامه‌ریزی دقیق از صفر تا روز آزمون (۱۶ و ۱۷ اردیبهشت ۱۴۰۶)",
      source: "جدول رسمی ۱۴۰۶ سازمان سنجش و ۲۶ مطلب تخصصی کنکور کامپیوتر",
      ...pillarHubCard({
        totalArticles: 26,
        highlights: [
          { k: "تعداد کل مطالب راهنما", v: "۲۶ مطلب" },
          { k: "ثبت‌نام ارشد ۱۴۰۶", v: "۱۶ تا ۲۲ آذر ۱۴۰۵" },
          { k: "تاریخ برگزاری آزمون", v: "۱۶ و ۱۷ اردیبهشت ۱۴۰۶" },
        ],
        sections: [
          { title: "تقویم و ضرایب ۱۴۰۶", count: 4, question: "چه زمانی ثبت‌نام و آزمون برگزار می‌شود و ضرایب تازه چیست؟" },
          { title: "برنامه و هدف‌گذاری", count: 7, question: "از کجا شروع کنم، روزی چند ساعت بخوانم و به چه درصدی برسم؟" },
          { title: "منابع اصلی هر درس", count: 2, question: "برای هر درسِ سرفصل ۱۴۰۶ کدام کتاب و منبع مناسب‌تر است؟" },
          { title: "درس‌نامه‌های کوتاه و پرتست", count: 13, question: "مباحث پرتکرار و تست‌خیز کنکور در یک نگاه کدام‌اند؟" },
        ],
      }),
    }),
  },

  {
    slug: "master-computer-subjects-and-coefficients-guide",
    alt: "نقشهٔ ۴ بخش راهنمای جامع دروس و ضرایب ارشد مهندسی کامپیوتر (۲۰ مطلب)",
    caption: "ساختار ۲۰ مطلب راهنمای دروس و ضرایب ارشد کامپیوتر: بودجه‌بندی، تغییرات ۱۴۰۶، درصد هر رتبه در هر درس و الگوی کارنامه‌ها.",
    spec: () => baseHtml({
      badge: "راهنمای دروس و ضرایب · ۲۰ مطلب تحلیلی",
      title: "هر درس در کنکور ارشد مهندسی کامپیوتر چقدر می‌ارزد؟",
      subtitle: "چهار بخش اصلی برای شناخت بودجه‌بندی، اثر ضرایب ۱۴۰۶ و هدف‌گذاری درصدی هر درس",
      source: "جدول رسمی سرفصل و ضرایب ۱۴۰۶ و تحلیل کارنامه‌های ۱۴۰۰ تا ۱۴۰۵",
      ...pillarHubCard({
        totalArticles: 20,
        highlights: [
          { k: "مجموع مطالب این راهنما", v: "۲۰ مطلب" },
          { k: "کدهای ضریب مهندسی کامپیوتر", v: "۴ کد گرایش" },
          { k: "مبنای دادهٔ کارنامه‌ها", v: "۱۴۰۰ تا ۱۴۰۵" },
        ],
        sections: [
          { title: "تعداد تست و ضرایب", count: 7, question: "اول ببین هر درس چند تست دارد و ضریبش در هر کد چیست." },
          { title: "ضرایب ۱۴۰۶: چه عوض می‌شود؟", count: 3, question: "حذف ۵ درس و ضرایب تازه چه اثری بر کارنامه‌ها و قبولی‌ها دارد؟" },
          { title: "درصد هر رتبه در هر درس", count: 6, question: "رتبه‌های ۱۰ تا ۱۰۰۰ در هر بستهٔ درسی واقعاً چند درصد زده‌اند؟" },
          { title: "نوع کارنامه‌ها", count: 4, question: "کارنامه‌های رتبه‌های برتر چه الگوهایی دارند (قوی در زبان یا تخصصی)؟" },
        ],
      }),
    }),
  },

  {
    slug: "master-computer-rank-and-percentage-guide",
    alt: "نقشهٔ ۴ بخش راهنمای جامع رتبه و درصد ارشد مهندسی کامپیوتر (۲۰ مطلب)",
    caption: "ساختار ۲۰ مطلب راهنمای رتبه و درصد: تبدیل درصد به رتبه، کارنامهٔ هر بازهٔ رتبه، تست خالص لازم و روش‌شناسی داده‌ها.",
    spec: () => baseHtml({
      badge: "راهنمای رتبه و درصد · ۲۰ مطلب داده‌محور",
      title: "از درصد به رتبه و از رتبه به کارنامه در ارشد کامپیوتر",
      subtitle: "مرجع کامل هدف‌گذاری بر پایهٔ کارنامه‌های واقعی شش دورهٔ اخیر (۱۴۰۰ تا ۱۴۰۵)",
      source: "کارنامه‌های واقعی کنکور ارشد مهندسی کامپیوتر ۱۴۰۰ تا ۱۴۰۵",
      ...pillarHubCard({
        totalArticles: 20,
        highlights: [
          { k: "مجموع مطالب این راهنما", v: "۲۰ مطلب" },
          { k: "بازه‌های رتبهٔ بررسی‌شده", v: "رتبهٔ ۱۰ تا ۳۰۰۰" },
          { k: "بازهٔ کارنامه‌های مبنا", v: "۶ سال (۱۴۰۰–۱۴۰۵)" },
        ],
        sections: [
          { title: "از درصد به رتبه", count: 6, question: "اگر درصدهایت را داری و می‌خواهی ببینی چه رتبه‌ای می‌گیری، از اینجا شروع کن." },
          { title: "از رتبه به کارنامه", count: 10, question: "اگر هدفت رتبهٔ ۱۰، ۵۰، ۱۰۰، ۳۰۰ یا ۱۰۰۰ است، کارنامهٔ واقعی‌اش را ببین." },
          { title: "تست خالص و هدف‌گذاری", count: 3, question: "برای رسیدن به رتبهٔ هدف به چند تست خالص در هر درس نیاز داری؟" },
          { title: "روش و اعتبارسنجی داده‌ها", count: 1, question: "این عددها از کجا می‌آیند، چطور محاسبه شده‌اند و چه محدودیتی دارند؟" },
        ],
      }),
    }),
  },

  {
    slug: "master-computer-exam-years-guide",
    alt: "نقشهٔ ۳ بخش راهنمای جامع تحلیل کنکورهای ارشد کامپیوتر ۱۴۰۰ تا ۱۴۰۵ (۱۰ مطلب)",
    caption: "ساختار ۱۰ مطلب بررسی ۶ دورهٔ کنکور ارشد کامپیوتر (۱۴۰۰ تا ۱۴۰۵)، مقایسهٔ سطح سختی سال‌ها و روند فناوری اطلاعات.",
    spec: () => baseHtml({
      badge: "آرشیو تحلیلی ۶ ساله · ۱۴۰۰ تا ۱۴۰۵",
      title: "کنکورهای ارشد کامپیوتر ۱۴۰۰ تا ۱۴۰۵: هر سال چه شکلی بود؟",
      subtitle: "تحلیل تک‌تک سال‌ها، مقایسهٔ سختی آزمون‌ها و تغییرات روند درصدهای قبولی",
      source: "دفترچه‌ها، کلیدهای نهایی و کارنامه‌های منتشرشدهٔ ۱۴۰۰ تا ۱۴۰۵",
      ...pillarHubCard({
        totalArticles: 10,
        highlights: [
          { k: "سال‌های تحلیل‌شده", v: "۶ دوره (۱۴۰۰–۱۴۰۵)" },
          { k: "مجموع مطالب تحلیلی", v: "۱۰ مطلب" },
          { k: "پوشش گرایش هم‌خانواده", v: "فناوری اطلاعات (IT)" },
        ],
        sections: [
          { title: "تحلیل تک‌تک سال‌ها", count: 6, question: "برای هر سال از ۱۴۰۰ تا ۱۴۰۵، بودجه‌بندی، درصد هر رتبه و الگوی کارنامه‌ها چیست؟" },
          { title: "مقایسهٔ سال‌ها", count: 3, question: "کدام سال سخت‌تر بود، کدام درس‌ها تغییر کردند و روند ۶ ساله چیست؟" },
          { title: "فناوری اطلاعات (IT)", count: 1, question: "در رشتهٔ هم‌خانواده (مجموعهٔ ۱۲۷۶) شرایط آزمون و درصدها چگونه بوده است؟" },
        ],
      }),
    }),
  },

  {
    slug: "master-computer-admissions-guide",
    alt: "نقشهٔ ۴ بخش راهنمای جامع قبولی دانشگاه‌ها و گرایش‌های ارشد کامپیوتر (۲۸ مطلب)",
    caption: "ساختار ۲۸ مطلب راهنمای قبولی و انتخاب‌رشته: نمای کلی دانشگاه‌ها، تحلیل ۱۲ دانشگاه برتر، ۷ گرایش اصلی و دوره‌ها.",
    spec: () => baseHtml({
      badge: "راهنمای انتخاب‌رشته و قبولی · ۲۸ مطلب",
      title: "رتبه و درصد قبولی هر دانشگاه و گرایش در ارشد کامپیوتر",
      subtitle: "جامع‌ترین مرجع مقایسهٔ دانشگاه‌ها، گرایش‌ها و ظرفیت‌های روزانه، شبانه و پردیس",
      source: "کارنامه‌های قبولی ۱۴۰۰–۱۴۰۵ و دفترچهٔ انتخاب‌رشتهٔ ۱۴۰۵ سازمان سنجش",
      ...pillarHubCard({
        totalArticles: 28,
        highlights: [
          { k: "مجموع مطالب قبولی", v: "۲۸ مطلب" },
          { k: "تحلیل دانشگاهی مستقل", v: "۱۲ دانشگاه برتر" },
          { k: "تحلیل گرایشی مستقل", v: "۷ گرایش اصلی" },
        ],
        sections: [
          { title: "نگاه کلی به همهٔ دانشگاه‌ها", count: 6, question: "پیش از انتخاب یک دانشگاه خاص، تصویر کلی رتبه‌ها و ظرفیت‌ها را ببین." },
          { title: "هر دانشگاه جداگانه", count: 12, question: "شریف، تهران، امیرکبیر، علم‌وصنعت، بهشتی، خواجه‌نصیر و… چه رتبه‌ای می‌خواهند؟" },
          { title: "هر گرایش جداگانه", count: 7, question: "هوش مصنوعی، نرم‌افزار، شبکه، معماری، امنیت و علم داده در هر دانشگاه." },
          { title: "دوره‌ها و سهمیه‌ها", count: 3, question: "شرایط قبولی نوبت دوم (شبانه)، پردیس خودگردان و سهمیهٔ ۵٪ چیست؟" },
        ],
      }),
    }),
  },

  {
    slug: "master-computer-quota-gpa-guide",
    alt: "نقشهٔ ۴ بخش راهنمای جامع معدل، سهمیه و دوره‌ها در ارشد کامپیوتر (۹ مطلب)",
    caption: "ساختار ۹ مطلب راهنمای معدل و سهمیه‌ها: اثر واقعی معدل بر رتبه، سهمیهٔ ۵٪ ایثارگران، شبانه و پردیس و ورود بدون کنکور.",
    spec: () => baseHtml({
      badge: "معدل، سهمیه و دوره‌ها · ۹ مطلب تحلیلی",
      title: "معدل، سهمیهٔ ۵٪، شبانه و پردیس در کنکور ارشد کامپیوتر",
      subtitle: "پاسخ عددی و بدون شایعه به چهار پرسش پرتکرار دربارهٔ شرایط ویژهٔ پذیرش",
      source: "کارنامه‌های واقعی ۱۴۰۰–۱۴۰۵ و آیین‌نامه‌های رسمی پذیرش کارشناسی ارشد",
      ...pillarHubCard({
        totalArticles: 9,
        highlights: [
          { k: "مجموع مطالب راهنما", v: "۹ مطلب" },
          { k: "اثر هر ۱ نمره معدل", v: "۰٫۶ تا ۰٫۹٪ وزنی" },
          { k: "پوشش مسیرهای پذیرش", v: "آزاد، ۵٪، شبانه، پردیس، استعداد درخشان" },
        ],
        sections: [
          { title: "تأثیر واقعی معدل", count: 3, question: "معدل چقدر در رتبه اثر دارد و با معدل پایین چه دانشگاه‌هایی می‌شود قبول شد؟" },
          { title: "سهمیهٔ ۵٪ ایثارگران", count: 3, question: "تفاوت رتبهٔ سهمیه و رتبهٔ کل و کارنامه‌های واقعی سهمیهٔ ۵٪ چگونه است؟" },
          { title: "نوبت دوم و پردیس", count: 2, question: "رتبه و درصد لازم برای دوره‌های شبانه و پردیس خودگردان چقدر تفاوت دارد؟" },
          { title: "مسیرهای دیگر", count: 1, question: "شرایط ورود بدون کنکور (استعدادهای درخشان) برای ارشد کامپیوتر چیست؟" },
        ],
      }),
    }),
  },
];

const ALL_CHARTS = [
  ...CHARTS,
  ...buildPhase4Charts({ pkgDir: PKG_DIR, baseHtml, hbarCard, fa, esc }),
  ...buildPhase5Charts({ pkgDir: PKG_DIR, baseHtml, hbarCard, fa, esc }),
  ...buildPhase6Charts({ pkgDir: PKG_DIR, baseHtml, fa, esc }),
  ...buildPhase8Charts({ baseHtml, fa, esc }),
  ...buildPhase17Charts({ baseHtml, fa, esc }),
  ...buildPhase17bCharts({ baseHtml, fa, esc }),
];

const FORCE_RENDER = process.argv.includes("--force");
const ONLY_ARG = process.argv.find((a) => a.startsWith("--only="))?.slice(7);
const ONLY_SET = ONLY_ARG ? new Set(ONLY_ARG.split(",").filter(Boolean)) : null;

async function renderOne(chart) {
  const filename = `chart-${chart.slug}.png`;
  const outPath = join(OUT_DIR, filename);
  const shouldRender = FORCE_RENDER || !existsSync(outPath) || (ONLY_SET ? ONLY_SET.has(chart.slug) : false);
  if (shouldRender) {
    const htmlPath = join(tmpdir(), `konkur-chart-${chart.slug}-${process.pid}.html`);
    writeFileSync(htmlPath, chart.spec(), "utf8");
    try {
      await execFileAsync(CHROME, [
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        "--window-size=1200,675",
        "--virtual-time-budget=2000",
        `--screenshot=${outPath}`,
        pathToFileURL(htmlPath).href,
      ], { timeout: 30_000 });
    } finally {
      try { unlinkSync(htmlPath); } catch {}
    }
  }
  const buf = readFileSync(outPath);
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width !== 1200 || height !== 675) {
    throw new Error(`${filename}: expected 1200x675, got ${width}x${height}`);
  }
  const checksum = `sha256:${createHash("sha256").update(buf).digest("hex")}`;
  return {
    slug: chart.slug,
    media_key: `chart-${chart.slug}`,
    filename,
    relative_path: `charts/${filename}`,
    mime_type: "image/png",
    checksum,
    width,
    height,
    bytes: buf.length,
    alt: chart.alt,
    caption: chart.caption,
    rendered: shouldRender,
  };
}

// Render in batches of 4 parallel headless Chrome invocations
const manifest = {};
const CONCURRENCY = 4;
for (let i = 0; i < ALL_CHARTS.length; i += CONCURRENCY) {
  const batch = ALL_CHARTS.slice(i, i + CONCURRENCY);
  const results = await Promise.all(batch.map(renderOne));
  for (const r of results) {
    const { rendered, ...entry } = r;
    manifest[r.slug] = entry;
    console.log(`${rendered ? "NEW" : "KEEP"} ${r.filename} (${r.width}x${r.height}, ${(r.bytes / 1024).toFixed(1)} KB)`);
  }
}

writeFileSync(join(OUT_DIR, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");
const totalKB = Object.values(manifest).reduce((s, x) => s + x.bytes, 0) / 1024;
console.log(`\nManifest has ${Object.keys(manifest).length} charts (${totalKB.toFixed(1)} KB total) -> charts/manifest.json`);
