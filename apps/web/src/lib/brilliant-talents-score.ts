/**
 * Pure deterministic eligibility and admission-chance estimator for Iranian
 * Master's Brilliant Talents (پذیرش بدون کنکور استعداد درخشان کارشناسی ارشد)
 * in Computer Engineering, Computer Science, and IT.
 *
 * Based on MSRT unified regulations:
 * - Top 20% of entering cohort (Top 10% direct priority; 10-20% competitive / backup)
 * - At least 3/4 (~105 of 140-142) credits passed by end of Term 6
 * - Graduation within maximum 8 semesters
 */

export type SourceUniTier = "tier1-top3" | "tier1-tehran" | "tier2-poles" | "tier3-state" | "tier4-azad";
export type CohortRankBand = "top5" | "top10" | "top15" | "top20" | "outside20";

export interface BrilliantTalentsInput {
  readonly gpa: number;
  readonly sourceTier: SourceUniTier;
  readonly cohortBand: CohortRankBand;
  readonly creditsByTerm6: number;
  readonly totalDegreeCredits: number;
  readonly willFinishIn8Terms: boolean;
  readonly hasPaper: boolean;
  readonly hasOlympiadOrIcpc: boolean;
  readonly isSameUniApply: boolean;
}

export interface TargetUniversityChance {
  readonly id: string;
  readonly name: string;
  readonly tierLabel: string;
  readonly status: "high" | "medium" | "low" | "ineligible";
  readonly statusLabel: string;
  readonly note: string;
}

export interface BrilliantTalentsResult {
  readonly eligibleByRegulation: boolean;
  readonly ineligibilityReasons: readonly string[];
  readonly normalizedScore: number;
  readonly adjustedGpa: number;
  readonly bonusPoints: number;
  readonly tierMultiplier: number;
  readonly creditRatioPct: number;
  readonly targets: readonly TargetUniversityChance[];
  readonly konkurParallelAdvice: string;
}

export const SOURCE_UNI_TIERS: readonly {
  readonly id: SourceUniTier;
  readonly label: string;
  readonly multiplier: number;
  readonly hint: string;
}[] = [
  {
    id: "tier1-top3",
    label: "سطح ۱ الف (صنعتی شریف، دانشگاه تهران، صنعتی امیرکبیر)",
    multiplier: 1.0,
    hint: "بالاترین ضریب همترازی؛ شانس قوی حتی با معدل ۱۶٫۸ تا ۱۷٫۵",
  },
  {
    id: "tier1-tehran",
    label: "سطح ۱ ب (علم و صنعت، شهید بهشتی، خواجه‌نصیر، تربیت مدرس)",
    multiplier: 0.96,
    hint: "ضریب همترازی بسیار خوب در فراخوان دانشگاه‌های تهران و قطب‌ها",
  },
  {
    id: "tier2-poles",
    label: "سطح ۲ (فردوسی مشهد، صنعتی اصفهان، شیراز، تبریز، اصفهان)",
    multiplier: 0.93,
    hint: "رقابتی برای دانشگاه‌های تهران؛ شانس بسیار بالا برای خود دانشگاه و هم‌طرازها",
  },
  {
    id: "tier3-state",
    label: "سطح ۳ (سایر دانشگاه‌های دولتی روزانه و شبانه)",
    multiplier: 0.88,
    hint: "شانس عالی در خود دانشگاه و قطب‌های منطقه‌ای؛ نیازمند معدل ۱۸٫۲+ برای تهران",
  },
  {
    id: "tier4-azad",
    label: "سطح ۴ (دانشگاه آزاد، غیرانتفاعی، پیام‌نور و علمی-کاربردی)",
    multiplier: 0.83,
    hint: "پذیرش دولتی بسیار محدود و رقابتی؛ اولویت اصلی استعداد درخشان آزاد یا کنکور سراسری",
  },
];

export const COHORT_BANDS: readonly {
  readonly id: CohortRankBand;
  readonly label: string;
  readonly rankBonus: number;
}[] = [
  { id: "top5", label: "۵٪ برتر ورودی (نفر اول تا سوم کلاس)", rankBonus: 8 },
  { id: "top10", label: "۱۰٪ برتر ورودی (واجد شرایط اولویت اصلی)", rankBonus: 5 },
  { id: "top15", label: "۱۰٪ تا ۱۵٪ برتر ورودی (واجد شرایط رقابتی)", rankBonus: 2 },
  { id: "top20", label: "۱۵٪ تا ۲۰٪ برتر ورودی (ذخیره / مرز آیین‌نامه)", rankBonus: 0 },
  { id: "outside20", label: "خارج از ۲۰٪ برتر ورودی (فاقد شرط آیین‌نامه)", rankBonus: -20 },
];

interface TargetSpec {
  readonly id: string;
  readonly name: string;
  readonly tierLabel: string;
  readonly highCutoff: number;
  readonly medCutoff: number;
  readonly requiresTop10ForExternal?: boolean;
  readonly note: string;
}

const TARGET_SPECS: readonly TargetSpec[] = [
  {
    id: "sharif",
    name: "دانشگاه صنعتی شریف",
    tierLabel: "سطح ۱ الف",
    highCutoff: 88,
    medCutoff: 80,
    requiresTop10ForExternal: true,
    note: "رقابت شدید؛ معمولاً ۱۰٪ برتر دانشگاه‌های سطح ۱ با معدل بالای ۱۷٫۵ یا رزومهٔ پژوهشی/المپیاد.",
  },
  {
    id: "tehran",
    name: "دانشگاه تهران",
    tierLabel: "سطح ۱ الف",
    highCutoff: 85,
    medCutoff: 77,
    requiresTop10ForExternal: true,
    note: "همترازی معدل دانشگاه مبدأ و مصاحبه/پژوهش در گرایش هوش و نرم‌افزار تعیین‌کننده است.",
  },
  {
    id: "amirkabir",
    name: "دانشگاه صنعتی امیرکبیر",
    tierLabel: "سطح ۱ الف",
    highCutoff: 83,
    medCutoff: 74,
    note: "ظرفیت خوب در گرایش‌های نرم‌افزار، هوش، معماری و امنیت؛ دانشجویان ۱۰٪ برتر قطب‌ها شانس واقعی دارند.",
  },
  {
    id: "iust-sbu",
    name: "علم و صنعت ایران و شهید بهشتی",
    tierLabel: "سطح ۱ ب",
    highCutoff: 78,
    medCutoff: 69,
    note: "از بهترین مقاصد استعداد درخشان برای ۱۵٪ برتر دانشگاه‌های تهران و قطب‌های استانی.",
  },
  {
    id: "kntu-modares",
    name: "خواجه‌نصیر، تربیت مدرس و خوارزمی",
    tierLabel: "سطح ۱ ب",
    highCutoff: 73,
    medCutoff: 64,
    note: "شانس بالا برای دانشجویان ۲۰٪ برتر دانشگاه‌های دولتی با معدل همتراز بالای ۱۵٫۵.",
  },
  {
    id: "provincial-poles",
    name: "قطب‌های استانی (فردوسی، صنعتی اصفهان، شیراز، تبریز)",
    tierLabel: "سطح ۲",
    highCutoff: 70,
    medCutoff: 60,
    note: "گزینهٔ بسیار منطقی با کیفیت پژوهشی بالا؛ برای دانشجویان خود دانشگاه امتیاز ویژه دارد.",
  },
  {
    id: "state-azad",
    name: "سایر دانشگاه‌های دولتی و آزاد (علوم و تحقیقات)",
    tierLabel: "سطح ۳ و آزاد",
    highCutoff: 60,
    medCutoff: 50,
    note: "پذیرش استعداد درخشان داخلی دانشگاه آزاد برای ۲۰٪ برتر واحدهای آزاد بسیار در دسترس است.",
  },
];

export function evaluateBrilliantTalents(input: BrilliantTalentsInput): BrilliantTalentsResult {
  const gpa = Math.min(20, Math.max(0, input.gpa));
  const totalCredits = Math.max(120, input.totalDegreeCredits);
  const creditRatioPct = Math.round((input.creditsByTerm6 / totalCredits) * 100);
  const requiredCredits = Math.ceil(totalCredits * 0.75);

  const ineligibilityReasons: string[] = [];
  if (input.cohortBand === "outside20") {
    ineligibilityReasons.push("خارج از ۲۰٪ برتر ورودی (شرط اصلی آیین‌نامهٔ استعداد درخشان وزارت علوم)");
  }
  if (input.creditsByTerm6 < requiredCredits) {
    ineligibilityReasons.push(
      `کمبود واحد تا پایان ترم ۶ (حداقل ${requiredCredits} واحد معادل ۷۵٪ کل واحدها لازم است)`,
    );
  }
  if (!input.willFinishIn8Terms) {
    ineligibilityReasons.push("فارغ‌التحصیلی بیش از ۸ نیمسال (شرط الزامی آیین‌نامه: حداکثر ۸ ترم)");
  }

  const eligibleByRegulation = ineligibilityReasons.length === 0;
  const tierObj = SOURCE_UNI_TIERS.find((t) => t.id === input.sourceTier) ?? SOURCE_UNI_TIERS[2];
  const cohortObj = COHORT_BANDS.find((c) => c.id === input.cohortBand) ?? COHORT_BANDS[1];

  const adjustedGpa = Math.min(20, gpa * tierObj.multiplier);
  const bonusPoints =
    (input.hasPaper ? 4 : 0) +
    (input.hasOlympiadOrIcpc ? 6 : 0) +
    (input.isSameUniApply ? 4 : 0);

  // Base 0..100 normalized competitiveness score:
  // adjustedGpa 12..20 maps to 40..84, plus rankBonus (0..8) and bonusPoints (0..14)
  const gpaScore = Math.max(0, Math.min(84, 40 + ((adjustedGpa - 12) / 8) * 44));
  const rawScore = eligibleByRegulation
    ? Math.min(100, Math.max(25, Math.round(gpaScore + cohortObj.rankBonus + bonusPoints)))
    : Math.min(45, Math.max(0, Math.round(gpaScore * 0.5)));

  const targets: TargetUniversityChance[] = TARGET_SPECS.map((spec) => {
    if (!eligibleByRegulation) {
      return {
        id: spec.id,
        name: spec.name,
        tierLabel: spec.tierLabel,
        status: "ineligible",
        statusLabel: "فاقد شرط آیین‌نامه",
        note: "به‌دلیل نداشتن یکی از شروط سه‌گانهٔ وزارت علوم، مسیر اصلی تو کنکور ارشد ۱۴۰۶ است.",
      };
    }

    // External students from lower tiers need Top 10% for Sharif/Tehran realistic chance
    const blockedTop2 =
      spec.requiresTop10ForExternal &&
      input.sourceTier !== "tier1-top3" &&
      (input.cohortBand === "top15" || input.cohortBand === "top20");

    if (!blockedTop2 && rawScore >= spec.highCutoff) {
      return {
        id: spec.id,
        name: spec.name,
        tierLabel: spec.tierLabel,
        status: "high",
        statusLabel: "شانس بالا (گزینهٔ مطمئن/اصلی)",
        note: spec.note,
      };
    }
    if (!blockedTop2 && rawScore >= spec.medCutoff) {
      return {
        id: spec.id,
        name: spec.name,
        tierLabel: spec.tierLabel,
        status: "medium",
        statusLabel: "شانس منطقی / رقابتی",
        note: spec.note,
      };
    }
    return {
      id: spec.id,
      name: spec.name,
      tierLabel: spec.tierLabel,
      status: "low",
      statusLabel: "شانس پایین (خوش‌بینانه)",
      note: blockedTop2
        ? "برای متقاضیان خارج از دانشگاه‌های سطح ۱ الف معمولاً قرار گرفتن در ۱۰٪ برتر ضروری است."
        : spec.note,
    };
  });

  let konkurParallelAdvice =
    "حتی با امتیاز بالای استعداد درخشان، ثبت‌نام در کنکور ارشد کامپیوتر ۱۴۰۶ را به‌عنوان بیمهٔ قطعی نگه دار؛ چون اعلام نتایج نهایی استعداد درخشان اغلب پس از آزمون اردیبهشت انجام می‌شود.";
  if (!eligibleByRegulation) {
    konkurParallelAdvice =
      "در حال حاضر یکی از شروط الزامی آیین‌نامهٔ استعداد درخشان برقرار نیست. بهترین و مطمئن‌ترین راه برای قبولی در دانشگاه‌های برتر، تمرکز کامل روی کنکور ارشد کامپیوتر ۱۴۰۶ است (۸۰٪ نمره در دست آزمون کتبی است).";
  } else if (rawScore < 76) {
    konkurParallelAdvice =
      "امتیاز تو برای دانشگاه‌های سطح ۲ و خود دانشگاه مبدأ خوب است، اما برای قبولی در شریف، تهران یا امیرکبیر حتماً مطالعهٔ هدفمند کنکور ارشد ۱۴۰۶ را به‌صورت موازی پیش ببر.";
  }

  return {
    eligibleByRegulation,
    ineligibilityReasons,
    normalizedScore: rawScore,
    adjustedGpa,
    bonusPoints,
    tierMultiplier: tierObj.multiplier,
    creditRatioPct,
    targets,
    konkurParallelAdvice,
  };
}
