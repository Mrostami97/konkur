import catalog from "./exam-booklet-files.json";

export interface BookletSource {
  label: string;
  href: string;
  detail?: string;
}

export interface BookletHostedFile {
  slug: string;
  role: "booklet" | "key-final" | "key-initial" | "key" | "correction";
  label: string;
  detail: string;
  pages: number;
  sizeBytes: number;
}

export interface BookletTrack {
  slug: string;
  label: string;
  practicePath?: string;
  hostedFiles?: readonly BookletHostedFile[];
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
  hostedFiles: readonly BookletHostedFile[];
  sources: readonly BookletSource[];
  tracks: readonly BookletTrack[];
}

type CatalogYearRecord = {
  files: readonly BookletHostedFile[];
  tracks: readonly {
    slug: string;
    label: string;
    files: readonly BookletHostedFile[];
  }[];
};

const catalogCollections = catalog.collections as Record<string, Record<string, CatalogYearRecord>>;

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

const engineeringTracks: readonly BookletTrack[] = [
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

const standalonePhdPosts: Readonly<Record<number, Readonly<Record<string, string>>>> = {
  1403: { "computer-engineering": "13048", "information-technology": "13047" },
  1404: { "computer-engineering": "13628", "information-technology": "13625", "computer-science": "13627" },
};

export const bookletYears = Array.from({ length: 22 }, (_, index) => 1405 - index);
export const totalHostedBookletFiles = catalog.totalFiles;

function catalogYear(collection: string, year: number): CatalogYearRecord | undefined {
  return catalogCollections[collection]?.[String(year)];
}

export function bookletCollectionsForYear(year: number) {
  return collections.filter((collection) => getBookletEntry(year, collection.slug));
}

export function getBookletEntry(year: number, slug: string): BookletEntry | undefined {
  const collection = collections.find((item) => item.slug === slug);
  if (!collection || !bookletYears.includes(year)) return undefined;

  const hosted = catalogYear(slug, year);
  const hostedFiles = hosted?.files ?? [];

  if (slug === "phd") {
    const hostedTracks = hosted?.tracks ?? [];
    if (hostedTracks.length === 0) return undefined;

    const yearPosts = standalonePhdPosts[year];
    const collectionSources: BookletSource[] = year >= 1404
      ? [sanjesh]
      : year === 1402
        ? [telegram("12348", "بستهٔ چندرشته‌ای دکتری ۱۴۰۲"), sanjesh]
        : year <= 1401
          ? [telegram(packagePosts.phd, "بستهٔ آرشیوی دکتری ۱۳۹۱ تا ۱۴۰۱")]
          : [sanjesh];

    const tracks: BookletTrack[] = hostedTracks.map((track) => {
      const post = yearPosts?.[track.slug];
      const trackSources: BookletSource[] = post
        ? [telegram(post, "دفترچهٔ سؤالات " + track.label + " در رایان آزمون"), sanjesh]
        : year === 1402
          ? [telegram("12348", "بستهٔ چندرشته‌ای دکتری ۱۴۰۲"), sanjesh]
          : year <= 1401
            ? [telegram(packagePosts.phd, "بستهٔ آرشیوی دکتری ۱۳۹۱ تا ۱۴۰۱", `شامل فایل‌های آزمون ${track.label}`)]
            : [sanjesh];

      return {
        slug: track.slug,
        label: track.label,
        hostedFiles: track.files,
        sources: trackSources,
      };
    });

    return {
      collection,
      description: year >= 1403
        ? "رشته یا دفترچهٔ عمومی مورد نظرت را از فهرست زیر انتخاب کن تا دفترچهٔ سؤالات و کلید آن را مستقیم روی سایت ببینی یا دانلود کنی."
        : "گرایش دکتری مورد نظرت را انتخاب کن تا دفترچهٔ سؤالات و کلید موجود همان گرایش روی سایت باز شود.",
      hostedFiles,
      sources: collectionSources,
      tracks,
    };
  }

  const direct = directPosts[slug]?.[year];
  const pkg = packagePosts[slug];
  if (hostedFiles.length === 0 && !direct) return undefined;

  const sources: BookletSource[] = [];
  if (year === 1405) {
    sources.push(sanjesh);
  } else {
    if (direct) {
      sources.push(telegram(direct, "دفترچهٔ سؤالات در کانال رایان آزمون"));
    } else if (pkg) {
      sources.push(telegram(pkg, "بستهٔ آرشیوی دفترچه‌ها در رایان آزمون"));
    }
    if (year === 1404) {
      sources.push(telegram("13660", "بستهٔ کلید اولیهٔ ارشد ۱۴۰۴ در رایان آزمون", "کلید مجموعهٔ خودت را از بسته بردار."));
    }
    if (year >= 1403) {
      sources.push(sanjesh);
    }
  }

  return {
    collection,
    description: slug === "computer-engineering" && year >= 1390
      ? "دفترچهٔ این مجموعه میان گرایش‌های ارشد مشترک است. فایل‌ها را مستقیم روی سایت ببین یا دانلود کن و برای تمرین گرایش خودت را انتخاب کن."
      : undefined,
    hostedFiles,
    sources,
    tracks: slug === "computer-engineering" && year >= 1390 ? engineeringTracks : [],
  };
}
