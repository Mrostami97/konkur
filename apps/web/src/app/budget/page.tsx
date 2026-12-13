import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { StructuredData } from "../../components/StructuredData";
import budgetData from "../../content/budget-data.json";
import { toPersianDigits } from "../../lib/format";
import { absoluteUrl, datasetCreator, pageMetadata } from "../../lib/seo";
import { BudgetExplorer, type BudgetData } from "./BudgetExplorer";
import "./budget.css";

const BUDGET_PAGE_TITLE = "بودجه‌بندی کنکور ارشد کامپیوتر ۱۴۰۶ | تعداد سؤالات تا ۱۴۰۵";
const BUDGET_PAGE_DESCRIPTION =
  "تعداد سؤالات هر درس و مباحث پرتکرار کنکور ارشد کامپیوتر ۱۴۰۶ را در دفترچه‌های ۱۳۸۹ تا ۱۴۰۵ مقایسه کن و تغییرات دروس و میانهٔ درصد رتبه‌ها را ببین.";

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
  const facts = insights();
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
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
              { "@type": "ListItem", position: 2, name: "بودجه‌بندی", item: absoluteUrl("/budget") },
            ],
          },
        ]}
      />
      <header className="bd-hero">
        <div className="bd-wrap">
          <nav className="bd-crumbs" aria-label="مسیر صفحه"><Link href="/">خانه</Link><span aria-hidden>/</span><span>بودجه‌بندی</span></nav>
          <p className="bd-kicker">از دفترچه‌ها و کارنامه‌های واقعی</p>
          <h1>بودجه‌بندی کنکور ارشد کامپیوتر برای برنامه‌ریزی ۱۴۰۶</h1>
          <p className="bd-hero-lede">
            در دفترچهٔ مهندسی کامپیوتر ۱۴۰۵، {fa(data.tracks.ce.totals!.at(-1)!)} سؤال مطرح شد.
            جدول زیر تعداد سؤال‌های هر درس را تا سال ۱۴۰۵ نشان می‌دهد. برای برنامه‌ریزی ۱۴۰۶، تغییرات فهرست درس‌ها را هم در نظر بگیر.
          </p>
          <ul className="bd-facts">{facts.map((f) => <li key={f}>{f}</li>)}</ul>
        </div>
      </header>
      <div className="bd-wrap">
        <BudgetExplorer data={data} />
        <section className="bd-card" aria-labelledby="bd-chapters-title" style={{ marginBottom: "1.25rem" }}>
          <h2 id="bd-chapters-title">مباحث پرتکرار هر درس در بودجه‌بندی کنکور ارشد ۱۴۰۶</h2>
          <p className="bd-lede">
            در کنار تعداد کل سؤالات هر درس، شناخت فصل‌های پرتکرار هر بسته (ریاضیات با ضریب ۲ و تخصصی با ضریب ۴) بیشترین بازده را در برنامه‌ریزی ۱۴۰۶ دارد:
          </p>
          <div className="bd-heat-wrap">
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
        <section className="bd-card bd-links" aria-labelledby="bd-next-title">
          <h2 id="bd-next-title">منابع بودجه‌بندی و تحلیل سؤال‌ها</h2>
          <ul>
            <li><Link href="/guides/master-computer-engineering-1406">راهنمای جامع کنکور ارشد کامپیوتر ۱۴۰۶ (دروس و ضرایب)</Link></li>
            <li><Link href="/articles/exam-1405-analysis">تحلیل کنکور ارشد کامپیوتر ۱۴۰۵ و درصد هر رتبه</Link></li>
            <li><Link href="/guides/historical-budget-computer-engineering">تاریخچهٔ بودجه‌بندی ارشد مهندسی کامپیوتر</Link></li>
            <li><Link href="/guides/historical-budget-information-technology">تاریخچهٔ بودجه‌بندی ارشد فناوری اطلاعات (IT)</Link></li>
            <li><Link href="/guides/historical-budget-computer-science">تاریخچهٔ بودجه‌بندی ارشد علوم کامپیوتر</Link></li>
            <li><Link href="/articles/konkur-1405-computer-engineering-solutions">پاسخ تشریحی کنکور ۱۴۰۵</Link></li>
            <li><Link href="/articles/master-computer-answer-keys">کلید سؤال‌های ۱۴۰۰ تا ۱۴۰۵</Link></li>
            <li><Link href="/guides/booklets-and-answer-keys">آرشیو دفترچه و کلید کنکور کامپیوتر</Link></li>
            <li><Link href="/guides/master-exam-changes-1406">تغییرات کنکور ۱۴۰۶</Link></li>
            <li><Link href="/lesson-notes">درس‌نامه‌ها</Link></li>
            <li><Link href="/rank-calculator/master-computer-engineering">تخمین رتبه از درصدها</Link></li>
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
