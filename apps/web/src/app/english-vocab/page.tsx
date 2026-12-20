import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { PublicBreadcrumbs } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { KONKUR_ENGLISH_VOCAB, VOCAB_CATEGORIES, type VocabCategory } from "../../content/english-vocab";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { toPersianDigits } from "../../lib/format";
import { absoluteUrl, datasetCreator, pageMetadata, SITE_NAME } from "../../lib/seo";
import { VocabTrainer } from "./VocabTrainer";
import "./vocab.css";

export const revalidate = 300;

const PATH = "/english-vocab";
const VOCAB_TITLE = "واژگان پرتکرار زبان کنکور ارشد کامپیوتر + فلش‌کارت رایگان";
const VOCAB_DESCRIPTION =
  "بانک رایگان ۱۲۰ واژهٔ پرتکرار زبان عمومی و تخصصی کنکور ارشد کامپیوتر، IT و علوم کامپیوتر با معنی، مترادف، مثال، آزمون ۴گزینه‌ای و فلش‌کارت مرور فاصله‌دار.";

export const metadata: Metadata = pageMetadata({
  title: VOCAB_TITLE,
  description: VOCAB_DESCRIPTION,
  path: PATH,
});

const VOCAB_FAQS = [
  {
    question: "در کنکور ارشد کامپیوتر ۱۴۰۶ چند سؤال از زبان می‌آید و ضریب آن چقدر است؟",
    answer:
      "در کنکور ارشد مهندسی کامپیوتر (کد ۱۲۷۷) و فناوری اطلاعات (کد ۱۲۷۶) به‌طور معمول ۲۵ سؤال زبان (۱۰ واژگان، ۵ کلوزتست و ۱۰ درک مطلب تخصصی) با ضریب ۱ و در علوم کامپیوتر (کد ۱۲۰۹) با ضریب ۲ مطرح می‌شود.",
  },
  {
    question: "فلش‌کارت مرور فاصله‌دار این صفحه چطور کار می‌کند؟",
    answer:
      "هر لغت را می‌بینی، معنی فارسی و مترادفش را با خودت مرور می‌کنی و صادقانه میزان یادآوری‌ات را می‌زنی (یادم نبود، سخت، یادم بود، کاملاً بلدم). زمان بازگشت هر کارت روی همین مرورگر ذخیره می‌شود و نیازی به ثبت‌نام یا پرداخت هزینه ندارد.",
  },
  {
    question: "اگر فقط روزی ۱۵ دقیقه وقت برای زبان دارم از کدام دسته شروع کنم؟",
    answer:
      "ابتدا روی دستهٔ «واژگان آکادمیک و عمومی کنکور» و «ربط‌دهنده‌های کلوزتست» (مانند albeit، whereas، nonetheless، entail و mitigate) تمرکز کن و سپس اصطلاحات تخصصی الگوریتم و سیستم‌عامل را برای درک مطلب مرور کن.",
  },
  {
    question: "برای زدن درصد بالای ۴۰ در زبان ارشد کامپیوتر، حفظ لغت کافی است؟",
    answer:
      "واژگان حدود ۶۰٪ مسیر را می‌سازند؛ برای تکمیل درصد، کنار مرور روزانهٔ همین فلش‌کارت‌ها، تست‌های واقعی سال‌های قبل زبان را در بانک تست سایت (/questions/subjects/english) به‌صورت زمان‌دار تمرین کن.",
  },
  {
    question: "آیا استفاده از بانک واژگان و آزمون ۴گزینه‌ای این صفحه رایگان است؟",
    answer:
      "بله؛ تمام ۱۲۰ واژهٔ دسته‌بندی‌شده، فلش‌کارت دوطرفهٔ مرور فاصله‌دار و آزمون ۴گزینه‌ای این صفحه به‌صورت کامل رایگان و بدون نیاز به ورود در دسترس است.",
  },
] as const;

export default function EnglishVocabPage() {
  const url = absoluteUrl(PATH);
  const faqSchema = faqSchemaFromPairs([...VOCAB_FAQS], url);
  const categoryOrder: VocabCategory[] = ["academic", "algorithms", "systems", "ai-cloze"];

  const structured: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      name: VOCAB_TITLE,
      description: VOCAB_DESCRIPTION,
      url,
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      mainEntity: { "@id": `${url}#app` },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "@id": `${url}#app`,
      name: VOCAB_TITLE,
      description: VOCAB_DESCRIPTION,
      url,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      inLanguage: "fa-IR",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: 0, priceCurrency: "IRR", availability: "https://schema.org/InStock" },
      provider: { "@id": absoluteUrl("/#organization") },
    },
    {
      "@context": "https://schema.org",
      "@type": "Dataset",
      "@id": `${url}#dataset`,
      name: "بانک واژگان پرتکرار زبان عمومی و تخصصی کنکور ارشد کامپیوتر",
      description: VOCAB_DESCRIPTION,
      url,
      inLanguage: "fa-IR",
      isAccessibleForFree: true,
      license: absoluteUrl("/source-policy"),
      identifier: "https://doi.org/10.5281/zenodo.25452643",
      sameAs: [
        "https://zenodo.org/records/25452643",
        "https://huggingface.co/datasets/error1997/konkur-computer-english-vocab-120",
        "https://www.kaggle.com/datasets/muhammadrostami/iran-cs-konkur-english-vocab-120-words-and-anki",
        "https://github.com/Mrostami97/konkur-computer-english-vocab-1406",
      ],
      creator: datasetCreator(),
      variableMeasured: ["واژه انگلیسی", "نقش دستوری", "معنی فارسی کنکوری", "مترادف", "دسته موضوعی", "جمله نمونه تخصصی"],
    },
    ...(faqSchema ? [faqSchema] : []),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "زبان عمومی و تخصصی", item: absoluteUrl("/subjects/english") },
        { "@type": "ListItem", position: 3, name: "بانک واژگان و فلش‌کارت زبان", item: url },
      ],
    },
  ];

  return (
    <main className="vc-page">
      <StructuredData data={structured} />
      <header className="vc-hero">
        <div className="vc-wrap">
          <PublicBreadcrumbs
            items={[
              { name: "خانه", href: "/" },
              { name: "زبان عمومی و تخصصی", href: "/subjects/english" },
              { name: "واژگان پرتکرار و فلش‌کارت" },
            ]}
          />
          <h1>واژگان پرتکرار زبان کنکور ارشد کامپیوتر ۱۴۰۶</h1>
          <p className="vc-lead">
            به‌جای حفظ هزاران لغت پراکنده، روی واژگان آکادمیک، اصطلاحات تخصصی علوم کامپیوتر و ربط‌دهنده‌های کلوزتست که در کنکور ارشد مهندسی کامپیوتر، IT و علوم کامپیوتر تکرار می‌شوند تمرکز کن؛ با فلش‌کارت رایگان مرور فاصله‌دار و آزمون ۴گزینه‌ای.
          </p>
          <div className="vc-facts">
            <span><b>{toPersianDigits(KONKUR_ENGLISH_VOCAB.length)}</b> واژهٔ منتخب کنکوری</span>
            <span><b>۴</b> دستهٔ تخصصی و کلوزتست</span>
            <span><b>۴۱۶+</b> تست کنکور زبان با پاسخ تشریحی در بانک سؤال</span>
            <span>رایگان و بدون نیاز به ثبت‌نام</span>
          </div>
        </div>
      </header>

      <div className="vc-wrap vc-body">
        <VocabTrainer />

        {categoryOrder.map((cat) => {
          const items = KONKUR_ENGLISH_VOCAB.filter((item) => item.category === cat);
          const meta = VOCAB_CATEGORIES[cat];
          return (
            <section className="vc-panel" key={cat} id={`cat-${cat}`} aria-labelledby={`cat-title-${cat}`}>
              <div>
                <h2 id={`cat-title-${cat}`}>
                  {meta.label} ({toPersianDigits(items.length)} واژه)
                </h2>
                <p className="vc-sub">{meta.summary}</p>
              </div>
              <div className="vc-table-wrap" tabIndex={0} role="region" aria-labelledby={`cat-title-${cat}`}>
                <table className="vc-table">
                  <caption>فهرست کامل {meta.label} برای کنکور ارشد کامپیوتر و IT</caption>
                  <thead>
                    <tr>
                      <th scope="col">واژه</th>
                      <th scope="col">نقش</th>
                      <th scope="col">معنی فارسی (کنکوری)</th>
                      <th scope="col">مترادف / کلیدواژه</th>
                      <th scope="col">جملهٔ نمونهٔ تخصصی</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id}>
                        <th scope="row" className="vc-word-cell" dir="ltr">{item.word}</th>
                        <td dir="ltr">{item.pos}</td>
                        <td>{item.persian}</td>
                        <td dir="ltr">{item.synonym}</td>
                        <td dir="ltr">{item.example}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}

        <section className="vc-panel vc-faq" id="faq" aria-labelledby="vc-faq-title">
          <h2 id="vc-faq-title">پرسش‌های پرتکرار دربارهٔ واژگان زبان کنکور ارشد کامپیوتر</h2>
          <div>
            {VOCAB_FAQS.map((item) => (
              <details key={item.question}>
                <summary><h3>{item.question}</h3></summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="vc-panel" aria-labelledby="vc-next-title">
          <h2 id="vc-next-title">تکمیل تمرین زبان کنکور ارشد ۱۴۰۶</h2>
          <ul className="vc-links">
            <li><Link href="/questions/subjects/english">بانک ۴۱۶ تست زبان کنکور کامپیوتر با پاسخ تشریحی</Link></li>
            <li><Link href="/guides/master-computer-english-vocabulary-strategy-1406">بودجه‌بندی، آمار کارنامه‌ها و برنامهٔ ۳۰دقیقه‌ای زبان ۱۴۰۶</Link></li>
            <li><Link href="/articles/konkur-1405-english-solutions">پاسخ تشریحی سؤالات زبان کنکور ارشد ۱۴۰۵</Link></li>
            <li><Link href="/subjects/english">صفحهٔ درس زبان عمومی و تخصصی</Link></li>
            <li><Link href="/report-cards">کارنامه کنکور ارشد کامپیوتر ۱۴۰۴ و ۱۴۰۵</Link></li>
            <li><Link href="/rank-calculator/master-computer-engineering">تخمین رتبه ارشد کامپیوتر ۱۴۰۶</Link></li>
          </ul>
          <CiteDataBox
            url={url}
            label="بانک واژگان پرتکرار زبان کنکور ارشد کامپیوتر — کنکور کامپیوتر"
            datasetRepoUrl="https://github.com/Mrostami97/konkur-computer-english-vocab-1406"
            zenodoUrl="https://zenodo.org/records/25452643"
            zenodoDoi="10.5281/zenodo.25452643"
            huggingFaceUrl="https://huggingface.co/datasets/error1997/konkur-computer-english-vocab-120"
            kaggleUrl="https://www.kaggle.com/datasets/muhammadrostami/iran-cs-konkur-english-vocab-120-words-and-anki"
          />
        </section>
      </div>
    </main>
  );
}
