"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  calculateIpv4Subnet,
  convertIntegerBase,
  encodeIeee754Single,
  solveKarnaughMap,
  type KMapCellValue,
} from "../../lib/cs-tools-math";
import { toPersianDigits } from "../../lib/format";

type ToolTab = "ieee" | "subnet" | "kmap" | "bigo";

interface BigOEntry {
  readonly name: string;
  readonly category: "ساختمان داده" | "مرتب‌سازی" | "گراف و رشته";
  readonly best: string;
  readonly average: string;
  readonly worst: string;
  readonly space: string;
  readonly note: string;
}

const BIG_O_ENTRIES: readonly BigOEntry[] = [
  { name: "آرایه (دسترسی با اندیس)", category: "ساختمان داده", best: "O(1)", average: "O(1)", worst: "O(1)", space: "O(n)", note: "درج/حذف وسط آرایه O(n)" },
  { name: "لیست پیوندی (درج سر لیست)", category: "ساختمان داده", best: "O(1)", average: "O(1)", worst: "O(1)", space: "O(n)", note: "جست‌وجو O(n)" },
  { name: "جدول درهم‌سازی (Hash Table)", category: "ساختمان داده", best: "O(1)", average: "O(1)", worst: "O(n)", space: "O(n)", note: "در برخورد کامل بدترین حالت O(n)" },
  { name: "درخت دودویی جست‌وجو (BST)", category: "ساختمان داده", best: "O(log n)", average: "O(log n)", worst: "O(n)", space: "O(n)", note: "در حالت کج (Skewed) خطی می‌شود" },
  { name: "درخت AVL و Red-Black", category: "ساختمان داده", best: "O(log n)", average: "O(log n)", worst: "O(log n)", space: "O(n)", note: "تضمین ارتفاع متوازن لگاریتمی" },
  { name: "هرم دودویی (Binary Heap)", category: "ساختمان داده", best: "O(1) peek", average: "O(log n)", worst: "O(log n)", space: "O(n)", note: "ساخت هرم Build-Heap برابر O(n)" },
  { name: "درخت B-Tree / B+Tree", category: "ساختمان داده", best: "O(log n)", average: "O(log n)", worst: "O(log n)", space: "O(n)", note: "پایهٔ ایندکس پایگاه داده‌ها" },
  { name: "جست‌وجوی دودویی (Binary Search)", category: "مرتب‌سازی", best: "O(1)", average: "O(log n)", worst: "O(log n)", space: "O(1)", note: "نیازمند آرایهٔ مرتب" },
  { name: "مرتب‌سازی درجی (Insertion Sort)", category: "مرتب‌سازی", best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)", note: "پایدار و عالی برای ورودی تقریباً مرتب" },
  { name: "مرتب‌سازی ادغامی (Merge Sort)", category: "مرتب‌سازی", best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n)", note: "پایدار (Stable) با تضمین بدترین حالت" },
  { name: "مرتب‌سازی سریع (Quick Sort)", category: "مرتب‌سازی", best: "O(n log n)", average: "O(n log n)", worst: "O(n²)", space: "O(log n)", note: "درجا (In-place) و سریع در کش CPU" },
  { name: "مرتب‌سازی هرمی (Heap Sort)", category: "مرتب‌سازی", best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(1)", note: "درجا ولی ناپایدار (Unstable)" },
  { name: "مرتب‌سازی شمارشی (Counting Sort)", category: "مرتب‌سازی", best: "O(n + k)", average: "O(n + k)", worst: "O(n + k)", space: "O(k)", note: "غیرمقایسه‌ای و خطی برای بازهٔ کوچک k" },
  { name: "مرتب‌سازی مبنایی (Radix Sort)", category: "مرتب‌سازی", best: "O(d(n + k))", average: "O(d(n + k))", worst: "O(d(n + k))", space: "O(n + k)", note: "نیازمند زیرالگوریتم پایدار مثل Counting" },
  { name: "پیمایش BFS و DFS (لیست مجاورت)", category: "گراف و رشته", best: "O(V + E)", average: "O(V + E)", worst: "O(V + E)", space: "O(V)", note: "در ماتریس مجاورت O(V²)" },
  { name: "دایجسترا (Dijkstra + هرم دودویی)", category: "گراف و رشته", best: "O((V+E) log V)", average: "O((V+E) log V)", worst: "O((V+E) log V)", space: "O(V)", note: "فقط برای یال‌های با وزن نامنفی" },
  { name: "بلمن-فورد (Bellman-Ford)", category: "گراف و رشته", best: "O(VE)", average: "O(VE)", worst: "O(VE)", space: "O(V)", note: "پشتیبانی از وزن منفی و تشخیص دور منفی" },
  { name: "فلوید-وارشال (Floyd-Warshall)", category: "گراف و رشته", best: "O(V³)", average: "O(V³)", worst: "O(V³)", space: "O(V²)", note: "کوتاه‌ترین مسیر همه جفت رئوس" },
  { name: "کروسکال و پریم (MST)", category: "گراف و رشته", best: "O(E log V)", average: "O(E log V)", worst: "O(E log V)", space: "O(V)", note: "کروسکال با Union-Find و پریم با Heap" },
  { name: "تطبیق رشته KMP", category: "گراف و رشته", best: "O(n + m)", average: "O(n + m)", worst: "O(n + m)", space: "O(m)", note: "بدون عقب‌گرد روی متن ورودی" },
];

const KMAP3_ROWS = [
  { label: "0", bits: [0, 1, 3, 2] },
  { label: "1", bits: [4, 5, 7, 6] },
];

const KMAP4_ROWS = [
  { label: "00", bits: [0, 1, 3, 2] },
  { label: "01", bits: [4, 5, 7, 6] },
  { label: "11", bits: [12, 13, 15, 14] },
  { label: "10", bits: [8, 9, 11, 10] },
];

const GRAY_COLS = ["00", "01", "11", "10"] as const;

const STORAGE_KEY = "kc_cs_tools_tab_v1";

const fa = (n: number | string) => toPersianDigits(String(n));

function formatOps(ops: number): string {
  if (!Number.isFinite(ops) || ops > 1e15) return "> 10¹⁵ (انفجار نمایی!)";
  if (ops >= 1e9) return `${(ops / 1e9).toFixed(2)} میلیارد`;
  if (ops >= 1e6) return `${(ops / 1e6).toFixed(2)} میلیون`;
  if (ops >= 1e3) return `${Math.round(ops).toLocaleString("en-US")}`;
  return String(Math.round(ops));
}

export function CsToolsClient() {
  const [tab, setTab] = useState<ToolTab>("ieee");

  // Tool 1: Base + IEEE-754
  const [baseInput, setBaseInput] = useState<string>("-42");
  const [fromBase, setFromBase] = useState<2 | 8 | 10 | 16>(10);
  const [floatInput, setFloatInput] = useState<string>("-13.625");

  // Tool 2: IPv4 Subnetting
  const [ipInput, setIpInput] = useState<string>("192.168.10.45");
  const [cidrPrefix, setCidrPrefix] = useState<number>(26);

  // Tool 3: Karnaugh Map
  const [kVars, setKVars] = useState<3 | 4>(4);
  const [kCells, setKCells] = useState<KMapCellValue[]>(() => {
    const arr: KMapCellValue[] = Array(16).fill(0);
    for (const m of [0, 2, 5, 7, 8, 10, 13, 15]) arr[m] = 1;
    return arr;
  });

  // Tool 4: Big-O Visualizer
  const [nVal, setNVal] = useState<number>(64);
  const [bigOFilter, setBigOFilter] = useState<string>("all");
  const [bigOSearch, setBigOSearch] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as ToolTab | null;
      if (saved === "ieee" || saved === "subnet" || saved === "kmap" || saved === "bigo") {
        setTab(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, tab);
    } catch {
      // ignore storage errors
    }
  }, [tab]);

  const baseRes = useMemo(() => convertIntegerBase(baseInput, fromBase), [baseInput, fromBase]);
  const ieeeRes = useMemo(() => {
    const parsed = Number(floatInput.trim());
    return encodeIeee754Single(Number.isNaN(parsed) ? 0 : parsed);
  }, [floatInput]);

  const subnetRes = useMemo(() => calculateIpv4Subnet(ipInput, cidrPrefix), [ipInput, cidrPrefix]);

  const kSolution = useMemo(() => solveKarnaughMap(kVars, kCells), [kVars, kCells]);

  const toggleKCell = (minterm: number) => {
    setKCells((prev) => {
      const next = [...prev];
      const cur = next[minterm];
      next[minterm] = cur === 0 ? 1 : cur === 1 ? "X" : 0;
      return next;
    });
  };

  const applyKMapPreset = (vars: 3 | 4, ones: number[], dcs: number[] = []) => {
    setKVars(vars);
    const arr: KMapCellValue[] = Array(16).fill(0);
    for (const m of ones) arr[m] = 1;
    for (const d of dcs) arr[d] = "X";
    setKCells(arr);
  };

  const bigOCurves = useMemo(() => {
    const n = Math.max(1, nVal);
    const curves = [
      { label: "O(1)", ops: 1, tone: "ok", desc: "زمان ثابت (آرایه / Hash)" },
      { label: "O(log₂ n)", ops: Math.max(1, Math.log2(n)), tone: "ok", desc: "لگاریتمی (جست‌وجوی دودویی / AVL)" },
      { label: "O(n)", ops: n, tone: "ok", desc: "خطی (پیمایش ساده / Counting)" },
      { label: "O(n log₂ n)", ops: n * Math.max(1, Math.log2(n)), tone: "good", desc: "مرتب‌سازی‌های بهینه (Merge / Heap)" },
      { label: "O(n²)", ops: n * n, tone: n > 5000 ? "warn" : "mid", desc: "درجه دو (Insertion / ماتریس مجاورت)" },
      { label: "O(n³)", ops: n * n * n, tone: n > 400 ? "danger" : "warn", desc: "درجه سه (Floyd-Warshall / ضرب ماتریس خام)" },
      { label: "O(2ⁿ)", ops: n > 50 ? Number.POSITIVE_INFINITY : Math.pow(2, n), tone: n > 25 ? "danger" : "warn", desc: "نمایی (بررسی زیرمجموعه‌ها / Backtracking خام)" },
    ];
    return curves;
  }, [nVal]);

  const filteredBigO = useMemo(() => {
    const q = bigOSearch.trim().toLowerCase();
    return BIG_O_ENTRIES.filter((item) => {
      if (bigOFilter !== "all" && item.category !== bigOFilter) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.note.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [bigOFilter, bigOSearch]);

  const copyActiveResult = async () => {
    let text = "";
    if (tab === "ieee") {
      text = [
        `تبدیل مبنا (${baseInput} در مبنای ${fromBase}): Bin=${baseRes.bin} | Oct=${baseRes.oct} | Dec=${baseRes.dec} | Hex=${baseRes.hex} | 8-bit 2's=${baseRes.twos8}`,
        `IEEE-754 32-bit (${floatInput}): Sign=${ieeeRes.signBit} | Exp=${ieeeRes.exponentBits} (${ieeeRes.biasedExponent}) | Mantissa=${ieeeRes.mantissaBits} | Hex=${ieeeRes.hex}`,
      ].join("\n");
    } else if (tab === "subnet" && subnetRes.valid) {
      text = `IPv4 ${subnetRes.ip}/${subnetRes.prefix} | Mask: ${subnetRes.mask} | Network: ${subnetRes.network} | Broadcast: ${subnetRes.broadcast} | Hosts: ${subnetRes.firstHost} - ${subnetRes.lastHost} (${subnetRes.usableHosts})`;
    } else if (tab === "kmap") {
      text = `جدول کارنو (${kVars} متغیره) | Σm(${kSolution.minterms.join(",")})${kSolution.dontCares.length ? ` + d(${kSolution.dontCares.join(",")})` : ""} => F = ${kSolution.expression}`;
    } else {
      text = `مقایسه پیچیدگی برای n=${nVal}: O(log n)=${Math.round(Math.log2(nVal))}, O(n log n)=${Math.round(nVal * Math.log2(nVal))}, O(n²)=${nVal * nVal}`;
    }
    try {
      await navigator.clipboard.writeText(`${text}\nhttps://kunkurcomputer.ir/cs-tools`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const kRows = kVars === 3 ? KMAP3_ROWS : KMAP4_ROWS;

  return (
    <div className="cst-app">
      {/* Tool Switcher */}
      <div className="cst-bar">
        <div className="cst-tabs" role="tablist" aria-label="انتخاب ابزار مهندسی کامپیوتر">
          {(
            [
              ["ieee", "۱. تبدیل مبنا و IEEE-754"],
              ["subnet", "۲. محاسبه‌گر Subnet شبکه"],
              ["kmap", "۳. ساده‌ساز جدول کارنو (K-Map)"],
              ["bigo", "۴. پیچیدگی زمانی Big-O"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={`cst-tab ${tab === id ? "cst-tab-active" : ""}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="cst-bar-actions">
          <button type="button" className="cst-btn-sec" onClick={copyActiveResult}>
            {copied ? "✓ نتیجه کپی شد" : "کپی خروجی"}
          </button>
          <button type="button" className="cst-btn-sec" onClick={() => window.print()}>
            چاپ / PDF
          </button>
        </div>
      </div>

      {/* TAB 1: BASE CONVERTER & IEEE-754 */}
      {tab === "ieee" && (
        <div className="cst-stack">
          <section className="cst-card">
            <h2>تبدیل مبناهای ۲، ۸، ۱۰، ۱۶ و نمایش مکمل ۲ (مبانی و مدار منطقی)</h2>
            <div className="cst-form-row">
              <label className="cst-field">
                <span>عدد صحیح ورودی (مثبت یا منفی)</span>
                <input
                  type="text"
                  dir="ltr"
                  value={baseInput}
                  onChange={(e) => setBaseInput(e.target.value)}
                  placeholder="-42"
                />
              </label>
              <label className="cst-field">
                <span>مبنای ورودی</span>
                <select
                  value={fromBase}
                  onChange={(e) => setFromBase(Number(e.target.value) as 2 | 8 | 10 | 16)}
                >
                  <option value={10}>مبنای ۱۰ (ده‌دهی / Decimal)</option>
                  <option value={2}>مبنای ۲ (دودویی / Binary)</option>
                  <option value={8}>مبنای ۸ (هشت‌هشتی / Octal)</option>
                  <option value={16}>مبنای ۱۶ (شانزده‌شانزدهی / Hex)</option>
                </select>
              </label>
            </div>
            <div className="cst-presets">
              <span>نمونه‌های پرکاربرد:</span>
              <button type="button" className="cst-chip" onClick={() => { setFromBase(10); setBaseInput("-42"); }}>-42 (مبنای ۱۰)</button>
              <button type="button" className="cst-chip" onClick={() => { setFromBase(2); setBaseInput("10110110"); }}>10110110 (مبنای ۲)</button>
              <button type="button" className="cst-chip" onClick={() => { setFromBase(16); setBaseInput("CAFE"); }}>CAFE (مبنای ۱۶)</button>
              <button type="button" className="cst-chip" onClick={() => { setFromBase(10); setBaseInput("255"); }}>255 (مبنای ۱۰)</button>
            </div>

            {!baseRes.valid ? (
              <p className="cst-err">{baseRes.error}</p>
            ) : (
              <div className="cst-grid-4">
                <div className="cst-box">
                  <span>دودویی (Base 2)</span>
                  <strong dir="ltr">{baseRes.bin}</strong>
                </div>
                <div className="cst-box">
                  <span>هشت‌هشتی (Base 8)</span>
                  <strong dir="ltr">{baseRes.oct}</strong>
                </div>
                <div className="cst-box">
                  <span>ده‌دهی (Base 10)</span>
                  <strong dir="ltr">{baseRes.dec}</strong>
                </div>
                <div className="cst-box">
                  <span>شانزده‌شانزدهی (Base 16)</span>
                  <strong dir="ltr">0x{baseRes.hex}</strong>
                </div>
                <div className="cst-box cst-box-wide">
                  <span>مکمل ۲ (۸-بیتی){baseRes.overflow8 ? " — سرریز ۸ بیتی!" : ""}</span>
                  <strong dir="ltr">{baseRes.twos8}</strong>
                  <small dir="ltr">1&apos;s Complement (8-bit): {baseRes.ones8}</small>
                </div>
                <div className="cst-box cst-box-wide">
                  <span>مکمل ۲ (۱۶-بیتی){baseRes.overflow16 ? " — سرریز ۱۶ بیتی!" : ""}</span>
                  <strong dir="ltr">{baseRes.twos16}</strong>
                  <small>بازهٔ مجاز ۸-بیتی علامت‌دار: −۱۲۸ تا +۱۲۷</small>
                </div>
              </div>
            )}
          </section>

          <section className="cst-card">
            <h2>رمزگذار استاندارد ممیز شناور IEEE-754 (دقت یگانه ۳۲-بیتی · معماری کامپیوتر)</h2>
            <div className="cst-form-row">
              <label className="cst-field">
                <span>عدد اعشاری ده‌دهی (مثلاً -13.625 یا 0.1)</span>
                <input
                  type="text"
                  dir="ltr"
                  value={floatInput}
                  onChange={(e) => setFloatInput(e.target.value)}
                />
              </label>
            </div>
            <div className="cst-presets">
              <span>تست‌های پرتکرار امتحانی:</span>
              {["-13.625", "6.75", "0.1", "-0.375", "1024"].map((v) => (
                <button key={v} type="button" className="cst-chip" onClick={() => setFloatInput(v)}>
                  {v}
                </button>
              ))}
            </div>

            <div className="cst-ieee-bits" dir="ltr">
              <div className="cst-ieee-seg cst-seg-sign">
                <small>Sign (1 bit)</small>
                <code>{ieeeRes.signBit}</code>
                <span>{ieeeRes.signBit === "1" ? "منفی (−)" : "مثبت (+)"}</span>
              </div>
              <div className="cst-ieee-seg cst-seg-exp">
                <small>Exponent (8 bits · Bias 127)</small>
                <code>{ieeeRes.exponentBits}</code>
                <span>
                  E = {ieeeRes.biasedExponent} ⇒ 2^{ieeeRes.actualExponent}
                </span>
              </div>
              <div className="cst-ieee-seg cst-seg-man">
                <small>Mantissa / Fraction (23 bits)</small>
                <code>{ieeeRes.mantissaBits}</code>
                <span>Hex: {ieeeRes.hex}</span>
              </div>
            </div>

            <div className="cst-ieee-foot">
              <span>
                مقدار دقیق ذخیره‌شده در Float32: <code dir="ltr">{ieeeRes.storedValue}</code>
              </span>
              <span>
                خطای گردشدن (Rounding Error):{" "}
                <code dir="ltr">{ieeeRes.roundingError === 0 ? "0 (دقیق)" : ieeeRes.roundingError.toExponential(3)}</code>
              </span>
              <Link href="/subjects/computer-architecture">سرفصل و تست‌های معماری کامپیوتر ←</Link>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: IPV4 SUBNETTING & CIDR */}
      {tab === "subnet" && (
        <section className="cst-card">
          <h2>محاسبه‌گر زیرشبکه IPv4 و CIDR (درس شبکه‌های کامپیوتری)</h2>
          <div className="cst-form-row">
            <label className="cst-field">
              <span>آدرس IPv4</span>
              <input
                type="text"
                dir="ltr"
                value={ipInput}
                onChange={(e) => setIpInput(e.target.value)}
                placeholder="192.168.10.45"
              />
            </label>
            <label className="cst-field">
              <span>طول پیشوند (CIDR Prefix): /{fa(cidrPrefix)}</span>
              <input
                type="range"
                min={0}
                max={32}
                value={cidrPrefix}
                onChange={(e) => setCidrPrefix(Number(e.target.value))}
              />
            </label>
          </div>
          <div className="cst-presets">
            <span>پریست‌های امتحانی:</span>
            {[
              ["192.168.10.45", 26],
              ["10.0.15.200", 22],
              ["172.16.5.130", 28],
              ["192.168.1.1", 24],
              ["203.0.113.5", 30],
            ].map(([ip, p]) => (
              <button
                key={`${ip}/${p}`}
                type="button"
                className="cst-chip"
                onClick={() => {
                  setIpInput(String(ip));
                  setCidrPrefix(Number(p));
                }}
              >
                {ip}/{p}
              </button>
            ))}
          </div>

          {!subnetRes.valid ? (
            <p className="cst-err">{subnetRes.error}</p>
          ) : (
            <>
              <div className="cst-grid-4">
                <div className="cst-box cst-box-accent">
                  <span>آدرس شبکه (Network ID)</span>
                  <strong dir="ltr">{subnetRes.network}/{subnetRes.prefix}</strong>
                </div>
                <div className="cst-box cst-box-accent">
                  <span>آدرس پخش همگانی (Broadcast)</span>
                  <strong dir="ltr">{subnetRes.broadcast}</strong>
                </div>
                <div className="cst-box">
                  <span>Subnet Mask</span>
                  <strong dir="ltr">{subnetRes.mask}</strong>
                  <small dir="ltr">{subnetRes.maskBinary}</small>
                </div>
                <div className="cst-box">
                  <span>Wildcard Mask</span>
                  <strong dir="ltr">{subnetRes.wildcard}</strong>
                  <small>{subnetRes.ipClass} · {subnetRes.scope}</small>
                </div>
                <div className="cst-box cst-box-wide">
                  <span>بازهٔ میزبان‌های قابل استفاده (Usable Host Range)</span>
                  <strong dir="ltr">
                    {subnetRes.firstHost} — {subnetRes.lastHost}
                  </strong>
                </div>
                <div className="cst-box cst-box-wide">
                  <span>تعداد IP قابل تخصیص به میزبان‌ها</span>
                  <strong>
                    {fa(subnetRes.usableHosts.toLocaleString("en-US"))} میزبان{" "}
                    <small>(از کل {fa(subnetRes.totalAddresses.toLocaleString("en-US"))} آدرس)</small>
                  </strong>
                </div>
              </div>

              {subnetRes.splitSubnets.length > 0 && (
                <div className="cst-sub-split">
                  <h3>تفکیک زیرشبکه‌های هم‌خانواده در بلوک /۲۴ (پیش‌نمایش تا ۸ زیرشبکه)</h3>
                  <div className="cst-table-wrap">
                    <table className="cst-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Network ID</th>
                          <th>بازهٔ Host قابل استفاده</th>
                          <th>Broadcast</th>
                        </tr>
                      </thead>
                      <tbody>
                        {subnetRes.splitSubnets.map((row) => (
                          <tr
                            key={row.network}
                            className={row.network === `${subnetRes.network}/${subnetRes.prefix}` ? "cst-row-hit" : ""}
                          >
                            <td>{fa(row.index)}</td>
                            <td dir="ltr"><strong>{row.network}</strong></td>
                            <td dir="ltr">{row.range}</td>
                            <td dir="ltr">{row.broadcast}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="cst-inline-links">
                <Link href="/guides/computer-networks-subnetting-and-protocols-cheat-sheet">تقلب‌نامهٔ شب امتحان شبکه‌های کامپیوتری ←</Link>
                <Link href="/subjects/computer-networks">سرفصل و تست‌های شبکه‌های کامپیوتری ←</Link>
              </div>
            </>
          )}
        </section>
      )}

      {/* TAB 3: KARNAUGH MAP MINIMIZER */}
      {tab === "kmap" && (
        <section className="cst-card">
          <h2>ساده‌ساز جدول کارنو (K-Map 3 و 4 متغیره با الگوریتم Quine-McCluskey)</h2>
          <p className="cst-sub">
            روی هر خانه کلیک کن تا مقدار آن بین <strong>0</strong>، <strong>1</strong> و{" "}
            <strong>X (حالت بی‌اهمیت / Don&apos;t Care)</strong> تغییر کند؛ عبارت ساده‌شدهٔ SOP آنی محاسبه می‌شود:
          </p>

          <div className="cst-kmap-controls">
            <div className="cst-seg-toggle">
              <button
                type="button"
                className={`cst-chip ${kVars === 3 ? "cst-chip-active" : ""}`}
                onClick={() => setKVars(3)}
              >
                ۳ متغیره (A, B, C)
              </button>
              <button
                type="button"
                className={`cst-chip ${kVars === 4 ? "cst-chip-active" : ""}`}
                onClick={() => setKVars(4)}
              >
                ۴ متغیره (A, B, C, D)
              </button>
            </div>
            <div className="cst-presets">
              <span>نمونه‌های امتحانی:</span>
              <button type="button" className="cst-chip" onClick={() => applyKMapPreset(4, [0, 2, 5, 7, 8, 10, 13, 15])}>
                الگوی کلاسیک ۴ متغیره
              </button>
              <button type="button" className="cst-chip" onClick={() => applyKMapPreset(4, [0, 1, 2, 4, 5, 6, 8, 9, 12, 13, 14], [3, 7])}>
                همراه با Don&apos;t Care (X)
              </button>
              <button type="button" className="cst-chip" onClick={() => applyKMapPreset(3, [1, 2, 3, 5, 7])}>
                نمونه ۳ متغیره
              </button>
              <button type="button" className="cst-chip" onClick={() => applyKMapPreset(kVars, [])}>
                پاک کردن جدول
              </button>
            </div>
          </div>

          <div className="cst-kmap-layout">
            <div className="cst-kmap-table-wrap" dir="ltr">
              <table className="cst-kmap-grid" aria-label="جدول کارنو تعاملی">
                <thead>
                  <tr>
                    <th className="cst-kmap-corner">{kVars === 3 ? "A \\ BC" : "AB \\ CD"}</th>
                    {GRAY_COLS.map((col) => (
                      <th key={col}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {kRows.map((row) => (
                    <tr key={row.label}>
                      <th>{row.label}</th>
                      {row.bits.map((m) => {
                        const val = kCells[m];
                        return (
                          <td key={m}>
                            <button
                              type="button"
                              className={`cst-kcell cst-kcell-${val === "X" ? "x" : val}`}
                              onClick={() => toggleKCell(m)}
                              aria-label={`مینترم ${m} مقدار ${val}`}
                            >
                              <span className="cst-kcell-val">{val}</span>
                              <small className="cst-kcell-idx">m{m}</small>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="cst-kmap-out">
              <div className="cst-kmap-result">
                <span>عبارت ساده‌شدهٔ کمینه (Minimal SOP):</span>
                <strong dir="ltr">F = {kSolution.expression}</strong>
              </div>
              <p className="cst-kmap-meta" dir="ltr">
                Σm({kSolution.minterms.join(", ")})
                {kSolution.dontCares.length > 0 ? ` + d(${kSolution.dontCares.join(", ")})` : ""}
              </p>
              <p className="cst-kmap-stats">
                تعداد جمله‌های حاصل‌ضرب: <strong>{fa(kSolution.terms.length)}</strong> · مجموع لیترال‌ها (ورودی گیت‌ها):{" "}
                <strong>{fa(kSolution.literalCount)}</strong>
              </p>
              <Link href="/subjects/digital-logic" className="cst-kmap-link">
                درس‌نامه و تست‌های کنکور مدارهای منطقی ←
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: BIG-O VISUALIZER & ALGORITHM TABLE */}
      {tab === "bigo" && (
        <div className="cst-stack">
          <section className="cst-card">
            <h2>شبیه‌ساز بصری رشد توابع و پیچیدگی زمانی (Big-O)</h2>
            <label className="cst-field">
              <span>
                اندازهٔ ورودی <code dir="ltr">n = {fa(nVal)}</code> (آستانهٔ تقریبی ۱ ثانیه در مسابقات ≈ ۱۰⁸ عملیات)
              </span>
              <input
                type="range"
                min={8}
                max={10000}
                step={8}
                value={nVal}
                onChange={(e) => setNVal(Number(e.target.value))}
              />
            </label>
            <div className="cst-presets">
              <span>مقادیر رایج:</span>
              {[16, 64, 512, 2000, 10000].map((v) => (
                <button key={v} type="button" className="cst-chip" onClick={() => setNVal(v)}>
                  n = {fa(v)}
                </button>
              ))}
            </div>

            <div className="cst-bigo-bars">
              {bigOCurves.map((c) => {
                const logWidth =
                  !Number.isFinite(c.ops) || c.ops <= 0
                    ? 100
                    : Math.min(100, Math.max(6, (Math.log10(c.ops + 1) / 12) * 100));
                return (
                  <div key={c.label} className="cst-bigo-row">
                    <div className="cst-bigo-head">
                      <strong dir="ltr">{c.label}</strong>
                      <span>{c.desc}</span>
                      <code dir="ltr">{formatOps(c.ops)}</code>
                    </div>
                    <div className="cst-bigo-track">
                      <div
                        className={`cst-bigo-fill cst-tone-${c.tone}`}
                        style={{ width: `${logWidth}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="cst-card">
            <div className="cst-bigo-table-head">
              <h2>جدول مرجع پیچیدگی ۲۰ ساختمان داده و الگوریتم پرکاربرد</h2>
              <div className="cst-bigo-filters">
                <select
                  aria-label="فیلتر دسته الگوریتم"
                  value={bigOFilter}
                  onChange={(e) => setBigOFilter(e.target.value)}
                >
                  <option value="all">همهٔ دسته‌ها</option>
                  <option value="ساختمان داده">ساختمان داده</option>
                  <option value="مرتب‌سازی">مرتب‌سازی و جست‌وجو</option>
                  <option value="گراف و رشته">گراف و رشته</option>
                </select>
                <input
                  type="search"
                  placeholder="جست‌وجوی الگوریتم (مثلاً Dijkstra یا Merge)..."
                  value={bigOSearch}
                  onChange={(e) => setBigOSearch(e.target.value)}
                  aria-label="جست‌وجوی الگوریتم"
                />
              </div>
            </div>

            <div className="cst-table-wrap">
              <table className="cst-table">
                <thead>
                  <tr>
                    <th>ساختمان داده / الگوریتم</th>
                    <th>بهترین</th>
                    <th>میانگین</th>
                    <th>بدترین</th>
                    <th>حافظه</th>
                    <th>نکتهٔ کلیدی</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBigO.map((row) => (
                    <tr key={row.name}>
                      <td><strong>{row.name}</strong></td>
                      <td dir="ltr">{row.best}</td>
                      <td dir="ltr">{row.average}</td>
                      <td dir="ltr">{row.worst}</td>
                      <td dir="ltr">{row.space}</td>
                      <td>{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="cst-inline-links">
              <Link href="/subjects/data-structures-algorithms">سرفصل و تست‌های داده‌ساختار و الگوریتم ←</Link>
              <Link href="/curriculum">چارت درسی و پیش‌نیاز الگوریتم ←</Link>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
