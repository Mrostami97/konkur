/**
 * Verified public free educational videos published on the official Konkur Computer
 * channels (Aparat `aparat.com/kunkurcomputer` and YouTube `youtube.com/@kunkurcomputer`).
 * Used on `/free-videos` to render playable external links and Schema.org `VideoObject`
 * structured data with accurate durations and permanent thumbnails.
 */

export const OFFICIAL_APARAT_CHANNEL_URL = "https://www.aparat.com/kunkurcomputer";
export const OFFICIAL_YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@kunkurcomputer";

export interface ChannelVideo {
  id: string;
  aparatUid: string;
  youtubeId?: string;
  title: string;
  description: string;
  playlist: "automata-1406" | "dsa-lectures" | "dsa-tests";
  subjectSlug: "automata-theory" | "data-structures-algorithms";
  courseSlug: string;
  durationSeconds: number;
  uploadDate: string;
}

export const CHANNEL_VIDEO_PLAYLISTS: {
  id: ChannelVideo["playlist"];
  title: string;
  summary: string;
  subjectSlug: ChannelVideo["subjectSlug"];
  courseSlug: string;
  courseLabel: string;
}[] = [
  {
    id: "automata-1406",
    title: "نظریه زبان‌ها و ماشین‌ها — ۵ جلسهٔ نمونهٔ رایگان ۱۴۰۶",
    summary: "۵ جلسهٔ رایگان از دورهٔ جدید درس‌نامه و حل تست نظریه زبان‌ها و ماشین‌ها برای کنکور ارشد (کد ۱۲۷۷) و دکتری کامپیوتر ۱۴۰۶.",
    subjectSlug: "automata-theory",
    courseSlug: "theory-of-automata-and-computation",
    courseLabel: "مشاهدهٔ دورهٔ کامل نظریه زبان‌ها ←",
  },
  {
    id: "dsa-lectures",
    title: "درس‌نامه ساختمان داده‌ها و طراحی الگوریتم — ۸ جلسهٔ رایگان",
    summary: "معرفی سرفصل دورهٔ جدید ۱۴۰۶، ریاضیات پیش‌نیاز، نمادهای مجانبی، استقرا، آمار و روابط بازگشتی برای تحلیل الگوریتم.",
    subjectSlug: "data-structures-algorithms",
    courseSlug: "data-structures-algorithms",
    courseLabel: "مشاهدهٔ دورهٔ کامل ساختمان داده و الگوریتم ←",
  },
  {
    id: "dsa-tests",
    title: "حل تست‌های مهم ساختمان داده‌ها و طراحی الگوریتم — ۳ جلسهٔ رایگان",
    summary: "حل و تحلیل گام‌به‌گام تست‌های منتخب و پرتکرار ساختمان داده و طراحی الگوریتم کنکور ارشد و دکتری کامپیوتر.",
    subjectSlug: "data-structures-algorithms",
    courseSlug: "data-structures-algorithms-tests",
    courseLabel: "مشاهدهٔ دورهٔ حل تست ساختمان داده و الگوریتم ←",
  },
];

export const OFFICIAL_CHANNEL_VIDEOS: ChannelVideo[] = [
  {
    id: "automata-prereq-math",
    aparatUid: "iew4r90",
    youtubeId: "xHGpSqJyxGQ",
    title: "ریاضی پیش‌نیاز نظریه زبان‌ها و ماشین‌ها — کنکور ارشد و دکتری کامپیوتر ۱۴۰۶",
    description: "جلسهٔ نمونهٔ رایگان از دورهٔ جدید نظریه زبان‌ها و ماشین‌ها ۱۴۰۶ با تدریس محمد رستمی؛ آموزش جامع ریاضیات پیش‌نیاز برای درک عمیق زبان‌ها، گرامرها و اتوماتا.",
    playlist: "automata-1406",
    subjectSlug: "automata-theory",
    courseSlug: "theory-of-automata-and-computation",
    durationSeconds: 5928,
    uploadDate: "2026-12-14T12:00:00+03:30",
  },
  {
    id: "automata-languages",
    aparatUid: "vujok5r",
    youtubeId: "TC17YkFvxzQ",
    title: "مفاهیم پایه و زبان‌ها در نظریه زبان‌ها و ماشین‌ها — کنکور ارشد کامپیوتر ۱۴۰۶",
    description: "آموزش دقیق الفبا، رشته، زبان، اعمال روی زبان‌ها و بستار کلین (Kleene Star) با مثال‌های کنکور ارشد و دکتری مهندسی و علوم کامپیوتر ۱۴۰۶.",
    playlist: "automata-1406",
    subjectSlug: "automata-theory",
    courseSlug: "theory-of-automata-and-computation",
    durationSeconds: 5252,
    uploadDate: "2026-12-14T12:10:00+03:30",
  },
  {
    id: "automata-pumping-lemma",
    aparatUid: "navf857",
    youtubeId: "6-ZSLbL7T48",
    title: "لم تزریق زبان‌های منظم (Pumping Lemma) — نظریه زبان‌ها و ماشین‌ها کنکور ۱۴۰۶",
    description: "آموزش مفهومی و تکنیک‌های سریع تشخیص زبان‌های منظم و نامنظم با لم تزریق (Pumping Lemma) برای تست‌های کنکور ارشد و دکتری کامپیوتر ۱۴۰۶.",
    playlist: "automata-1406",
    subjectSlug: "automata-theory",
    courseSlug: "theory-of-automata-and-computation",
    durationSeconds: 2294,
    uploadDate: "2026-12-14T12:20:00+03:30",
  },
  {
    id: "automata-turing-machine",
    aparatUid: "imuyz02",
    youtubeId: "HwcVDyNVjK0",
    title: "ماشین تورینگ (Turing Machine) — نظریه زبان‌ها و ماشین‌ها کنکور ارشد و دکتری ۱۴۰۶",
    description: "آموزش تعریف رسمی، ساختار و تحلیل ماشین تورینگ و زبان‌های بازگشتی و شمارش‌پذیر ویژهٔ کنکور ارشد و دکتری کامپیوتر ۱۴۰۶.",
    playlist: "automata-1406",
    subjectSlug: "automata-theory",
    courseSlug: "theory-of-automata-and-computation",
    durationSeconds: 5197,
    uploadDate: "2026-12-14T12:30:00+03:30",
  },
  {
    id: "automata-test-session-1",
    aparatUid: "hxqem3s",
    youtubeId: "FXZdSsFeEN4",
    title: "حل تست کنکوری نظریه زبان‌ها و ماشین‌ها (جلسه اول) — کنکور ارشد و دکتری ۱۴۰۶",
    description: "جلسهٔ اول نمونهٔ رایگان از دورهٔ حل تست نظریه زبان‌ها و ماشین‌ها ۱۴۰۶؛ تحلیل قدم‌به‌قدم و نکات تستی سؤالات پرتکرار سال‌های اخیر.",
    playlist: "automata-1406",
    subjectSlug: "automata-theory",
    courseSlug: "theory-of-automata-and-computation-test",
    durationSeconds: 4077,
    uploadDate: "2026-12-14T12:40:00+03:30",
  },
  {
    id: "dsa-course-intro",
    aparatUid: "lzh52w7",
    youtubeId: "SDQS6j7GjRY",
    title: "معرفی سرفصل کامل دوره ساختمان داده و الگوریتم کنکور ارشد و دکتری ۱۴۰۶",
    description: "معرفی کامل سرفصل‌ها، نقشهٔ راه مطالعه و ساختار دورهٔ جدید ۵۶ ساعتهٔ ساختمان داده‌ها و طراحی الگوریتم ویژهٔ کنکور ۱۴۰۶.",
    playlist: "dsa-lectures",
    subjectSlug: "data-structures-algorithms",
    courseSlug: "data-structures-algorithms",
    durationSeconds: 2215,
    uploadDate: "2026-12-14T12:50:00+03:30",
  },
  {
    id: "dsa-basic-math-part-1",
    aparatUid: "dsa216j",
    youtubeId: "28Vz-4sILRU",
    title: "ریاضی پایه برای تحلیل الگوریتم (بخش اول) — دوره جدید ساختمان داده و الگوریتم ۱۴۰۶",
    description: "آموزش مجموع‌ها، لگاریتم‌ها، دنباله‌ها و تخمین‌های مجانبی موردنیاز برای تحلیل دقیق پیچیدگی زمانی الگوریتم‌ها در کنکور کامپیوتر ۱۴۰۶.",
    playlist: "dsa-lectures",
    subjectSlug: "data-structures-algorithms",
    courseSlug: "data-structures-algorithms",
    durationSeconds: 4273,
    uploadDate: "2026-12-14T13:00:00+03:30",
  },
  {
    id: "dsa-prereq-math-full",
    aparatUid: "n80z383",
    title: "ریاضیات پیش‌نیاز ساختمان داده‌ها و طراحی الگوریتم برای کنکور ارشد کامپیوتر ۱۴۰۶",
    description: "درس‌نامهٔ جامع و کامل ریاضیات پیش‌نیاز تحلیل الگوریتم‌ها و ساختمان داده‌ها ویژهٔ داوطلبان کنکور ارشد و دکتری کامپیوتر.",
    playlist: "dsa-lectures",
    subjectSlug: "data-structures-algorithms",
    courseSlug: "data-structures-algorithms",
    durationSeconds: 28850,
    uploadDate: "2023-01-15T12:00:00+03:30",
  },
  {
    id: "dsa-recurrence-relations",
    aparatUid: "w56r3o1",
    title: "درس‌نامه روابط بازگشتی و حل آن‌ها در ساختمان داده‌ها و طراحی الگوریتم",
    description: "روش‌های حل روابط بازگشتی (قضیهٔ اصلی، درخت بازگشت و جایگذاری) و کاربرد آن‌ها در تست‌های طراحی الگوریتم کنکور.",
    playlist: "dsa-lectures",
    subjectSlug: "data-structures-algorithms",
    courseSlug: "data-structures-algorithms",
    durationSeconds: 20067,
    uploadDate: "2023-01-10T12:00:00+03:30",
  },
  {
    id: "dsa-asymptotic-notations",
    aparatUid: "1MYmo",
    title: "نمادهای مجانبی در ساختمان داده‌ها و طراحی الگوریتم — کنکور ارشد و دکتری ۱۴۰۶",
    description: "تحلیل کامل نمادهای O، Ω و Θ و مقایسهٔ نرخ رشد توابع در سؤالات کنکور ارشد و دکتری مهندسی و علوم کامپیوتر.",
    playlist: "dsa-lectures",
    subjectSlug: "data-structures-algorithms",
    courseSlug: "data-structures-algorithms",
    durationSeconds: 14482,
    uploadDate: "2023-01-08T12:00:00+03:30",
  },
  {
    id: "dsa-prereq-math-foundation",
    aparatUid: "p173uvn",
    title: "ریاضیات پیش‌نیاز کنکور ارشد و دکتری کامپیوتر ۱۴۰۶ — پایه تحلیل الگوریتم و ساختمان داده",
    description: "مفاهیم پایهٔ ریاضیات گسسته و سری‌ها برای تحلیل الگوریتم و حل سریع تست‌های پیچیدگی زمانی.",
    playlist: "dsa-lectures",
    subjectSlug: "data-structures-algorithms",
    courseSlug: "data-structures-algorithms",
    durationSeconds: 11911,
    uploadDate: "2023-01-06T12:00:00+03:30",
  },
  {
    id: "dsa-probability-stats",
    aparatUid: "z4484dp",
    title: "درس‌نامه آمار و احتمالات در ساختمان داده‌ها و طراحی الگوریتم",
    description: "کاربرد احتمال، امید ریاضی و تحلیل حالت متوسط در الگوریتم‌های تصادفی و مرتب‌سازی سریع برای کنکور کامپیوتر.",
    playlist: "dsa-lectures",
    subjectSlug: "data-structures-algorithms",
    courseSlug: "data-structures-algorithms",
    durationSeconds: 10218,
    uploadDate: "2023-01-05T12:00:00+03:30",
  },
  {
    id: "dsa-induction",
    aparatUid: "g71s881",
    title: "درس‌نامه استقرا ریاضی در ساختمان داده‌ها و طراحی الگوریتم — کنکور ۱۴۰۶",
    description: "اثبات درستی الگوریتم‌ها و روابط بازگشتی با استقرا ریاضی ضعیف و قوی در سؤالات کنکور ارشد و دکتری کامپیوتر.",
    playlist: "dsa-lectures",
    subjectSlug: "data-structures-algorithms",
    courseSlug: "data-structures-algorithms",
    durationSeconds: 4727,
    uploadDate: "2023-01-04T12:00:00+03:30",
  },
  {
    id: "dsa-important-tests-1",
    aparatUid: "t01j1b3",
    title: "حل سؤالات مهم ساختمان داده‌ها و طراحی الگوریتم کنکور ارشد و دکتری (بخش اول)",
    description: "حل تشریحی و نکات تستی بخش اول سؤالات منتخب ساختمان داده و الگوریتم کنکور ارشد و دکتری کامپیوتر.",
    playlist: "dsa-tests",
    subjectSlug: "data-structures-algorithms",
    courseSlug: "data-structures-algorithms-tests",
    durationSeconds: 5787,
    uploadDate: "2023-01-03T12:00:00+03:30",
  },
  {
    id: "dsa-important-tests-2",
    aparatUid: "m6KyX",
    title: "حل سؤالات مهم ساختمان داده‌ها و طراحی الگوریتم کنکور ارشد و دکتری (بخش دوم)",
    description: "حل تشریحی و نکات کلیدی بخش دوم تست‌های پرتکرار ساختمان داده و طراحی الگوریتم کنکور کامپیوتر.",
    playlist: "dsa-tests",
    subjectSlug: "data-structures-algorithms",
    courseSlug: "data-structures-algorithms-tests",
    durationSeconds: 4578,
    uploadDate: "2023-01-02T12:00:00+03:30",
  },
  {
    id: "dsa-important-tests-3",
    aparatUid: "k7Txe",
    title: "حل سؤالات مهم ساختمان داده‌ها و طراحی الگوریتم کنکور ارشد و دکتری (بخش سوم)",
    description: "حل تشریحی و جمع‌بندی بخش سوم سؤالات مهم ساختمان داده‌ها و طراحی الگوریتم برای کنکور ارشد و دکتری.",
    playlist: "dsa-tests",
    subjectSlug: "data-structures-algorithms",
    courseSlug: "data-structures-algorithms-tests",
    durationSeconds: 3646,
    uploadDate: "2023-01-01T12:00:00+03:30",
  },
];

export function aparatWatchUrl(uid: string) {
  return `https://www.aparat.com/v/${uid}`;
}

export function aparatEmbedUrl(uid: string) {
  return `https://www.aparat.com/video/video/embed/videohash/${uid}/vt/frame`;
}

export function youtubeWatchUrl(id: string) {
  return `https://www.youtube.com/watch?v=${id}`;
}

export function youtubeEmbedUrl(id: string) {
  return `https://www.youtube.com/embed/${id}`;
}

/** ISO 8601 duration for Schema.org VideoObject (e.g. `PT1H38M48S`). */
export function isoDurationFromSeconds(totalSeconds: number) {
  const safe = Math.max(1, Math.round(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  let out = "PT";
  if (hours > 0) out += `${hours}H`;
  if (minutes > 0) out += `${minutes}M`;
  if (seconds > 0 || out === "PT") out += `${seconds}S`;
  return out;
}
