"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatPersianNumber, toPersianDigits } from "../../lib/format";

type TrackId = "master-1277" | "master-1276" | "master-1209" | "phd-2354";
type SubjectLevel = "zero" | "mid" | "strong" | "skip";
type TargetBand = "top30" | "top100" | "top300" | "top1000";

interface PlannerSubject {
  slug: string;
  title: string;
  pack: "lang" | "math" | "spec";
  packLabel: string;
  coeff: number;
  baseWeight: number;
  note: string;
}

interface TrackConfig {
  id: TrackId;
  label: string;
  examDateLabel: string;
  examDateIso: string;
  formulaNote: string;
  handoffHref: string;
  handoffLabel: string;
  subjects: PlannerSubject[];
}

const STORAGE_KEY = "konkur_study_planner_v1";

const TRACKS: readonly TrackConfig[] = [
  {
    id: "master-1277",
    label: "ارشد مهندسی کامپیوتر ۱۴۰۶ (۱۲۷۷)",
    examDateLabel: "پنجشنبه و جمعه ۱۶ و ۱۷ اردیبهشت ۱۴۰۶",
    examDateIso: "2027-05-06T08:00:00+03:30",
    formulaNote: "۱۱ درس رسمی ۱۴۰۶: زبان (ضریب ۱)، ریاضیات (ضریب ۲)، بستهٔ تخصصی (ضریب ۴)",
    handoffHref: "/rank-calculator/master-computer-engineering",
    handoffLabel: "تبدیل درصد هدف به رتبه در تخمین رتبه ۱۴۰۶ ←",
    subjects: [
      { slug: "data-structures-algorithms", title: "داده‌ساختارها و الگوریتم‌ها", pack: "spec", packLabel: "تخصصی ×۴", coeff: 4, baseWeight: 18, note: "ستون اصلی بستهٔ ضریب ۴ (پرتست‌ترین بخش)" },
      { slug: "operating-systems", title: "سیستم‌های عامل", pack: "spec", packLabel: "تخصصی ×۴", coeff: 4, baseWeight: 13, note: "فصل‌های CPU، همگام‌سازی، بن‌بست و حافظهٔ مجازی" },
      { slug: "computer-architecture", title: "معماری کامپیوتر", pack: "spec", packLabel: "تخصصی ×۴", coeff: 4, baseWeight: 11, note: "پایپ‌لاین، حافظهٔ کش و سازمان حافظه" },
      { slug: "digital-logic", title: "مدارهای منطقی", pack: "spec", packLabel: "تخصصی ×۴", coeff: 4, baseWeight: 10, note: "پیش‌نیاز معماری؛ جدول کارنو و مدارهای ترتیبی" },
      { slug: "artificial-intelligence", title: "هوش مصنوعی", pack: "spec", packLabel: "تخصصی ×۴", coeff: 4, baseWeight: 11, note: "جست‌وجو، بازی‌ها، CSP، منطق و یادگیری ماشین" },
      { slug: "automata", title: "نظریهٔ زبان‌ها و ماشین‌ها", pack: "spec", packLabel: "تخصصی ×۴", coeff: 4, baseWeight: 9, note: "حجم کم و بازده بسیار بالا روی DFA/CFG/تورینگ" },
      { slug: "programming-fundamentals", title: "مبانی کامپیوتر و برنامه‌سازی (جدید ۱۴۰۶)", pack: "spec", packLabel: "تخصصی ×۴", coeff: 4, baseWeight: 9, note: "اشاره‌گر، بازگشت و ردگیری کد C/C++" },
      { slug: "discrete-math", title: "ریاضیات گسسته", pack: "math", packLabel: "ریاضی ×۲", coeff: 2, baseWeight: 7, note: "شمارش، گراف، روابط بازگشتی و منطق" },
      { slug: "statistics", title: "آمار و احتمال مهندسی", pack: "math", packLabel: "ریاضی ×۲", coeff: 2, baseWeight: 6, note: "احتمال شرطی، متغیر تصادفی و توزیع‌ها" },
      { slug: "linear-algebra", title: "جبر خطی (جدید ۱۴۰۶)", pack: "math", packLabel: "ریاضی ×۲", coeff: 2, baseWeight: 6, note: "جایگزین ریاضی عمومی؛ ماتریس و مقادیر ویژه" },
      { slug: "english", title: "زبان عمومی و تخصصی", pack: "lang", packLabel: "زبان ×۱", coeff: 1, baseWeight: 8, note: "مرور پیوستهٔ روزانهٔ واژگان و درک مطلب" },
    ],
  },
  {
    id: "master-1276",
    label: "ارشد فناوری اطلاعات ۱۴۰۶ (۱۲۷۶)",
    examDateLabel: "پنجشنبه و جمعه ۱۶ و ۱۷ اردیبهشت ۱۴۰۶",
    examDateIso: "2027-05-06T08:00:00+03:30",
    formulaNote: "مجموعهٔ ۱۲۷۶: زبان (×۱)، گسسته و آمار (×۲)، شبکه، پایگاه داده، سیستم‌عامل، هوش و ساختمان داده (×۴)",
    handoffHref: "/guides/master-information-technology-1406",
    handoffLabel: "راهنمای کامل ارشد فناوری اطلاعات (کد ۱۲۷۶) ←",
    subjects: [
      { slug: "computer-networks", title: "شبکه‌های کامپیوتری", pack: "spec", packLabel: "تخصصی ×۴", coeff: 4, baseWeight: 18, note: "مهم‌ترین درس تخصصی مجموعهٔ ۱۲۷۶" },
      { slug: "databases", title: "پایگاه داده", pack: "spec", packLabel: "تخصصی ×۴", coeff: 4, baseWeight: 16, note: "SQL، نرمال‌سازی، تراکنش و ایندکس‌گذاری" },
      { slug: "data-structures-algorithms", title: "داده‌ساختارها و الگوریتم‌ها", pack: "spec", packLabel: "تخصصی ×۴", coeff: 4, baseWeight: 15, note: "درخت‌ها، گراف، مرتب‌سازی و تحلیل پیچیدگی" },
      { slug: "operating-systems", title: "سیستم‌های عامل", pack: "spec", packLabel: "تخصصی ×۴", coeff: 4, baseWeight: 14, note: "زمان‌بندی، همگام‌سازی و حافظهٔ مجازی" },
      { slug: "artificial-intelligence", title: "هوش مصنوعی", pack: "spec", packLabel: "تخصصی ×۴", coeff: 4, baseWeight: 12, note: "جست‌وجوی آگاهانه، CSP و مبانی ML" },
      { slug: "discrete-math", title: "ریاضیات گسسته", pack: "math", packLabel: "ریاضی ×۲", coeff: 2, baseWeight: 9, note: "گراف، ترکیبیات و روابط بازگشتی" },
      { slug: "statistics", title: "آمار و احتمال مهندسی", pack: "math", packLabel: "ریاضی ×۲", coeff: 2, baseWeight: 8, note: "احتمال، متغیرهای تصادفی و توزیع‌ها" },
      { slug: "english", title: "زبان عمومی و تخصصی", pack: "lang", packLabel: "زبان ×۱", coeff: 1, baseWeight: 8, note: "مرور روزانهٔ ۱۲۰ واژهٔ پرتکرار + کلوزتست" },
    ],
  },
  {
    id: "master-1209",
    label: "ارشد علوم کامپیوتر ۱۴۰۶ (۱۲۰۹)",
    examDateLabel: "پنجشنبه و جمعه ۱۶ و ۱۷ اردیبهشت ۱۴۰۶",
    examDateIso: "2027-05-06T08:00:00+03:30",
    formulaNote: "مجموعهٔ ۱۲۰۹: زبان (×۲)، ریاضیات پایه و جبر خطی (×۳)، نظریه، الگوریتم و علوم کامپیوتر (×۴)",
    handoffHref: "/guides/master-computer-science-1406",
    handoffLabel: "راهنمای کامل ارشد علوم کامپیوتر (کد ۱۲۰۹) ←",
    subjects: [
      { slug: "data-structures-algorithms", title: "داده‌ساختارها و الگوریتم‌ها", pack: "spec", packLabel: "تخصصی ×۴", coeff: 4, baseWeight: 22, note: "تحلیل مجانبی، گراف، حریصانه و DP" },
      { slug: "automata", title: "نظریهٔ محاسبه و زبان‌ها", pack: "spec", packLabel: "تخصصی ×۴", coeff: 4, baseWeight: 18, note: "زبان‌های منظم، CFG، تورینگ و تصمیم‌پذیری" },
      { slug: "programming-fundamentals", title: "مبانی علوم کامپیوتر و برنامه‌سازی", pack: "spec", packLabel: "تخصصی ×۴", coeff: 4, baseWeight: 12, note: "منطق برنامه‌سازی، بازگشت و تحلیل کد" },
      { slug: "linear-algebra", title: "جبر خطی و ماتریس‌ها", pack: "math", packLabel: "ریاضی ×۳", coeff: 3, baseWeight: 16, note: "وزن بسیار بالا در مجموعهٔ ۱۲۰۹" },
      { slug: "discrete-math", title: "ریاضیات گسسته و ترکیبیات", pack: "math", packLabel: "ریاضی ×۳", coeff: 3, baseWeight: 12, note: "اثبات‌ها، گراف و روابط بازگشتی" },
      { slug: "statistics", title: "آمار و احتمال", pack: "math", packLabel: "ریاضی ×۳", coeff: 3, baseWeight: 10, note: "احتمال و توزیع‌های پیوسته و گسسته" },
      { slug: "english", title: "زبان عمومی و تخصصی", pack: "lang", packLabel: "زبان ×۲", coeff: 2, baseWeight: 10, note: "در ۱۲۰۹ ضریب زبان ۲ است؛ از روز اول پیوسته بخوان" },
    ],
  },
  {
    id: "phd-2354",
    label: "دکتری کامپیوتر ۱۴۰۶ (۲۳۵۴ بدون GMAT)",
    examDateLabel: "جمعه ۱۶ بهمن ۱۴۰۵",
    examDateIso: "2027-02-05T08:00:00+03:30",
    formulaNote: "ساختار ۱۴۰۶ بدون استعداد تحصیلی: زبان (×۱)، ریاضیات (×۵)، دروس تخصصی (×۵)",
    handoffHref: "/phd",
    handoffLabel: "شبیه‌ساز نمرهٔ کتبی + ۵۰/۵۰ مصاحبه در مرجع دکتری ۱۴۰۶ ←",
    subjects: [
      { slug: "data-structures-algorithms", title: "داده‌ساختارها و طراحی الگوریتم", pack: "spec", packLabel: "تخصصی ×۵", coeff: 5, baseWeight: 18, note: "قلب آزمون کتبی دکتری ۲۳۵۴" },
      { slug: "operating-systems", title: "سیستم‌های عامل", pack: "spec", packLabel: "تخصصی ×۵", coeff: 5, baseWeight: 12, note: "تست‌های مفهومی همگام‌سازی و حافظهٔ مجازی" },
      { slug: "computer-architecture", title: "معماری کامپیوتر", pack: "spec", packLabel: "تخصصی ×۵", coeff: 5, baseWeight: 12, note: "پایپ‌لاین، کش و چندپردازنده‌ها" },
      { slug: "automata", title: "نظریهٔ زبان‌ها و ماشین‌ها", pack: "spec", packLabel: "تخصصی ×۵", coeff: 5, baseWeight: 11, note: "تصمیم‌پذیری، پیچیدگی و ماشین تورینگ" },
      { slug: "artificial-intelligence", title: "هوش مصنوعی", pack: "spec", packLabel: "تخصصی ×۵", coeff: 5, baseWeight: 10, note: "جست‌وجو، CSP، شبکه‌های بیزی و یادگیری" },
      { slug: "discrete-math", title: "ریاضیات گسسته (ضریب ۵)", pack: "math", packLabel: "ریاضی ×۵", coeff: 5, baseWeight: 13, note: "با حذف GMAT، ریاضیات هم‌وزن تخصصی شده است" },
      { slug: "statistics", title: "آمار و احتمال (ضریب ۵)", pack: "math", packLabel: "ریاضی ×۵", coeff: 5, baseWeight: 12, note: "امتیازآورترین بخش ریاضی دکتری" },
      { slug: "linear-algebra", title: "جبر خطی (ضریب ۵)", pack: "math", packLabel: "ریاضی ×۵", coeff: 5, baseWeight: 8, note: "ماتریس، مقادیر ویژه و فضاهای برداری" },
      { slug: "english", title: "زبان انگلیسی دکتری (ضریب ۱)", pack: "lang", packLabel: "زبان ×۱", coeff: 1, baseWeight: 4, note: "فقط برای حفظ کف نمره؛ وقت اصلی روی ریاضی و تخصصی" },
    ],
  },
];

const HOUR_PRESETS = [
  { label: "شاغل / دانشجو (۱۸ ساعت)", hours: 18 },
  { label: "متعادل (۳۰ ساعت)", hours: 30 },
  { label: "رقابتی زیر ۱۰۰ (۴۵ ساعت)", hours: 45 },
] as const;

const TARGET_BANDS: readonly { id: TargetBand; label: string; minWeighted: string; advice: string }[] = [
  { id: "top30", label: "رتبه ۱ تا ۳۰ (شریف/تهران)", minWeighted: "۵۵٪ تا ۶۵٪", advice: "پوشش حداکثری دروس تخصصی ضریب ۴ + حفظ ریاضیات بالای ۴۰٪ و تست‌زنی زمان‌دار الزامی است." },
  { id: "top100", label: "رتبه ۳۱ تا ۱۰۰", minWeighted: "۴۷٪ تا ۵۵٪", advice: "تسلط عمیق روی ۵ تا ۶ درس اصلی بستهٔ تخصصی و حذف اشتباهات رایج نمرهٔ منفی کلید تثبیت دورقمی است." },
  { id: "top300", label: "رتبه ۱۰۱ تا ۳۰۰ (دولتی تهران)", minWeighted: "۳۶٪ تا ۴۶٪", advice: "اولویت با تسلط بالا روی دروس پربازده‌تر (داده/الگوریتم، سیستم‌عامل، نظریه، معماری) به‌جای خواندن سطحی همهٔ کتاب‌هاست." },
  { id: "top1000", label: "رتبه ۳۰۱ تا ۱۰۰۰ (روزانه/شبانه)", minWeighted: "۲۴٪ تا ۳۵٪", advice: "تمرکز هوشمند روی ۴ تا ۵ درس تخصصی با تست‌زنی منظم، بدون اتلاف وقت روی فصل‌های کم‌تست، قبولی مطمئن می‌سازد." },
];

const LEVEL_OPTIONS: readonly { id: SubjectLevel; label: string; mult: number; action: string }[] = [
  { id: "zero", label: "صفر", mult: 1.32, action: "درس‌نامه + تست آموزشی" },
  { id: "mid", label: "متوسط", mult: 1.0, action: "مرور نکات + تست فصل‌به‌فصل" },
  { id: "strong", label: "قوی", mult: 0.62, action: "تست زمان‌دار + دفترچه خطا" },
  { id: "skip", label: "حذف", mult: 0, action: "خارج از برنامهٔ فعلی" },
];

const fa = (n: number, digits = 1) => formatPersianNumber(n, { maximumFractionDigits: digits });

function daysUntil(iso: string, nowMs: number) {
  const diff = new Date(iso).getTime() - nowMs;
  if (diff <= 0) return { days: 0, weeks: 1 };
  const days = Math.ceil(diff / 86_400_000);
  return { days, weeks: Math.max(1, Math.floor(days / 7)) };
}

export function StudyPlannerClient() {
  const [trackId, setTrackId] = useState<TrackId>("master-1277");
  const [weeklyHours, setWeeklyHours] = useState<number>(30);
  const [targetBand, setTargetBand] = useState<TargetBand>("top100");
  const [levels, setLevels] = useState<Record<string, SubjectLevel>>({});
  const [nowMs, setNowMs] = useState<number>(() => Date.UTC(2026, 11, 22, 0, 0, 0));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setNowMs(Date.now());
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          trackId?: TrackId;
          weeklyHours?: number;
          targetBand?: TargetBand;
          levels?: Record<string, SubjectLevel>;
        };
        if (parsed.trackId && TRACKS.some((t) => t.id === parsed.trackId)) setTrackId(parsed.trackId);
        if (typeof parsed.weeklyHours === "number" && parsed.weeklyHours >= 10 && parsed.weeklyHours <= 55) {
          setWeeklyHours(Math.round(parsed.weeklyHours));
        }
        if (parsed.targetBand && TARGET_BANDS.some((b) => b.id === parsed.targetBand)) {
          setTargetBand(parsed.targetBand);
        }
        if (parsed.levels && typeof parsed.levels === "object") setLevels(parsed.levels);
      }
    } catch {
      // Ignore storage access errors in private browsing modes.
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ trackId, weeklyHours, targetBand, levels }),
      );
    } catch {
      // Ignore storage quota or private mode errors.
    }
  }, [trackId, weeklyHours, targetBand, levels]);

  const track = useMemo(() => TRACKS.find((item) => item.id === trackId) ?? TRACKS[0], [trackId]);
  const bandInfo = useMemo(() => TARGET_BANDS.find((b) => b.id === targetBand) ?? TARGET_BANDS[1], [targetBand]);
  const countdown = useMemo(() => daysUntil(track.examDateIso, nowMs), [track.examDateIso, nowMs]);

  const allocations = useMemo(() => {
    const scored = track.subjects.map((subject) => {
      const lvl: SubjectLevel = levels[`${track.id}:${subject.slug}`] ?? "mid";
      const meta = LEVEL_OPTIONS.find((o) => o.id === lvl) ?? LEVEL_OPTIONS[1];
      const rawScore = subject.baseWeight * meta.mult;
      return { subject, lvl, action: meta.action, rawScore };
    });
    const totalScore = scored.reduce((sum, item) => sum + item.rawScore, 0);
    return scored.map((item) => {
      const share = totalScore > 0 ? item.rawScore / totalScore : 0;
      const hoursPerWeek = Math.round(weeklyHours * share * 2) / 2;
      const totalHours = Math.round(hoursPerWeek * countdown.weeks);
      return {
        ...item,
        sharePct: share * 100,
        hoursPerWeek,
        totalHours,
      };
    });
  }, [track, levels, weeklyHours, countdown.weeks]);

  const packSplits = useMemo(() => {
    const sums = { lang: 0, math: 0, spec: 0 };
    for (const row of allocations) sums[row.subject.pack] += row.sharePct;
    return sums;
  }, [allocations]);

  const totalRemainingHours = weeklyHours * countdown.weeks;
  const dailyHours = weeklyHours / 6;

  const phases = useMemo(() => {
    const w = countdown.weeks;
    const p1 = Math.max(1, Math.round(w * 0.55));
    const p2 = Math.max(1, Math.round(w * 0.27));
    const p3 = Math.max(1, w - p1 - p2);
    return [
      {
        badge: `فاز ۱ · ${toPersianDigits(p1)} هفته`,
        title: "تسلط پایه روی درس‌های ضریب بالا و شروع زبان",
        body: `در ${toPersianDigits(p1)} هفتهٔ نخست، تمرکز اصلی را روی بستن درس‌های تخصصی ستون‌دار (با بیشترین ساعت جدول بالا) همراه با تست آموزشی بگذار و مرور روزانهٔ زبان را قطع نکن.`,
      },
      {
        badge: `فاز ۲ · ${toPersianDigits(p2)} هفته`,
        title: "تکمیل سرفصل‌ها، تست فصل‌به‌فصل و دفترچهٔ خطا",
        body: `در ${toPersianDigits(p2)} هفتهٔ میانی، درس‌های باقی‌مانده را تمام کن و روی بانک تست فصل‌به‌فصل هر درس کار کن. هر اشتباه رایج را در دفترچهٔ خطا ثبت کن تا تکرار نشود.`,
      },
      {
        badge: `فاز ۳ · ${toPersianDigits(p3)} هفتهٔ پایانی`,
        title: "جمع‌بندی، حل دفترچه‌های ۱۴۰۰ تا ۱۴۰۵ و مدیریت زمان",
        body: `در ${toPersianDigits(p3)} هفتهٔ آخر، هفته‌ای ۲ آزمون جامع از دفترچه‌های رسمی بزن، درصدت را با نمرهٔ منفی در ماشین‌حساب درصد بسنج و روی نقاط ضعف پرتکرار مرور سریع بزن.`,
      },
    ];
  }, [countdown.weeks]);

  function setSubjectLevel(slug: string, lvl: SubjectLevel) {
    setLevels((prev) => ({ ...prev, [`${track.id}:${slug}`]: lvl }));
  }

  function resetDefaults() {
    setWeeklyHours(30);
    setTargetBand("top100");
    setLevels({});
  }

  async function copyScheduleText() {
    const lines = [
      `برنامهٔ مطالعهٔ ${track.label}`,
      `زمان باقی‌مانده تا آزمون (${track.examDateLabel}): ${toPersianDigits(countdown.days)} روز (${toPersianDigits(countdown.weeks)} هفته)`,
      `ساعت مطالعهٔ هفتگی: ${toPersianDigits(weeklyHours)} ساعت (میانگین ${fa(dailyHours)} ساعت در ۶ روز مطالعه) · هدف: ${bandInfo.label}`,
      "",
      "تقسیم ساعت هفتگی دروس:",
      ...allocations
        .filter((r) => r.lvl !== "skip")
        .map(
          (r) =>
            `- ${r.subject.title} (${r.subject.packLabel}): ${fa(r.hoursPerWeek)} ساعت/هفته (${fa(r.sharePct, 0)}٪) — مجموع ~${toPersianDigits(r.totalHours)} ساعت | ${r.action}`,
        ),
      "",
      "ساخته‌شده با ابزار رایگان برنامه‌ریز مطالعهٔ کنکور کامپیوتر: https://kunkurcomputer.ir/study-planner",
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard unavailable.
    }
  }

  return (
    <section className="sp-tool" aria-labelledby="sp-interactive-title">
      <div className="sp-head">
        <div>
          <h2 id="sp-interactive-title">تنظیم هوشمند برنامهٔ مطالعهٔ شخصی ۱۴۰۶</h2>
          <p className="sp-sub">{track.formulaNote}</p>
        </div>
      </div>

      <div className="sp-countdown" role="status" aria-live="polite">
        <div className="sp-countdown-title">
          <strong>روزشمار رسمی {track.label}</strong>
          <span>تاریخ آزمون سنجش: {track.examDateLabel}</span>
        </div>
        <div className="sp-countdown-nums">
          <div className="sp-chip-stat">
            <strong>{toPersianDigits(countdown.days)}</strong>
            <span>روز مانده</span>
          </div>
          <div className="sp-chip-stat">
            <strong>{toPersianDigits(countdown.weeks)}</strong>
            <span>هفته مانده</span>
          </div>
          <div className="sp-chip-stat">
            <strong>{toPersianDigits(totalRemainingHours)}</strong>
            <span>ساعت کل مطالعه</span>
          </div>
        </div>
      </div>

      <div className="sp-tracks" role="tablist" aria-label="انتخاب مجموعهٔ امتحانی">
        {TRACKS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === track.id}
            className={`sp-track-btn${item.id === track.id ? " sp-track-btn-active" : ""}`}
            onClick={() => setTrackId(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="sp-controls-grid">
        <div className="sp-control-card">
          <label className="sp-control-label" htmlFor="sp-weekly-hours">
            <span>ساعت مطالعهٔ هفتگی من</span>
            <strong>{toPersianDigits(weeklyHours)} ساعت / هفته</strong>
          </label>
          <input
            id="sp-weekly-hours"
            className="sp-range"
            type="range"
            min={10}
            max={55}
            step={1}
            value={weeklyHours}
            onChange={(e) => setWeeklyHours(Number(e.target.value))}
          />
          <div className="sp-presets">
            {HOUR_PRESETS.map((preset) => (
              <button
                key={preset.hours}
                type="button"
                className={`sp-preset-btn${weeklyHours === preset.hours ? " sp-preset-btn-active" : ""}`}
                onClick={() => setWeeklyHours(preset.hours)}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="sp-control-card">
          <div className="sp-control-label">
            <span>هدف رتبه‌ای من</span>
            <strong>میانگین مرجع: {bandInfo.minWeighted}</strong>
          </div>
          <div className="sp-presets">
            {TARGET_BANDS.map((band) => (
              <button
                key={band.id}
                type="button"
                className={`sp-preset-btn${targetBand === band.id ? " sp-preset-btn-active" : ""}`}
                onClick={() => setTargetBand(band.id)}
              >
                {band.label}
              </button>
            ))}
          </div>
          <p className="sp-sub" style={{ margin: 0 }}>{bandInfo.advice}</p>
        </div>
      </div>

      <div className="sp-kpis">
        <div className="sp-kpi sp-kpi-accent">
          <span>میانگین روزانه (۶ روز مطالعه + ۱ روز جبرانی)</span>
          <strong>{fa(dailyHours)} ساعت</strong>
          <small>در کل {toPersianDigits(countdown.weeks)} هفتهٔ پیشِ‌رو</small>
        </div>
        <div className="sp-kpi">
          <span>سهم دروس تخصصی (بالاترین ضریب)</span>
          <strong>{fa(packSplits.spec, 0)}٪</strong>
          <small>{fa((weeklyHours * packSplits.spec) / 100)} ساعت در هفته</small>
        </div>
        <div className="sp-kpi">
          <span>سهم بستهٔ ریاضیات</span>
          <strong>{fa(packSplits.math, 0)}٪</strong>
          <small>{fa((weeklyHours * packSplits.math) / 100)} ساعت در هفته</small>
        </div>
        <div className="sp-kpi">
          <span>سهم زبان انگلیسی</span>
          <strong>{fa(packSplits.lang, 0)}٪</strong>
          <small>{fa((weeklyHours * packSplits.lang) / 100)} ساعت در هفته</small>
        </div>
      </div>

      <div className="sp-table-wrap">
        <table className="sp-table">
          <caption>
            جدول تقسیم ساعت هفتگی {track.label} — سطح فعلی هر درس را انتخاب کن تا ساعت‌ها خودکار بازتوزیع شوند
          </caption>
          <thead>
            <tr>
              <th scope="col">درس و بسته</th>
              <th scope="col">سطح فعلی من</th>
              <th scope="col">ساعت هفتگی</th>
              <th scope="col">ساعت کل تا آزمون</th>
              <th scope="col">اقدام پیشنهادی</th>
              <th scope="col">مسیر مطالعه</th>
            </tr>
          </thead>
          <tbody>
            {allocations.map(({ subject, lvl, action, sharePct, hoursPerWeek, totalHours }) => (
              <tr key={subject.slug}>
                <th scope="row">
                  <div className="sp-subj-name">
                    <strong>{subject.title}</strong>
                    <small>{subject.packLabel} · {subject.note}</small>
                  </div>
                </th>
                <td>
                  <div className="sp-level-group" role="group" aria-label={`سطح ${subject.title}`}>
                    {LEVEL_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`sp-lvl${opt.id === "skip" ? " sp-lvl-skip" : ""}${lvl === opt.id ? " sp-lvl-active" : ""}`}
                        onClick={() => setSubjectLevel(subject.slug, opt.id)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </td>
                <td>
                  <div className="sp-bar-wrap">
                    <strong>{lvl === "skip" ? "۰ ساعت" : `${fa(hoursPerWeek)} ساعت (${fa(sharePct, 0)}٪)`}</strong>
                    <div className="sp-bar" aria-hidden="true">
                      <span style={{ width: `${Math.min(100, Math.round(sharePct * 2.6))}%` }} />
                    </div>
                  </div>
                </td>
                <td>{lvl === "skip" ? "—" : `${toPersianDigits(totalHours)} ساعت`}</td>
                <td>{action}</td>
                <td>
                  <span className="sp-links-inline">
                    <Link className="sp-mini-link" href={`/subjects/${subject.slug}`}>سرفصل</Link>
                    <Link className="sp-mini-link" href={`/questions/subjects/${subject.slug}`}>بانک تست</Link>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="sp-phases" aria-label="فازبندی مطالعه تا روز آزمون">
        {phases.map((phase) => (
          <article className="sp-phase" key={phase.badge}>
            <span className="sp-phase-badge">{phase.badge}</span>
            <h3>{phase.title}</h3>
            <p>{phase.body}</p>
          </article>
        ))}
      </div>

      <div className="sp-actions">
        <div className="sp-action-btns">
          <button type="button" className="sp-btn sp-btn-primary" onClick={copyScheduleText}>
            {copied ? "برنامه کپی شد ✓" : "کپی برنامهٔ متنی"}
          </button>
          <button type="button" className="sp-btn" onClick={() => window.print()}>
            چاپ / ذخیره PDF
          </button>
          <button type="button" className="sp-btn" onClick={resetDefaults}>
            بازنشانی پیش‌فرض
          </button>
        </div>
        <Link className="sp-btn" href={track.handoffHref}>
          {track.handoffLabel}
        </Link>
      </div>
    </section>
  );
}
