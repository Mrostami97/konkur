import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CiteDataBox } from "../../../../components/CiteDataBox";
import { StructuredData } from "../../../../components/StructuredData";
import { Glyph, type GlyphName } from "../../../../components/SubjectIcon";
import { bookletCollectionsForYear, bookletYears, getBookletEntry } from "../../../../content/exam-booklet-archive";
import { findPhase12Page } from "../../../../content/phase12";
import { BOOKLET_ARCHIVE_PATH, bookletArchiveHref, bookletArchiveSubpages, getBookletArchiveSelection, isIndexableBookletSelection } from "../../../../lib/booklet-archive-routes";
import { faqSchemaFromPairs } from "../../../../lib/faq-schema";
import { toPersianDigits } from "../../../../lib/format";
import { absoluteUrl, datasetCreator, pageMetadata } from "../../../../lib/seo";
import { HostedBookletFiles } from "../HostedBookletFiles";
import { SharedBookletTracks } from "../SharedBookletTracks";
import "../archive.css";

type PageProps = { params: Promise<{ selection?: string[] }> };
type ArchiveSelection = NonNullable<ReturnType<typeof getBookletArchiveSelection>>;
type BookletEntry = NonNullable<ReturnType<typeof getBookletEntry>>;
type BookletSource = BookletEntry["sources"][number];

const title = "دانلود رایگان دفترچه سوالات کنکور ارشد کامپیوتر (۳۱۰ فایل)";
const description =
  "دانلود رایگان ۳۱۰ فایل PDF دفترچه سوالات و کلید کنکور ارشد و دکتری کامپیوتر، IT و علوم کامپیوتر (۱۳۸۴ تا ۱۴۰۵) از سنجش + جدول تطبیق سرفصل ۱۴۰۶.";
const sanjesh = "https://www8.sanjesh.org/noet_tk/";
const collectionIcons: Record<string, GlyphName> = {
  "computer-engineering": "chip",
  "information-technology": "hub",
  "computer-science": "code",
  phd: "book",
};

const BOOKLET_1406_ALIGNMENT: readonly {
  section: string;
  count1405: string;
  status1406: string;
  tone: "keep" | "partial" | "removed" | "added";
  links: readonly { href: string; label: string }[];
}[] = [
  {
    section: "زبان عمومی و تخصصی (انگلیسی)",
    count1405: "۲۵ سؤال",
    status1406: "همه برای ۱۴۰۶ مفید است (ضریب ۱ در ۱۲۷۷ و ۱۲۷۶)",
    tone: "keep",
    links: [{ href: "/questions/subjects/english", label: "بانک تست زبان" }],
  },
  {
    section: "آمار و احتمال مهندسی + ریاضیات گسسته",
    count1405: "۷ + ۶ سؤال (از ۲۰ سؤال ریاضی)",
    status1406: "باقی در ۱۴۰۶ با ضریب ۲؛ ۷ سؤال ریاضی عمومی ۱ و ۲ حذف شده است",
    tone: "partial",
    links: [
      { href: "/questions/subjects/statistics", label: "آمار و احتمال" },
      { href: "/questions/subjects/discrete-math", label: "ریاضیات گسسته" },
    ],
  },
  {
    section: "داده‌ساختارها و الگوریتم‌ها + هوش مصنوعی",
    count1405: "۱۲ + ۸ سؤال",
    status1406: "همه در بستهٔ تخصصی ۱۴۰۶ با ضریب ۴ باقی است",
    tone: "keep",
    links: [
      { href: "/questions/subjects/data-structures-algorithms", label: "داده و الگوریتم" },
      { href: "/questions/subjects/artificial-intelligence", label: "هوش مصنوعی" },
    ],
  },
  {
    section: "نظریهٔ زبان‌ها و ماشین‌ها",
    count1405: "۵ سؤال (کنار ۵ سؤال سیگنال)",
    status1406: "سؤال‌های نظریه با ضریب ۴ باقی است؛ ۵ سؤال سیگنال و سیستم حذف شد",
    tone: "partial",
    links: [{ href: "/questions/subjects/automata", label: "تست‌های نظریه زبان‌ها" }],
  },
  {
    section: "مدارهای منطقی + معماری کامپیوتر",
    count1405: "۷ + ۷ سؤال (کنار ۶ سؤال الکترونیک)",
    status1406: "منطقی و معماری با ضریب ۴ باقی است؛ ۶ سؤال الکترونیک دیجیتال حذف شد",
    tone: "partial",
    links: [
      { href: "/questions/subjects/digital-logic", label: "مدار منطقی" },
      { href: "/questions/subjects/computer-architecture", label: "معماری کامپیوتر" },
    ],
  },
  {
    section: "سیستم‌های عامل",
    count1405: "۷ سؤال",
    status1406: "با ضریب ۴ در هر دو مجموعهٔ ۱۲۷۷ (کامپیوتر) و ۱۲۷۶ (IT) باقی است",
    tone: "keep",
    links: [{ href: "/questions/subjects/operating-systems", label: "تست‌های سیستم‌عامل" }],
  },
  {
    section: "پایگاه داده + شبکه‌های کامپیوتری",
    count1405: "۷ + ۶ سؤال",
    status1406: "از مجموعهٔ مهندسی کامپیوتر (۱۲۷۷) حذف شد؛ برای فناوری اطلاعات (۱۲۷۶) همچنان مهم است",
    tone: "removed",
    links: [
      { href: "/questions/subjects/databases", label: "پایگاه داده (IT)" },
      { href: "/questions/subjects/computer-networks", label: "شبکه (IT)" },
    ],
  },
  {
    section: "جبر خطی + مبانی کامپیوتر و برنامه‌سازی",
    count1405: "۰ سؤال (جدید در ۱۴۰۶)",
    status1406: "به سرفصل ۱۴۰۶ اضافه شده‌اند (جبر خطی ضریب ۲، مبانی برنامه‌سازی ضریب ۴)؛ در دفترچه‌های قدیم ۱۲۷۷ نیستند",
    tone: "added",
    links: [
      { href: "/questions/subjects/linear-algebra", label: "بانک تست جبر خطی" },
      { href: "/questions/subjects/programming-fundamentals", label: "بانک تست مبانی برنامه‌سازی" },
    ],
  },
];

function copyFor({ year, entry, track, path }: ArchiveSelection) {
  const yearLabel = toPersianDigits(year);
  if (path === BOOKLET_ARCHIVE_PATH) return { title, description };
  if (!entry) return {
    title: `دانلود دفترچه و کلید کنکور کامپیوتر ${yearLabel} (ارشد و دکتری)`,
    description: `دانلود رایگان PDF دفترچهٔ سؤالات و کلید نهایی سنجش کنکور ارشد و دکتری کامپیوتر، IT و علوم کامپیوتر سال ${yearLabel} با مشاهدهٔ آنلاین و تطبیق سرفصل ۱۴۰۶.`,
  };
  const prefix = entry.collection.slug === "phd" ? "دکتری " : `${entry.collection.label}، `;
  const label = track ? prefix + track.label : entry.collection.label;
  return {
    title: `دفترچه و کلید ${label} ${yearLabel}`,
    description: track
      ? `مشاهدهٔ آنلاین و دانلود رایگان PDF دفترچهٔ سؤالات و کلید ${label} در آزمون ${yearLabel}، همراه با امکان مطالعهٔ مستقیم روی سایت.`
      : `مشاهدهٔ آنلاین و دانلود رایگان PDF دفترچهٔ سؤالات و کلید آزمون ${label} ${yearLabel}، همراه با لینک تحلیل و تمرین‌های مرتبط.`,
  };
}

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ selection: [] }, ...bookletArchiveSubpages().map(({ selection }) => ({ selection }))];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const selection = getBookletArchiveSelection((await params).selection);
  return selection ? pageMetadata({ ...copyFor(selection), path: selection.path, noIndex: !isIndexableBookletSelection(selection) }) : {};
}

function ExternalBookletSources({ sources, secondary }: { sources: readonly BookletSource[]; secondary: boolean }) {
  return (
    <div className={secondary ? "ba-external-sources" : undefined}>
      {secondary && <h3>منابع مرجع و آرشیو بیرونی</h3>}
      <ul className="ba-source-list" aria-label="منابع مرجع دفترچه و کلید">
        {sources.map((source, index) => (
          <li className="ba-source" key={source.label + source.href}>
            <div>
              <strong>{source.label}</strong>
              {source.detail && <small>{source.detail}</small>}
            </div>
            <a
              href={source.href}
              className={`button ${!secondary && index === 0 ? "button-primary" : "button-secondary"}`}
              aria-label={`${source.label} در منبع`}
              target="_blank"
              rel="noreferrer"
            >
              باز کردن منبع <span aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function GettingStarted() {
  const oldGuide = findPhase12Page("booklets-and-answer-keys");
  const guideSections = oldGuide?.sections.filter((section) => [
    "چک تطبیق",
    "کلید چقدر عوض می‌شود؟",
    "کلید نهایی را از کجا پیدا کنیم؟",
    "اعتراض به کلید اولیه",
  ].includes(section.title)) ?? [];
  return (
    <details className="ba-panel ba-details" id="matching-keys">
      <summary>راهنمای تطبیق دفترچه، کلید اولیه و کلید نهایی</summary>
      {guideSections.map((section) => (
        <div key={section.title}>
          <h3>{section.title}</h3>
          {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          {section.bullets && <ul>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}
          {section.links?.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}
        </div>
      ))}
      <p>برای پیدا کردن فایل جدیدتر، سال و مقطع را در <a href={sanjesh} target="_blank" rel="noreferrer">سامانهٔ دفترچه و کلید سنجش</a> انتخاب کن.</p>
    </details>
  );
}

function YearLinks({ years, year, collection }: { years: readonly number[]; year: number; collection?: string }) {
  return years.map((item) => (
    <Link
      className="ba-year-link"
      key={item}
      href={bookletArchiveHref(item, collection && getBookletEntry(item, collection) ? collection : undefined)}
      aria-current={item === year ? "true" : undefined}
      prefetch={false}
    >
      {toPersianDigits(item)}
    </Link>
  ));
}

export default async function BookletArchivePage({ params }: PageProps) {
  const selection = getBookletArchiveSelection((await params).selection);
  if (!selection) notFound();

  const { year, entry, track, path } = selection;
  const yearLabel = toPersianDigits(year);
  const isArchive = path === BOOKLET_ARCHIVE_PATH;
  const archiveFaq = isArchive ? (findPhase12Page("booklets-and-answer-keys")?.faq ?? []) : [];
  const faqSchema = isArchive && archiveFaq.length >= 2 ? faqSchemaFromPairs(archiveFaq, absoluteUrl(BOOKLET_ARCHIVE_PATH)) : null;
  const collections = bookletCollectionsForYear(year);
  const featured = entry ?? getBookletEntry(year, collections[0]?.slug ?? "");
  const hostedFiles = track?.hostedFiles ?? featured?.hostedFiles ?? [];
  const externalSources = track?.sources ?? featured?.sources ?? [];
  const tracks = featured?.tracks ?? [];
  const individualTracks = tracks.filter((item) => Boolean(item.hostedFiles?.length || item.sources?.length));
  const practiceTracks = tracks.filter((item) => !item.hostedFiles?.length && !item.sources?.length);
  const copy = copyFor(selection);
  const olderYears = bookletYears.slice(6);
  const contextTitle = `${track ? `${featured?.collection.slug === "phd" ? "دکتری " : ""}${track.label}` : featured?.collection.label ?? ""} ${yearLabel}`.trim();
  const breadcrumb = [
    { path: "/", label: "خانه" },
    { path: BOOKLET_ARCHIVE_PATH, label: "آرشیو دفترچه‌ها" },
    ...(!isArchive ? [{ path: bookletArchiveHref(year), label: yearLabel }] : []),
    ...(entry ? [{ path: bookletArchiveHref(year, entry.collection.slug), label: entry.collection.label }] : []),
    ...(entry && track ? [{ path, label: track.label }] : []),
  ];

  const structured: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${absoluteUrl(path)}#webpage`,
      name: copy.title,
      description: copy.description,
      url: absoluteUrl(path),
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      ...(hostedFiles.length > 0
        ? {
            mainEntity: {
              "@type": "ItemList",
              name: `فایل‌های PDF ${copy.title}`,
              numberOfItems: hostedFiles.length,
              itemListElement: hostedFiles.map((file, index) => ({
                "@type": "ListItem",
                position: index + 1,
                item: {
                  "@type": "DigitalDocument",
                  name: file.label,
                  encodingFormat: "application/pdf",
                  inLanguage: "fa-IR",
                  isAccessibleForFree: true,
                  url: absoluteUrl(`/api/resources/${encodeURIComponent(file.slug)}/content?download=1`),
                },
              })),
            },
          }
        : {}),
    },
    ...(isArchive
      ? [
          {
            "@context": "https://schema.org",
            "@type": "Dataset",
            "@id": `${absoluteUrl(BOOKLET_ARCHIVE_PATH)}#dataset`,
            name: "آرشیو دفترچه‌ها و کلیدهای کنکور ارشد و دکتری کامپیوتر (۱۳۸۴ تا ۱۴۰۵)",
            description: copy.description,
            url: absoluteUrl(BOOKLET_ARCHIVE_PATH),
            inLanguage: "fa-IR",
            isAccessibleForFree: true,
            license: absoluteUrl("/source-policy"),
            creator: datasetCreator(),
          },
        ]
      : []),
    ...(faqSchema ? [faqSchema] : []),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumb.map((item, index) => ({
        "@type": "ListItem", position: index + 1, name: item.label, item: absoluteUrl(item.path),
      })),
    },
  ];

  return (
    <main className="booklet-archive" data-booklet-archive>
      <StructuredData data={structured} />
      <header className="ba-hero">
        <div className="ba-shell ba-hero-content">
          <div>
            <nav aria-label="مسیر صفحه">
              <ol className="ba-crumbs">
                {breadcrumb.map((item) => (
                  <li key={item.path}>
                    {item.path === path ? <span aria-current="page">{item.label}</span> : <Link href={item.path}>{item.label}</Link>}
                  </li>
                ))}
              </ol>
            </nav>
            <h1>
              {isArchive
                ? "دانلود رایگان دفترچه سوالات کنکور ارشد کامپیوتر (آرشیو دفترچه‌های کنکور کامپیوتر)"
                : copy.title}
            </h1>
            <p>{copy.description}</p>
          </div>
          <div className="ba-year-stamp" aria-hidden="true"><Glyph name="doc" />{yearLabel}</div>
        </div>
      </header>
      <div className="ba-shell ba-body">
        <section aria-labelledby="ba-years-title">
          <h2 id="ba-years-title">سال آزمون</h2>
          <nav className="ba-years" aria-labelledby="ba-years-title">
            <YearLinks years={bookletYears.slice(0, 6)} year={year} collection={entry?.collection.slug} />
            {olderYears.length > 0 && (
              <details className="ba-more-years" open={olderYears.includes(year) || undefined}>
                <summary>سال‌های قبل ({toPersianDigits(olderYears[0])} تا {toPersianDigits(olderYears[olderYears.length - 1])})</summary>
                <div className="ba-pills"><YearLinks years={olderYears} year={year} collection={entry?.collection.slug} /></div>
              </details>
            )}
          </nav>
        </section>
        <section aria-labelledby="ba-collections-title">
          <h2 id="ba-collections-title">مجموعه‌های آزمون {yearLabel}</h2>
          <nav className="ba-collection-grid" aria-labelledby="ba-collections-title">
            {collections.map((collection) => (
              <Link
                className="ba-collection"
                href={bookletArchiveHref(year, collection.slug)}
                key={collection.slug}
                aria-current={featured?.collection.slug === collection.slug ? (entry ? "page" : "true") : undefined}
                prefetch={false}
              >
                <span className="ba-icon"><Glyph name={collectionIcons[collection.slug] ?? "doc"} /></span>
                <strong>{collection.label}</strong>
                {collection.code && <small>کد {toPersianDigits(collection.code)}</small>}
              </Link>
            ))}
          </nav>
        </section>
        {featured && (
          <section className="ba-panel" aria-labelledby="ba-files-title">
            <div className="ba-panel-head">
              <span className="ba-icon"><Glyph name="doc" /></span>
              <div>
                <p className="ba-note">آزمون {yearLabel}</p>
                <h2 id="ba-files-title">{track?.label ?? featured.collection.label}</h2>
              </div>
            </div>
            {(track?.description ?? featured.description) && <p>{track?.description ?? featured.description}</p>}
            {hostedFiles.length > 0 && <HostedBookletFiles files={hostedFiles} contextTitle={contextTitle} />}
            {individualTracks.length > 0 && (
              <div className="ba-tracks">
                <h3>دفترچه‌های مستقل</h3>
                <nav className="ba-pills" aria-label="دفترچهٔ رشته یا گرایش">
                  {individualTracks.map((item) => (
                    <Link
                      className="ba-pill"
                      key={item.slug}
                      href={bookletArchiveHref(year, featured.collection.slug, item.slug)}
                      aria-current={item.slug === track?.slug ? "page" : undefined}
                      prefetch={false}
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
                {!track && (
                  <ul className="ba-source-list" aria-label={`فهرست دفترچه‌های ${featured.collection.label} ${yearLabel}`}>
                    {individualTracks.map((item) => (
                      <li className="ba-source" key={item.slug}>
                        <div>
                          <strong>{item.label}</strong>
                          {item.hostedFiles && item.hostedFiles.length > 0 && (
                            <small>
                              {toPersianDigits(item.hostedFiles.length)} فایل روی سایت:{" "}
                              {item.hostedFiles.map((file) => file.label).join(" · ")}
                            </small>
                          )}
                        </div>
                        <Link
                          href={bookletArchiveHref(year, featured.collection.slug, item.slug)}
                          className="button button-primary"
                          prefetch={false}
                        >
                          مشاهده و دانلود ←
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            {practiceTracks.length > 0 && <SharedBookletTracks key={year + featured.collection.slug} tracks={practiceTracks} />}
            {track?.practicePath && <Link className="text-link" href={track.practicePath}>تمرین مرتبط ←</Link>}
            {externalSources.length > 0 && (
              <ExternalBookletSources sources={externalSources} secondary={hostedFiles.length > 0 || individualTracks.length > 0} />
            )}
          </section>
        )}
        {(isArchive || (year >= 1400 && featured?.collection.slug !== "phd")) && (
          <section className="ba-panel" aria-labelledby="ba-1406-map-title" id="ba-1406-map">
            <h2 id="ba-1406-map-title">کدام سؤالات دفترچه‌های ۱۴۰۰ تا ۱۴۰۵ برای کنکور ارشد ۱۴۰۶ به کار می‌آید؟</h2>
            <p>
              چون ساختار مجموعهٔ مهندسی و علم کامپیوتر (کد ۱۲۷۷) در سال ۱۴۰۶ تغییر کرده است، هنگام حل دفترچه‌های سال‌های قبل طبق جدول زیر سؤالات باقی‌مانده را جدا کن و برای دو درس جدید به بانک سؤال ۱۴۰۶ برو:
            </p>
            <div className="ba-table-wrap" tabIndex={0} role="region" aria-labelledby="ba-1406-map-title">
              <table className="ba-table">
                <caption>تطبیق بخش‌های دفترچهٔ کنکور ارشد کامپیوتر ۱۴۰۰ تا ۱۴۰۵ با سرفصل و ضرایب ۱۴۰۶ (کد ۱۲۷۷)</caption>
                <thead>
                  <tr>
                    <th scope="col">بخش / درس در دفترچه‌های قدیم</th>
                    <th scope="col">تعداد سؤال در ۱۴۰۵</th>
                    <th scope="col">وضعیت در کنکور ۱۴۰۶</th>
                    <th scope="col">تمرین تفکیک‌شده</th>
                  </tr>
                </thead>
                <tbody>
                  {BOOKLET_1406_ALIGNMENT.map((row) => (
                    <tr key={row.section}>
                      <th scope="row">{row.section}</th>
                      <td>{row.count1405}</td>
                      <td>
                        <span className="ba-status" data-tone={row.tone}>{row.status1406}</span>
                      </td>
                      <td>
                        <span className="ba-inline-links">
                          {row.links.map((link) => (
                            <Link key={link.href} href={link.href}>{link.label}</Link>
                          ))}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="ba-note">
              جزئیات کامل تغییرات دروس و ضرایب در <Link href="/">مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶</Link> و <Link href="/guides/master-exam-changes-1406">صفحهٔ تغییرات کنکور ارشد کامپیوتر ۱۴۰۶</Link> و آمار ۱۷ساله در <Link href="/budget">بودجه‌بندی کنکور ارشد ۱۴۰۶</Link>، <Link href="/topics">مباحث پرتکرار هر درس</Link> و <Link href="/report-cards">کارنامه‌های ۱۴۰۴ و ۱۴۰۵</Link> آمده است.
            </p>
          </section>
        )}
        {year >= 1400 && (
          <section className="ba-panel" aria-labelledby="ba-related-title">
            <h2 id="ba-related-title">تحلیل، کلید و پاسخ تشریحی کنکور {yearLabel}</h2>
            <p>
              در کنار فایل دفترچهٔ {yearLabel}، تحلیل آماری کارنامه‌ها، کلید نهایی و تمرین تست‌های همین سال را هم در سایت ببین:
            </p>
            <ul className="ba-source-list">
              {year <= 1405 && (
                <li className="ba-source">
                  <div>
                    <strong>تحلیل کنکور ارشد مهندسی کامپیوتر {yearLabel}</strong>
                    <small>تعداد تست هر درس، سختی آزمون و درصد لازم برای هر رتبه در سال {yearLabel}</small>
                  </div>
                  <Link href={`/articles/exam-${year}-analysis`} className="button button-secondary">دیدن تحلیل ←</Link>
                </li>
              )}
              {(year === 1404 || year === 1405) && (
                <li className="ba-source">
                  <div>
                    <strong>پاسخ تشریحی سؤالات کنکور ارشد کامپیوتر {yearLabel}</strong>
                    <small>کلید پاسخ‌برگ، تغییرات کلید نهایی و لینک پاسخ تشریحی هر درس</small>
                  </div>
                  <Link href={`/articles/konkur-${year}-computer-engineering-solutions`} className="button button-secondary">دیدن پاسخ‌ها ←</Link>
                </li>
              )}
              <li className="ba-source">
                <div>
                  <strong>کلید نهایی و سؤالات حذفی و دوکلیدی</strong>
                  <small>کلید تجمیعی ۱۴۰۰ تا ۱۴۰۵ و فهرست کامل سؤالات حذف‌شده و تغییرکلید</small>
                </div>
                <Link href="/articles/master-computer-answer-keys" className="button button-secondary">کلید و حذفی‌ها ←</Link>
              </li>
              <li className="ba-source">
                <div>
                  <strong>بانک سؤال فصل‌به‌فصل و بودجه‌بندی ۱۴۰۶</strong>
                  <small>تمرین تست‌های همین سال‌ها به تفکیک درس و فصل‌های سرفصل ۱۴۰۶</small>
                </div>
                <Link href="/questions/subjects" className="button button-secondary">ورود به بانک سؤال ←</Link>
              </li>
              <li className="ba-source">
                <div>
                  <strong>ماشین‌حساب درصد نمرهٔ منفی و میانگین وزنی ۱۴۰۶</strong>
                  <small>پس از حل دفترچه، درصد واقعی ۱/۳، میانگین ۱-۲-۴ یا ۱-۵-۵ و زمان‌بندی جلسه را حساب کن</small>
                </div>
                <Link href="/percent-calculator" className="button button-secondary">محاسبهٔ درصد ←</Link>
              </li>
              <li className="ba-source">
                <div>
                  <strong>بانک ۱٬۹۸۲ کارنامهٔ واقعی ارشد ۱۴۰۴ و ۱۴۰۵</strong>
                  <small>درصد دفترچه‌ای که زدی را مستقیم با میانهٔ رتبه‌های زیر ۱۰۰ و زیر ۳۰۰ بسنج</small>
                </div>
                <Link href="/report-cards" className="button button-secondary">مشاهدهٔ کارنامه‌ها ←</Link>
              </li>
              <li className="ba-source">
                <div>
                  <strong>دوره‌ها و بانک ۸٬۱۲۳ تست تشریحی (اول رایگان، بعد حداقل هزینه)</strong>
                  <small>دفترچه‌ها و نمونهٔ تست‌ها کاملاً رایگان‌اند؛ اگر راضی بودی فقط همان درس مورد نیازت را با حداقل هزینه فعال کن</small>
                </div>
                <Link href="/products" className="button button-secondary">مشاهدهٔ محصولات ←</Link>
              </li>
            </ul>
          </section>
        )}
        {isArchive ? (
          <>
            <GettingStarted />
            {archiveFaq.length > 0 && (
              <section className="ba-panel" aria-labelledby="ba-faq-title" id="faq">
                <h2 id="ba-faq-title">پرسش‌های پرتکرار دربارهٔ دفترچه و کلید کنکور</h2>
                <div className="ba-faq-list">
                  {archiveFaq.map((item) => (
                    <div className="ba-faq-item" key={item.question}>
                      <h3>{item.question}</h3>
                      <p>{item.answer}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        ) : (
          <Link className="text-link" href={BOOKLET_ARCHIVE_PATH + "#matching-keys"}>راهنمای تطبیق دفترچه و کلید ←</Link>
        )}
        <CiteDataBox
          url={absoluteUrl(BOOKLET_ARCHIVE_PATH)}
          label="آرشیو دفترچه‌های کنکور ارشد و دکتری کامپیوتر (۱۳۸۴ تا ۱۴۰۵) — کنکور کامپیوتر"
        />
        <footer className="ba-credit">
          از <a href="https://t.me/rayanazmoon" target="_blank" rel="noreferrer">کانال رایان آزمون</a> و سید علی حسینی، مدیر کانال، برای گردآوری و در دسترس قرار دادن دفترچه‌ها و کلیدهای سال‌های گذشته سپاسگزاریم.
        </footer>
      </div>
    </main>
  );
}
