import type { Metadata } from "next";
import Link from "next/link";
import { StructuredData } from "../../components/StructuredData";
import { PageHeader } from "../../components/ui";
import { absoluteUrl, pageMetadata } from "../../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "مطالب کنکور کامپیوتر را چه کسی می‌نویسد",
  description: "مطالب کنکور کامپیوتر را محمد رستمی (ارشد شریف) می‌نویسد؛ منبع اعداد رسمی سنجش و ۱٬۹۸۲ کارنامه، روش حل تست‌ها و گزارش اصلاح خطاها را ببین.",
  path: "/editorial-policy",
});

const structured = [
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${absoluteUrl("/editorial-policy")}#webpage`,
    name: "مطالب کنکور کامپیوتر را چه کسی می‌نویسد",
    description: "مطالب کنکور کامپیوتر را محمد رستمی (ارشد شریف) می‌نویسد؛ منبع اعداد رسمی سنجش و ۱٬۹۸۲ کارنامه، روش حل تست‌ها و گزارش اصلاح خطاها را ببین.",
    url: absoluteUrl("/editorial-policy"),
    inLanguage: "fa-IR",
    isPartOf: { "@id": absoluteUrl("/#website") },
    publisher: { "@id": absoluteUrl("/#organization") },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "نویسندهٔ مطالب", item: absoluteUrl("/editorial-policy") },
    ],
  },
];

// Written in the owner's own voice (owner, 2026-10-24): no production steps, no
// writer/reviewer pair -- both read as "a machine writes, a person checks".
const notes = [
  [
    "عددها از کجا می‌آیند",
    "تعداد سؤال‌ها، کلیدها و ضریب‌ها از دفترچه‌ها و اطلاعیه‌های رسمی سازمان سنجش است. رتبه‌ها و درصدها هم از کارنامه‌هایی می‌آیند که داوطلبان برایمان فرستاده‌اند؛ از این کارنامه‌ها فقط آمار جمعی منتشر می‌شود و نام و مشخصات فردی هرگز منتشر نمی‌شود.",
  ],
  [
    "حل تست‌ها",
    "متن هر تست با تصویر دفترچه تطبیق داده می‌شود و پاسخ آن با کلید نهایی سنجش سنجیده می‌شود. اگر به نظرمان کلید سنجش اشتباه باشد، همین را می‌گوییم و دلیلش را هم می‌نویسیم.",
  ],
  [
    "دوره‌ها و بانک سؤال",
    "کنکور کامپیوتر دوره و بانک سؤال خودش را می‌فروشد. هر جا مطلبی به دوره‌ای لینک می‌دهد، آن دوره مال خودمان است و این را پنهان نمی‌کنیم.",
  ],
] as const;

export default function EditorialPolicyPage() {
  return (
    <main className="page-container trust-page">
      <StructuredData data={structured} />
      <PageHeader
        eyebrow="دربارهٔ مطالب"
        title="این مطالب را چه کسی می‌نویسد"
        description="مطالب کنکور کامپیوتر را محمد رستمی می‌نویسد؛ فارغ‌التحصیل کارشناسی ارشد شریف در گرایش الگوریتم و محاسبات، که کلاس‌های ارشد کامپیوتر سایت را هم خودش درس می‌دهد."
      />

      <div className="policy-steps">
        {notes.map(([title, copy]) => (
          <section className="surface-card" key={title}>
            <h2>{title}</h2>
            <p>{copy}</p>
          </section>
        ))}
      </div>

      <section className="surface-card policy-note">
        <h2>اشتباهی دیدی؟</h2>
        <p>
          نشانی صفحه و جمله‌ای را که به نظرت نادرست است بفرست؛ راهش در <Link className="text-link" href="/corrections">اصلاح مطالب</Link> آمده است.
          اینکه از منابع دیگران چطور استفاده می‌کنیم هم در <Link className="text-link" href="/source-policy">منبع و حق نشر</Link> آمده است.
        </p>
      </section>
    </main>
  );
}
