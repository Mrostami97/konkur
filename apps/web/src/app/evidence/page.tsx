import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { StructuredData } from "../../components/StructuredData";
import { EvidenceScorecard } from "../../components/EvidenceScorecard";
import { Glyph } from "../../components/SubjectIcon";
import { VideoPlayer } from "../../components/video/VideoPlayer";
import {
  alignmentEvidence,
  bahmaniEvidence,
  evidenceStats,
  matchedQuestions,
  questionDesignEvidence,
  studentResults,
  studentVideo,
  type EvidenceDocument,
} from "../../content/evidence";
import { toEnglishDigits, toPersianDigits } from "../../lib/format";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import "./evidence.css";

export const metadata: Metadata = pageMetadata({
  title: "نتایج شاگردان و تطبیق کلاس با کنکور همراه با سند",
  description:
    "سؤال تألیفی ۱۴۰۱، تطبیق ۹ از ۱۲ تست ۱۴۰۵، کارنامهٔ رتبه‌برترها، نظر صوتی دانشجوی دکتری میشیگان‌تک دربارهٔ نظریه و ویدیوی همایش اپلای.",
  path: "/evidence",
});

const thesisUrl =
  "https://library.sharif.ir/parvan/resource/503037/%D9%85%D8%B3%D8%A7%DB%8C%D9%84-%D8%A8%D9%87%DB%8C%D9%86%D9%87%E2%80%8C%D8%B3%D8%A7%D8%B2%DB%8C-%D8%B4%D8%A8%DA%A9%D9%87-%D8%B1%D9%88%DB%8C-%D9%85%D9%86%D8%A7%D8%A8%D8%B9-%D8%A7%D9%81%D8%B1%D8%A7%D8%B2%D8%B4%D8%AF%D9%87/&from=search&&query=%D9%85%D8%AD%D9%85%D8%AF%20%D8%B1%D8%B3%D8%AA%D9%85%DB%8C&collectionPID=9&count=20&execute=true";

// Within a year: a subject percent first, then the full scorecards, then what
// the class did -- so each kind of card sits together instead of alternating.
const CATEGORY_ORDER: EvidenceDocument["category"][] = ["نتایج دانشجویان", "کارنامه", "طراحی سؤال", "تطبیق سؤال", "آموزش"];

const yearNumber = (year: string) => Number(toEnglishDigits(year)) || 0;

const timeline = [questionDesignEvidence, alignmentEvidence, ...studentResults, ...matchedQuestions]
  .reduce<{ year: string; items: EvidenceDocument[] }[]>((groups, item) => {
    const group = groups.find((row) => row.year === item.year);
    if (group) group.items.push(item);
    else groups.push({ year: item.year, items: [item] });
    return groups;
  }, [])
  // Newest konkur first; posts with no known year close the timeline.
  .sort((a, b) => yearNumber(b.year) - yearNumber(a.year))
  .map((group) => ({
    ...group,
    items: [...group.items].sort((a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category)),
  }));

const videoYear = "۱۴۰۳";

function summaryOf(items: EvidenceDocument[]) {
  const results = items.filter((item) => item.student || item.category === "کارنامه").length;
  const classwork = items.length - results;
  return [
    results > 0 ? `${toPersianDigits(results)} نتیجهٔ شاگرد` : null,
    classwork > 0 ? `${toPersianDigits(classwork)} سند از کلاس` : null,
  ].filter(Boolean).join(" · ");
}

const headline = studentResults.filter((item) => item.student && item.hero && item.category === "کارنامه");
const orderedDocuments = timeline.flatMap((group) => group.items);

const EVIDENCE_FAQS = [
  {
    question: "آیا مستندات تطبیق سؤالات کنکور و کارنامه‌های این صفحه همراه با سند اصلی هستند؟",
    answer:
      "بله؛ کنار هر ادعا (از سؤال تألیفی سال ۱۴۰۱ و تطبیق ۹ از ۱۲ تست داده‌ساختار و الگوریتم کنکور ۱۴۰۵ تا کارنامه‌های شاگردان)، تصویر سند اصلی و ارجاع دقیق سال و شمارهٔ سؤال منتشر شده است تا خود داوطلب مستقلاً بررسی کند.",
  },
  {
    question: "نظر دانشجوی دکتری دانشگاه میشیگان‌تک دربارهٔ دورهٔ نظریهٔ زبان‌ها و ویدیوی همایش اپلای کجاست؟",
    answer:
      "در همین صفحه (بخش #bahmani-michigan-tech) پیام صوتی ۵۰ ثانیه‌ای سرکار خانم بهمنی (دانشجوی دکتری علوم کامپیوتر و هوش مصنوعی میشیگان‌تک آمریکا، کسب نمرهٔ A با ۹۴+ از ۱۰۰ در درس دکتری TOC) به‌همراه متن کامل ویس و ویدیوی ۷۵ دقیقه‌ای همایش اپلای هوش مصنوعی به‌صورت رایگان قابل پخش است.",
  },
  {
    question: "چطور پیش از خرید دوره یا بانک تست، کیفیت تدریس را رایگان امتحان کنم؟",
    answer:
      "سیاست کنکور کامپیوتر «اول کاملاً رایگان استفاده و امتحان کن، بعد اگر راضی بودی با حداقل هزینه بخر» است: ابتدا ۱۶ فیلم رایگان (/free-videos)، درس‌نامه‌ها، ۳۱۰ دفترچه PDF و تست‌های نمونه را بدون ثبت‌نام امتحان کن و تنها در صورت رضایت تک‌درس یا بانک کامل را از /products تهیه کن.",
  },
  {
    question: "نتایج شاگردان در این صفحه و صفحهٔ نتایج چگونه ثبت می‌شوند؟",
    answer:
      "نتایج تنها با رضایت خود شاگرد و بدون افشای اطلاعات غیرضروری منتشر می‌شوند و هیچ عددی به‌عنوان تضمین رتبه ارائه نمی‌شود؛ فهرست کامل نتایج به تفکیک سال در /results در دسترس است.",
  },
] as const;

const evidenceFaqSchema = faqSchemaFromPairs([...EVIDENCE_FAQS], absoluteUrl("/evidence"));

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${absoluteUrl("/evidence")}#webpage`,
    name: "نتایج شاگردان و تطبیق کلاس با کنکور",
    description: "سؤال تألیفی محمد رستمی در کنکور ۱۴۰۱، تطبیق ۹ از ۱۲ تست داده‌ساختار و الگوریتم ۱۴۰۵ با کلاس و کارنامهٔ شاگردان؛ هرکدام همراه با تصویر سند اصلی.",
    url: absoluteUrl("/evidence"),
    inLanguage: "fa-IR",
    isPartOf: { "@id": absoluteUrl("/#website") },
    // The Person is described in full on /about; referencing its @id keeps one identity.
    about: { "@id": absoluteUrl("/about#mohammad-rostami") },
    mainEntity: {
      "@type": "ItemList",
      name: "مستندات کلاس‌های محمد رستمی",
      description: "نتایج شاگردان و سؤال‌هایی از کنکور که سر کلاس کار شده بود، هرکدام کنار تصویر سند اصلی‌اش.",
      numberOfItems: orderedDocuments.length,
      itemListElement: orderedDocuments.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.title,
        url: absoluteUrl(`/evidence#${item.id}`),
      })),
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "@id": `${absoluteUrl("/evidence")}#video`,
    name: studentVideo.title,
    description: studentVideo.description,
    thumbnailUrl: [absoluteUrl("/evidence/phd-1403-karnameh.jpg")],
    contentUrl: absoluteUrl(studentVideo.src),
    duration: "PT1M30S",
    uploadDate: "2026-09-23T00:00:00+03:30",
    inLanguage: "fa-IR",
    publisher: { "@id": absoluteUrl("/#organization") },
  },
  {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "@id": `${absoluteUrl("/evidence")}#bahmani-seminar-video`,
    name: bahmaniEvidence.seminar.title,
    description: bahmaniEvidence.seminar.description,
    thumbnailUrl: [absoluteUrl(bahmaniEvidence.photo.src)],
    embedUrl: bahmaniEvidence.seminar.embedUrl,
    url: bahmaniEvidence.seminar.watchUrl,
    duration: bahmaniEvidence.seminar.isoDuration,
    uploadDate: "2026-12-26T00:00:00+03:30",
    inLanguage: "fa-IR",
    isAccessibleForFree: true,
    publisher: { "@id": absoluteUrl("/#organization") },
  },
  {
    "@context": "https://schema.org",
    "@type": "AudioObject",
    "@id": `${absoluteUrl("/evidence")}#bahmani-toc-voice`,
    name: bahmaniEvidence.voice.title,
    description: bahmaniEvidence.voice.description,
    contentUrl: absoluteUrl(bahmaniEvidence.voice.src),
    encodingFormat: "audio/ogg",
    duration: bahmaniEvidence.voice.isoDuration,
    transcript: bahmaniEvidence.voice.transcript,
    uploadDate: "2026-12-26T00:00:00+03:30",
    inLanguage: "fa-IR",
    isAccessibleForFree: true,
    publisher: { "@id": absoluteUrl("/#organization") },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "مستندات و نتایج", item: absoluteUrl("/evidence") },
    ],
  },
  ...(evidenceFaqSchema ? [evidenceFaqSchema] : []),
];

export default function EvidencePage() {
  return (
    <main className="page-container ev-page">
      <StructuredData data={jsonLd} />

      <section className="ev-hero" aria-labelledby="evidence-title">
        <div className="ev-hero-copy">
          <span className="ev-eyebrow"><Glyph name="shield" />سند، نه ادعا</span>
          <h1 id="evidence-title">هر عددی که از کلاس‌هایم می‌گویم، اینجا کنار سندش است</h1>
          <p>
            نتایج شاگردان، سؤال‌هایی از کنکور که پیش‌تر در کلاس کار شده بود، و سؤالی که تألیف کرده بودم و در کنکور ۱۴۰۱
            آمد؛ از تازه‌ترین سال به قدیمی‌تر. هر کارت، سند اصلی‌اش را همراه دارد. خودت ببین و قضاوت کن.
          </p>
        </div>
        {headline.length > 0 && (
          <ul className="ev-wall" aria-label="چند نتیجهٔ شاگردان">
            {headline.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`}>
                  <b>{item.hero!.value}</b>
                  <span>{item.hero!.label}</span>
                  <small>{item.student} · {item.year}</small>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="ev-stats" aria-label="خلاصهٔ مستندات">
        {evidenceStats.map((stat) => (
          <div className={`ev-stat ev-stat-${stat.tone}`} key={stat.label}>
            <b>{stat.value}</b>
            <span>{stat.label}</span>
            <small>{stat.detail}</small>
          </div>
        ))}
      </section>

      <aside className="ev-honesty" aria-label="پیش از خواندن">
        <Glyph name="flag" />
        <div>
          <strong>پیش از اینکه به این عددها تکیه کنی</strong>
          <p>
            همهٔ این موارد از آرشیو خودم در تلگرام آمده‌اند و هیچ نهاد مستقلی تأییدشان نکرده؛ من هم از آن‌ها برای معرفی
            کلاس‌هایم استفاده می‌کنم، پس حق داری با تردید نگاهشان کنی. هر مورد یک نمونه است، از یک درس و یک سال، و قول
            نمی‌دهد نتیجهٔ تو هم همین شود. سند اصلی کنار هر کارت هست.
          </p>
        </div>
      </aside>

      <nav className="ev-years" aria-label="پرش به سال">
        <a href={`#${bahmaniEvidence.id}`}>
          <b>دکتری آمریکا</b>
          <span>ویس + همایش</span>
        </a>
        {timeline.map((group) => (
          <a href={`#year-${group.year === "—" ? "undated" : toEnglishDigits(group.year)}`} key={group.year}>
            <b>{group.year === "—" ? "بدون سال" : group.year}</b>
            <span>{toPersianDigits(group.items.length)} سند</span>
          </a>
        ))}
      </nav>

      <section className="ev-intl" id={bahmaniEvidence.id} aria-labelledby="bahmani-title">
        <header className="ev-intl-head">
          <div className="ev-intl-profile">
            <Image
              src={bahmaniEvidence.photo.src}
              alt={bahmaniEvidence.photo.alt}
              width={bahmaniEvidence.photo.width}
              height={bahmaniEvidence.photo.height}
              className="ev-intl-photo"
            />
            <div className="ev-intl-meta">
              <span className="ev-eyebrow"><Glyph name="trophy" />شاهد صوتی و ویدیویی · دکتری آمریکا</span>
              <h2 id="bahmani-title">{bahmaniEvidence.name} — {bahmaniEvidence.gradeBadge}</h2>
              <p className="ev-intl-cred">{bahmaniEvidence.credential}</p>
              <p className="ev-intl-course">
                منبع مورد استفاده: <strong>{bahmaniEvidence.courseUsed}</strong>
              </p>
              <div className="ev-intl-links">
                <Link href="/subjects/automata">درس نظریه زبان‌ها و ماشین‌ها ←</Link>
                <Link href="/apply">بانک آمار واقعی اپلای ←</Link>
              </div>
            </div>
          </div>

          <div className="ev-voice-box">
            <div className="ev-voice-head">
              <strong>{bahmaniEvidence.voice.title}</strong>
              <span>{bahmaniEvidence.voice.duration}</span>
            </div>
            <p className="ev-voice-lead">{bahmaniEvidence.voice.description}</p>
            <audio controls preload="metadata" className="ev-audio" aria-label={bahmaniEvidence.voice.title}>
              <source src={bahmaniEvidence.voice.src} type="audio/ogg; codecs=opus" />
              <source src={bahmaniEvidence.voice.src} type="audio/ogg" />
              مرورگر شما از پخش مستقیم فایل صوتی پشتیبانی نمی‌کند؛{" "}
              <a href={bahmaniEvidence.voice.src} download>دانلود فایل صوتی</a>.
            </audio>
            <blockquote className="ev-transcript">
              <span className="ev-transcript-label">متن کامل پیام صوتی</span>
              <p>«{bahmaniEvidence.voice.transcript}»</p>
            </blockquote>
            <div className="ev-voice-foot">
              <a href={bahmaniEvidence.voice.src} download>دانلود فایل صوتی (OGG) ↓</a>
              <Link href="/courses">اول رایگان دوره را امتحان کن ←</Link>
            </div>
          </div>
        </header>

        <div className="ev-seminar">
          <div className="ev-seminar-copy">
            <span className="ev-eyebrow"><Glyph name="play" />ویدیوی کامل همایش · {bahmaniEvidence.seminar.duration}</span>
            <h3>{bahmaniEvidence.seminar.title}</h3>
            <p>{bahmaniEvidence.seminar.description}</p>
            <div className="ev-seminar-outline">
              <strong>رئوس مطالب همایش:</strong>
              <ol>
                {bahmaniEvidence.seminar.topics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ol>
            </div>
            <div className="ev-seminar-actions">
              <a
                className="button button-light"
                href={bahmaniEvidence.seminar.watchUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                مشاهده یا دانلود در گوگل درایو ↗
              </a>
              <Link className="button evidence-cta-secondary" href="/apply">
                آمار ۱٬۱۳۶ تصمیم اپلای
              </Link>
            </div>
          </div>

          <div className="ev-embed-wrap">
            <iframe
              className="ev-embed-frame"
              src={bahmaniEvidence.seminar.embedUrl}
              title={bahmaniEvidence.seminar.title}
              allow="autoplay; fullscreen"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </div>
      </section>

      <div className="ev-timeline">
        {timeline.map((group) => {
          const anchor = group.year === "—" ? "undated" : toEnglishDigits(group.year);
          return (
            <section className="ev-year" id={`year-${anchor}`} aria-labelledby={`year-${anchor}-title`} key={group.year}>
              <header className="ev-year-head">
                <span className="ev-year-num" aria-hidden="true">{group.year === "—" ? "؟" : group.year}</span>
                <div>
                  <h2 id={`year-${anchor}-title`}>{group.year === "—" ? "بدون سال مشخص" : `کنکور ${group.year}`}</h2>
                  <p>{summaryOf(group.items)}</p>
                </div>
              </header>

              <div className="ev-grid">
                {group.items.map((item) => <EvidenceScorecard item={item} key={item.id} />)}
              </div>

              {group.year === videoYear && (
                <section className="ev-video" aria-labelledby="student-video">
                  <div>
                    <span className="ev-eyebrow"><Glyph name="play" />ویدیو · {studentVideo.duration}</span>
                    <h3 id="student-video">{studentVideo.title}</h3>
                    <p>{studentVideo.description}</p>
                  </div>
                  <VideoPlayer src={studentVideo.src} title={studentVideo.title} />
                </section>
              )}
            </section>
          );
        })}
      </div>

      <section className="surface-card evidence-author">
        <Image src="/brand/mohammad-rostami.png" alt="محمد رستمی" width={72} height={72} style={{ objectFit: "cover" }} />
        <div>
          <strong>محمد رستمی</strong>
          <p>
            کارشناس ارشد نرم‌افزار، گرایش الگوریتم و محاسبات، از دانشگاه صنعتی شریف و چند ترم دستیار آموزشی همان‌جا.{" "}
            <a className="text-link" href={thesisUrl} target="_blank" rel="noreferrer">پایان‌نامه در کتابخانهٔ شریف ↗</a>
          </p>
        </div>
        <Link className="text-link" href="/about">بیشتر دربارهٔ من ←</Link>
      </section>

      <section className="surface-card" aria-labelledby="evidence-faq-title" style={{ marginTop: "1.5rem" }}>
        <h2 id="evidence-faq-title" style={{ marginBottom: "0.75rem" }}>پرسش‌های رایج دربارهٔ مستندات تدریس و نتایج شاگردان</h2>
        <div className="faq-list">
          {EVIDENCE_FAQS.map((item) => (
            <details key={item.question} className="faq-item">
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="about-cta">
        <div>
          <span className="eyebrow eyebrow-dark">قدم بعدی</span>
          <h2>به‌جای عددها، اول کاملاً رایگان خود کلاس را امتحان کن</h2>
          <p>
            ویدیوها، ابزارهای <Link className="text-link" href="/">مرجع کنکور ارشد کامپیوتر ۱۴۰۶</Link> و بخش‌های رایگان هر درس را ببین و اگر راضی بودی با حداقل هزینه از{" "}
            <Link className="text-link" href="/products">محصولات کنکور کامپیوتر</Link> تهیه کن، یا یک جلسهٔ مشاوره بگذار.
          </p>
        </div>
        <div className="evidence-cta-actions">
          <Link className="button button-light" href="/free-videos">ویدیوهای رایگان</Link>
          <Link className="button evidence-cta-secondary" href="/products">محصولات (شروع رایگان)</Link>
          <Link className="button evidence-cta-secondary" href="/results">جدول رتبه‌های شاگردان</Link>
          <Link className="button evidence-cta-secondary" href="/consultations">مشاوره با من</Link>
        </div>
      </section>
    </main>
  );
}
