export interface BookletSource {
  label: string;
  href: string;
  detail?: string;
}

interface BookletTrack {
  slug: string;
  label: string;
  practicePath?: string;
  sources?: readonly BookletSource[];
  description?: string;
}

interface BookletCollection {
  slug: string;
  label: string;
  code?: number;
}

interface BookletEntry {
  collection: BookletCollection;
  description?: string;
  sources: readonly BookletSource[];
  tracks: readonly BookletTrack[];
}

const collections: readonly BookletCollection[] = [
  { slug: "computer-engineering", label: "ارشد مهندسی کامپیوتر", code: 1277 },
  { slug: "information-technology", label: "ارشد فناوری اطلاعات", code: 1276 },
  { slug: "computer-science", label: "ارشد علوم کامپیوتر", code: 1209 },
  { slug: "phd", label: "دکتری کامپیوتر" },
];

const sanjesh: BookletSource = {
  label: "جست‌وجوی دفترچه و کلید در سازمان سنجش",
  href: "https://www8.sanjesh.org/noet_tk/",
  detail: "سال و مقطع را انتخاب کن و پس از وارد کردن کد امنیتی، مجموعهٔ خودت را پیدا کن.",
};

function telegram(post: string, label: string, detail?: string): BookletSource {
  return { href: "https://t.me/rayanazmoon/" + post, label, detail };
}

function practice(slug: string, label: string, subject: string): BookletTrack {
  return { slug, label, practicePath: "/questions/subjects/" + subject };
}

const engineeringTracks = [
  practice("artificial-intelligence", "هوش مصنوعی", "artificial-intelligence"),
  practice("software", "نرم‌افزار", "data-structures-algorithms"),
  practice("architecture", "معماری", "computer-architecture"),
  practice("networks", "شبکه و امنیت", "computer-networks"),
];

const directPosts: Readonly<Record<string, Readonly<Record<number, string>>>> = {
  "computer-engineering": { 1403: "13054", 1404: "13631" },
  "information-technology": { 1403: "13056", 1404: "13632" },
  "computer-science": { 1402: "12345", 1403: "13057", 1404: "13630" },
};

const packagePosts: Readonly<Record<string, string>> = {
  "computer-engineering": "13607",
  "information-technology": "13604",
  "computer-science": "12982?single=",
  phd: "11503",
};

const mastersRows: Readonly<Record<string, Readonly<Record<number, string>>>> = {
  "computer-engineering": {
    "1385": "۴۴ صفحه · آزمون ۱۳۸۵",
    "1386": "۲۴ صفحه · آزمون ۱۳۸۶",
    "1387": "۳۴ صفحه · آزمون ۱۳۸۷",
    "1388": "۲ فایل سؤال · آزمون ۱۳۸۸",
    "1389": "۳ فایل سؤال · آزمون ۱۳۸۹",
    "1390": "۳۶ صفحه · آزمون ۱۳۹۰",
    "1391": "۳۲ صفحه · آزمون ۱۳۹۱",
    "1392": "۳۲ صفحه · آزمون ۱۳۹۲",
    "1393": "۳۴ صفحه · آزمون ۱۳۹۳",
    "1394": "۴۰ صفحه · آزمون ۱۳۹۴",
    "1395": "۳۶ صفحه · آزمون ۱۳۹۵",
    "1396": "۴۰ صفحه · آزمون ۱۳۹۶",
    "1397": "۳۶ صفحه · آزمون ۱۳۹۷",
    "1398": "۳۶ صفحه · آزمون ۱۳۹۸",
    "1399": "۴۰ صفحه · آزمون ۱۳۹۹",
    "1400": "۳۲ صفحه · آزمون ۱۴۰۰",
    "1401": "۳۲ صفحه · آزمون ۱۴۰۱",
    "1402": "۳۲ صفحه · آزمون ۱۴۰۲",
    "1403": "۳۲ صفحه · آزمون ۱۴۰۳"
  },
  "computer-science": {
    "1386": "۲۸ صفحه · آزمون ۱۳۸۶",
    "1387": "۲۲ صفحه · آزمون ۱۳۸۷",
    "1388": "۲۵ صفحه · آزمون ۱۳۸۸",
    "1389": "۳۰ صفحه · آزمون ۱۳۸۹",
    "1390": "۳۲ صفحه · آزمون ۱۳۹۰",
    "1391": "۳۰ صفحه · آزمون ۱۳۹۱",
    "1392": "۳۰ صفحه · آزمون ۱۳۹۲",
    "1393": "۵۲ صفحه · آزمون ۱۳۹۳",
    "1394": "۵۲ صفحه · آزمون ۱۳۹۴",
    "1395": "۵۶ صفحه · آزمون ۱۳۹۵",
    "1396": "۵۶ صفحه · آزمون ۱۳۹۶",
    "1397": "۲۸ صفحه · آزمون ۱۳۹۷",
    "1398": "۲۸ صفحه · آزمون ۱۳۹۸",
    "1399": "۲۸ صفحه · آزمون ۱۳۹۹",
    "1400": "۲۸ صفحه · آزمون ۱۴۰۰",
    "1401": "۳۲ صفحه · آزمون ۱۴۰۱"
  },
  "information-technology": {
    "1386": "۲۱ صفحه · آزمون ۱۳۸۶",
    "1387": "۲۰ صفحه · آزمون ۱۳۸۷",
    "1388": "۱۶ صفحه · آزمون ۱۳۸۸",
    "1389": "۲۲ صفحه · آزمون ۱۳۸۹",
    "1390": "۲ فایل سؤال · آزمون ۱۳۹۰",
    "1391": "۲۸ صفحه · آزمون ۱۳۹۱",
    "1392": "۲۰ صفحه · آزمون ۱۳۹۲",
    "1393": "۱۹ صفحه · آزمون ۱۳۹۳",
    "1394": "۲۴ صفحه · آزمون ۱۳۹۴",
    "1395": "۲۴ صفحه · آزمون ۱۳۹۵",
    "1396": "۲۴ صفحه · آزمون ۱۳۹۶",
    "1397": "۲۰ صفحه · آزمون ۱۳۹۷",
    "1398": "۲۰ صفحه · آزمون ۱۳۹۸",
    "1399": "۲۰ صفحه · آزمون ۱۳۹۹",
    "1400": "۲۰ صفحه · آزمون ۱۴۰۰",
    "1401": "۲۴ صفحه · آزمون ۱۴۰۱",
    "1402": "۲۰ صفحه · آزمون ۱۴۰۲",
    "1403": "۲۰ صفحه · آزمون ۱۴۰۳"
  }
};

const phdRows: Readonly<Record<number, readonly [string, string, string][]>> = {
  1391: [
    ["algorithms-computation","الگوریتم و محاسبات","در بستهٔ ۱۳۹۱ · ۱۴ صفحه"],
    ["artificial-intelligence","هوش مصنوعی","در بستهٔ ۱۳۹۱ · ۱۲ صفحه"],
    ["information-technology","مهندسی فناوری اطلاعات","در بستهٔ ۱۳۹۱ · ۱۳ صفحه"],
    ["architecture","معماری","در بستهٔ ۱۳۹۱ · ۱۸ صفحه"],
    ["software","نرم‌افزار و الگوریتم","در بستهٔ ۱۳۹۱ · ۱۴ صفحه"],
    ["computer-science","علوم کامپیوتر","در بستهٔ ۱۳۹۱ · ۱۰ صفحه"],
  ],
  1392: [
    ["algorithms-computation","الگوریتم و محاسبات","در بستهٔ ۱۳۹۲ · ۱۲ صفحه"],
    ["bioinformatics","بیوانفورماتیک","در بستهٔ ۱۳۹۲ · ۱۳ صفحه"],
    ["artificial-intelligence","هوش مصنوعی","در بستهٔ ۱۳۹۲ · ۱۲ صفحه"],
    ["information-technology","مهندسی فناوری اطلاعات","در بستهٔ ۱۳۹۲ · ۱۷ صفحه"],
    ["architecture","معماری","در بستهٔ ۱۳۹۲ · ۲۰ صفحه"],
    ["software","نرم‌افزار و الگوریتم","در بستهٔ ۱۳۹۲ · ۱۲ صفحه"],
    ["computer-science","علوم کامپیوتر","در بستهٔ ۱۳۹۲ · ۱۲ صفحه"],
  ],
  1393: [
    ["bioinformatics","بیوانفورماتیک","در بستهٔ ۱۳۹۳ · ۱۰ صفحه"],
    ["artificial-intelligence","هوش مصنوعی","در بستهٔ ۱۳۹۳ · ۱۱ صفحه"],
    ["information-technology","مهندسی فناوری اطلاعات","در بستهٔ ۱۳۹۳ · ۱۰ صفحه"],
    ["architecture","معماری","در بستهٔ ۱۳۹۳ · ۱۵ صفحه"],
    ["software","نرم‌افزار و الگوریتم","در بستهٔ ۱۳۹۳ · ۱۱ صفحه"],
    ["computer-science","علوم کامپیوتر","در بستهٔ ۱۳۹۳ · ۱۰ صفحه"],
  ],
  1394: [
    ["bioinformatics","بیوانفورماتیک","در بستهٔ ۱۳۹۴ · ۱۲ صفحه"],
    ["artificial-intelligence","هوش مصنوعی","در بستهٔ ۱۳۹۴ · ۱۲ صفحه"],
    ["information-technology","مهندسی فناوری اطلاعات","در بستهٔ ۱۳۹۴ · ۱۲ صفحه"],
    ["architecture","معماری","در بستهٔ ۱۳۹۴ · ۲۰ صفحه"],
    ["software","نرم‌افزار و الگوریتم","در بستهٔ ۱۳۹۴ · ۱۲ صفحه"],
    ["computer-science","علوم کامپیوتر","در بستهٔ ۱۳۹۴ · ۱۲ صفحه"],
  ],
  1395: [
    ["language-aptitude","زبان و استعداد تحصیلی گروه فنی و مهندسی","در بستهٔ ۱۳۹۵ · ۲۴ صفحه"],
    ["computer-engineering","مهندسی کامپیوتر","در بستهٔ ۱۳۹۵ · ۱۲ صفحه"],
    ["computer-science","علوم کامپیوتر","در بستهٔ ۱۳۹۵ · ۱۲ صفحه"],
  ],
  1396: [
    ["language-aptitude","زبان و استعداد تحصیلی گروه فنی و مهندسی","در بستهٔ ۱۳۹۶ · ۲۴ صفحه"],
    ["bioinformatics","بیوانفورماتیک","در بستهٔ ۱۳۹۶ · ۱۲ صفحه"],
    ["artificial-intelligence","هوش مصنوعی","در بستهٔ ۱۳۹۶ · ۱۲ صفحه"],
    ["information-technology","مهندسی فناوری اطلاعات","در بستهٔ ۱۳۹۶ · ۱۲ صفحه"],
    ["architecture","معماری","در بستهٔ ۱۳۹۶ · ۱۲ صفحه"],
    ["software","نرم‌افزار و الگوریتم","در بستهٔ ۱۳۹۶ · ۱۲ صفحه"],
    ["computer-science","علوم کامپیوتر","در بستهٔ ۱۳۹۶ · ۱۲ صفحه"],
    ["networks","شبکه و رایانش","در بستهٔ ۱۳۹۶ · ۱۶ صفحه"],
  ],
  1397: [
    ["information-management","مدیریت فناوری اطلاعات","در بستهٔ ۱۳۹۷ · ۱۲ صفحه"],
    ["architecture","معماری","در بستهٔ ۱۳۹۷ · ۱۲ صفحه"],
    ["artificial-intelligence","هوش مصنوعی","در بستهٔ ۱۳۹۷ · ۱۲ صفحه"],
    ["networks","شبکه و رایانش","در بستهٔ ۱۳۹۷ · ۱۲ صفحه"],
    ["information-technology","مهندسی فناوری اطلاعات","در بستهٔ ۱۳۹۷ · ۱۲ صفحه"],
    ["software","نرم‌افزار و الگوریتم","در بستهٔ ۱۳۹۷ · ۱۲ صفحه"],
  ],
  1398: [
    ["bioinformatics","بیوانفورماتیک","در بستهٔ ۱۳۹۸ · ۱۲ صفحه"],
    ["computer-science","علوم کامپیوتر","در بستهٔ ۱۳۹۸ · ۱۲ صفحه"],
    ["software","نرم‌افزار و الگوریتم","در بستهٔ ۱۳۹۸ · ۱۲ صفحه"],
    ["architecture","معماری","در بستهٔ ۱۳۹۸ · ۱۶ صفحه"],
    ["artificial-intelligence","هوش مصنوعی","در بستهٔ ۱۳۹۸ · ۱۲ صفحه"],
    ["networks","شبکه و رایانش","در بستهٔ ۱۳۹۸ · ۱۲ صفحه"],
    ["information-technology","مهندسی فناوری اطلاعات","در بستهٔ ۱۳۹۸ · ۱۲ صفحه"],
  ],
  1399: [
    ["computer-science","علوم کامپیوتر","در بستهٔ ۱۳۹۹ · ۸ صفحه"],
    ["architecture","معماری","در بستهٔ ۱۳۹۹ · ۱۲ صفحه"],
    ["artificial-intelligence","هوش مصنوعی","در بستهٔ ۱۳۹۹ · ۱۲ صفحه"],
    ["language-aptitude","زبان و استعداد تحصیلی گروه فنی و مهندسی","در بستهٔ ۱۳۹۹ · ۲۴ صفحه"],
    ["information-technology","مهندسی فناوری اطلاعات","در بستهٔ ۱۳۹۹ · ۱۲ صفحه"],
    ["networks","شبکه و رایانش","در بستهٔ ۱۳۹۹ · ۱۶ صفحه"],
    ["software","نرم‌افزار و الگوریتم","در بستهٔ ۱۳۹۹ · ۱۲ صفحه"],
  ],
  1400: [
    ["information-technology","مهندسی فناوری اطلاعات","در بستهٔ ۱۴۰۰ · ۱۲ صفحه"],
    ["bioinformatics","بیوانفورماتیک","در بستهٔ ۱۴۰۰ · ۱۲ صفحه"],
    ["language-aptitude","زبان و استعداد تحصیلی گروه فنی و مهندسی","در بستهٔ ۱۴۰۰ · ۲۴ صفحه"],
    ["networks","شبکه و رایانش","در بستهٔ ۱۴۰۰ · ۱۲ صفحه"],
    ["computer-science","علوم کامپیوتر","در بستهٔ ۱۴۰۰ · ۸ صفحه"],
    ["architecture","معماری","در بستهٔ ۱۴۰۰ · ۱۶ صفحه"],
    ["software","نرم‌افزار و الگوریتم","در بستهٔ ۱۴۰۰ · ۱۶ صفحه"],
    ["artificial-intelligence","هوش مصنوعی","در بستهٔ ۱۴۰۰ · ۱۲ صفحه"],
  ],
  1401: [
    ["language-aptitude","زبان و استعداد تحصیلی گروه فنی و مهندسی","در بستهٔ ۱۴۰۱ · ۲۴ صفحه"],
    ["bioinformatics","بیوانفورماتیک","در بستهٔ ۱۴۰۱ · ۱۲ صفحه"],
    ["networks","شبکه و رایانش","در بستهٔ ۱۴۰۱ · ۱۲ صفحه"],
    ["computer-science","علوم کامپیوتر","در بستهٔ ۱۴۰۱ · ۱۲ صفحه"],
    ["architecture","معماری","در بستهٔ ۱۴۰۱ · ۱۲ صفحه"],
    ["information-technology","مهندسی فناوری اطلاعات","در بستهٔ ۱۴۰۱ · ۱۲ صفحه"],
    ["software","نرم‌افزار و الگوریتم","در بستهٔ ۱۴۰۱ · ۱۲ صفحه"],
    ["artificial-intelligence","هوش مصنوعی","در بستهٔ ۱۴۰۱ · ۱۲ صفحه"],
  ],
};

const standalonePhd: Readonly<Record<number, readonly [string, string, string][]>> = {
  1403: [["computer-engineering", "مهندسی کامپیوتر", "13048"], ["information-technology", "فناوری اطلاعات", "13047"]],
  1404: [["computer-engineering", "مهندسی کامپیوتر", "13628"], ["information-technology", "فناوری اطلاعات", "13625"], ["computer-science", "علوم کامپیوتر", "13627"]],
};

export const bookletYears = Array.from({ length: 21 }, (_, index) => 1405 - index);

export function bookletCollectionsForYear(year: number) {
  return collections.filter((collection) => getBookletEntry(year, collection.slug));
}

export function getBookletEntry(year: number, slug: string): BookletEntry | undefined {
  const collection = collections.find((item) => item.slug === slug);
  if (!collection || !bookletYears.includes(year)) return undefined;
  if (year === 1405) {
    return {
      collection,
      sources: [sanjesh],
      tracks: slug === "computer-engineering" ? engineeringTracks : [],
    };
  }

  if (slug === "phd") {
    const trackPosts = standalonePhd[year];
    if (trackPosts) {
      return {
        collection,
        sources: year === 1404 ? [sanjesh] : [],
        tracks: trackPosts.map(([id, label, post]) => ({
          slug: id,
          label,
          sources: [telegram(post, "دفترچهٔ سوالات " + label), ...(year === 1404 ? [sanjesh] : [])],
        })),
      };
    }
    if (year === 1402) {
      return { collection, sources: [telegram("12348", "بستهٔ چندرشته‌ای دکتری ۱۴۰۲")], tracks: [] };
    }
    const rows = phdRows[year];
    if (!rows) return undefined;
    return {
      collection,
      sources: [telegram(packagePosts.phd, "بستهٔ آرشیوی دکتری ۱۳۹۱ تا ۱۴۰۱")],
      tracks: rows.map(([id, label, detail]) => ({
        slug: id,
        label,
        sources: [telegram(packagePosts.phd, "بستهٔ آرشیوی دکتری", detail)],
      })),
    };
  }

  const direct = directPosts[slug]?.[year];
  const info = mastersRows[slug]?.[year];
  if (!direct && !info) return undefined;
  const booklet = direct
    ? telegram(direct, "دفترچهٔ سوالات", info)
    : telegram(packagePosts[slug], "بستهٔ آرشیوی دفترچه‌ها", info);
  return {
    collection,
    description: slug === "computer-engineering" && year >= 1390
      ? "دفترچهٔ این مجموعه میان گرایش‌های ارشد مشترک است. برای تمرین می‌توانی گرایش خودت را انتخاب کنی."
      : undefined,
    sources: year === 1404 ? [booklet, telegram("13660", "کلید اولیهٔ ارشد ۱۴۰۴", "کلید مجموعهٔ خودت را از بسته بردار.")] : [booklet],
    tracks: slug === "computer-engineering" && year >= 1390 ? engineeringTracks : [],
  };
}
