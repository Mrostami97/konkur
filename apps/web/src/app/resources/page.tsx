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
import { toPersianDigits } from "../../lib/format";
import { splitResourceTitle } from "../../lib/resource-description";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import "./resources.css";

export async function generateMetadata({ searchParams: pendingSearchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const searchParams = await pendingSearchParams;
  return pageMetadata({
    title: "جزوه‌ها و منابع رایگان کنکور ارشد کامپیوتر",
    description: "جزوه‌های درس‌نامه و حل تست کنکور ارشد و دکتری کامپیوتر: ساختمان داده و الگوریتم، نظریهٔ زبان‌ها و ماشین‌ها و سیستم‌عامل؛ رایگان یا با نمونهٔ رایگان.",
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
      name: "جزوه‌ها و منابع رایگان کنکور ارشد کامپیوتر",
      description: "جزوه‌های درس‌نامه و حل تست کنکور ارشد و دکتری کامپیوتر: ساختمان داده و الگوریتم، نظریهٔ زبان‌ها و ماشین‌ها و سیستم‌عامل؛ رایگان یا با نمونهٔ رایگان.",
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
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "جزوه‌ها و منابع", item: absoluteUrl("/resources") },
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
          <p className="rs-kicker">کتابخانهٔ منابع</p>
          <h1>{subject ? `جزوه‌ها و منابع ${subject.shortTitle}` : "جزوه‌ها و منابع کنکور کامپیوتر"}</h1>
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
          <Link className="text-link" href="/articles/how-to-choose-study-resources">راهنمای کامل انتخاب منبع ←</Link>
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
