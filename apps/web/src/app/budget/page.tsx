import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { StructuredData } from "../../components/StructuredData";
import budgetData from "../../content/budget-data.json";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { toPersianDigits } from "../../lib/format";
import { absoluteUrl, datasetCreator, pageMetadata } from "../../lib/seo";
import { BudgetExplorer, type BudgetData } from "./BudgetExplorer";
import "./budget.css";

const BUDGET_PAGE_TITLE = "بودجه‌بندی کنکور ارشد کامپیوتر ۱۴۰۶ | جدول هر درس در ۱۷ سال";
const BUDGET_PAGE_DESCRIPTION =
  "جدول رایگان بودجه‌بندی کنکور ارشد کامپیوتر ۱۴۰۶ (۱۷ سال): از ۱۱۵ سؤال مهندسی کامپیوتر، ۸۴ سؤال مشترک با ۱۴۰۶ است؛ تعداد تست هر درس و CSV رایگان.";
const CE_CSV = "https://mrostami97.github.io/konkur-computer-1406/data/budget-ce-1277-1389-1405.csv";

const BUDGET_FAQS = [
  {
    question: "بودجه‌بندی دروس کنکور ارشد کامپیوتر ۱۴۰۶ (مجموعه ۱۲۷۷) چه تغییری نسبت به ۱۴۰۵ کرده است؟",
    answer:
      "در کنکور ارشد مهندسی کامپیوتر ۱۴۰۶ (کد ۱۲۷۷) پنج درس ریاضی عمومی، شبکه‌های کامپیوتری، پایگاه داده، سیگنال و سیستم‌ها و الکترونیک دیجیتال حذف شده‌اند و دو درس جبر خطی (در بستهٔ ریاضیات با ضریب ۲) و مبانی کامپیوتر و برنامه‌سازی (در بستهٔ تخصصی با ضریب ۴) اضافه شده‌اند؛ تمام گرایش‌ها با یک فرمول ضریب ۱-۲-۴ رتبه‌بندی می‌شوند.",
  },
  {
    question: "در ۱۷ سال گذشته کدام درس بیشترین تعداد سؤال را در دفترچهٔ ارشد کامپیوتر داشته است؟",
    answer:
      "در میان درس‌های مشترک با سرفصل ۱۴۰۶، بستهٔ داده‌ساختارها و الگوریتم‌ها (به‌همراه طراحی الگوریتم) بیشترین سهم و تکرار را از ۱۳۸۹ تا ۱۴۰۵ داشته است و پس از آن سیستم‌های عامل، معماری کامپیوتر و مدارهای منطقی ستون اصلی بستهٔ ضریب ۴ را می‌سازند.",
  },
  {
    question: "از دفترچهٔ ۱۴۰۵ کدام سؤالات برای تمرین کنکور ارشد کامپیوتر ۱۴۰۶ مناسب‌اند؟",
    answer:
      "از ۱۱۵ سؤال دفترچهٔ مهندسی کامپیوتر ۱۴۰۵، دقیقاً ۸۴ سؤال مربوط به ۹ درس مشترک با سرفصل ۱۴۰۶ (زبان، گسسته، آمار، ساختمان داده و الگوریتم، سیستم‌عامل، معماری، مدار منطقی، نظریهٔ زبان‌ها و هوش مصنوعی) هستند و ۳۱ سؤال مربوط به دروس حذف‌شده‌اند.",
  },
  {
    question: "برای رتبهٔ زیر ۱۰۰ و زیر ۳۰۰ ارشد کامپیوتر در کدام بخش‌ها بیشترین اختلاف درصد ساخته می‌شود؟",
    answer:
      "بر اساس تحلیل ۱٬۹۸۲ کارنامهٔ واقعی ۱۴۰۰ تا ۱۴۰۵، بیشترین شکاف میان رتبه‌های ۱۰۰۰ به بالا با رتبه‌های زیر ۳۰۰ و زیر ۱۰۰ در بستهٔ تخصصی (ساختمان داده و الگوریتم، سیستم‌عامل و معماری/مدار) شکل می‌گیرد؛ در ۱۴۰۶ سهم این بسته به ۴ از ۷ (بیش از ۵۷٪ وزن کل) رسیده است.",
  },
] as const;

export const metadata: Metadata = pageMetadata({
  title: BUDGET_PAGE_TITLE,
  description: BUDGET_PAGE_DESCRIPTION,
  path: "/budget",
});

const data = budgetData as unknown as BudgetData;
const fa = (v: number | string) => toPersianDigits(String(v)).replace(".", "٫");

/** Three facts from the data, computed rather than typed. */
function insights() {
  const ce = data.tracks.ce;
  const dsa = ce.subjects.find((s) => s.name === "داده‌ساختارها و الگوریتم‌ها")!;
  const kept = ce.subjects.filter((s) => s.in1406);
  const last = ce.years.length - 1;
  const dropped = ce.subjects.filter((s) => !s.in1406).reduce((a, s) => a + s.counts[last], 0);
  const r = data.rankMap["1404"];
  const lo = r.bands[r.bands.length - 1].cells;
  const mid = r.bands[2].cells;
  const step = r.sections.map((name, i) => ({ name, d: mid[i].net - lo[i].net })).sort((a, b) => b.d - a.d)[0];
  return [
    `داده‌ساختارها و الگوریتم‌ها در ۱۴۰۵، ${fa(dsa.counts[last])} تست داشت و از ۱۳۸۹ روی هم ${fa(dsa.total)} تست، بیش از هر درس تخصصی دیگری که در ۱۴۰۶ مانده است.`,
    `${fa(dropped)} تست از ${fa(ce.totals![last])} تست دفترچهٔ ۱۴۰۵ مهندسی کامپیوتر از درس‌هایی بود که در ۱۴۰۶ نیستند. در فهرست امسال ${fa(kept.length)} درس مشترک و دو درس تازه می‌بینی.`,
    `در ۱۴۰۴، فاصلهٔ رتبه‌های ۱۰۰۱ تا ۳۰۰۰ با ۱۰۱ تا ۳۰۰ در «${step.name}» به حدود ${fa(Math.round(step.d * 10) / 10)} تست خالص رسید که بیشترین اختلاف بین بخش‌ها بود.`,
  ];
}

export default function BudgetPage() {
  const ce = data.tracks.ce;
  const yearIndex = ce.years.indexOf(1405);
  const shared = ce.subjects.filter((subject) => subject.in1406);
  const commonCount = shared.reduce((sum, subject) => sum + subject.counts[yearIndex], 0);
  const total = ce.totals![yearIndex];
  const budgetFaqSchema = faqSchemaFromPairs([...BUDGET_FAQS], absoluteUrl("/budget"));
  return (
    <main className="bd">
      <StructuredData
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            "@id": `${absoluteUrl("/budget")}#webpage`,
            name: BUDGET_PAGE_TITLE,
            description: BUDGET_PAGE_DESCRIPTION,
            url: absoluteUrl("/budget"),
            inLanguage: "fa-IR",
            isPartOf: { "@id": absoluteUrl("/#website") },
            mainEntity: { "@id": `${absoluteUrl("/budget")}#dataset` },
          },
          {
            "@context": "https://schema.org",
            "@type": "Dataset",
            "@id": `${absoluteUrl("/budget")}#dataset`,
            name: "بودجه‌بندی کنکور ارشد کامپیوتر",
            description: "تعداد تست هر درس در دفترچه‌های کنکور کارشناسی ارشد مهندسی کامپیوتر (۱۲۷۷)، فناوری اطلاعات (۱۲۷۶) و علوم کامپیوتر (۱۲۰۹)، و میانهٔ درصد بخش‌ها در هر بازهٔ رتبه از کارنامه‌های منتشرشده.",
            url: absoluteUrl("/budget"),
            inLanguage: "fa-IR",
            isAccessibleForFree: true,
            license: absoluteUrl("/source-policy"),
            creator: datasetCreator(),
            distribution: {
              "@type": "DataDownload",
              name: "تعداد سؤال هر درس مهندسی کامپیوتر ۱۲۷۷ از ۱۳۸۹ تا ۱۴۰۵",
              contentUrl: CE_CSV,
              encodingFormat: "text/csv",
              license: "https://creativecommons.org/licenses/by/4.0/",
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
              { "@type": "ListItem", position: 2, name: "بودجه‌بندی", item: absoluteUrl("/budget") },
            ],
          },
          ...(budgetFaqSchema ? [budgetFaqSchema] : []),
        ]}
      />
      <header className="bd-hero">
        <div className="bd-wrap">
          <nav className="bd-crumbs" aria-label="مسیر صفحه"><Link href="/">خانه</Link><span aria-hidden>/</span><span>بودجه‌بندی</span></nav>
          <p className="bd-kicker">مهندسی کامپیوتر · مجموعهٔ {fa(ce.code)} · دفترچه‌های {fa(ce.years[0])} تا ۱۴۰۵</p>
          <h1>بودجه‌بندی کنکور ارشد کامپیوتر ۱۴۰۶</h1>
          <p className="bd-hero-lede">
            در دفترچهٔ ۱۴۰۵، <strong>{fa(commonCount)} سؤال از {fa(total)} سؤال</strong> به {fa(shared.length)} درس مشترک با فهرست ۱۴۰۶ مربوط بود.
            برای {ce.new1406.join(" و ")} در این جدول آمار جداگانه‌ای نداریم. تعداد سؤال‌های ۱۴۰۶ هنوز مشخص نیست.
          </p>
          <nav className="bd-jump" aria-label="دسترسی سریع به بودجه‌بندی">
            <a href="#bd-heat-title">جدول {fa(ce.years.length)} سالهٔ درس‌ها <span aria-hidden="true">↓</span></a>
            <a href={CE_CSV}>دانلود جدول مهندسی کامپیوتر (CSV)</a>
            <Link href="/guides/master-exam-changes-1406">تغییرات دروس و ضرایب</Link>
          </nav>
          <section className="bd-last" aria-labelledby="bd-last-title">
            <h2 id="bd-last-title">از هر درس مشترک در ۱۴۰۵ چند سؤال آمد؟</h2>
            <p>برای دیدن پاسخ تشریحی، نام درس را انتخاب کن.</p>
            <ul>
              {shared.map((subject) => {
                const slug = subject.article?.match(/^\/articles\/([a-z-]+)-questions-per-year$/)?.[1];
                const label = <>{subject.name}<b>{fa(subject.counts[yearIndex])} سؤال</b></>;
                return (
                  <li key={subject.name}>
                    {slug ? (
                      <Link
                        prefetch={false}
                        href={`/articles/konkur-1405-${slug}-solutions`}
                        aria-label={`پاسخ تشریحی ${subject.name} ۱۴۰۵، ${fa(subject.counts[yearIndex])} سؤال`}
                      >{label}</Link>
                    ) : <span>{label}</span>}
                  </li>
                );
              })}
            </ul>
          </section>
          <details className="bd-analysis">
            <summary>سه نکته برای برنامه‌ریزی با داده‌های دفترچه و کارنامه</summary>
            <ul className="bd-facts">{insights().map((f) => <li key={f}>{f}</li>)}</ul>
          </details>
        </div>
      </header>
      <div className="bd-wrap">
        <BudgetExplorer data={data} />
        <section className="bd-card" aria-labelledby="bd-infographic-title" style={{ marginBottom: "1.25rem" }}>
          <h2 id="bd-infographic-title">نقشهٔ تصویری دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (مجموعه ۱۲۷۷)</h2>
          <p className="bd-lede">
            در یک نگاه ببین سهم ضریب ۴ دروس تخصصی (۵۷٫۱٪ نمرهٔ کل)، ضریب ۲ ریاضیات و ضریب ۱ زبان چطور روی اولویت بودجه‌بندی و انتخاب دروس اثر می‌گذارد:
          </p>
          <figure style={{ margin: "0.75rem 0 0" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/infographics/doroos-zarayeb-konkur-arshad-computer-1406.png"
              alt="اینفوگرافیک دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (ضرایب ۱-۲-۴ و ۵ درس حذف‌شده)"
              width={1200}
              height={675}
              loading="lazy"
              decoding="async"
              style={{ width: "100%", height: "auto", borderRadius: "14px", border: "1px solid var(--border, #e2e8f0)" }}
            />
          </figure>
        </section>
        <section className="bd-card" aria-labelledby="bd-chapters-title" style={{ marginBottom: "1.25rem" }}>
          <h2 id="bd-chapters-title">مباحث پرتکرار هر درس در بودجه‌بندی کنکور ارشد ۱۴۰۶</h2>
          <p className="bd-lede">
            برای تمرین ریاضیات با ضریب ۲ و دروس تخصصی با ضریب ۴، از فهرست زیر به بانک تست هر درس برو. مباحث دو درس تازه، پیشنهاد مطالعه‌اند و آمار تکرار در مجموعهٔ ۱۲۷۷ ندارند.
          </p>
          <div className="bd-heat-wrap" tabIndex={0} role="region" aria-labelledby="bd-chapters-title">
            <table className="bd-table">
              <thead>
                <tr>
                  <th>درس ۱۴۰۶ (مجموعهٔ ۱۲۷۷)</th>
                  <th>فصل‌ها و مباحث پرتکرار کنکور</th>
                  <th>لینک تمرین فصل‌به‌فصل</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th><Link href="/subjects/data-structures-algorithms">داده‌ساختارها و الگوریتم‌ها</Link></th>
                  <td style={{ whiteSpace: "normal", textAlign: "start" }}>درخت‌های جست‌وجو و هرم، گراف، پیچیدگی زمانی، تقسیم و حل، برنامه‌نویسی پویا، لیست پیوندی و درهم‌سازی</td>
                  <td><Link href="/questions/subjects/data-structures-algorithms">بانک تست</Link></td>
                </tr>
                <tr>
                  <th><Link href="/subjects/operating-systems">سیستم‌های عامل</Link></th>
                  <td style={{ whiteSpace: "normal", textAlign: "start" }}>زمان‌بندی پردازنده، <Link href="/topics/os-sync-monitors">همگام‌سازی و مانیتور</Link>، بن‌بست، صفحه‌بندی و حافظهٔ مجازی</td>
                  <td><Link href="/questions/subjects/operating-systems">بانک تست</Link></td>
                </tr>
                <tr>
                  <th><Link href="/subjects/computer-architecture">معماری کامپیوتر</Link></th>
                  <td style={{ whiteSpace: "normal", textAlign: "start" }}>حافظهٔ نهان (Cache)، خط لوله (Pipeline)، سازمان CPU، محاسبات دودویی و ورودی/خروجی</td>
                  <td><Link href="/questions/subjects/computer-architecture">بانک تست</Link></td>
                </tr>
                <tr>
                  <th><Link href="/subjects/digital-logic">مدارهای منطقی</Link></th>
                  <td style={{ whiteSpace: "normal", textAlign: "start" }}>ساده‌سازی جدول کارنو، مدارهای ترکیبی (مالتی‌پلکسر و دیکدر)، مدارهای ترتیبی و شمارنده‌ها</td>
                  <td><Link href="/questions/subjects/digital-logic">بانک تست</Link></td>
                </tr>
                <tr>
                  <th><Link href="/subjects/automata">نظریه زبان‌ها و ماشین‌ها</Link></th>
                  <td style={{ whiteSpace: "normal", textAlign: "start" }}>زبان‌های منظم و لم تزریق، گرامر مستقل از متن و PDA، ماشین تورینگ و تصمیم‌پذیری</td>
                  <td><Link href="/questions/subjects/automata">بانک تست</Link></td>
                </tr>
                <tr>
                  <th><Link href="/subjects/artificial-intelligence">هوش مصنوعی</Link></th>
                  <td style={{ whiteSpace: "normal", textAlign: "start" }}><Link href="/articles/informed-search-konkur-tests">جست‌وجوی آگاهانه و A*</Link>، ارضای محدودیت (CSP)، منطق مرتبه اول، استدلال احتمالی و یادگیری ماشین</td>
                  <td><Link href="/questions/subjects/artificial-intelligence">بانک تست</Link></td>
                </tr>
                <tr>
                  <th><Link href="/subjects/discrete-math">ریاضیات گسسته</Link></th>
                  <td style={{ whiteSpace: "normal", textAlign: "start" }}>نظریهٔ گراف و درخت، ترکیبیات و روابط بازگشتی، منطق گزاره‌ای، روابط هم‌ارزی و نظریهٔ اعداد</td>
                  <td><Link href="/questions/subjects/discrete-math">بانک تست</Link></td>
                </tr>
                <tr>
                  <th><Link href="/subjects/statistics">آمار و احتمال مهندسی</Link></th>
                  <td style={{ whiteSpace: "normal", textAlign: "start" }}>احتمال شرطی و بیز، متغیرهای تصادفی گسسته و پیوسته، توزیع‌های توأم، امید ریاضی و برآورد آماری</td>
                  <td><Link href="/questions/subjects/statistics">بانک تست</Link></td>
                </tr>
                <tr>
                  <th><Link href="/subjects/linear-algebra">جبر خطی (جدید ۱۴۰۶)</Link></th>
                  <td style={{ whiteSpace: "normal", textAlign: "start" }}>ماتریس و دترمینان، دستگاه معادلات خطی، فضای برداری، تبدیل خطی و مقادیر و بردارهای ویژه</td>
                  <td><Link href="/questions/subjects/linear-algebra">بانک تست</Link></td>
                </tr>
                <tr>
                  <th><Link href="/subjects/programming-fundamentals">مبانی برنامه‌سازی (جدید ۱۴۰۶)</Link></th>
                  <td style={{ whiteSpace: "normal", textAlign: "start" }}>اشاره‌گرها و آرایه‌ها در C/C++، توابع بازگشتی، حافظهٔ پویا و اصول برنامه‌نویسی شیءگرا</td>
                  <td><Link href="/questions/subjects/programming-fundamentals">بانک تست</Link></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
        <section className="bd-card" aria-labelledby="bd-faq-title" style={{ marginBottom: "1.25rem" }}>
          <h2 id="bd-faq-title">پرسش‌های پرتکرار بودجه‌بندی کنکور ارشد کامپیوتر ۱۴۰۶</h2>
          {BUDGET_FAQS.map((item) => (
            <details key={item.question} className="bd-analysis" open={item === BUDGET_FAQS[0]}>
              <summary>{item.question}</summary>
              <p className="bd-note" style={{ marginTop: "0.55rem" }}>{item.answer}</p>
            </details>
          ))}
        </section>
        <section className="bd-card bd-links" aria-labelledby="bd-next-title">
          <h2 id="bd-next-title">منابع بودجه‌بندی و تحلیل سؤال‌ها</h2>
          <ul>
            <li><Link href="/">مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ (جدول ۱-۲-۴ و ابزارهای رایگان)</Link></li>
            <li><Link href="/guides/master-computer-engineering-subjects-1406">دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷: ۱-۲-۴)</Link></li>
            <li><Link href="/articles/master-computer-references-1406">منابع کنکور ارشد کامپیوتر ۱۴۰۶؛ کتاب مرجع، جزوه و منابع رایگان</Link></li>
            <li><Link href="/topics">نقشهٔ ۱۳۷ مبحث پرتکرار کنکور ارشد و دکتری کامپیوتر ۱۴۰۶</Link></li>
            <li><Link href="/guides/master-computer-engineering-1406">راهنمای مجموعهٔ ۱۲۷۷ ارشد مهندسی کامپیوتر ۱۴۰۶ (دروس و منابع)</Link></li>
            <li><Link href="/study-planner">برنامه‌ریز هوشمند مطالعه و روزشمار ۱۶ اردیبهشت ۱۴۰۶ (PDF)</Link></li>
            <li><Link href="/gpa-calculator">محاسبه‌گر اثر ۲۰٪ معدل، جبران با تست و تراز تقریبی ۱-۲-۴</Link></li>
            <li><Link href="/poster-1406">پوستر یک‌صفحه‌ای A4 نقشهٔ کنکور ارشد کامپیوتر ۱۴۰۶ (چاپی PDF)</Link></li>
            <li><Link href="/universities">راهنمای دانشگاه‌های کنکور ارشد کامپیوتر ۱۴۰۶ و مقایسهٔ رتبه قبولی</Link></li>
            <li><Link href="/articles/exam-1405-analysis">تحلیل کنکور ارشد کامپیوتر ۱۴۰۵ و درصد هر رتبه</Link></li>
            <li><Link href="/guides/historical-budget-computer-engineering">تاریخچهٔ بودجه‌بندی ارشد مهندسی کامپیوتر</Link></li>
            <li><Link href="/guides/historical-budget-information-technology">تاریخچهٔ بودجه‌بندی ارشد فناوری اطلاعات (IT)</Link></li>
            <li><Link href="/guides/historical-budget-computer-science">تاریخچهٔ بودجه‌بندی ارشد علوم کامپیوتر</Link></li>
            <li><Link href="/articles/konkur-1405-computer-engineering-solutions">پاسخ تشریحی کنکور ۱۴۰۵</Link></li>
            <li><Link href="/articles/master-computer-answer-keys">کلید سؤال‌های ۱۴۰۰ تا ۱۴۰۵</Link></li>
            <li><Link href="/guides/booklets-and-answer-keys">آرشیو دفترچه و کلید کنکور کامپیوتر</Link></li>
            <li><Link href="/guides/master-exam-changes-1406">تغییرات کنکور ۱۴۰۶</Link></li>
            <li><Link href="/lesson-notes">درس‌نامه‌ها</Link></li>
            <li><Link href="/report-cards">کارنامه کنکور ارشد کامپیوتر ۱۴۰۴ و ۱۴۰۵ (۱٬۹۸۲ کارنامهٔ واقعی)</Link></li>
            <li><Link href="/rank-calculator/master-computer-engineering">تخمین رتبه رایگان از درصدها</Link></li>
            <li><Link href="/percent-calculator">ماشین‌حساب درصد نمرهٔ منفی و زمان‌بندی جلسه ۱۴۰۶</Link></li>
            <li><Link href="/programs">۶۸۵ کد رشته‌محل و ۶٬۸۹۰ ظرفیت رسمی ارشد ۱۴۰۵</Link></li>
            <li><Link href="/english-vocab">بانک ۱۲۰ واژهٔ پرتکرار زبان + فلش‌کارت رایگان</Link></li>
            <li><Link href="/phd">مرجع و محاسبه‌گر کنکور دکتری کامپیوتر ۱۴۰۶</Link></li>
            <li><Link href="/articles/master-computer-admitted-ranks-full-table">جدول کامل رتبهٔ قبولی دانشگاه‌ها و گرایش‌ها</Link></li>
            <li><Link href="/articles/data-structures-practice-linked-lists-hashing">تمرین حل‌شدهٔ لیست پیوندی و درهم‌سازی (هش)</Link></li>
            <li><Link href="/articles/algorithm-practice-sorting-and-order-statistics">تمرین‌های تشریحی مرتب‌سازی و آماره‌های ترتیبی</Link></li>
            <li><Link href="/guides/dynamic-programming-and-dijkstra-konkur-guide">جمع‌بندی برنامه‌ریزی پویا (DP) و الگوریتم دایکسترا</Link></li>
            <li><Link href="/guides/virtual-memory-paging-and-cache-konkur-guide">جمع‌بندی حافظهٔ مجازی، صفحه‌بندی، کش و خط لوله</Link></li>
            <li><Link href="/guides/automata-cfg-pda-turing-decidability-konkur-guide">جمع‌بندی نظریهٔ زبان‌ها؛ جدول بستار و تصمیم‌پذیری</Link></li>
            <li><Link href="/guides/cpu-scheduling-deadlock-synchronization-konkur-guide">جمع‌بندی زمان‌بندی CPU، همگام‌سازی و بن‌بست سیستم‌عامل</Link></li>
            <li><Link href="/guides/trees-heaps-hashing-and-recurrences-konkur-guide">جمع‌بندی درخت‌ها، هیپ، هش و قضیهٔ اصلی ساختمان داده</Link></li>
            <li><Link href="/guides/boolean-algebra-karnaugh-flipflops-pipeline-konkur-guide">جمع‌بندی کارنو، فلیپ‌فلاپ، شمارنده و مخاطرات خط لوله</Link></li>
            <li><Link href="/guides/clrs-algorithms-and-data-structures-konkur-roadmap">راهنمای فصل‌به‌فصل کتاب CLRS (کورمن) برای کنکور ۱۴۰۶</Link></li>
            <li><Link href="/guides/silberschatz-operating-systems-konkur-roadmap">راهنمای فصل‌به‌فصل کتاب سیستم‌عامل سیلبرشاتس ۱۴۰۶</Link></li>
            <li><Link href="/guides/linear-algebra-eigenvalues-matrices-konkur-guide-1406">جمع‌بندی جبر خطی ۱۴۰۶ (ماتریس، رتبه و مقادیر ویژه)</Link></li>
            <li><Link href="/guides/c-cpp-pointers-recursion-programming-konkur-guide-1406">جمع‌بندی مبانی برنامه‌سازی ۱۴۰۶ (اشاره‌گر و بازگشت C/C++)</Link></li>
            <li><Link href="/guides/ai-search-csp-games-bayesian-ml-konkur-guide-1406">جمع‌بندی هوش مصنوعی ۱۴۰۶ (A*، آلفابتا، CSP و یادگیری ماشین)</Link></li>
            <li><Link href="/guides/discrete-math-and-probability-formulas-konkur-guide-1406">جمع‌بندی فرمول‌های گسسته، گراف و احتمال کنکور ۱۴۰۶</Link></li>
            <li><Link href="/guides/operating-systems-process-threads-and-synchronization-1406">جمع‌بندی فرآیند، نخ، سمافور و همگام‌سازی سیستم‌عامل ۱۴۰۶</Link></li>
            <li><Link href="/guides/data-structures-graphs-bfs-dfs-topological-scc-1406">جمع‌بندی گراف، BFS/DFS، ترتیب توپولوژیکی و SCC ۱۴۰۶</Link></li>
            <li><Link href="/guides/computer-architecture-memory-hierarchy-and-virtual-memory-1406">جمع‌بندی حافظهٔ مجازی، TLB و جدول صفحه معماری ۱۴۰۶</Link></li>
            <li><Link href="/guides/digital-logic-combinational-mux-decoder-adders-1406">جمع‌بندی مدارهای ترکیبی، MUX، دیکودر و جمع‌کننده ۱۴۰۶</Link></li>
            <li><Link href="/guides/automata-turing-machines-decidability-and-rice-theorem-1406">جمع‌بندی ماشین تورینگ، تصمیم‌پذیری و قضیهٔ رایس ۱۴۰۶</Link></li>
            <li><Link href="/guides/artificial-intelligence-heuristics-alpha-beta-and-bayesian-1406">جمع‌بندی A*، هرس آلفا-بتا و شبکه‌های بیزین هوش ۱۴۰۶</Link></li>
            <li><Link href="/guides/discrete-math-graph-theory-combinatorics-and-recurrences-1406">جمع‌بندی گراف، ترکیبیات، پریش و روابط بازگشتی گسسته ۱۴۰۶</Link></li>
            <li><Link href="/guides/linear-algebra-orthogonality-svd-and-determinants-1406">جمع‌بندی تعامد، تجزیه SVD، چهار زیرفضا و دترمینان جبر خطی ۱۴۰۶</Link></li>
            <li><Link href="/guides/programming-fundamentals-c-memory-structs-and-recursion-1406">جمع‌بندی حافظه پویا، Struct، عملگرهای بیتی و بازگشت C/C++ ۱۴۰۶</Link></li>
            <li><Link href="/guides/master-computer-1406-study-mistakes-and-percentage-recovery">۱۰ اشتباه مرگبار کنکور ارشد کامپیوتر ۱۴۰۶ و راه جبران درصد</Link></li>
            <li><Link href="/guides/master-computer-registration-card-and-exam-centers-1406">کارت ورود به جلسه، باجهٔ رفع نقص و حوزه‌های امتحان ۱۴۰۶</Link></li>
            <li><Link href="/products">محصولات و بانک تست کنکور کامپیوتر؛ اول رایگان امتحان کن، بعد با حداقل هزینه بخر</Link></li>
          </ul>
          <p className="bd-note">تعداد تست‌ها از بانک سؤال کنکور کامپیوتر است که دفترچه‌ها را سؤال‌به‌سؤال با کلید تطبیق داده؛ سؤال‌های حذف‌شده هم شمرده شده‌اند. درصدها میانهٔ کارنامه‌های منتشرشدهٔ قبولی سهمیهٔ آزاد مهندسی کامپیوترند و فقط گروه‌های دست‌کم ۱۰ نفره آمده‌اند. آمار سال‌های گذشته پیش‌بینی قطعی برای کنکور ۱۴۰۶ نیست.</p>
          <CiteDataBox
            url={absoluteUrl("/budget")}
            label="بودجه‌بندی کنکور ارشد کامپیوتر ۱۴۰۶ (۱۳۸۹ تا ۱۴۰۵) — کنکور کامپیوتر"
          />
        </section>
      </div>
    </main>
  );
}
