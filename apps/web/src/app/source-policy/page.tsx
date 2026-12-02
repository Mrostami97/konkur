import type { Metadata } from "next";
import Link from "next/link";
import { StructuredData } from "../../components/StructuredData";
import { PageHeader } from "../../components/ui";
import { absoluteUrl, pageMetadata } from "../../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "سیاست منبع، استناد و حق نشر",
  description: "معیار انتخاب منبع، شیوهٔ استناد، رویکرد کنکور کامپیوتر به نقل‌قول، بازنویسی و حق نشر، و نحوهٔ ارسال درخواست اصلاح یا حذف محتوا.",
  path: "/source-policy",
});

const structured = [
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${absoluteUrl("/source-policy")}#webpage`,
    name: "سیاست منبع، استناد و حق نشر",
    description: "معیار انتخاب منبع، شیوهٔ استناد، رویکرد کنکور کامپیوتر به نقل‌قول، بازنویسی و حق نشر، و نحوهٔ ارسال درخواست اصلاح یا حذف محتوا.",
    url: absoluteUrl("/source-policy"),
    inLanguage: "fa-IR",
    isPartOf: { "@id": absoluteUrl("/#website") },
    publisher: { "@id": absoluteUrl("/#organization") },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "سیاست منبع و حق نشر", item: absoluteUrl("/source-policy") },
    ],
  },
];

const sourceLevels = [
  ["۱", "منبع دست‌اول", "دفترچه، اطلاعیه، اصلاحیه، قانون، داده یا صفحه‌ای که نهاد مسئول مستقیماً منتشر کرده است."],
  ["۲", "منبع نهادی", "دانشگاه، گروه آموزشی، کتابخانه یا ناشر علمی برای برنامهٔ درسی، سابقهٔ پژوهشی و دادهٔ تخصصی."],
  ["۳", "منبع ثانویه", "کتاب، مقالهٔ مروری یا رسانهٔ معتبر برای توضیح زمینه؛ نه برای جایگزینی سند رسمی در ادعاهای مقرراتی."],
  ["۴", "تجربه و محتوای کاربر", "کارنامه، روایت یا نظر شخصی فقط با زمینهٔ روشن؛ این موارد شاهد یک تجربه‌اند و به همهٔ داوطلبان تعمیم داده نمی‌شوند."],
] as const;

export default function SourcePolicyPage() {
  return (
    <main className="page-container trust-page">
      <StructuredData data={structured} />
      <PageHeader
        eyebrow="منبع و حق نشر"
        title="اعتبار هر منبع به تناسب ادعا سنجیده می‌شود"
        description="این صفحه توضیح می‌دهد چه منبعی برای چه ادعایی مناسب است، چگونه آن را معرفی می‌کنیم و چه چیزهایی را بازنشر نمی‌کنیم."
      />

      <div className="policy-steps">
        {sourceLevels.map(([index, title, copy]) => (
          <section className="surface-card" key={index}>
            <span>{index}</span>
            <h2>{title}</h2>
            <p>{copy}</p>
          </section>
        ))}
      </div>

      <div className="trust-layout policy-note">
        <section className="surface-card">
          <h2>استناد قابل بررسی</h2>
          <ul>
            <li>عنوان و ناشر منبع تا حد ممکن مشخص می‌شود.</li>
            <li>پیوند به صفحه یا سند اصلی بر بازنشر واسطه ترجیح دارد.</li>
            <li>برای اطلاعات تغییرپذیر، تاریخ انتشار یا آخرین بررسی ذکر می‌شود.</li>
            <li>پیوند باید همان ادعای مجاور را پشتیبانی کند؛ فهرست بلند منابع جای این ارتباط را نمی‌گیرد.</li>
            <li>منبع حذف‌شده، پشت دیوار ورود یا نسخهٔ آرشیوی با محدودیت دسترسی معرفی می‌شود.</li>
          </ul>
        </section>

        <section className="surface-card">
          <h2>نقل، بازنویسی و تصویر</h2>
          <p>متن، جدول، پاسخ تشریحی، تصویر یا محصول آموزشی دیگران بدون مجوز بازنشر نمی‌شود. نقل مستقیم باید کوتاه، ضروری، مشخص و همراه با نام منبع و پیوند باشد. خلاصه یا بازنویسی نیز انتساب را حذف نمی‌کند و نباید معنای منبع را تغییر دهد.</p>
          <p>برای تصویر، نمودار یا محتوای دارای مجوز، صاحب اثر و نوع مجوز ــ هرجا معلوم و لازم باشد ــ ذکر می‌شود. پیوند دادن به منبع به‌خودی‌خود اجازهٔ کپی کامل آن نیست.</p>
        </section>
      </div>

      <section className="surface-card policy-note">
        <h2>منابع خودمان و محتوای ارسالی</h2>
        <p>اگر محتوایی از کانال رسمی <strong dir="ltr">@kunkurcomputer</strong> به سایت منتقل شود، پیوند پست اصلی در صورت دسترسی حفظ می‌شود. حساب‌ها و کانال‌های دیگر منبع رسمی کنکور کامپیوتر معرفی نمی‌شوند.</p>
        <p>کارنامه، پیام یا تجربهٔ ارسالی فقط به اندازهٔ لازم استفاده می‌شود؛ اطلاعات شخصی باید حذف یا با رضایت روشن منتشر شود. امکان راستی‌آزمایی یک نمونه، آن را به قاعده‌ای عمومی یا تضمین نتیجه تبدیل نمی‌کند.</p>
      </section>

      <section className="surface-card policy-note">
        <h2>درخواست اصلاح یا حذف</h2>
        <p>اگر صاحب اثری هستی و فکر می‌کنی انتساب ناقص است یا استفاده از محتوایت باید بررسی شود، نشانی صفحه، بخش دقیق و مدرک ارتباطت با اثر را از مسیرهای اعلام‌شده در <a className="text-link" href="https://t.me/kunkurcomputer" target="_blank" rel="noreferrer">@kunkurcomputer</a> بفرست. گزارش‌ها طبق <Link className="text-link" href="/corrections">سیاست اصلاح محتوا</Link> بررسی می‌شوند.</p>
      </section>
    </main>
  );
}
