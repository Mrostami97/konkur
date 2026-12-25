import type { Metadata } from "next";
import Link from "next/link";
import {
  formatPublicDate,
  resourceKindLabel,
  type PublicResourceRecord,
} from "../../lib/public-content-meta";
import { Glyph, SUBJECT_TONE, SubjectGlyph } from "../../components/SubjectIcon";
import { StructuredData } from "../../components/StructuredData";
import { findSubject, subjects } from "../../content/editorial";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../lib/api";
import { BOOKLET_ARCHIVE_PATH, isBookletArchiveResource } from "../../lib/booklet-archive-routes";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { toPersianDigits } from "../../lib/format";
import { splitResourceTitle } from "../../lib/resource-description";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import "./resources.css";

const RESOURCES_TITLE = "منابع رایگان کنکور ارشد کامپیوتر ۱۴۰۶؛ جزوه، کتاب و تست";
const RESOURCES_DESCRIPTION =
  "منابع رایگان کنکور ارشد کامپیوتر ۱۴۰۶: جزوه‌های درس‌نامه و حل تست، ۳۱۰ دفترچه PDF، ۱۶ فیلم آموزشی و لیست کتاب مرجع ۱۱ درس؛ اول رایگان امتحان کن!";

const RESOURCES_FREE_PACKS: readonly {
  item: string;
  scope: string;
  cost: string;
  href: string;
  cta: string;
}[] = [
  { item: "لیست کتاب‌های مرجع و جزوهٔ ۱۱ درس ۱۴۰۶", scope: "مجموعهٔ ۱۲۷۷ (ضرایب ۱-۲-۴) + مقایسهٔ کتاب‌های کمک‌درسی", cost: "کاملاً رایگان", href: "/articles/master-computer-references-1406", cta: "جدول کامل منابع ۱۴۰۶" },
  { item: "آرشیو ۳۱۰ فایل PDF دفترچه و کلید رسمی", scope: "ارشد و دکتری کامپیوتر، IT و علوم کامپیوتر (۱۳۸۴ تا ۱۴۰۵)", cost: "کاملاً رایگان", href: "/guides/booklets-and-answer-keys", cta: "دانلود رایگان PDFها" },
  { item: "۱۶ ویدیوی آموزشی رایگان دوره‌های ۱۴۰۶", scope: "نظریهٔ زبان‌ها و ساختمان داده و الگوریتم (آپارات و یوتیوب)", cost: "کاملاً رایگان", href: "/free-videos", cta: "تماشای ویدیوها" },
  { item: "بانک ۸٬۱۲۳ تست فصل‌به‌فصل + ۱۳۷ مبحث پرتکرار", scope: "سرفصل ۱۴۰۶ شامل جبر خطی و مبانی برنامه‌سازی با پاسخ تشریحی", cost: "شروع رایگان / خرید تک‌درس", href: "/questions/subjects", cta: "ورود به بانک تست" },
  { item: "بانک ۱۲۰ واژهٔ پرتکرار زبان + فلش‌کارت مرور فاصله‌دار", scope: "مرور روزانهٔ واژگان تخصصی کامپیوتر بدون ثبت‌نام", cost: "کاملاً رایگان", href: "/english-vocab", cta: "تمرین واژگان زبان" },
  { item: "پوستر چاپی A4 نقشهٔ ۱۴۰۶ + تخمین رتبه و برنامه‌ریز", scope: "فرمول ۱-۲-۴، ۱٬۹۸۲ کارنامه واقعی و روزشمار ۱۶ اردیبهشت", cost: "کاملاً رایگان", href: "/poster-1406", cta: "دانلود پوستر A4" },
];

const RESOURCES_FAQS = [
  {
    question: "کدام منابع کنکور ارشد کامپیوتر ۱۴۰۶ در این سایت کاملاً رایگان هستند؟",
    answer:
      "در کنکور کامپیوتر اول رایگان امتحان می‌کنی: ۳۱۰ فایل PDF دفترچه و کلید رسمی، ۱۶ ویدیوی آموزشی، تست‌های نمونهٔ فصل‌به‌فصل، بانک ۱۲۰ واژهٔ زبان، پوستر A4 ضرایب ۱-۲-۴، تخمین رتبه با ۱٬۹۸۲ کارنامه و تمام راهنماهای منابع ۱۱ درس کاملاً رایگان‌اند؛ جزوه‌های فروشی نیز نمونهٔ رایگان دارند تا قبل از خرید با حداقل هزینه کیفیت را بسنجی.",
  },
  {
    question: "تفاوت این صفحه با راهنمای بهترین کتاب‌های مرجع کنکور ارشد کامپیوتر ۱۴۰۶ چیست؟",
    answer:
      "این صفحه فهرست جزوه‌های اختصاصی، درس‌نامه‌ها و بسته‌های دانلودی سایت است؛ اگر به‌دنبال مقایسهٔ کتاب‌های مرجع دانشگاهی (کورمن، سیلبرشاتز، مانو، استرنگ، دایتل) و کتاب‌های کمک‌درسی بازار برای هر ۱۱ درس هستی، صفحهٔ /articles/master-computer-references-1406 را ببین.",
  },
  {
    question: "برای دو درس جدید کنکور ارشد ۱۴۰۶ (جبر خطی و مبانی برنامه‌سازی) چه منبع رایگانی هست؟",
    answer:
      "در صفحهٔ بانک تست هر دو درس (/questions/subjects/linear-algebra و /questions/subjects/programming-fundamentals) بیش از ۳۱۰ تست کنکور با پاسخ تشریحی و راهنمای فصل‌به‌فصل کتاب‌های گیلبرت استرنگ و دایتل آماده شده است.",
  },
  {
    question: "آیا لازم است برای کنکور ارشد ۱۴۰۶ پکیج گران‌قیمت بخرم؟",
    answer:
      "خیر؛ با ترکیب یک کتاب مرجع یا جزوهٔ خلاصه برای هر درس، حل تست‌های کنکور ۱۳۸۹ تا ۱۴۰۵ و استفاده از ابزارهای رایگان سایت می‌توانی بخش عمدهٔ مسیر را رایگان پیش ببری و در صورت نیاز فقط همان تک‌درس یا بانک تستی را که ضعف داری با حداقل هزینه تهیه کنی.",
  },
] as const;

export async function generateMetadata({ searchParams: pendingSearchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const searchParams = await pendingSearchParams;
  return pageMetadata({
    title: RESOURCES_TITLE,
    description: RESOURCES_DESCRIPTION,
    path: "/resources",
    noIndex: Object.keys(searchParams).length > 0,
  });
}

/** Query keys the API filters by. Only subject and kind have controls here; the rest still work in a link. */
const FILTER_KEYS = ["degree", "field", "subject", "topic", "kind", "reviewedFrom", "reviewedTo"] as const;

/** How a reader gets the resource, in the words a student uses. */
const ACCESS: Record<string, { label: string; tone: "free" | "member" | "paid" }> = {
  PUBLIC: { label: "رایگان", tone: "free" },
  ACCOUNT: { label: "رایگان با عضویت", tone: "member" },
  ENTITLEMENT: { label: "ویژهٔ خریداران", tone: "paid" },
};

/** Subject names as handout titles spell them, for a resource filed under no subject. */
const TITLE_SUBJECTS: [RegExp, string][] = [
  [/داده\s?‌?ساختار|ساختمان داده|الگوریتم/, "data-structures-algorithms"],
  [/نظریه\S* زبان|ماشین‌ها|اتوماتا/, "automata"],
  [/سیستم\s?‌?(?:های )?عامل/, "operating-systems"],
  [/مدار(?:های)? منطقی/, "digital-logic"],
  [/معماری کامپیوتر/, "computer-architecture"],
  [/هوش مصنوعی/, "artificial-intelligence"],
  [/گسسته/, "discrete-math"],
];

function subjectOf(resource: PublicResourceRecord) {
  const filed = resource.subjectCodes.map((code) => findSubject(code)).find(Boolean);
  if (filed) return filed;
  const slug = TITLE_SUBJECTS.find(([pattern]) => pattern.test(resource.title))?.[1];
  return slug ? findSubject(slug) : undefined;
}

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function resourceQuery(params: Record<string, string | undefined>) {
  const query = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const value = params[key];
    if (value?.trim()) query.set(key, value.trim());
  }
  const serialized = query.toString();
  return serialized ? `/resources?${serialized}` : "/resources";
}

async function loadResources(path: string) {
  try {
    return (await apiGetPublic<PublicResourceRecord[]>(path, { revalidate: PUBLIC_PAGE_REVALIDATE })) ?? [];
  } catch {
    return null;
  }
}

const CRITERIA = [
  { title: "سطح شروع", text: "منبعی بردار که اولین فصلش را بتوانی دنبال کنی؛ پایه، متوسط یا مرور." },
  { title: "پوشش", text: "فصل‌ها را با سرفصل رشتهٔ خودت مقایسه کن، نه با تعداد صفحه‌ها." },
  { title: "حجم", text: "حجمی انتخاب کن که تا موعد مرور واقعاً تمام شود." },
  { title: "نمونه", text: "قبل از تصمیم، بیان مدرس و سطح تمرین را با نمونهٔ رایگان بسنج." },
  { title: "هزینه", text: "هزینه را کنار زمان و شکاف آموزشی‌ات بسنج، نه جدا از آن‌ها." },
];

export default async function ResourcesPage({ searchParams: pendingSearchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const searchParams = await pendingSearchParams;
  const active = Object.fromEntries(FILTER_KEYS.map((key) => [key, firstParam(searchParams[key])?.trim() || undefined])) as Record<(typeof FILTER_KEYS)[number], string | undefined>;
  const hasFilters = FILTER_KEYS.some((key) => active[key]);
  const subject = active.subject ? findSubject(active.subject) : undefined;

  const [everything, filtered] = await Promise.all([
    loadResources("/resources"),
    hasFilters ? loadResources(resourceQuery(active)) : Promise.resolve(null),
  ]);
  const unavailable = everything === null || (hasFilters && filtered === null);
  const all = (everything ?? []).filter((resource) => !isBookletArchiveResource(resource));
  const visible = hasFilters
    ? (filtered ?? []).filter((resource) => active.kind ? true : !isBookletArchiveResource(resource))
    : all;

  // A filter is offered only when it can change the list: two kinds, two subjects.
  const kinds = [...new Set(all.map((resource) => resource.kind))];
  const filedSubjects = subjects.filter((item) => all.some((resource) => resource.subjectCodes.includes(item.slug)));
  const freeCount = all.filter((resource) => resource.accessMode !== "ENTITLEMENT").length;
  const hrefWith = (change: Partial<Record<(typeof FILTER_KEYS)[number], string | undefined>>) => resourceQuery({ ...active, ...change });
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${absoluteUrl("/resources")}#webpage`,
      name: RESOURCES_TITLE,
      description: RESOURCES_DESCRIPTION,
      url: absoluteUrl("/resources"),
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      ...(all.length > 0
        ? {
            mainEntity: {
              "@type": "ItemList",
              name: "جزوه‌ها و منابع کنکور کامپیوتر",
              numberOfItems: all.length,
              itemListElement: all.map((resource, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: splitResourceTitle(resource.title).name,
                url: absoluteUrl(`/resources/${resource.slug}`),
              })),
            },
          }
        : {}),
    },
    ...(faqSchemaFromPairs([...RESOURCES_FAQS], absoluteUrl("/resources"))
      ? [faqSchemaFromPairs([...RESOURCES_FAQS], absoluteUrl("/resources"))!]
      : []),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "منابع رایگان و جزوه‌ها", item: absoluteUrl("/resources") },
      ],
    },
  ];

  return (
    <main className="rs">
      <StructuredData data={structured} />
      <header className="rs-hero">
        <div className="rs-wrap">
          <nav className="rs-crumbs" aria-label="مسیر صفحه">
            <Link href="/">خانه</Link>
            <span aria-hidden="true">/</span>
            {subject ? <Link href="/resources">منابع</Link> : <span aria-current="page">منابع</span>}
            {subject && <><span aria-hidden="true">/</span><span aria-current="page">{subject.shortTitle}</span></>}
          </nav>
          <p className="rs-kicker">اول رایگان امتحان کن · کتابخانهٔ منابع ۱۴۰۶</p>
          <h1>{subject ? `جزوه‌ها و منابع ${subject.shortTitle}` : "منابع رایگان و جزوه‌های کنکور ارشد کامپیوتر ۱۴۰۶"}</h1>
          <p className="rs-lede">
            {subject
              ? `جزوه‌ها و منابعی که برای ${subject.title} در کنکور ارشد و دکتری پیشنهاد می‌کنیم.`
              : "جزوه‌های درس‌نامه و حل تست که خودمان نوشته‌ایم و سر کلاس درس داده‌ایم. روی هر کارت نوشته رایگان است یا نه؛ جزوه‌های فروشی هم یک فصل نمونهٔ رایگان دارند."}
          </p>
          {all.length > 0 && !hasFilters && (
            <div className="rs-facts-row">
              <span><b>{toPersianDigits(all.length)}</b> جزوه و منبع</span>
              {freeCount > 0 && <span><b>{toPersianDigits(freeCount)}</b> رایگان</span>}
            </div>
          )}
        </div>
      </header>

      <div className="rs-wrap rs-body">
        {unavailable && (
          <p className="rs-notice" role="status">فهرست منابع فعلاً در دسترس نیست. چند دقیقهٔ دیگر دوباره سر بزن.</p>
        )}

        {(kinds.length > 1 || filedSubjects.length > 1 || hasFilters) && (
          <nav className="rs-filters" aria-label="فیلتر منابع">
            {filedSubjects.length > 1 && (
              <div className="rs-chips" role="group" aria-label="درس">
                <Link href={hrefWith({ subject: undefined })} aria-current={!active.subject ? "true" : undefined}>همهٔ درس‌ها</Link>
                {filedSubjects.map((item) => (
                  <Link href={hrefWith({ subject: item.slug })} key={item.slug} aria-current={active.subject === item.slug ? "true" : undefined}>{item.shortTitle}</Link>
                ))}
              </div>
            )}
            {kinds.length > 1 && (
              <div className="rs-chips" role="group" aria-label="نوع منبع">
                <Link href={hrefWith({ kind: undefined })} aria-current={!active.kind ? "true" : undefined}>همهٔ نوع‌ها</Link>
                {kinds.map((kind) => (
                  <Link href={hrefWith({ kind })} key={kind} aria-current={active.kind === kind ? "true" : undefined}>{resourceKindLabel(kind)}</Link>
                ))}
              </div>
            )}
            {hasFilters && <Link className="rs-clear" href="/resources">نمایش همهٔ منابع</Link>}
          </nav>
        )}

        {visible.length > 0 && (
          <section aria-label="فهرست منابع">
            <div className="rs-grid">
              {visible.map((resource) => {
                const { name } = splitResourceTitle(resource.title);
                const of = subjectOf(resource);
                const access = ACCESS[resource.accessMode] ?? { label: resource.accessMode, tone: "member" as const };
                return (
                  <Link className="rs-card" href={`/resources/${resource.slug}`} key={resource.slug} data-tone={of ? SUBJECT_TONE[of.slug] ?? "teal" : "teal"}>
                    <span className="rs-card-top">
                      <span className="rs-card-icon" aria-hidden="true">{of ? <SubjectGlyph slug={of.slug} /> : <Glyph name={resource.kind === "VIDEO" ? "play" : "doc"} />}</span>
                      <span className="rs-badge" data-access={access.tone}>{access.label}</span>
                    </span>
                    <span className="rs-card-kind">{resource.catalogProfile?.learningType ?? resourceKindLabel(resource.kind)}{of ? ` · ${of.shortTitle}` : ""}</span>
                    <h2>{name}</h2>
                    <p>{resource.summary}</p>
                    <span className="rs-card-foot">
                      {resource.reviewedAt ? <small>به‌روزرسانی {formatPublicDate(resource.reviewedAt)}</small> : <small />}
                      <span>دیدن جزوه ←</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {visible.length === 0 && !unavailable && (
          <div className="rs-empty">
            <strong>{subject ? `هنوز جزوه‌ای برای ${subject.shortTitle} نگذاشته‌ایم` : hasFilters ? "با این انتخاب منبعی پیدا نشد" : "هنوز منبعی منتشر نشده است"}</strong>
            <p>{subject ? "تا آن زمان تست‌های همین درس و جلسه‌های رایگان کلاس‌ها را ببین." : "همهٔ جزوه‌ها را ببین یا از جلسه‌های رایگان کلاس‌ها شروع کن."}</p>
            <div className="rs-empty-actions">
              {hasFilters && <Link className="button button-primary" href="/resources">همهٔ جزوه‌ها</Link>}
              {subject && <Link className="button button-secondary" href={`/questions/subjects/${subject.slug}`}>تست‌های {subject.shortTitle}</Link>}
              <Link className="button button-secondary" href="/free-videos">جلسه‌های رایگان</Link>
            </div>
          </div>
        )}

        <section className="rs-panel" aria-labelledby="resources-free-1406-title">
          <div className="rs-panel-head">
            <h2 id="resources-free-1406-title">جدول منابع رایگان کنکور ارشد کامپیوتر ۱۴۰۶ (شروع بدون هزینه)</h2>
            <p>قبل از خرید هر پکیج یا کتابی، این ۶ منبع رایگان و کلیدی ۱۴۰۶ را همین الان بدون ثبت‌نام امتحان کن:</p>
          </div>
          <div style={{ overflowX: "auto", marginTop: "0.75rem" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--border, #cbd5e1)", textAlign: "right" }}>
                  <th scope="col" style={{ padding: "0.6rem 0.7rem" }}>منبع رایگان ۱۴۰۶</th>
                  <th scope="col" style={{ padding: "0.6rem 0.7rem" }}>پوشش و محتوا</th>
                  <th scope="col" style={{ padding: "0.6rem 0.7rem" }}>هزینه</th>
                  <th scope="col" style={{ padding: "0.6rem 0.7rem" }}>ورود مستقیم</th>
                </tr>
              </thead>
              <tbody>
                {RESOURCES_FREE_PACKS.map((row) => (
                  <tr key={row.href} style={{ borderBottom: "1px solid var(--border, #e2e8f0)" }}>
                    <th scope="row" style={{ padding: "0.6rem 0.7rem", textAlign: "right" }}>{row.item}</th>
                    <td style={{ padding: "0.6rem 0.7rem" }}>{row.scope}</td>
                    <td style={{ padding: "0.6rem 0.7rem", fontWeight: 700, color: "#0f766e" }}>{row.cost}</td>
                    <td style={{ padding: "0.6rem 0.7rem" }}>
                      <Link className="text-link" href={row.href}>{row.cta} ←</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rs-panel" aria-labelledby="resource-comparison-title">
          <div className="rs-panel-head">
            <h2 id="resource-comparison-title">پنج معیار قبل از انتخاب منبع</h2>
            <p>مشهور بودن یا رایگان بودن کافی نیست؛ منبع باید با وضعیت خودت جور باشد.</p>
          </div>
          <ol className="rs-criteria">
            {CRITERIA.map((item, index) => (
              <li key={item.title}>
                <span aria-hidden="true">{toPersianDigits(index + 1)}</span>
                <div><strong>{item.title}</strong><p>{item.text}</p></div>
              </li>
            ))}
          </ol>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.9rem", marginTop: "0.65rem" }}>
            <Link className="text-link" href="/articles/master-computer-references-1406">فهرست کتاب‌های مرجع هر ۱۱ درس ۱۴۰۶ ←</Link>
            <Link className="text-link" href="/guides/master-computer-engineering-subjects-1406">جدول دروس و ضرایب ۱-۲-۴ ←</Link>
            <Link className="text-link" href="/topics">نقشهٔ ۱۳۷ مبحث پرتکرار ←</Link>
            <Link className="text-link" href="/articles/how-to-choose-study-resources">راهنمای کامل انتخاب منبع ←</Link>
          </div>
        </section>

        <section className="rs-panel" id="faq" aria-labelledby="resources-faq-title">
          <div className="rs-panel-head">
            <h2 id="resources-faq-title">پرسش‌های پرتکرار دربارهٔ منابع رایگان کنکور ارشد کامپیوتر ۱۴۰۶</h2>
          </div>
          <div style={{ display: "grid", gap: "0.7rem", marginTop: "0.75rem" }}>
            {RESOURCES_FAQS.map((item) => (
              <details
                key={item.question}
                open={item === RESOURCES_FAQS[0]}
                style={{ border: "1px solid var(--border, #e2e8f0)", borderRadius: "12px", padding: "0.8rem 1rem", background: "var(--surface, #fff)" }}
              >
                <summary style={{ cursor: "pointer", fontWeight: 700 }}>{item.question}</summary>
                <p style={{ marginTop: "0.5rem", lineHeight: 1.85 }}>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="rs-cta">
          <div>
            <h2>آرشیو دفترچهٔ سؤالات و کلید کنکور</h2>
            <p>دفترچهٔ سؤالات و کلید کنکور ارشد و دکتری کامپیوتر از ۱۴۰۵ تا ۱۳۸۴ را به تفکیک سال و گرایش، مستقیم روی سایت ببین یا دانلود کن.</p>
          </div>
          <div className="rs-cta-actions">
            <Link className="button button-primary" href={BOOKLET_ARCHIVE_PATH}>آرشیو دفترچه‌ها و کلیدها ←</Link>
            <Link className="button button-secondary" href="/free-videos">جلسه‌های رایگان</Link>
            <Link className="button button-secondary" href="/questions/subjects">بانک تست</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
