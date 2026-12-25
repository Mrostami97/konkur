import type { GlyphName } from "../components/SubjectIcon";

/**
 * Every public destination, grouped the way a candidate looks for it.
 *
 * The header's mega menu, the mobile drawer and the footer all read this one
 * list, so a page is either reachable from all three or from none -- the
 * previous nine flat links left the results, free videos, tools and
 * instructors reachable only by typing the address.
 */
export interface NavLink {
  href: string;
  label: string;
  hint?: string;
  glyph?: GlyphName;
  months?: 3 | 6 | 12;
}

export interface NavColumn {
  title: string;
  links: NavLink[];
}

export interface NavMenu {
  id: "learn" | "guides" | "tools";
  label: string;
  /** Where the top-level item itself leads; also its "see all" link. */
  href: string;
  allLabel: string;
  columns: NavColumn[];
}

export const LEARN_MENU: NavMenu = {
  id: "learn",
  label: "دوره‌ها",
  href: "/courses",
  allLabel: "همهٔ دوره‌ها",
  columns: [
    {
      title: "یادگیری",
      links: [
        { href: "/products", label: "همهٔ محصولات", hint: "جزوهٔ سیستم عامل، دوره‌های ویدیویی و بانک تست", glyph: "spark" },
        { href: "/courses", label: "دوره‌های کامل", hint: "کلاس درس‌به‌درس تا تست کنکور", glyph: "play" },
        { href: "/lesson-notes", label: "درس‌نامه‌ها", hint: "مبحث‌به‌مبحث، همراه با تست و پاسخ", glyph: "book" },
        { href: "/free-videos", label: "ویدیوهای رایگان", hint: "جلسه‌های نمونه پیش از خرید", glyph: "play" },
        { href: "/resources", label: "منابع مطالعه", hint: "جزوه، کتاب و منبع بازبینی‌شده", glyph: "doc" },
      ],
    },
    {
      title: "با مدرس",
      links: [
        { href: "/instructors", label: "مدرسان", hint: "سوابق، دوره‌ها و مشاوره", glyph: "building" },
        { href: "/consultations", label: "مشاوره و رفع اشکال", hint: "تک‌جلسه‌ای یا سالانه تا روز کنکور", glyph: "chat" },
      ],
    },
    {
      title: "تمرین",
      links: [
        { href: "/daily", label: "تست امروز", hint: "تمرین روزانهٔ رایگان بدون ثبت‌نام", glyph: "bolt" },
        { href: "/english-vocab", label: "واژگان و فلش‌کارت زبان", hint: "۱۲۰ لغت پرتکرار با مرور فاصله‌دار", glyph: "book" },
        { href: "/questions/subjects", label: "بانک تست", hint: "تست‌های کنکور به تفکیک درس و فصل", glyph: "list" },
        { href: "/topics", label: "مباحث پرتکرار هر درس", hint: "۱۳۷ مبحث کنکور با آمار تست و تمرین", glyph: "hub" },
        { href: "/exams", label: "آزمون‌ها", hint: "آزمون زمان‌دار با کارنامه", glyph: "target" },
      ],
    },
  ],
};

export const GUIDES_MENU: NavMenu = {
  id: "guides",
  label: "راهنمای ۱۴۰۶",
  href: "/guides",
  allLabel: "همهٔ راهنماها",
  columns: [
    {
      title: "رشتهٔ من",
      links: [
        { href: "/guides/master-computer-engineering-1406", label: "راهنمای مجموعهٔ ۱۲۷۷ (مهندسی کامپیوتر)", hint: "دروس، ضرایب و منابع ۱۲۷۷", glyph: "chip" },
        { href: "/guides/master-information-technology-1406", label: "فناوری اطلاعات (IT)", hint: "مجموعهٔ ۱۲۷۶", glyph: "hub" },
        { href: "/guides/master-computer-science-1406", label: "علوم کامپیوتر", hint: "مجموعهٔ ۱۲۰۹", glyph: "matrix" },
        { href: "/phd", label: "کنکور دکتری ۱۴۰۶", hint: "ضرایب ۲۳۵۴، ۲۳۵۸ و ۲۲۴۷، محاسبه‌گر و ۱۷۷ دفترچه", glyph: "doc" },
        { href: "/guides/registration-calendar-1406", label: "تقویم ثبت‌نام و آزمون", hint: "تاریخ‌های رسمی سنجش", glyph: "calendar" },
      ],
    },
    {
      title: "برنامه‌ریزی",
      links: [
        { href: "/articles/study-plan-from-zero", label: "شروع از صفر", glyph: "compass" },
        { href: "/guides/twelve-month-study-plan", label: "برنامهٔ دوازده‌ماهه", glyph: "calendar", months: 12 },
        { href: "/guides/six-month-study-plan", label: "برنامهٔ شش‌ماهه", glyph: "calendar", months: 6 },
        { href: "/guides/three-month-study-plan", label: "برنامهٔ سه‌ماهه", glyph: "calendar", months: 3 },
        { href: "/guides/working-candidate-study-plan", label: "داوطلب شاغل", glyph: "pace" },
      ],
    },
    {
      title: "رسمی و تحلیلی",
      links: [
        { href: "/guides/master-computer-engineering-subjects-1406", label: "دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶", glyph: "list" },
        { href: "/articles/master-computer-references-1406", label: "منابع کنکور ارشد کامپیوتر ۱۴۰۶", glyph: "book" },
        { href: "/guides/master-exam-changes-1406", label: "تغییرات کنکور ارشد کامپیوتر ۱۴۰۶", glyph: "doc" },
        { href: "/budget", label: "بودجه‌بندی کنکور ارشد کامپیوتر", glyph: "curve" },
        { href: "/guides/booklets-and-answer-keys", label: "دفترچه و کلید آزمون", glyph: "list" },
        { href: "/articles/exam-1405-analysis", label: "تحلیل کنکور ارشد ۱۴۰۵", glyph: "target" },
        { href: "/guides/master-computer-faq-1406", label: "سؤالات متداول ۱۴۰۶", glyph: "chat" },
      ],
    },
  ],
};

export const TOOLS_MENU: NavMenu = {
  id: "tools",
  label: "ابزارها",
  href: "/admissions",
  allLabel: "مسیر انتخاب رشته",
  columns: [
    {
      title: "رتبه و انتخاب رشته",
      links: [
        { href: "/rank-calculator/master-computer-engineering", label: "تخمین رتبه", hint: "با ضرایب جدید ارشد ۱۴۰۶", glyph: "target" },
        { href: "/percent-calculator", label: "محاسبهٔ درصد و زمان‌بندی", hint: "نمرهٔ منفی، هدف تست خالص و زمان جلسه", glyph: "pace" },
        { href: "/gpa-calculator", label: "محاسبهٔ اثر معدل و تراز", hint: "جبران معدل پایین و مقایسهٔ دو کارنامه", glyph: "curve" },
        { href: "/selection-simulator", label: "شبیه‌ساز انتخاب رشته ۱۴۰۶", hint: "با رتبه‌ات کجا مطمئن و منطقی است؟", glyph: "compass" },
        { href: "/report-cards", label: "کارنامه‌های قبولی", hint: "درصد، تراز و رتبهٔ پذیرفته‌شدگان", glyph: "trophy" },
        { href: "/admissions", label: "انتخاب رشته", hint: "از رتبه تا فهرست نهایی", glyph: "compass" },
        { href: "/choices", label: "فهرست انتخاب‌های من", hint: "بچین، مرتب کن، ذخیره کن", glyph: "list" },
      ],
    },
    {
      title: "برنامه و اطلاعات",
      links: [
        { href: "/study-planner", label: "برنامه‌ریز مطالعه ۱۴۰۶", hint: "روزشمار و تقسیم ساعت هفتگی رایگان", glyph: "calendar" },
        { href: "/subject-planner", label: "استراتژی حذف درس ۱۴۰۶", hint: "ترکیب درصد ۱۱ درس و سقف نمره ۱-۲-۴", glyph: "target" },
        { href: "/poster-1406", label: "پوستر چاپی نقشهٔ ۱۴۰۶", hint: "جدول ۱-۲-۴ و رتبهٔ ۵ دانشگاه در یک صفحه A4", glyph: "doc" },
        { href: "/programs", label: "ظرفیت و گرایش‌ها", hint: "کدام دانشگاه چه گرایشی دارد", glyph: "building" },
        { href: "/universities", label: "راهنمای دانشگاه‌های ارشد", hint: "مقایسهٔ شریف، تهران، دولتی، آزاد و پردیس", glyph: "building" },
        { href: "/today", label: "برنامهٔ امروز من", hint: "کار امروزت را بدان", glyph: "calendar" },
        { href: "/evidence", label: "مستندات تدریس", hint: "نتایج واقعی همراه با سند", glyph: "shield" },
      ],
    },
    {
      title: "دانشجویان کامپیوتر",
      links: [
        { href: "/students", label: "مرجع دانشجویان کامپیوتر", hint: "هاب کامل ترم ۱ تا ارشد، اپلای و سربازی", glyph: "spark" },
        { href: "/curriculum", label: "چارت درسی و گراف پیش‌نیاز", hint: "۶ چارت (۱۴۰۳، شریف، تهران، آزاد، CS و IT)", glyph: "list" },
        { href: "/cs-tools", label: "جعبه ابزار مهندسی کامپیوتر", hint: "تبدیل مبنا، IEEE-754، Subnet، کارنو و Big-O", glyph: "chip" },
        { href: "/term-gpa", label: "محاسبه‌گر معدل ترم و مشروطی", hint: "گلستان/آموزشیار، ۲۴ واحد و حذف اضطراری", glyph: "curve" },
        { href: "/brilliant-talents", label: "ارزیاب شانس استعداد درخشان", hint: "پذیرش بدون کنکور ارشد (۲۰٪ برتر و همترازی)", glyph: "trophy" },
        { href: "/gpa-convert", label: "تبدیل معدل به GPA 4.0 و آلمان", hint: "روش درس‌به‌درس WES و فرمول باواریایی", glyph: "compass" },
        { href: "/apply", label: "بانک آمار واقعی اپلای کامپیوتر", hint: "۱٬۱۳۶ تصمیم، ۱۷۲ پروفایل ناشناس و ۵۰ دانشگاه", glyph: "compass" },
      ],
    },
  ],
};

export const MEGA_MENUS: NavMenu[] = [LEARN_MENU, GUIDES_MENU, TOOLS_MENU];

/** Subject families, in the order the header lists them. */
export const SUBJECT_FAMILIES: { tone: "violet" | "teal" | "blue" | "rose" | "amber"; title: string }[] = [
  { tone: "teal", title: "هستهٔ کامپیوتر" },
  { tone: "blue", title: "سخت‌افزار و سیستم" },
  { tone: "violet", title: "ریاضیات" },
  { tone: "rose", title: "فناوری اطلاعات و نرم‌افزار" },
  { tone: "amber", title: "زبان" },
];

export const TELEGRAM_URL = "https://t.me/kunkurcomputer";


/** Search both the spelling people type and the site's editorial spelling. */
export function foldSearch(value: string) {
  return value
    .normalize("NFKC")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[ۀة]/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/[إأٱآ]/g, "ا")
    .replace(/[۰-۹٠-٩]/g, (digit) => String(digit.charCodeAt(0) & 15))
    .replace(/[\u0640\u064B-\u065F\u0670\u06D6-\u06ED\u200E\u200F]/g, "")
    .replace(/[\s\u200B-\u200D\u2060،()–-]+/g, " ")
    .trim()
    .toLowerCase();
}

/** Exact titles first, then phrases, then all words in the title or supporting text. */
export function scoreSearch(title: string, body: string, query: string): number {
  const needle = foldSearch(query);
  if (!needle) return 0;
  const key = foldSearch(title);
  const joined = key.replaceAll(" ", "");
  const phrase = needle.replaceAll(" ", "");
  if (joined === phrase) return 1200;
  if (joined.startsWith(phrase)) return 800;
  if (joined.includes(phrase)) return 500;
  const text = foldSearch(body).replaceAll(" ", "");
  let score = text.includes(phrase) ? 120 : 0;
  for (const token of new Set(needle.split(" "))) {
    if (joined.includes(token)) score += 90;
    else if (text.includes(token)) score += 20;
    else return 0;
  }
  return Math.min(score, 490);
}

// Keep search and navigation in sync. Only add aliases a student might type
// which are missing from the public label and hint.
const aliases: Record<string, string> = {
  "/rank-calculator/master-computer-engineering": "محاسبه درصد میانگین رتبه کنکور مهندسی کامپیوتر ماشین حساب",
  "/daily": "سوال سؤال تست روزانه",
  "/questions/subjects": "بانک سؤال سوالات کنکور پاسخ تشریحی",
  "/guides/master-computer-engineering-1406": "مهندسی کامپیوتر ۱۴۰۶",
  "/free-videos": "ویدئو فیلم آموزشی رایگان",
  "/lesson-notes": "درسنامه آموزش فصل",
  "/guides/master-information-technology-1406": "ارشد ۱۴۰۶",
  "/guides/master-computer-science-1406": "ارشد ۱۴۰۶",
  "/exams": "شبیه ساز کنکور",
  "/programs": "ظرفیت پذیرش دانشگاه",
  "/report-cards": "نمونه کارنامه ارشد",
  "/english-vocab": "لغت واژگان زبان انگلیسی فلش کارت لایتنر کلوزتست",
  "/selection-simulator": "انتخاب رشته شبیه ساز احتمال قبولی دانشگاه شریف تهران امیرکبیر خوشبینانه منطقی مطمئن",
  "/subject-planner": "حذف درس استراتژی ترکیب درصد بازده کدام درس را حذف کنیم سقف رتبه ۱۴۰۶",
  "/phd": "دکتری دکترا phd 2354 2358 2247 مصاحبه رزومه ۱۶ بهمن",
  "/students": "دانشجویان کامپیوتر کارشناسی ترم یک انتخاب واحد قوانین آموزشی هاب دانشجویی",
  "/curriculum": "چارت درسی مهندسی کامپیوتر علوم کامپیوتر فناوری اطلاعات گراف پیش نیاز انتخاب واحد شریف امیرکبیر آزاد ۱۴۰۳",
  "/term-gpa": "محاسبه معدل ترم معدل کل مشروطی ۲۴ واحد حذف اضطراری گلستان آموزشیار",
  "/gpa-convert": "تبدیل معدل ۲۰ به 4 gpa wes آلمان باواریایی اپلای ریزنمرات",
  "/cs-tools": "تبدیل مبنا دودویی هگز مکمل دو ieee 754 ممیز شناور سابنت شبکه subnetting cidr جدول کارنو kmap پیچیدگی big o",
  "/brilliant-talents": "استعداد درخشان بدون کنکور ارشد کامپیوتر ۲۰ درصد برتر همترازی معدل شریف تهران امیرکبیر فراخوان",
  "/apply": "اپلای کامپیوتر آمار واقعی پذیرش فاند دانشگاه رایگان fee waiver cold email sop cv شریف بهشتی تافل آیلتس",
  "/topics": "مباحث پرتکرار کنکور ارشد کامپیوتر تست مبحثی فصل به فصل بودجه بندی مبحثی ۱۳۷ مبحث",
  "/guides/master-computer-engineering-subjects-1406": "سرفصل ۱۱ درس یک دو چهار ۱-۲-۴ مجموعه ۱۲۷۷",
  "/articles/master-computer-references-1406": "کتاب مرجع جزوه پوران مدرسان بهترین منبع مطالعه ارشد",
};

export const searchDestinations = [
  ...MEGA_MENUS.flatMap((menu) =>
    menu.columns.flatMap((column) => column.links.map(({ href, label, hint }) => ({
      href,
      title: label,
      kind: menu.id === "guides" ? "راهنما" : menu.id === "tools" ? "ابزار" : column.title,
      keywords: [hint, aliases[href]].filter(Boolean).join(" "),
    }))),
  ),
  { href: "/questions?sample=1", title: "نمونه تست رایگان", kind: "تمرین", keywords: "سوالات سؤال کنکور با پاسخ تشریحی" },
  { href: "/subjects", title: "نقشهٔ درس‌ها", kind: "یادگیری", keywords: "پیش نیاز ضرایب دروس" },
  { href: "/results", title: "نتایج شاگردان", kind: "نتایج", keywords: "رتبه قبولی کلاس ها" },
];


const shortcuts = [
  { title: "درس‌نامه‌ها", kind: "مطالعه", href: "/lesson-notes", keywords: "آموزش" },
  { title: "ویدیوهای رایگان", kind: "تماشا", href: "/free-videos", keywords: "فیلم" },
  { title: "شروع از صفر", kind: "راهنما", href: "/articles/study-plan-from-zero", keywords: "برنامه" },
  { title: "نوشته‌های ذخیره‌شده", kind: "کتابخانه", href: "/articles#reading-list", keywords: "نشان شده ها ذخیره شده های من" },
];

export function menuMatches(subjects: { title: string; slug: string }[], query: string) {
  const needle = foldSearch(query);
  if (!needle) return shortcuts;
  const links = [
    ...subjects.map(({ title, slug }) => ({ title, href: `/subjects/${slug}`, keywords: "درس سرفصل", kind: "درس" })),
    ...searchDestinations,
    ...shortcuts,
    { title: "مقاله‌ها", kind: "کتابخانه", href: "/articles", keywords: "مقالات" },
    { title: "نتایج شاگردان", kind: "نتایج", href: "/results", keywords: "قبولی ها" },
  ];
  const ranked = links
    .map((item) => ({ item, score: scoreSearch(item.title, item.keywords, needle) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  return ranked.filter(({ item }) => {
    if (seen.has(item.href)) return false;
    seen.add(item.href);
    return true;
  }).slice(0, 6).map(({ item }) => item);
}
