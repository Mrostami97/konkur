// Two articles on top of the topic budget (docs/roadmap/TOPIC_BUDGET_PLAN.md,
// ideas 2 and 3): the most-tested topics of every subject in one place, and the
// shortest list of topics that holds most of a subject's recent questions.
// Every number is computed from analysis/topic_stats.json by lib/topic-budget.mjs.
import { META, PRACTICE_LINKS } from "./budget.mjs";
import { TOPIC_SUBJECTS, fa, shortlist, topTopics, topicBudget } from "./topic-budget.mjs";

const text = (t) => ({ type: "text", text: t });
const h2 = (t) => ({ type: "heading", level: 2, text: t });
const h3 = (t) => ({ type: "heading", level: 3, text: t });
const andList = (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join("، ")} و ${items[items.length - 1]}`);
const percent = (part, whole) => (whole ? Math.round((100 * part) / whole) : 0);

/** Lesson notes and worked-test articles already on the site, per subject. */
const READING = {
  "data-structures-algorithms": [
    ["درس‌نامهٔ روابط بازگشتی و قضیهٔ اصلی", "recurrences-master-theorem"],
    ["۷ تست روابط بازگشتی با حل", "recurrence-relations-konkur-tests"],
    ["۷ تست مرتب‌سازی با حل", "sorting-konkur-tests"],
    ["۷ تست درهم‌سازی با حل", "hashing-konkur-tests"],
    ["درس‌نامهٔ حریصانه و کد هافمن", "huffman-code-greedy"],
    ["درس‌نامهٔ NP-کامل و کاهش‌ها", "np-complete-reductions"],
  ],
  "discrete-math": [
    ["۷ تست شمارش و ترکیبیات گسسته با حل", "combinatorics-konkur-tests"],
  ],
  "artificial-intelligence": [
    ["۷ تست جست‌وجو و A* هوش مصنوعی با حل", "informed-search-konkur-tests"],
  ],
  automata: [
    ["درس‌نامهٔ زبان‌های منظم، DFA و NFA", "regular-languages-dfa-nfa"],
    ["تست‌های زبان منظم با حل", "regular-languages-konkur-tests"],
    ["درس‌نامهٔ گرامر مستقل از متن و PDA", "context-free-grammars-pda"],
    ["درس‌نامهٔ ماشین تورینگ و تصمیم‌پذیری", "turing-machines-decidability"],
  ],
  "operating-systems": [
    ["درس‌نامهٔ زمان‌بندی پردازنده", "cpu-scheduling"],
    ["تست‌های زمان‌بندی پردازنده با حل", "cpu-scheduling-konkur-tests"],
    ["درس‌نامهٔ بن‌بست و الگوریتم بانکدار", "deadlock-bankers-algorithm"],
    ["تست‌های بن‌بست با حل", "deadlock-konkur-tests"],
  ],
};

const SETS_OF = {
  "data-structures-algorithms": "هر دو مجموعهٔ ۱۲۷۷ و ۱۲۷۶",
  automata: "مجموعهٔ ۱۲۷۷",
  "discrete-math": "هر دو مجموعهٔ ۱۲۷۷ و ۱۲۷۶",
  "computer-architecture": "دفترچه‌های ۱۲۷۷ و ۱۲۷۶ سال‌های قبل (در ۱۴۰۶ فقط در ۱۲۷۷)",
  "digital-logic": "مجموعهٔ ۱۲۷۷",
  "operating-systems": "هر دو مجموعهٔ ۱۲۷۷ و ۱۲۷۶",
  "artificial-intelligence": "هر دو مجموعهٔ ۱۲۷۷ و ۱۲۷۶",
};

const budgets = () => Object.keys(TOPIC_SUBJECTS).map((code) => topicBudget(code));
const subjectLinks = (b) => [
  { label: `بودجه‌بندی کامل ${b.name}، مبحث‌به‌مبحث`, href: `/articles/${b.code}-questions-per-year` },
  { label: `بانک فصل‌به‌فصل ${b.name}`, href: `/questions/subjects/${b.code}` },
  ...(READING[b.code] ?? []).map(([label, slug]) => ({ label, href: `/articles/${slug}` })),
];

// ------------------------------------------------------------ most tested

export function mostTestedTopicsArticle() {
  const slug = "most-tested-topics-master-computer";
  const all = budgets();
  const filed = all.reduce((a, b) => a + b.filed, 0);
  const booklet = all.reduce((a, b) => a + b.booklet, 0);
  const leaders = all.map((b) => ({ b, top: topTopics(b, 1, "recent")[0] }));

  const blocks = [];
  blocks.push(text(`«از هر درس کدام مبحث‌ها مهم‌ترند؟» را معمولاً با تجربه جواب می‌دهند. این‌جا شمرده‌ایم. ${fa(filed)} تست از ${fa(all.length)} درس تخصصی و ریاضی کنکور ارشد مهندسی کامپیوتر و IT را، از دفترچه‌های ۱۳۸۶ تا ۱۴۰۵، با تصویر دفترچه مقابله کرده‌ایم و هر کدام را زیر مبحثش در سرفصل ۱۴۰۶ گذاشته‌ایم. این صفحه برای هر درس می‌گوید کدام مبحث‌ها بیشترین تست را داشته‌اند و در پنج سال اخیر چه چیزی عوض شده است.`));
  blocks.push(text(`این ${fa(filed)} تست، ${fa(percent(filed, booklet))}٪ از ${fa(booklet)} تستی است که این هفت درس در دفترچه‌های همین سال‌ها داشته‌اند؛ باقی هنوز مبحث‌بندی نشده‌اند و در شمارش نیستند. برای هر مبحث دو عدد می‌بینی: همهٔ سال‌ها، و پنج سال اخیر (۱۴۰۱ تا ۱۴۰۵).`));

  blocks.push(h2("پرتکرارترین مبحث هر درس در یک نگاه"));
  blocks.push({
    type: "table",
    headers: ["درس", "پرتکرارترین مبحث پنج سال اخیر", "تست در ۱۴۰۱ تا ۱۴۰۵", "سهم از تست‌های درس"],
    rows: leaders.map(({ b, top }) => [b.name, top.title, fa(top.recent), `${fa(percent(top.recent, b.filedRecent))}٪`]),
  });
  blocks.push(text("سهم یعنی چند درصد تست‌های مبحث‌بندی‌شدهٔ همان درس در پنج سال اخیر از این مبحث بوده است. تستی که دو مبحث را با هم می‌سنجد در هر دو شمرده شده است."));

  for (const b of all) {
    const top = topTopics(b, 6, "total");
    const recentTop = topTopics(b, 3, "recent");
    blocks.push(h2(`${b.name}: پرتکرارترین مبحث‌ها`));
    blocks.push(text(`${fa(b.filed)} تست مبحث‌بندی‌شده از ${fa(b.booklet)} تست این درس در ${SETS_OF[b.code]}؛ ${fa(b.filedRecent)} تای آن‌ها مال ۱۴۰۱ تا ۱۴۰۵ است.`));
    blocks.push({
      type: "table",
      headers: ["مبحث", "فصل", "همهٔ سال‌ها", "۱۴۰۱ تا ۱۴۰۵"],
      rows: top.map((t) => [t.title, t.chapter, fa(t.total), fa(t.recent)]),
    });
    blocks.push(text(`در پنج سال اخیر ${andList(recentTop.map((t) => `«${t.title}» (${fa(t.recent)} تست)`))} جلوتر بوده‌اند. جدول همهٔ مبحث‌های این درس و سهم هر فصل در صفحهٔ بودجه‌بندی خودش است.`));
    blocks.push({ type: "link_group", items: subjectLinks(b) });
  }

  blocks.push(h2("درس‌هایی که این‌جا نیستند"));
  blocks.push(text("آمار و احتمال، شبکه و پایگاه داده هنوز به‌اندازهٔ کافی مبحث‌بندی نشده‌اند و عددی که از تعداد کم بیرون بیاید گمراه می‌کند؛ برای همین فعلاً فقط تعداد تست هر سالشان را داریم. جبر خطی و مبانی کامپیوتر و برنامه‌سازی در ۱۴۰۶ تازه به این دو مجموعه آمده‌اند و در دفترچه‌های قبلی ۱۲۷۷ و ۱۲۷۶ سابقه‌ای ندارند؛ تست‌های آن‌ها را از دفترچه‌های علوم کامپیوتر در بانک فصل‌به‌فصل گذاشته‌ایم."));
  blocks.push({
    type: "link_group",
    items: [
      { label: "آمار و احتمال: تعداد تست هر سال", href: "/articles/statistics-questions-per-year" },
      { label: "شبکه‌های کامپیوتری: تعداد تست هر سال", href: "/articles/computer-networks-questions-per-year" },
      { label: "پایگاه داده: تعداد تست هر سال", href: "/articles/databases-questions-per-year" },
      { label: "بانک فصل‌به‌فصل مبانی کامپیوتر و برنامه‌سازی", href: "/questions/subjects/programming-fundamentals" },
      { label: "بانک فصل‌به‌فصل جبر خطی", href: "/questions/subjects/linear-algebra" },
    ],
  });

  blocks.push(h2("با این فهرست چه کنیم؟"));
  blocks.push(text([
    "• اگر تازه شروع کرده‌ای، ترتیب خواندن فصل‌ها را از روی کتاب بچین، نه از روی این جدول؛ مبحث پرتکرار بدون پیش‌نیازش فهمیده نمی‌شود.",
    "• وقتی یک درس را یک دور خوانده‌ای، تست‌زنی را از مبحث‌های بالای جدول همان درس شروع کن. بانک فصل‌به‌فصل تست‌های هر فصل را جدا می‌دهد.",
    "• ستون پنج سال اخیر را با ستون همهٔ سال‌ها مقایسه کن. مبحثی که در گذشته پرتست بوده و حالا کم شده، هنوز در سرفصل است ولی اولویت اولت نیست.",
    "• این شمارش سابقه است، نه پیش‌بینی. طراح می‌تواند از مبحثی که چند سال نیامده سؤال بدهد؛ هیچ مبحث سرفصل را کامل کنار نگذار.",
  ].join("\n")));

  blocks.push(h2("پرسش‌های پرتکرار"));
  const dsa = all.find((b) => b.code === "data-structures-algorithms");
  blocks.push(h3("مهم‌ترین مبحث‌های داده‌ساختار و الگوریتم در کنکور ارشد کدام‌اند؟"));
  blocks.push(text(`در ${fa(dsa.filed)} تست مبحث‌بندی‌شدهٔ این درس، ${andList(topTopics(dsa, 4).map((t) => `«${t.title}» (${fa(t.total)} تست)`))} بالاترند. در پنج سال اخیر ${andList(topTopics(dsa, 3, "recent").map((t) => `«${t.title}» (${fa(t.recent)} تست)`))} بیشترین تست را داشته‌اند.`));
  blocks.push(h3("این عددها با بودجه‌بندی‌هایی که جای دیگر دیده‌ام فرق دارد. چرا؟"));
  blocks.push(text("بیشتر بودجه‌بندی‌ها در سطح فصل‌اند و فصل‌بندی کتاب یا مدرس خودشان را دارند. این‌جا هر تست زیر مبحث‌های سرفصل رسمی ۱۴۰۶ رفته و فقط تست‌هایی شمرده شده‌اند که متنشان با تصویر دفترچه مقابله شده است. تعداد تست پشت هر جدول هم نوشته شده تا بدانی عدد از چند سؤال آمده است."));
  blocks.push(h3("می‌شود فقط مبحث‌های پرتکرار را خواند؟"));
  blocks.push(text("برای رتبهٔ خوب نه. ولی اگر وقتت کم است، خواندن از بالای این فهرست بیشترین تست را با کمترین مبحث می‌دهد. صفحهٔ «کمترین مبحث برای بیشترین تست» همین حساب را برای هر درس کرده است."));
  blocks.push(h3("تست‌های هر مبحث را کجا بزنم؟"));
  blocks.push(text("در بانک فصل‌به‌فصل هر درس، تست‌ها زیر همین فصل‌ها و مبحث‌ها چیده شده‌اند و می‌توانی از یک فصل آزمون بسازی. بخشی از تست‌های هر درس نمونهٔ رایگان است."));

  blocks.push(h2("قدم بعدی"));
  blocks.push({
    type: "link_group",
    items: [
      { label: "کمترین مبحث برای بیشترین تست", href: "/articles/fewest-topics-most-questions" },
      { label: "بانک سؤال فصل‌به‌فصل", href: "/questions/subjects" },
      { label: "بودجه‌بندی ارشد مهندسی کامپیوتر", href: "/articles/master-computer-engineering-question-budget" },
      { label: "بودجه‌بندی ارشد IT", href: "/articles/master-it-question-budget" },
      { label: "تست‌های تکراری کنکور ارشد کامپیوتر", href: "/articles/repeated-master-computer-questions" },
      { label: "درس‌نامه‌ها", href: "/lesson-notes" },
      ...PRACTICE_LINKS.slice(2, 4),
    ],
  });

  const quickLeaders = leaders.slice(0, 4).map(({ b, top }) => `${b.name}: ${top.title}`).join("؛ ");
  return {
    schema_version: "article.v2",
    external_id: `kunkurcomputer-data-${slug}`,
    content_type: "article",
    title: "مباحث پرتکرار کنکور ارشد کامپیوتر: پرتست‌ترین مبحث‌های هر درس",
    slug,
    summary: `پرتکرارترین مبحث‌های هفت درس کنکور ارشد مهندسی کامپیوتر و IT، از شمارش ${fa(filed)} تست دفترچه‌های ۱۳۸۶ تا ۱۴۰۵ که زیر مبحث‌های سرفصل ۱۴۰۶ رفته‌اند؛ با عدد جدای پنج سال اخیر.`,
    quick_answer: `در پنج سال اخیر (۱۴۰۱ تا ۱۴۰۵) پرتست‌ترین مبحث هر درس این بوده است: ${quickLeaders}. شمارش از ${fa(filed)} تست مبحث‌بندی‌شدهٔ دفترچه‌های ۱۲۷۷ و ۱۲۷۶ است و سابقه را نشان می‌دهد، نه پیش‌بینی ۱۴۰۶ را.`,
    content_blocks: blocks,
    seo: {
      title: "مباحث پرتکرار کنکور ارشد کامپیوتر، درس به درس",
      description: `پرتکرارترین مبحث‌های هر درس کنکور ارشد کامپیوتر و IT از شمارش ${fa(filed)} تست ۱۳۸۶ تا ۱۴۰۵، با عدد پنج سال اخیر و پیوند به تست‌های همان مبحث.`,
    },
    ...META(slug, "مبحث هر تست در سرفصل ۱۴۰۶ و تعداد تست هر مبحث", ["مباحث پرتکرار", "بودجه‌بندی"], Object.keys(TOPIC_SUBJECTS)),
  };
}

// --------------------------------------------------------------- shortlist

export function fewestTopicsArticle() {
  const slug = "fewest-topics-most-questions";
  const all = budgets().map((b) => ({ b, s: shortlist(b, 0.6) }));
  const picked = all.reduce((a, { s }) => a + s.picked.length, 0);
  const inSyllabus = all.reduce((a, { s }) => a + s.topicsInSyllabus, 0);

  const blocks = [];
  blocks.push(text("اگر تا کنکور چند ماه بیشتر نمانده، سؤال درست این نیست که «چه چیزی مهم است؟»، چون همه‌چیز مهم است. سؤال درست این است: با کمترین تعداد مبحث، به بیشترین تعداد تست برسم. این را می‌شود حساب کرد."));
  blocks.push(text(`برای هفت درس کنکور ارشد مهندسی کامپیوتر و IT، تست‌های ۱۴۰۱ تا ۱۴۰۵ را که زیر مبحث‌های سرفصل ۱۴۰۶ گذاشته‌ایم برداشتیم و مبحث‌ها را از پرتست‌ترین به پایین چیدیم. بعد از بالا آن‌قدر مبحث برداشتیم تا دست‌کم ۶۰٪ تست‌های همان درس پوشش داده شود. نتیجه: ${fa(picked)} مبحث از ${fa(inSyllabus)} مبحث سرفصل این هفت درس.`));

  blocks.push(h2("فهرست کوتاه هر درس در یک جدول"));
  blocks.push({
    type: "table",
    headers: ["درس", "مبحث‌های فهرست کوتاه", "از چند مبحث سرفصل", "سهم از تست‌های ۱۴۰۱ تا ۱۴۰۵"],
    rows: all.map(({ b, s }) => [b.name, fa(s.picked.length), fa(s.topicsInSyllabus), `${fa(percent(s.got, s.all))}٪`]),
  });
  blocks.push(text("سهم هر مبحث بر پایهٔ کل تست‌های مبحث‌بندی‌شدهٔ همان درس در پنج سال اخیر محاسبه شده است. چون برخی تست‌ها هم‌زمان دو مبحث را می‌سنجند، این درصد بر اساس مجموع برچسب‌های مبحثی به دست آمده و با نسبت عددی دفترچه تقریباً برابر اما نه عیناً یکسان است."));

  for (const { b, s } of all) {
    blocks.push(h2(`${b.name}: ${fa(s.picked.length)} مبحث، ${fa(percent(s.got, s.all))}٪ تست‌ها`));
    blocks.push({
      type: "table",
      headers: ["مبحث", "فصل", "تست در ۱۴۰۱ تا ۱۴۰۵", "همهٔ سال‌ها"],
      rows: s.picked.map((t) => [t.title, t.chapter, fa(t.recent), fa(t.total)]),
    });
    const rest = s.topicsWithQuestions - s.picked.length;
    blocks.push(text(`${fa(b.filedRecent)} تست مبحث‌بندی‌شدهٔ این درس در پنج سال اخیر پشت این جدول است. ${rest > 0 ? `${fa(rest)} مبحث دیگر هم در همین سال‌ها تست داشته‌اند و بیرون از این فهرست مانده‌اند.` : "مبحث دیگری در این سال‌ها تست نداشته است."}`));
    blocks.push({ type: "link_group", items: subjectLinks(b).slice(0, 2) });
  }

  blocks.push(h2("این فهرست را چطور بخوانیم"));
  blocks.push(text([
    "• فهرست کوتاه جای خواندن درس را نمی‌گیرد. می‌گوید وقتی وقت کم است، دور اول تست‌زنی را کجا خرج کنی.",
    "• پیش‌نیازها را فراموش نکن. «درخت پوشای کمینه» بدون گراف، و «حافظهٔ مجازی» بدون صفحه‌بندی فهمیده نمی‌شود؛ پیش‌نیاز هر مبحث را هم کنارش بخوان، حتی اگر در فهرست نیست.",
    "• ۴۰٪ باقی‌مانده کم نیست. اگر هدف رتبهٔ زیر ۱۰۰ است، بعد از این فهرست سراغ بقیهٔ مبحث‌ها برو. درصد درس‌های تخصصی رتبه‌های برتر را در صفحه‌های «درصد هر درس در رتبه‌های مختلف» ببین.",
    "• پنج سال، نمونهٔ کوچکی است: هر درس در این مدت چند ده تست داشته، نه چند صد. مبحثی که با یک تست بالا یا پایین فهرست افتاده، با یک دفترچهٔ دیگر جابه‌جا می‌شود.",
    "• سرفصل ۱۴۰۶ با سال‌های قبل یکی نیست و تعداد تست هر درس هنوز اعلام نشده است. ملاک نهایی دفترچه و اطلاعیه‌های سازمان سنجش است.",
  ].join("\n")));

  blocks.push(h2("پرسش‌های پرتکرار"));
  blocks.push(h3("در سه ماه می‌شود برای ارشد کامپیوتر آماده شد؟"));
  blocks.push(text("به این بستگی دارد که از کجا شروع می‌کنی و چه رتبه‌ای می‌خواهی. این صفحه فقط می‌گوید اگر وقت کم است کدام مبحث‌ها بیشترین تست را می‌دهند؛ برنامهٔ هفته‌به‌هفته در راهنمای «برنامهٔ سه‌ماهه» آمده است."));
  blocks.push(h3("چرا ۶۰٪ و نه بیشتر؟"));
  blocks.push(text("چون بعد از آن بازده کم می‌شود: مبحث‌های پایین جدول هر کدام یک یا دو تست در پنج سال داشته‌اند و برای هر چند درصد بیشتر باید چند مبحث تازه بخوانی. ۶۰٪ جایی است که فهرست هنوز کوتاه می‌ماند."));
  blocks.push(h3("این فهرست برای ارشد IT هم درست است؟"));
  blocks.push(text("برای درس‌های مشترک بله: داده‌ساختارها و الگوریتم‌ها، ریاضیات گسسته، سیستم‌های عامل و هوش مصنوعی از تست‌های هر دو مجموعه شمرده شده‌اند. نظریهٔ زبان‌ها، مدار منطقی و معماری در ۱۴۰۶ فقط در مجموعهٔ مهندسی کامپیوتر (۱۲۷۷) هستند."));

  blocks.push(h2("قدم بعدی"));
  blocks.push({
    type: "link_group",
    items: [
      { label: "پرتکرارترین مبحث‌های هر درس (جدول کامل)", href: "/articles/most-tested-topics-master-computer" },
      { label: "برنامهٔ سه‌ماهه", href: "/guides/three-month-study-plan" },
      { label: "بانک سؤال فصل‌به‌فصل", href: "/questions/subjects" },
      { label: "کدام درس را می‌شود کنار گذاشت؟", href: "/articles/which-subject-to-skip" },
      { label: "ارزش هر تست در ۱۴۰۶", href: "/articles/value-of-a-test-1406" },
      { label: "تخمین رتبه", href: "/rank-calculator/master-computer-engineering" },
    ],
  });

  const dsa = all.find(({ b }) => b.code === "data-structures-algorithms");
  return {
    schema_version: "article.v2",
    external_id: `kunkurcomputer-data-${slug}`,
    content_type: "article",
    title: "کمترین مبحث برای بیشترین تست: اگر وقتت کم است از هر درس ارشد کامپیوتر چه بخوانی",
    slug,
    summary: `برای هفت درس کنکور ارشد کامپیوتر حساب کرده‌ایم کدام مبحث‌ها دست‌کم ۶۰٪ تست‌های ۱۴۰۱ تا ۱۴۰۵ را می‌سازند: ${fa(picked)} مبحث از ${fa(inSyllabus)} مبحث سرفصل ۱۴۰۶.`,
    quick_answer: `در پنج سال اخیر، ${fa(picked)} مبحث از ${fa(inSyllabus)} مبحث سرفصل هفت درس اصلی، دست‌کم ۶۰٪ تست‌های هر درس را ساخته‌اند. مثلاً در داده‌ساختارها و الگوریتم‌ها ${fa(dsa.s.picked.length)} مبحث از ${fa(dsa.s.topicsInSyllabus)} مبحث، ${fa(percent(dsa.s.got, dsa.s.all))}٪ تست‌ها را داشته‌اند. این سابقه است، نه پیش‌بینی ۱۴۰۶.`,
    content_blocks: blocks,
    seo: {
      title: "کمترین مبحث، بیشترین تست در ارشد کامپیوتر",
      description: `اگر تا کنکور ارشد کامپیوتر وقت کمی داری: ${fa(picked)} مبحثی که در ۱۴۰۱ تا ۱۴۰۵ دست‌کم ۶۰٪ تست‌های هر درس را ساخته‌اند، درس به درس و با عدد.`,
    },
    ...META(slug, "مبحث هر تست در سرفصل ۱۴۰۶ و تعداد تست هر مبحث در ۱۴۰۱ تا ۱۴۰۵", ["مباحث پرتکرار", "برنامه‌ریزی"], Object.keys(TOPIC_SUBJECTS)),
  };
}
