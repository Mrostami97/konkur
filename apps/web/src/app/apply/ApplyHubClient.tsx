"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toPersianDigits } from "../../lib/format";

export interface ApplyProfile {
  readonly id: string;
  readonly sourceUni: string;
  readonly sourceDegree: string;
  readonly major: string;
  readonly targetDegree: string;
  readonly gpa: number | null;
  readonly englishType: "TOEFL" | "IELTS" | null;
  readonly englishScore: number | null;
  readonly gre: number | null;
  readonly hasPaper: boolean;
  readonly hasTa: boolean;
  readonly fieldGroup: string;
  readonly acceptedCount: number;
  readonly rejectedCount: number;
  readonly hasFunding: boolean;
  readonly admittedUnis: readonly string[];
}

export interface ApplyUniversityStat {
  readonly university: string;
  readonly applied: number;
  readonly accepted: number;
  readonly rejected: number;
  readonly funded: number;
  readonly phdAcc: number;
  readonly mscAcc: number;
}

export interface ApplyDatasetSummary {
  readonly totalProfiles: number;
  readonly profilesWithAdmissions: number;
  readonly totalDecisions: number;
  readonly totalAccepted: number;
  readonly totalFunded: number;
  readonly medianGpa: number | null;
  readonly medianToefl: number | null;
  readonly medianIelts: number | null;
  readonly withPapersPct: number;
  readonly topUnisCount: number;
}

interface LowCostProgram {
  readonly university: string;
  readonly country: string;
  readonly degree: string;
  readonly appFee: string;
  readonly tuition: string;
  readonly note: string;
}

const LOW_COST_CS_PROGRAMS: readonly LowCostProgram[] = [
  { university: "Saarland University & Max Planck (MPI-INF)", country: "آلمان", degree: "MSc / PhD", appFee: "رایگان (€0)", tuition: "رایگان (شهریه ترمی ~€300)", note: "یکی از قوی‌ترین قطب‌های CS/AI اروپا با پذیرش عالی ایرانی‌ها" },
  { university: "RWTH Aachen University", country: "آلمان", degree: "MSc / PhD", appFee: "رایگان (€0)", tuition: "رایگان (هزینهٔ خدمات دانشجویی)", note: "دروس کاملاً انگلیسی در Computer Science و Data Science" },
  { university: "TU Berlin & KIT (Karlsruhe)", country: "آلمان", degree: "MSc / PhD", appFee: "رایگان / uni-assist", tuition: "رایگان در برلین / €1500 در KIT", note: "بسیار قوی در سیستم‌ها، شبکه، امنیت و رباتیک" },
  { university: "Technical University of Munich (TUM)", country: "آلمان", degree: "MSc / PhD", appFee: "رایگان (€0)", tuition: "ارشد برای غیراروپایی شهریه‌دار (PhD حقوق‌دار)", note: "برترین دانشگاه فنی آلمان؛ PhD حقوق کامل شغلی دارد" },
  { university: "TU Wien (Vienna)", country: "اتریش", degree: "MSc / PhD", appFee: "رایگان (€0)", tuition: "بسیار کم (~€747 در ترم)", note: "قوی در الگوریتم، منطق، امنیت و هوش مصنوعی" },
  { university: "ETH Zurich & EPFL", country: "سوئیس", degree: "MSc / PhD", appFee: "CHF 150", tuition: "کم‌هزینه (~CHF 730 در ترم) / PhD با حقوق بالا", note: "در دیتاست ما ۲۷+ پذیرش واقعی از شریف و بهشتی دارد!" },
  { university: "Politecnico di Milano & Sapienza", country: "ایتالیا", degree: "MSc / PhD", appFee: "رایگان تا €50", tuition: "بورسیه استانی DSU (معافیت کامل + کمک‌هزینه)", note: "بسیار محبوب برای کارشناسی با معدل ۱۵٫۵ تا ۱۷٫۵" },
  { university: "IST Austria", country: "اتریش", degree: "PhD مستقیم", appFee: "رایگان (€0)", tuition: "رایگان + حقوق کامل ۵ ساله", note: "پذیرش مستقیم از کارشناسی بدون نیاز به مدرک ارشد" },
  { university: "University of Alberta & Calgary", country: "کانادا", degree: "MSc / PhD", appFee: "CAD 135", tuition: "فاند کامل پژوهشی (RA/TA) برای ارشد و دکتری", note: "در دیتاست ما بیش از ۸۰٪ پذیرفته‌شدگان فاند کامل گرفته‌اند" },
  { university: "Simon Fraser University (SFU)", country: "کانادا", degree: "MSc / PhD", appFee: "CAD 125", tuition: "فاند پژوهشی قوی در AI، Vision و Systems", note: "دومین دانشگاه پرپذیرش در کل دیتاست ما (۲۳ پذیرش واقعی!)" },
  { university: "Rice University & Notre Dame", country: "آمریکا", degree: "PhD", appFee: "دارای Fee Waiver رسمی", tuition: "فول‌فاند (RA/TA/Fellowship)", note: "بسیاری از دپارتمان‌های PhD آمریکا در پاییز وبینار Fee Waiver دارند" },
  { university: "University of Helsinki & Aalto", country: "فنلاند", degree: "MSc / PhD", appFee: "رایگان (PhD) / €100", tuition: "بورسیه ۱۰۰٪ شهریه برای برترین‌ها / PhD حقوق‌دار", note: "قطب یادگیری ماشین و سیستم‌های توزیع‌شده در شمال اروپا" },
];

const COLD_EMAIL_TEMPLATE = `Subject: Prospective PhD/MSc Student (Fall 2027) — Interest in [Research Area]

Dear Professor [Last Name],

I hope this email finds you well. My name is [Your Name], and I am a final-year [B.Sc./M.Sc.] student in Computer Engineering at [Your University], Iran (GPA: [XX.XX/20], WES equivalent: [X.XX/4.0]).

I recently read your paper "[Paper Title]" published in [Venue, Year] and found your approach to [Specific Technical Idea] closely aligned with my background in [Your Relevant Project / Thesis]. Previously, I worked on [1-sentence concrete result, e.g., building a distributed/ML system achieving X% improvement] and served as a TA for [Course Name].

I am planning to apply for the [PhD/MSc] program in [Department] at [University] for [Fall 2027], and I would be honored to explore whether you are recruiting new students for your lab. I have attached my CV and unofficial transcript for your reference.

Thank you very much for your time and consideration.

Best regards,
[Your Full Name]
[GitHub / Google Scholar / Personal Page Link]`;

const FOLLOWUP_EMAIL_TEMPLATE = `Subject: Re: Prospective PhD/MSc Student (Fall 2027) — Interest in [Research Area]

Dear Professor [Last Name],

I hope you are having a productive week. I am writing to gently follow up on my previous email regarding potential PhD/MSc openings in your research group for [Fall 2027].

Since my last message, I have [brief 1-line update, e.g., submitted our manuscript / released the code on GitHub]. I remain very enthusiastic about your work on [Topic] and would greatly appreciate any brief note on whether you expect to take new students this cycle.

Thank you again for your time.

Warm regards,
[Your Full Name]`;

type TabId = "profiles" | "universities" | "lowcost" | "templates";
type UniSort = "accepted" | "rate" | "funded" | "phd";

const fa = (n: number | string) => toPersianDigits(String(n));

export function ApplyHubClient({
  summary,
  topUniversities,
  profiles,
}: {
  summary: ApplyDatasetSummary;
  topUniversities: readonly ApplyUniversityStat[];
  profiles: readonly ApplyProfile[];
}) {
  const [tab, setTab] = useState<TabId>("profiles");

  // Profile filters
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [degreeFilter, setDegreeFilter] = useState<string>("all");
  const [gpaBand, setGpaBand] = useState<string>("all");
  const [paperFilter, setPaperFilter] = useState<string>("all");
  const [fundedOnly, setFundedOnly] = useState<boolean>(false);
  const [admittedOnly, setAdmittedOnly] = useState<boolean>(true);
  const [profileSearch, setProfileSearch] = useState<string>("");
  const [showLimit, setShowLimit] = useState<number>(24);

  // University table filters
  const [uniSearch, setUniSearch] = useState<string>("");
  const [uniSort, setUniSort] = useState<UniSort>("accepted");

  // Template copy state
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredProfiles = useMemo(() => {
    const q = profileSearch.trim().toLowerCase();
    return profiles.filter((p) => {
      if (admittedOnly && p.acceptedCount === 0) return false;
      if (fundedOnly && !p.hasFunding) return false;
      if (sourceFilter !== "all" && p.sourceUni !== sourceFilter) return false;
      if (degreeFilter === "PhD" && !p.targetDegree.includes("PhD")) return false;
      if (degreeFilter === "MSc" && !p.targetDegree.includes("MSc")) return false;
      if (paperFilter === "yes" && !p.hasPaper) return false;
      if (paperFilter === "no" && p.hasPaper) return false;
      if (gpaBand === "under16.5" && (p.gpa === null || p.gpa >= 16.5)) return false;
      if (gpaBand === "16.5-18" && (p.gpa === null || p.gpa < 16.5 || p.gpa >= 18)) return false;
      if (gpaBand === "18plus" && (p.gpa === null || p.gpa < 18)) return false;
      if (q) {
        const hay = `${p.major} ${p.fieldGroup} ${p.admittedUnis.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [profiles, admittedOnly, fundedOnly, sourceFilter, degreeFilter, paperFilter, gpaBand, profileSearch]);

  const filteredUnis = useMemo(() => {
    const q = uniSearch.trim().toLowerCase();
    const list = topUniversities.filter((u) => !q || u.university.toLowerCase().includes(q));
    return [...list].sort((a, b) => {
      if (uniSort === "rate") return b.accepted / b.applied - a.accepted / a.applied;
      if (uniSort === "funded") return b.funded - a.funded || b.accepted - a.accepted;
      if (uniSort === "phd") return b.phdAcc - a.phdAcc || b.accepted - a.accepted;
      return b.accepted - a.accepted || b.applied - a.applied;
    });
  }, [topUniversities, uniSearch, uniSort]);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="apl-app">
      {/* KPI Summary Strip */}
      <section className="apl-kpis" aria-label="آمار کل دیتاست ناشناس اپلای">
        <div className="apl-kpi apl-kpi-primary">
          <span>تصمیم‌های واقعی اپلای</span>
          <strong>{fa(summary.totalDecisions.toLocaleString("en-US"))}</strong>
          <small>{fa(summary.totalAccepted)} پذیرش · {fa(summary.totalFunded)} فاند ثبت‌شده</small>
        </div>
        <div className="apl-kpi apl-kpi-teal">
          <span>پروفایل‌های ناشناس</span>
          <strong>{fa(summary.totalProfiles)} پروفایل</strong>
          <small>دانشجویان شریف و شهید بهشتی ({fa(summary.profilesWithAdmissions)} پذیرفته‌شده)</small>
        </div>
        <div className="apl-kpi">
          <span>میانهٔ معدل و زبان</span>
          <strong>{summary.medianGpa ? fa(summary.medianGpa.toFixed(2)) : "۱۷٫۵"} / ۲۰</strong>
          <small>میانه تافل: {fa(summary.medianToefl ?? 104)} · آیلتس: {fa(summary.medianIelts ?? 7.5)}</small>
        </div>
        <div className="apl-kpi apl-kpi-violet">
          <span>پذیرش بدون مقاله</span>
          <strong>{fa(100 - summary.withPapersPct)}٪</strong>
          <small>تنها {fa(summary.withPapersPct)}٪ پروفایل‌ها مقالهٔ چاپ‌شده داشته‌اند</small>
        </div>
      </section>

      {/* Tab Bar */}
      <div className="apl-tabs" role="tablist" aria-label="بخش‌های مرجع اپلای">
        {(
          [
            ["profiles", `۱. کاوشگر ${fa(summary.totalProfiles)} پروفایل ناشناس`],
            ["universities", `۲. آمار ${fa(summary.topUnisCount)} دانشگاه برتر مقصد`],
            ["lowcost", "۳. دانشگاه‌های رایگان و Fee Waiver"],
            ["templates", "۴. قالب Cold Email و چک‌لیست SOP"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`apl-tab ${tab === id ? "apl-tab-active" : ""}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: ANONYMIZED PROFILES EXPLORER */}
      {tab === "profiles" && (
        <section className="apl-card">
          <div className="apl-card-head">
            <div>
              <h2>کاوشگر پروفایل‌های واقعی و ۱۰۰٪ ناشناس اپلای کامپیوتر و برق</h2>
              <p>
                تمام نام‌ها، ایمیل‌ها و اطلاعات هویتی حذف شده‌اند. فیلتر کن تا ببینی متقاضیان مشابه معدل و وضعیت مقالهٔ تو کجا پذیرش و فاند گرفته‌اند:
              </p>
            </div>
            <span className="apl-match-count">
              {fa(filteredProfiles.length)} پروفایل منطبق
            </span>
          </div>

          <div className="apl-filters">
            <select aria-label="دانشگاه مبدأ" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}>
              <option value="all">همهٔ دانشگاه‌های مبدأ</option>
              <option value="دانشگاه صنعتی شریف">دانشگاه صنعتی شریف</option>
              <option value="دانشگاه شهید بهشتی">دانشگاه شهید بهشتی</option>
            </select>

            <select aria-label="مقطع هدف" value={degreeFilter} onChange={(e) => setDegreeFilter(e.target.value)}>
              <option value="all">همهٔ مقاطع (PhD و MSc)</option>
              <option value="PhD">فقط دکتری (PhD)</option>
              <option value="MSc">فقط ارشد (MSc)</option>
            </select>

            <select aria-label="بازه معدل" value={gpaBand} onChange={(e) => setGpaBand(e.target.value)}>
              <option value="all">همهٔ معدل‌ها</option>
              <option value="under16.5">معدل زیر ۱۶٫۵</option>
              <option value="16.5-18">معدل ۱۶٫۵ تا ۱۸</option>
              <option value="18plus">معدل ۱۸ به بالا</option>
            </select>

            <select aria-label="وضعیت مقاله" value={paperFilter} onChange={(e) => setPaperFilter(e.target.value)}>
              <option value="all">مقاله: همه</option>
              <option value="yes">دارای مقاله</option>
              <option value="no">بدون مقاله</option>
            </select>

            <input
              type="search"
              placeholder="جست‌وجوی دانشگاه مقصد یا گرایش (مثلاً Waterloo، EPFL، هوش)..."
              value={profileSearch}
              onChange={(e) => setProfileSearch(e.target.value)}
              aria-label="جست‌وجو در پروفایل‌ها"
            />
          </div>

          <div className="apl-toggles">
            <label>
              <input type="checkbox" checked={admittedOnly} onChange={(e) => setAdmittedOnly(e.target.checked)} />
              <span>فقط پروفایل‌های دارای پذیرش ثبت‌شده</span>
            </label>
            <label>
              <input type="checkbox" checked={fundedOnly} onChange={(e) => setFundedOnly(e.target.checked)} />
              <span>فقط پذیرش‌های دارای فاند / کمک‌هزینه</span>
            </label>
          </div>

          <div className="apl-profiles-grid">
            {filteredProfiles.slice(0, showLimit).map((p) => (
              <article key={p.id} className="apl-prof">
                <div className="apl-prof-top">
                  <span className="apl-prof-src">{p.sourceUni} · {p.sourceDegree}</span>
                  <span className="apl-prof-deg" dir="ltr">{p.targetDegree}</span>
                </div>
                <div className="apl-prof-major">{p.major} — {p.fieldGroup}</div>
                <div className="apl-prof-metrics">
                  <span>معدل: <strong>{p.gpa !== null ? fa(p.gpa.toFixed(2)) : "ثبت‌نشده"}</strong></span>
                  {p.englishType && p.englishScore && (
                    <span dir="ltr">{p.englishType}: <strong>{p.englishScore}</strong></span>
                  )}
                  {p.gre && <span dir="ltr">GRE: <strong>{p.gre}</strong></span>}
                </div>
                <div className="apl-prof-badges">
                  <span className={`apl-badge ${p.hasPaper ? "apl-b-ok" : "apl-b-muted"}`}>
                    {p.hasPaper ? "✓ دارای مقاله" : "بدون مقاله"}
                  </span>
                  {p.hasTa && <span className="apl-badge apl-b-blue">سابقه TA</span>}
                  {p.hasFunding && <span className="apl-badge apl-b-fund">✓ فاند ثبت‌شده</span>}
                </div>
                {p.admittedUnis.length > 0 ? (
                  <div className="apl-prof-unis">
                    <small>پذیرش‌ها ({fa(p.acceptedCount)}):</small>
                    <div className="apl-uni-chips" dir="ltr">
                      {p.admittedUnis.map((u) => (
                        <span key={u}>{u}</span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="apl-no-adm">نتیجهٔ پذیرش در شیت ثبت نشده است</p>
                )}
              </article>
            ))}
          </div>

          {filteredProfiles.length > showLimit && (
            <div className="apl-more-wrap">
              <button
                type="button"
                className="apl-btn-more"
                onClick={() => setShowLimit((n) => n + 36)}
              >
                نمایش پروفایل‌های بیشتر ({fa(filteredProfiles.length - showLimit)} مورد دیگر)
              </button>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: TOP 50 DESTINATION UNIVERSITIES */}
      {tab === "universities" && (
        <section className="apl-card">
          <div className="apl-card-head">
            <div>
              <h2>رتبه‌بندی ۵۰ دانشگاه برتر مقصد دانشجویان کامپیوتر و برق ایران</h2>
              <p>محاسبه‌شده مستقیم از ۱٬۱۳۶ تصمیم واقعی (پذیرش، ریجکت و فاند) در داک‌های شریف و بهشتی:</p>
            </div>
            <div className="apl-uni-controls">
              <input
                type="search"
                placeholder="جست‌وجوی دانشگاه (مثلاً Canada، EPFL، USC)..."
                value={uniSearch}
                onChange={(e) => setUniSearch(e.target.value)}
                aria-label="جست‌وجوی دانشگاه"
              />
              <select aria-label="مرتب‌سازی" value={uniSort} onChange={(e) => setUniSort(e.target.value as UniSort)}>
                <option value="accepted">بیشترین تعداد پذیرش</option>
                <option value="funded">بیشترین تعداد فاند</option>
                <option value="rate">بالاترین نرخ پذیرش</option>
                <option value="phd">بیشترین پذیرش PhD</option>
              </select>
            </div>
          </div>

          <div className="apl-table-wrap">
            <table className="apl-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>دانشگاه مقصد</th>
                  <th>کل اپلای‌ها</th>
                  <th>پذیرش واقعی</th>
                  <th>نرخ پذیرش</th>
                  <th>فاند ثبت‌شده</th>
                  <th>تفکیک PhD / MSc</th>
                </tr>
              </thead>
              <tbody>
                {filteredUnis.map((u, idx) => {
                  const rate = Math.round((u.accepted / Math.max(1, u.applied)) * 100);
                  return (
                    <tr key={u.university}>
                      <td>{fa(idx + 1)}</td>
                      <td dir="ltr"><strong>{u.university}</strong></td>
                      <td>{fa(u.applied)}</td>
                      <td><strong className="apl-acc-num">{fa(u.accepted)}</strong></td>
                      <td>
                        <div className="apl-rate-cell">
                          <span>{fa(rate)}٪</span>
                          <div className="apl-rate-bar">
                            <div style={{ width: `${rate}%` }} />
                          </div>
                        </div>
                      </td>
                      <td>{fa(u.funded)}</td>
                      <td dir="ltr">{u.phdAcc} PhD · {u.mscAcc} MSc</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: FREE TUITION & FEE WAIVER DIRECTORY */}
      {tab === "lowcost" && (
        <section className="apl-card">
          <h2>دایرکتوری دانشگاه‌های کامپیوتر بدون شهریه، بدون Application Fee یا دارای Fee Waiver</h2>
          <p className="apl-sub">
            برای کاهش هزینهٔ ارزی اپلای، این ۱۲ قطب دانشگاهی اروپا و آمریکای شمالی بهترین ترکیب هزینهٔ پایین، کیفیت علمی بالا و شانس فاند برای دانشجویان ایران را دارند:
          </p>
          <div className="apl-table-wrap">
            <table className="apl-table">
              <thead>
                <tr>
                  <th>دانشگاه</th>
                  <th>کشور</th>
                  <th>مقطع</th>
                  <th>اپلیکیشن فی</th>
                  <th>شهریه و فاند</th>
                  <th>نکتهٔ کلیدی برای ایرانی‌ها</th>
                </tr>
              </thead>
              <tbody>
                {LOW_COST_CS_PROGRAMS.map((row) => (
                  <tr key={row.university}>
                    <td dir="ltr"><strong>{row.university}</strong></td>
                    <td>{row.country}</td>
                    <td dir="ltr">{row.degree}</td>
                    <td><strong>{row.appFee}</strong></td>
                    <td>{row.tuition}</td>
                    <td>{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="apl-inline-links">
            <Link href="/gpa-convert">تبدیل معدل ایران به GPA 4.0 (WES) و نمرهٔ آلمان ←</Link>
            <Link href="/guides/apply-computer-science-checklist-cold-email-sop-cv">چک‌لیست جامع ۱۲ ماههٔ اپلای کامپیوتر ←</Link>
          </div>
        </section>
      )}

      {/* TAB 4: READY-TO-COPY COLD EMAIL & SOP TEMPLATES */}
      {tab === "templates" && (
        <section className="apl-card">
          <h2>قالب‌های استاندارد و آمادهٔ کپی برای مکاتبه با استاد (Cold Email) و انگیزه‌نامه (SOP)</h2>
          <div className="apl-tpl-grid">
            <div className="apl-tpl-box">
              <div className="apl-tpl-head">
                <h3>۱. قالب ایمیل اول به استاد (Cold Email — مختصر و فنی)</h3>
                <button
                  type="button"
                  className="apl-btn-copy"
                  onClick={() => copyText("cold", COLD_EMAIL_TEMPLATE)}
                >
                  {copiedId === "cold" ? "✓ کپی شد" : "کپی متن انگلیسی"}
                </button>
              </div>
              <pre dir="ltr">{COLD_EMAIL_TEMPLATE}</pre>
            </div>

            <div className="apl-tpl-box">
              <div className="apl-tpl-head">
                <h3>۲. قالب ایمیل پیگیری محترمانه (Follow-Up پس از ۱۰ تا ۱۴ روز)</h3>
                <button
                  type="button"
                  className="apl-btn-copy"
                  onClick={() => copyText("follow", FOLLOWUP_EMAIL_TEMPLATE)}
                >
                  {copiedId === "follow" ? "✓ کپی شد" : "کپی متن انگلیسی"}
                </button>
              </div>
              <pre dir="ltr">{FOLLOWUP_EMAIL_TEMPLATE}</pre>
            </div>
          </div>

          <div className="apl-sop-box">
            <h3>اسکلت ۵ پاراگرافی انگیزه‌نامه (SOP) برنده در دپارتمان‌های CS/CE:</h3>
            <ol>
              <li><strong>پاراگراف ۱ (قلاب فنی، نه قصهٔ کودکی!):</strong> دقیق بگو کدام مسئلهٔ پژوهشی در کامپیوتر برایت جدی است و هدفت در ارشد/دکتری چیست.</li>
              <li><strong>پاراگراف ۲ (تجربهٔ پژوهشی و پروژه‌های کلیدی):</strong> ۱ یا ۲ پروژهٔ جدی (یا پایان‌نامه) را با چالش، روش و خروجی عددی شرح بده.</li>
              <li><strong>پاراگراف ۳ (بنیان علمی و TA):</strong> دروس کلیدی مرتبط، نمرهٔ قوی و تجربهٔ دستیار آموزشی یا صنعتی که آمادگی‌ات را ثابت می‌کند.</li>
              <li><strong>پاراگراف ۴ (چرا دقیقاً این دانشگاه و این ۲–۳ استاد؟):</strong> نام ۲ تا ۳ استاد هم‌راستا و دلیل دقیق تناسب آزمایشگاه آن‌ها با تجربهٔ تو.</li>
              <li><strong>پاراگراف ۵ (چشم‌انداز کوتاه و جمع‌بندی):</strong> هدف بلندمدت پژوهشی/صنعتی پس از فارغ‌التحصیلی و اعتمادبه‌نفس حرفه‌ای.</li>
            </ol>
          </div>
        </section>
      )}

      {/* Strategic Conversion Bridge back to Iranian Master's Konkur */}
      <section className="apl-bridge">
        <h3>نکتهٔ کلیدی همین آمار: نقش ارشد دانشگاه‌های برتر ایران در گرفتن فاند مستقیم دکتری</h3>
        <p>
          همان‌طور که در <strong>۱٬۱۳۶ تصمیم واقعی بالا</strong> می‌بینی، داوطلبانی که از دانشگاه‌های سطح ۱ ایران (مثل شریف، تهران، امیرکبیر و شهید بهشتی) یا با مدرک کارشناسی ارشد و یک مقاله اپلای کرده‌اند، بالاترین نرخ فاند کامل PhD در آمریکا، کانادا و اروپا را داشته‌اند. اگر معدل کارشناسی‌ات لب‌مرز است یا مقاله نداری، قبولی در ارشد دانشگاه برتر ایران از طریق{" "}
          <strong>کنکور ارشد کامپیوتر ۱۴۰۶</strong> سریع‌ترین سکوی ساخت رزومهٔ فول‌فاند است.
        </p>
        <div className="apl-inline-links">
          <Link href="/gpa-convert">تبدیل معدل ۲۰ به GPA 4.0 و آلمان ←</Link>
          <Link href="/selection-simulator">شبیه‌ساز قبولی دانشگاه‌های برتر ارشد ایران ←</Link>
          <Link href="/rank-calculator/master-computer-engineering">تخمین رتبهٔ کنکور ارشد ۱۴۰۶ ←</Link>
          <Link href="/">مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ ←</Link>
        </div>
      </section>
    </div>
  );
}
