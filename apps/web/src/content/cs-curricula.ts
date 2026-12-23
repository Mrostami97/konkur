export type CourseCategory = "base" | "core" | "specialty" | "lab" | "general" | "project";

export interface CurriculumCourse {
  readonly id: string;
  readonly title: string;
  readonly term: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  readonly credits: number;
  readonly category: CourseCategory;
  readonly prereqs: readonly string[];
  readonly coreqs?: readonly string[];
  readonly konkurSubjectSlug?: string;
  readonly konkurBadge?: string;
  readonly note?: string;
}

export interface CurriculumTrack {
  readonly id: string;
  readonly shortLabel: string;
  readonly title: string;
  readonly universityGroup: string;
  readonly degreeLabel: string;
  readonly officialCredits: number;
  readonly summary: string;
  readonly highlights: readonly string[];
  readonly courses: readonly CurriculumCourse[];
}

export const COURSE_CATEGORY_META: Record<
  CourseCategory,
  { readonly label: string; readonly color: string; readonly bg: string }
> = {
  base: { label: "دروس پایه", color: "#4338ca", bg: "#eef2ff" },
  core: { label: "دروس اصلی", color: "#0f766e", bg: "#f0fdfa" },
  specialty: { label: "تخصصی / خوشه", color: "#9a3412", bg: "#fff7ed" },
  lab: { label: "آزمایشگاه / کارگاه", color: "#0369a1", bg: "#f0f9ff" },
  project: { label: "پروژه و کارآموزی", color: "#7e22ce", bg: "#faf5ff" },
  general: { label: "دروس عمومی", color: "#475569", bg: "#f8fafc" },
};

const CE_MSRT_1403_COURSES: readonly CurriculumCourse[] = [
  // Term 1 (18 credits)
  { id: "math1", title: "ریاضی عمومی ۱", term: 1, credits: 3, category: "base", prereqs: [] },
  { id: "phys1", title: "فیزیک ۱ (مکانیک)", term: 1, credits: 3, category: "base", prereqs: [] },
  {
    id: "fp",
    title: "مبانی کامپیوتر و برنامه‌سازی",
    term: 1,
    credits: 3,
    category: "core",
    prereqs: [],
    konkurSubjectSlug: "programming-fundamentals",
    konkurBadge: "کنکور ارشد ×۴",
    note: "گلوگاه شماره ۱: پیش‌نیاز زنجیرهٔ نرم‌افزار و الگوریتم",
  },
  { id: "workshop", title: "کارگاه کامپیوتر", term: 1, credits: 1, category: "lab", prereqs: [] },
  { id: "intro-ce", title: "آشنایی با مهندسی کامپیوتر", term: 1, credits: 1, category: "core", prereqs: [] },
  {
    id: "eng-gen",
    title: "زبان انگلیسی عمومی",
    term: 1,
    credits: 3,
    category: "general",
    prereqs: [],
    konkurSubjectSlug: "english",
    konkurBadge: "کنکور ارشد ×۱",
  },
  { id: "gen1", title: "دروس عمومی ترم ۱ (ادبیات + معارف)", term: 1, credits: 4, category: "general", prereqs: [] },

  // Term 2 (18 credits)
  { id: "math2", title: "ریاضی عمومی ۲", term: 2, credits: 3, category: "base", prereqs: ["math1"] },
  { id: "phys2", title: "فیزیک ۲ (الکتریسیته و مغناطیس)", term: 2, credits: 3, category: "base", prereqs: ["phys1"], coreqs: ["math2"] },
  { id: "phys2-lab", title: "آزمایشگاه فیزیک ۲", term: 2, credits: 1, category: "lab", prereqs: [], coreqs: ["phys2"] },
  {
    id: "ap",
    title: "برنامه‌سازی پیشرفته (OOP)",
    term: 2,
    credits: 3,
    category: "core",
    prereqs: ["fp"],
    konkurSubjectSlug: "programming-fundamentals",
    konkurBadge: "کنکور ارشد ×۴",
    note: "افتادن در این درس کل مسیر پروژه و ساختمان داده را ۱ ترم عقب می‌اندازد",
  },
  {
    id: "discrete",
    title: "ریاضیات گسسته",
    term: 2,
    credits: 3,
    category: "core",
    prereqs: ["math1"],
    konkurSubjectSlug: "discrete-math",
    konkurBadge: "کنکور ارشد ×۲",
  },
  { id: "gen2", title: "دروس عمومی ترم ۲ (تربیت‌بدنی + معارف)", term: 2, credits: 5, category: "general", prereqs: [] },

  // Term 3 (18 credits)
  { id: "de", title: "معادلات دیفرانسیل", term: 3, credits: 3, category: "base", prereqs: ["math2"] },
  {
    id: "la",
    title: "جبر خطی کاربردی",
    term: 3,
    credits: 3,
    category: "base",
    prereqs: ["math1"],
    konkurSubjectSlug: "linear-algebra",
    konkurBadge: "کنکور ارشد ×۲",
    note: "از سال ۱۴۰۶ جایگزین ریاضی عمومی در کنکور ارشد شده است",
  },
  {
    id: "ds",
    title: "ساختمان داده‌ها",
    term: 3,
    credits: 3,
    category: "core",
    prereqs: ["ap", "discrete"],
    konkurSubjectSlug: "data-structures-algorithms",
    konkurBadge: "کنکور ارشد ×۴",
    note: "مهم‌ترین درس کارشناسی برای الگوریتم، مصاحبهٔ فنی و کنکور ارشد",
  },
  {
    id: "dl",
    title: "مدارهای منطقی",
    term: 3,
    credits: 3,
    category: "core",
    prereqs: ["discrete"],
    konkurSubjectSlug: "digital-logic",
    konkurBadge: "کنکور ارشد ×۴",
    note: "گلوگاه شماره ۲: پیش‌نیاز معماری کامپیوتر و سیستم‌عامل",
  },
  { id: "circuit", title: "مدارهای الکتریکی و الکترونیکی", term: 3, credits: 3, category: "core", prereqs: ["phys2", "de"] },
  {
    id: "eng-tech",
    title: "زبان تخصصی کامپیوتر",
    term: 3,
    credits: 2,
    category: "core",
    prereqs: ["eng-gen"],
    konkurSubjectSlug: "english",
    konkurBadge: "کنکور ارشد ×۱",
  },
  { id: "dl-lab", title: "آزمایشگاه مدارهای منطقی", term: 3, credits: 1, category: "lab", prereqs: [], coreqs: ["dl"] },

  // Term 4 (18 credits)
  {
    id: "stat",
    title: "آمار و احتمالات مهندسی",
    term: 4,
    credits: 3,
    category: "base",
    prereqs: ["math2"],
    konkurSubjectSlug: "statistics",
    konkurBadge: "کنکور ارشد ×۲",
  },
  {
    id: "algo",
    title: "طراحی الگوریتم‌ها",
    term: 4,
    credits: 3,
    category: "core",
    prereqs: ["ds"],
    konkurSubjectSlug: "data-structures-algorithms",
    konkurBadge: "کنکور ارشد ×۴",
  },
  {
    id: "arch",
    title: "معماری کامپیوتر",
    term: 4,
    credits: 3,
    category: "core",
    prereqs: ["dl"],
    konkurSubjectSlug: "computer-architecture",
    konkurBadge: "کنکور ارشد ×۴",
  },
  { id: "arch-lab", title: "آزمایشگاه معماری کامپیوتر", term: 4, credits: 1, category: "lab", prereqs: ["dl-lab"], coreqs: ["arch"] },
  {
    id: "automata",
    title: "نظریه زبان‌ها و ماشین‌ها",
    term: 4,
    credits: 3,
    category: "core",
    prereqs: ["discrete", "ds"],
    konkurSubjectSlug: "automata",
    konkurBadge: "کنکور ارشد ×۴",
  },
  { id: "eng-math", title: "ریاضیات مهندسی / سیگنال و سیستم", term: 4, credits: 3, category: "base", prereqs: ["de"] },
  { id: "gen4", title: "دروس عمومی ترم ۴ (تاریخ / انقلاب)", term: 4, credits: 2, category: "general", prereqs: [] },

  // Term 5 (18 credits)
  {
    id: "os",
    title: "سیستم‌های عامل",
    term: 5,
    credits: 3,
    category: "core",
    prereqs: ["ds", "arch"],
    konkurSubjectSlug: "operating-systems",
    konkurBadge: "کنکور ارشد ×۴",
  },
  { id: "os-lab", title: "آزمایشگاه سیستم‌عامل", term: 5, credits: 1, category: "lab", prereqs: [], coreqs: ["os"] },
  {
    id: "db",
    title: "طراحی پایگاه داده‌ها",
    term: 5,
    credits: 3,
    category: "core",
    prereqs: ["ds"],
    konkurSubjectSlug: "databases",
    konkurBadge: "ارشد IT ×۴",
  },
  {
    id: "net",
    title: "شبکه‌های کامپیوتری",
    term: 5,
    credits: 3,
    category: "core",
    prereqs: ["os"],
    konkurSubjectSlug: "computer-networks",
    konkurBadge: "ارشد IT ×۴",
  },
  {
    id: "se",
    title: "تحلیل و طراحی سیستم‌ها / مهندسی نرم‌افزار",
    term: 5,
    credits: 3,
    category: "core",
    prereqs: ["ap", "ds"],
    konkurSubjectSlug: "software-engineering",
  },
  { id: "micro", title: "ریزپردازنده و زبان اسمبلی", term: 5, credits: 3, category: "core", prereqs: ["arch"] },
  { id: "gen5", title: "دروس عمومی ترم ۵ (دانش خانواده)", term: 5, credits: 2, category: "general", prereqs: [] },

  // Term 6 (18 credits)
  {
    id: "ai",
    title: "هوش مصنوعی و سیستم‌های خبره",
    term: 6,
    credits: 3,
    category: "core",
    prereqs: ["ds", "stat"],
    konkurSubjectSlug: "artificial-intelligence",
    konkurBadge: "کنکور ارشد ×۴",
  },
  { id: "compiler", title: "طراحی کامپایلر / زبان‌های برنامه‌سازی", term: 6, credits: 3, category: "specialty", prereqs: ["automata", "ds"] },
  { id: "sec", title: "اصول امنیت اطلاعات و شبکه", term: 6, credits: 3, category: "specialty", prereqs: ["net"] },
  { id: "net-lab", title: "آزمایشگاه شبکه‌های کامپیوتری", term: 6, credits: 1, category: "lab", prereqs: ["net"] },
  { id: "db-lab", title: "آزمایشگاه پایگاه داده", term: 6, credits: 1, category: "lab", prereqs: ["db"] },
  { id: "micro-lab", title: "آزمایشگاه ریزپردازنده", term: 6, credits: 1, category: "lab", prereqs: ["micro"] },
  { id: "cluster1", title: "درس خوشهٔ تخصصی ۱ (وب / یادگیری ماشین / نهفته)", term: 6, credits: 3, category: "specialty", prereqs: ["algo", "db"] },
  { id: "cluster2", title: "درس خوشهٔ تخصصی ۲ (طراحی شی‌ءگرا / رایانش ابری)", term: 6, credits: 3, category: "specialty", prereqs: ["se", "os"] },

  // Term 7 (18 credits)
  { id: "ml", title: "مبانی یادگیری ماشین و علم داده", term: 7, credits: 3, category: "specialty", prereqs: ["ai", "la", "stat"] },
  { id: "dist", title: "سیستم‌های توزیع‌شده / پردازش موازی", term: 7, credits: 3, category: "specialty", prereqs: ["os", "net"] },
  { id: "cluster3", title: "درس خوشهٔ تخصصی ۳ (امنیت وب / بینایی ماشین / FPGA)", term: 7, credits: 3, category: "specialty", prereqs: ["cluster1"] },
  { id: "cluster4", title: "درس خوشهٔ تخصصی ۴ (مهندسی اینترنت / تست نرم‌افزار)", term: 7, credits: 3, category: "specialty", prereqs: ["cluster2"] },
  { id: "intern", title: "کارآموزی صنعتی (۲۴۰ ساعت)", term: 7, credits: 2, category: "project", prereqs: ["se", "os"] },
  { id: "research", title: "روش پژوهش و ارائهٔ فنی", term: 7, credits: 2, category: "core", prereqs: ["eng-tech"] },
  { id: "gen7", title: "دروس عمومی ترم ۷ (اخلاق حرفه‌ای / وصیت‌نامه)", term: 7, credits: 2, category: "general", prereqs: [] },

  // Term 8 (16 credits) => Total 142 credits
  { id: "bs-proj", title: "پروژهٔ کارشناسی (پایانی)", term: 8, credits: 3, category: "project", prereqs: ["algo", "se", "research"] },
  { id: "cluster5", title: "درس خوشهٔ تخصصی ۵ (مباحث ویژه کامپیوتر ۱)", term: 8, credits: 3, category: "specialty", prereqs: ["ml"] },
  { id: "cluster6", title: "درس خوشهٔ تخصصی ۶ (مباحث ویژه کامپیوتر ۲)", term: 8, credits: 3, category: "specialty", prereqs: ["dist"] },
  { id: "elec1", title: "درس اختیاری ۱ (مدیریت پروژه / کارآفرینی فنی)", term: 8, credits: 3, category: "specialty", prereqs: ["se"] },
  { id: "elec2", title: "درس اختیاری ۲ (بازیابی اطلاعات / گرافیک / IoT)", term: 8, credits: 2, category: "specialty", prereqs: ["algo"] },
  { id: "gen8", title: "دروس عمومی ترم ۸ (تکمیل سقف ۲۲ واحد عمومی)", term: 8, credits: 2, category: "general", prereqs: [] },
];

const CE_SHARIF_COURSES: readonly CurriculumCourse[] = CE_MSRT_1403_COURSES.map((c) => {
  if (c.id === "la") return { ...c, title: "جبر خطی (شریف — پایهٔ هوش و یادگیری ماشین)", term: 2, prereqs: ["math1"] };
  if (c.id === "circuit") return { ...c, title: "مدارهای الکتریکی و طراحی سیستم دیجیتال", term: 3 };
  if (c.id === "cluster1") return { ...c, title: "خوشهٔ دانش ۱ (مبانی یادگیری ماشین / مهندسی وب)" };
  if (c.id === "cluster2") return { ...c, title: "خوشهٔ دانش ۲ (طراحی نرم‌افزار مدرن / رایانش ابری)" };
  if (c.id === "cluster3") return { ...c, title: "خوشهٔ دانش ۳ (پردازش زبان طبیعی / بینایی ماشین / معماری پیشرفته)" };
  if (c.id === "cluster4") return { ...c, title: "خوشهٔ دانش ۴ (امنیت سایبری / رمزنگاری / سیستم‌های توزیع‌شده)" };
  return c;
});

const CE_AUT_UT_COURSES: readonly CurriculumCourse[] = CE_MSRT_1403_COURSES.map((c) => {
  if (c.id === "eng-math") return { ...c, title: "ریاضیات مهندسی (امیرکبیر / تهران)" };
  if (c.id === "cluster1") return { ...c, title: "مسیر تخصصی ۱ (نرم‌افزار / هوش / سخت‌افزار / شبکه)" };
  if (c.id === "cluster2") return { ...c, title: "مسیر تخصصی ۲ (پایگاه داده پیشرفته / سیستم‌های نهفته)" };
  if (c.id === "cluster3") return { ...c, title: "مسیر تخصصی ۳ (هوش محاسباتی / طراحی VLSI / امنیت)" };
  if (c.id === "cluster4") return { ...c, title: "مسیر تخصصی ۴ (معماری نرم‌افزار / اینترنت اشیا)" };
  return c;
});

const CE_AZAD_COURSES: readonly CurriculumCourse[] = CE_MSRT_1403_COURSES.map((c) => {
  if (c.id === "gen1") return { ...c, title: "دروس عمومی آموزشیار ۱ (فارسی + اندیشه ۱ + آشنایی قرآن)" };
  if (c.id === "gen2") return { ...c, title: "دروس عمومی آموزشیار ۲ (تربیت‌بدنی + اندیشه ۲ + دفاع مقدس)" };
  if (c.id === "cluster1") return { ...c, title: "اختیاری تخصصی ۱ (برنامه‌نویسی وب / پایتون کاربردی)" };
  if (c.id === "cluster2") return { ...c, title: "اختیاری تخصصی ۲ (برنامه‌نویسی موبایل / مهندسی اینترنت)" };
  return c;
});

const CS_BS_COURSES: readonly CurriculumCourse[] = [
  // Term 1 (17)
  { id: "cs-calc1", title: "ریاضی عمومی ۱", term: 1, credits: 4, category: "base", prereqs: [] },
  {
    id: "cs-fp",
    title: "مبانی علوم کامپیوتر و برنامه‌سازی",
    term: 1,
    credits: 4,
    category: "core",
    prereqs: [],
    konkurSubjectSlug: "programming-fundamentals",
    konkurBadge: "کنکور ارشد ×۴",
  },
  { id: "cs-phys1", title: "فیزیک پایه ۱", term: 1, credits: 3, category: "base", prereqs: [] },
  {
    id: "cs-eng1",
    title: "زبان انگلیسی عمومی",
    term: 1,
    credits: 3,
    category: "general",
    prereqs: [],
    konkurSubjectSlug: "english",
    konkurBadge: "ارشد علوم کامپیوتر ×۲",
  },
  { id: "cs-gen1", title: "دروس عمومی ترم ۱", term: 1, credits: 3, category: "general", prereqs: [] },

  // Term 2 (18)
  { id: "cs-calc2", title: "ریاضی عمومی ۲", term: 2, credits: 4, category: "base", prereqs: ["cs-calc1"] },
  {
    id: "cs-la1",
    title: "جبر خطی و ماتریس‌ها",
    term: 2,
    credits: 3,
    category: "base",
    prereqs: ["cs-calc1"],
    konkurSubjectSlug: "linear-algebra",
    konkurBadge: "کنکور ۱۲۰۹ ×۳",
  },
  {
    id: "cs-ap",
    title: "برنامه‌سازی پیشرفته",
    term: 2,
    credits: 4,
    category: "core",
    prereqs: ["cs-fp"],
    konkurSubjectSlug: "programming-fundamentals",
    konkurBadge: "کنکور ارشد ×۴",
  },
  {
    id: "cs-disc",
    title: "مبانی ترکیبیات و ساختمان‌های گسسته",
    term: 2,
    credits: 3,
    category: "core",
    prereqs: ["cs-calc1"],
    konkurSubjectSlug: "discrete-math",
    konkurBadge: "کنکور ۱۲۰۹ ×۴",
  },
  { id: "cs-gen2", title: "دروس عمومی ترم ۲", term: 2, credits: 4, category: "general", prereqs: [] },

  // Term 3 (18)
  {
    id: "cs-ds",
    title: "ساختمان داده‌ها و الگوریتم‌ها ۱",
    term: 3,
    credits: 4,
    category: "core",
    prereqs: ["cs-ap", "cs-disc"],
    konkurSubjectSlug: "data-structures-algorithms",
    konkurBadge: "کنکور ۱۲۰۹ ×۴",
  },
  {
    id: "cs-prob",
    title: "مبانی احتمال و آمار ریاضی",
    term: 3,
    credits: 3,
    category: "base",
    prereqs: ["cs-calc2"],
    konkurSubjectSlug: "statistics",
    konkurBadge: "کنکور ارشد ×۲",
  },
  { id: "cs-logic", title: "منطق ریاضی و مبانی ریاضیات", term: 3, credits: 3, category: "base", prereqs: ["cs-disc"] },
  { id: "cs-num", title: "مبانی آنالیز عددی", term: 3, credits: 3, category: "core", prereqs: ["cs-calc2", "cs-la1"] },
  { id: "cs-de", title: "معادلات دیفرانسیل عادی", term: 3, credits: 3, category: "base", prereqs: ["cs-calc2"] },
  { id: "cs-gen3", title: "دروس عمومی ترم ۳", term: 3, credits: 2, category: "general", prereqs: [] },

  // Term 4 (18)
  {
    id: "cs-algo",
    title: "طراحی و تحلیل الگوریتم‌ها",
    term: 4,
    credits: 4,
    category: "core",
    prereqs: ["cs-ds"],
    konkurSubjectSlug: "data-structures-algorithms",
    konkurBadge: "کنکور ۱۲۰۹ ×۴",
  },
  {
    id: "cs-auto",
    title: "نظریهٔ زبان‌ها و ماشین‌ها (محاسبه)",
    term: 4,
    credits: 3,
    category: "core",
    prereqs: ["cs-disc", "cs-logic"],
    konkurSubjectSlug: "automata",
    konkurBadge: "کنکور ۱۲۰۹ ×۴",
  },
  {
    id: "cs-arch",
    title: "اصول سیستم‌های کامپیوتری (مدار و معماری)",
    term: 4,
    credits: 3,
    category: "core",
    prereqs: ["cs-fp"],
    konkurSubjectSlug: "computer-architecture",
  },
  { id: "cs-graph", title: "نظریهٔ گراف و کاربردها", term: 4, credits: 3, category: "specialty", prereqs: ["cs-disc"] },
  { id: "cs-opt", title: "بهینه‌سازی خطی و غیرخطی", term: 4, credits: 3, category: "core", prereqs: ["cs-la1", "cs-calc2"] },
  { id: "cs-gen4", title: "دروس عمومی ترم ۴", term: 4, credits: 2, category: "general", prereqs: [] },

  // Term 5 (17)
  {
    id: "cs-os",
    title: "اصول سیستم‌های عامل",
    term: 5,
    credits: 3,
    category: "core",
    prereqs: ["cs-ds", "cs-arch"],
    konkurSubjectSlug: "operating-systems",
    konkurBadge: "کنکور ارشد ×۴",
  },
  {
    id: "cs-db",
    title: "مبانی پایگاه داده‌ها",
    term: 5,
    credits: 3,
    category: "core",
    prereqs: ["cs-ds"],
    konkurSubjectSlug: "databases",
  },
  {
    id: "cs-ai",
    title: "مبانی هوش مصنوعی",
    term: 5,
    credits: 3,
    category: "core",
    prereqs: ["cs-algo", "cs-prob"],
    konkurSubjectSlug: "artificial-intelligence",
    konkurBadge: "کنکور ارشد ×۴",
  },
  { id: "cs-comp", title: "اصول طراحی کامپایلر", term: 5, credits: 3, category: "core", prereqs: ["cs-auto", "cs-ds"] },
  { id: "cs-eng2", title: "زبان تخصصی علوم کامپیوتر", term: 5, credits: 2, category: "core", prereqs: ["cs-eng1"] },
  { id: "cs-gen5", title: "دروس عمومی ترم ۵", term: 5, credits: 3, category: "general", prereqs: [] },

  // Term 6 (17)
  { id: "cs-ml", title: "یادگیری ماشین و آمار یادگیری", term: 6, credits: 3, category: "specialty", prereqs: ["cs-ai", "cs-la1", "cs-prob"] },
  { id: "cs-complex", title: "نظریهٔ پیچیدگی محاسباتی", term: 6, credits: 3, category: "specialty", prereqs: ["cs-algo", "cs-auto"] },
  {
    id: "cs-net",
    title: "شبکه‌های کامپیوتری",
    term: 6,
    credits: 3,
    category: "core",
    prereqs: ["cs-os"],
    konkurSubjectSlug: "computer-networks",
  },
  {
    id: "cs-se",
    title: "مهندسی نرم‌افزار",
    term: 6,
    credits: 3,
    category: "core",
    prereqs: ["cs-ap", "cs-db"],
    konkurSubjectSlug: "software-engineering",
  },
  { id: "cs-crypto", title: "مبانی رمزنگاری و نظریهٔ کدگذاری", term: 6, credits: 3, category: "specialty", prereqs: ["cs-disc", "cs-prob"] },
  { id: "cs-gen6", title: "دروس عمومی ترم ۶", term: 6, credits: 2, category: "general", prereqs: [] },

  // Term 7 (17)
  { id: "cs-datamine", title: "داده‌کاوی و یادگیری عمیق", term: 7, credits: 3, category: "specialty", prereqs: ["cs-ml"] },
  { id: "cs-rand", title: "الگوریتم‌های تصادفی و تقریبی", term: 7, credits: 3, category: "specialty", prereqs: ["cs-algo", "cs-prob"] },
  { id: "cs-bio", title: "مبانی بیوانفورماتیک / بینایی ماشین", term: 7, credits: 3, category: "specialty", prereqs: ["cs-algo"] },
  { id: "cs-elec1", title: "درس اختیاری تخصصی ۱", term: 7, credits: 3, category: "specialty", prereqs: ["cs-se"] },
  { id: "cs-elec2", title: "درس اختیاری تخصصی ۲", term: 7, credits: 3, category: "specialty", prereqs: ["cs-opt"] },
  { id: "cs-gen7", title: "دروس عمومی ترم ۷", term: 7, credits: 2, category: "general", prereqs: [] },

  // Term 8 (16) => Total 138 credits
  { id: "cs-proj", title: "پروژهٔ کارشناسی علوم کامپیوتر", term: 8, credits: 4, category: "project", prereqs: ["cs-algo", "cs-ml"] },
  { id: "cs-sem", title: "سمینار و پژوهش علوم کامپیوتر", term: 8, credits: 2, category: "project", prereqs: ["cs-eng2"] },
  { id: "cs-elec3", title: "درس اختیاری تخصصی ۳ (مباحث ویژه)", term: 8, credits: 3, category: "specialty", prereqs: ["cs-datamine"] },
  { id: "cs-elec4", title: "درس اختیاری تخصصی ۴ (نظریه بازی‌ها / پردازش زبان)", term: 8, credits: 3, category: "specialty", prereqs: ["cs-complex"] },
  { id: "cs-elec5", title: "کارآموزی / پروژهٔ آزاد صنعتی", term: 8, credits: 2, category: "project", prereqs: ["cs-se"] },
  { id: "cs-gen8", title: "تکمیل واحدهای عمومی", term: 8, credits: 2, category: "general", prereqs: [] },
];

const IT_BS_COURSES: readonly CurriculumCourse[] = [
  // Term 1 (18)
  { id: "it-math1", title: "ریاضی عمومی ۱", term: 1, credits: 3, category: "base", prereqs: [] },
  { id: "it-phys1", title: "فیزیک ۱", term: 1, credits: 3, category: "base", prereqs: [] },
  {
    id: "it-fp",
    title: "مبانی کامپیوتر و برنامه‌سازی",
    term: 1,
    credits: 3,
    category: "core",
    prereqs: [],
    konkurSubjectSlug: "programming-fundamentals",
    konkurBadge: "کنکور IT ×۴",
  },
  {
    id: "it-intro",
    title: "مبانی فناوری اطلاعات (IT)",
    term: 1,
    credits: 3,
    category: "core",
    prereqs: [],
    konkurSubjectSlug: "it-management",
  },
  {
    id: "it-eng1",
    title: "زبان انگلیسی عمومی",
    term: 1,
    credits: 3,
    category: "general",
    prereqs: [],
    konkurSubjectSlug: "english",
    konkurBadge: "کنکور IT ×۱",
  },
  { id: "it-gen1", title: "دروس عمومی ترم ۱", term: 1, credits: 3, category: "general", prereqs: [] },

  // Term 2 (18)
  { id: "it-math2", title: "ریاضی عمومی ۲", term: 2, credits: 3, category: "base", prereqs: ["it-math1"] },
  {
    id: "it-ap",
    title: "برنامه‌سازی پیشرفته",
    term: 2,
    credits: 3,
    category: "core",
    prereqs: ["it-fp"],
    konkurSubjectSlug: "programming-fundamentals",
    konkurBadge: "کنکور IT ×۴",
  },
  {
    id: "it-disc",
    title: "ریاضیات گسسته",
    term: 2,
    credits: 3,
    category: "core",
    prereqs: ["it-math1"],
    konkurSubjectSlug: "discrete-math",
    konkurBadge: "کنکور IT ×۲",
  },
  { id: "it-phys2", title: "فیزیک ۲ و آزمایشگاه", term: 2, credits: 4, category: "base", prereqs: ["it-phys1"] },
  { id: "it-gen2", title: "دروس عمومی ترم ۲", term: 2, credits: 5, category: "general", prereqs: [] },

  // Term 3 (18)
  {
    id: "it-ds",
    title: "ساختمان داده‌ها و الگوریتم‌ها",
    term: 3,
    credits: 3,
    category: "core",
    prereqs: ["it-ap", "it-disc"],
    konkurSubjectSlug: "data-structures-algorithms",
    konkurBadge: "کنکور IT ×۴",
  },
  {
    id: "it-stat",
    title: "آمار و احتمالات مهندسی",
    term: 3,
    credits: 3,
    category: "base",
    prereqs: ["it-math2"],
    konkurSubjectSlug: "statistics",
    konkurBadge: "کنکور IT ×۲",
  },
  {
    id: "it-dl",
    title: "مدار منطقی و معماری سیستم‌های کامپیوتری",
    term: 3,
    credits: 3,
    category: "core",
    prereqs: ["it-disc"],
    konkurSubjectSlug: "digital-logic",
  },
  { id: "it-econ", title: "اقتصاد مهندسی و مبانی مدیریت", term: 3, credits: 3, category: "base", prereqs: ["it-math1"] },
  { id: "it-de", title: "معادلات دیفرانسیل / جبر خطی", term: 3, credits: 3, category: "base", prereqs: ["it-math2"] },
  { id: "it-eng2", title: "زبان تخصصی فناوری اطلاعات", term: 3, credits: 3, category: "core", prereqs: ["it-eng1"] },

  // Term 4 (18)
  {
    id: "it-os",
    title: "سیستم‌های عامل",
    term: 4,
    credits: 3,
    category: "core",
    prereqs: ["it-ds", "it-dl"],
    konkurSubjectSlug: "operating-systems",
    konkurBadge: "کنکور IT ×۴",
  },
  {
    id: "it-db",
    title: "پایگاه داده‌ها و SQL",
    term: 4,
    credits: 3,
    category: "core",
    prereqs: ["it-ds"],
    konkurSubjectSlug: "databases",
    konkurBadge: "کنکور IT ×۴",
  },
  {
    id: "it-se",
    title: "تحلیل و طراحی سیستم‌های اطلاعاتی",
    term: 4,
    credits: 3,
    category: "core",
    prereqs: ["it-ap", "it-intro"],
    konkurSubjectSlug: "software-engineering",
  },
  { id: "it-comm", title: "مبانی مخابرات و انتقال داده", term: 4, credits: 3, category: "core", prereqs: ["it-phys2", "it-de"] },
  { id: "it-db-lab", title: "آزمایشگاه پایگاه داده", term: 4, credits: 1, category: "lab", prereqs: [], coreqs: ["it-db"] },
  { id: "it-os-lab", title: "آزمایشگاه سیستم‌عامل", term: 4, credits: 1, category: "lab", prereqs: [], coreqs: ["it-os"] },
  { id: "it-gen4", title: "دروس عمومی ترم ۴", term: 4, credits: 4, category: "general", prereqs: [] },

  // Term 5 (18)
  {
    id: "it-net",
    title: "شبکه‌های کامپیوتری",
    term: 5,
    credits: 3,
    category: "core",
    prereqs: ["it-os", "it-comm"],
    konkurSubjectSlug: "computer-networks",
    konkurBadge: "کنکور IT ×۴",
  },
  { id: "it-net-lab", title: "آزمایشگاه شبکه‌های کامپیوتری", term: 5, credits: 1, category: "lab", prereqs: [], coreqs: ["it-net"] },
  { id: "it-web", title: "مهندسی اینترنت و برنامه‌نویسی وب", term: 5, credits: 3, category: "core", prereqs: ["it-db", "it-ap"] },
  {
    id: "it-ai",
    title: "هوش مصنوعی و داده‌کاوی",
    term: 5,
    credits: 3,
    category: "core",
    prereqs: ["it-ds", "it-stat"],
    konkurSubjectSlug: "artificial-intelligence",
    konkurBadge: "کنکور IT ×۴",
  },
  {
    id: "it-ecom",
    title: "تجارت الکترونیکی و سیستم‌های کسب‌وکار",
    term: 5,
    credits: 3,
    category: "specialty",
    prereqs: ["it-se", "it-econ"],
    konkurSubjectSlug: "it-management",
  },
  { id: "it-pm", title: "مدیریت پروژه‌های فناوری اطلاعات", term: 5, credits: 3, category: "specialty", prereqs: ["it-se"] },
  { id: "it-gen5", title: "دروس عمومی ترم ۵", term: 5, credits: 2, category: "general", prereqs: [] },

  // Term 6 (17)
  { id: "it-sec", title: "امنیت شبکه و سامانه‌های اطلاعاتی", term: 6, credits: 3, category: "specialty", prereqs: ["it-net"] },
  { id: "it-sec-lab", title: "آزمایشگاه امنیت اطلاعات", term: 6, credits: 1, category: "lab", prereqs: [], coreqs: ["it-sec"] },
  { id: "it-cloud", title: "رایانش ابری و مجازی‌سازی", term: 6, credits: 3, category: "specialty", prereqs: ["it-net", "it-os"] },
  { id: "it-bi", title: "هوش تجاری (BI) و انبار داده", term: 6, credits: 3, category: "specialty", prereqs: ["it-db", "it-stat"] },
  { id: "it-ux", title: "تعامل انسان و کامپیوتر (UI/UX)", term: 6, credits: 3, category: "specialty", prereqs: ["it-web"] },
  { id: "it-law", title: "حقوق و اخلاق فناوری اطلاعات", term: 6, credits: 2, category: "core", prereqs: ["it-intro"] },
  { id: "it-gen6", title: "دروس عمومی ترم ۶", term: 6, credits: 2, category: "general", prereqs: [] },

  // Term 7 (17)
  { id: "it-arch-ent", title: "معماری سازمانی و حاکمیت IT", term: 7, credits: 3, category: "specialty", prereqs: ["it-pm", "it-se"] },
  { id: "it-net-adv", title: "طراحی و مدیریت شبکه‌های پیشرفته", term: 7, credits: 3, category: "specialty", prereqs: ["it-net", "it-sec"] },
  { id: "it-elec1", title: "درس اختیاری ۱ (یادگیری ماشین کاربردی / DevOps)", term: 7, credits: 3, category: "specialty", prereqs: ["it-ai", "it-cloud"] },
  { id: "it-elec2", title: "درس اختیاری ۲ (اینترنت اشیا / اپلیکیشن موبایل)", term: 7, credits: 3, category: "specialty", prereqs: ["it-web"] },
  { id: "it-intern", title: "کارآموزی فناوری اطلاعات (۲۴۰ ساعت)", term: 7, credits: 2, category: "project", prereqs: ["it-net", "it-db"] },
  { id: "it-research", title: "روش پژوهش و نگارش فنی", term: 7, credits: 2, category: "core", prereqs: ["it-eng2"] },
  { id: "it-gen7", title: "دروس عمومی ترم ۷", term: 7, credits: 1, category: "general", prereqs: [] },

  // Term 8 (16) => Total 140 credits
  { id: "it-proj", title: "پروژهٔ کارشناسی فناوری اطلاعات", term: 8, credits: 3, category: "project", prereqs: ["it-se", "it-web", "it-research"] },
  { id: "it-elec3", title: "درس اختیاری ۳ (تحلیل کلان‌داده / مدیریت ریسک)", term: 8, credits: 3, category: "specialty", prereqs: ["it-bi"] },
  { id: "it-elec4", title: "درس اختیاری ۴ (تست نفوذ / امنیت وب)", term: 8, credits: 3, category: "specialty", prereqs: ["it-sec"] },
  { id: "it-elec5", title: "درس اختیاری ۵ (کارآفرینی دیجیتال)", term: 8, credits: 3, category: "specialty", prereqs: ["it-ecom"] },
  { id: "it-elec6", title: "مباحث ویژه فناوری اطلاعات", term: 8, credits: 2, category: "specialty", prereqs: ["it-cloud"] },
  { id: "it-gen8", title: "تکمیل دروس عمومی", term: 8, credits: 2, category: "general", prereqs: [] },
];

export const CS_CURRICULA: readonly CurriculumTrack[] = [
  {
    id: "ce-msrt-1403",
    shortLabel: "مهندسی کامپیوتر ۱۴۰۳ (وزارت علوم)",
    title: "چارت مصوب جدید مهندسی کامپیوتر (سرفصل ۱۴۰۳ وزارت علوم)",
    universityGroup: "دانشگاه‌های دولتی سراسر کشور (سرفصل مصوب شورای برنامه‌ریزی)",
    degreeLabel: "کارشناسی پیوسته · ۱۴۲ واحد",
    officialCredits: 142,
    summary:
      "چارت یکپارچهٔ جدید مهندسی کامپیوتر بدون تفکیک گرایش قدیم، با تقویت جبر خطی، هوش مصنوعی، امنیت و ۶ خوشهٔ تخصصی از ترم ۶ تا ۸.",
    highlights: [
      "حذف گرایش‌بندی صلب کارشناسی و جایگزینی با خوشه‌های تخصصی (نرم‌افزار، هوش، سیستم، شبکه)",
      "ورود رسمی جبر خطی کاربردی در کنار مبانی و پیشرفته (همسو با تغییرات کنکور ارشد ۱۴۰۶)",
      "دو زنجیرهٔ کلیدی پیش‌نیاز: (مبانی ← پیشرفته ← ساختمان داده ← الگوریتم) و (مدار منطقی ← معماری ← سیستم‌عامل)",
    ],
    courses: CE_MSRT_1403_COURSES,
  },
  {
    id: "ce-sharif",
    shortLabel: "مهندسی کامپیوتر (صنعتی شریف)",
    title: "چارت مهندسی کامپیوتر با الگوی خوشه‌های دانش (دانشگاه صنعتی شریف)",
    universityGroup: "دانشگاه صنعتی شریف و دانشگاه‌های هم‌طراز پژوهشی",
    degreeLabel: "کارشناسی پیوسته · ۱۴۲ واحد",
    officialCredits: 142,
    summary:
      "ساختار خوشه‌محور با ارائهٔ زودهنگام جبر خطی (ترم ۲) و تمرکز قوی بر یادگیری ماشین، سیستم‌های توزیع‌شده، امنیت و پروژه‌های عملی سنگین.",
    highlights: [
      "ارائهٔ جبر خطی در ترم ۲ برای ورود سریع‌تر به هوش مصنوعی و یادگیری ماشین",
      "انعطاف‌پذیری بالا در انتخاب دروس خوشه‌های دانش (هوش، نرم‌افزار، سیستم، معماری و امنیت)",
      "هم‌پوشانی مستقیم هستهٔ ترم ۳ تا ۶ با دروس ضریب ۴ کنکور ارشد کامپیوتر ۱۲۷۷",
    ],
    courses: CE_SHARIF_COURSES,
  },
  {
    id: "ce-aut",
    shortLabel: "مهندسی کامپیوتر (تهران و امیرکبیر)",
    title: "چارت مهندسی کامپیوتر با الگوی ۴ مسیر تخصصی (تهران و امیرکبیر)",
    universityGroup: "دانشگاه تهران، صنعتی امیرکبیر، علم و صنعت و شهید بهشتی",
    degreeLabel: "کارشناسی پیوسته · ۱۴۲ واحد",
    officialCredits: 142,
    summary:
      "چارت استاندارد با پایهٔ قوی ریاضی و سخت‌افزار در ترم ۱ تا ۴ و انتخاب یکی از ۴ مسیر تخصصی (نرم‌افزار، هوش مصنوعی، معماری/نهفته، شبکه/امنیت) در سال‌های آخر.",
    highlights: [
      "تعادل دقیق بین آزمایشگاه‌های سخت‌افزاری (مدار، معماری، ریزپردازنده) و دروس نرم‌افزاری",
      "حضور منظم درس‌های ریاضیات مهندسی و سیگنال در کنار هستهٔ الگوریتم و سیستم‌عامل",
      "تناسب مستقیم با معیارهای استعداد درخشان (گذراندن ۳/۴ واحدها تا پایان ترم ۶)",
    ],
    courses: CE_AUT_UT_COURSES,
  },
  {
    id: "ce-azad",
    shortLabel: "مهندسی کامپیوتر (دانشگاه آزاد)",
    title: "چارت مهندسی کامپیوتر دانشگاه آزاد اسلامی (سرفصل جدید آموزشیار)",
    universityGroup: "واحدهای علوم و تحقیقات، تهران مرکز، تهران شمال، قزوین و سراسر کشور",
    degreeLabel: "کارشناسی پیوسته · ۱۴۲ واحد",
    officialCredits: 142,
    summary:
      "چارت منطبق با سامانهٔ آموزشیار شامل دروس عمومی تکمیلی دانشگاه آزاد و اختیاری‌های بازارکارمحور (وب، پایتون، موبایل و امنیت).",
    highlights: [
      "توجه دقیق به رعایت پیش‌نیازها در انتخاب واحد آموزشیار برای جلوگیری از حذف سیستمی درس",
      "هماهنگی دروس پایه و اصلی با سرفصل سراسری برای شرکت در کنکور ارشد دولتی ۱۲۷۷",
      "قابلیت برنامه‌ریزی دقیق برای فارغ‌التحصیلی ۸ ترمه بدون برخورد با سقف سنوات",
    ],
    courses: CE_AZAD_COURSES,
  },
  {
    id: "cs-bs",
    shortLabel: "علوم کامپیوتر (CS)",
    title: "چارت درسی کارشناسی علوم کامپیوتر (Computer Science)",
    universityGroup: "دانشکده‌های علوم ریاضی و کامپیوتر (شریف، تهران، امیرکبیر، بهشتی، سراسری)",
    degreeLabel: "کارشناسی پیوسته · ۱۳۸ واحد",
    officialCredits: 138,
    summary:
      "متمرکز بر مبانی ریاضی، الگوریتم‌های پیشرفته، نظریهٔ محاسبه، بهینه‌سازی، یادگیری ماشین و داده‌کاوی؛ بدون دروس سنگین مدار الکتریکی و ریزپردازنده.",
    highlights: [
      "عمق ریاضی بالاتر: منطق ریاضی، آنالیز عددی، نظریهٔ گراف، بهینه‌سازی و پیچیدگی محاسباتی",
      "حذف آزمایشگاه‌های فیزیک/الکترونیک سنگین و تمرکز بیشتر بر الگوریتم و تئوری هوش مصنوعی",
      "پوشش کامل دروس کنکور ارشد علوم کامپیوتر (کد ۱۲۰۹) و هم‌پوشانی ۸۵٪ با کد ۱۲۷۷",
    ],
    courses: CS_BS_COURSES,
  },
  {
    id: "it-bs",
    shortLabel: "فناوری اطلاعات (IT)",
    title: "چارت درسی کارشناسی مهندسی فناوری اطلاعات (IT)",
    universityGroup: "دانشگاه‌های دولتی، آزاد و غیرانتفاعی سراسر کشور",
    degreeLabel: "کارشناسی پیوسته · ۱۴۰ واحد",
    officialCredits: 140,
    summary:
      "ترکیب مهندسی نرم‌افزار، شبکه‌های کامپیوتری، پایگاه داده، امنیت، رایانش ابری و مدیریت کسب‌وکار دیجیتال (BI، تجارت الکترونیکی و حاکمیت IT).",
    highlights: [
      "حذف مدارهای الکتریکی/ریزپردازنده سنگین و تقویت شبکه، امنیت، پایگاه داده و مهندسی وب",
      "شامل دروس مدیریتی و کسب‌وکاری مانند اقتصاد مهندسی، مدیریت پروژه و هوش تجاری",
      "پوشش مستقیم دروس ضریب ۴ کنکور ارشد فناوری اطلاعات (کد ۱۲۷۶)",
    ],
    courses: IT_BS_COURSES,
  },
];
