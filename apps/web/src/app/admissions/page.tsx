import type { Metadata } from "next";
import { PageHeader } from "../../components/ui";
import { AdmissionsJourney } from "../../components/AdmissionsJourney";
import { StructuredData } from "../../components/StructuredData";
import { absoluteUrl, pageMetadata } from "../../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "راهنمای انتخاب رشتهٔ کنکور کامپیوتر",
  description: "مسیر شفاف انتخاب رشتهٔ ارشد و دکتری کامپیوتر: تخمین رتبه، بررسی کد رشته‌محل‌ها و ظرفیت دانشگاه‌ها، و مقایسهٔ رتبه‌های قبولی سال‌های گذشته.",
  path: "/admissions",
});

const structured = [
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${absoluteUrl("/admissions")}#webpage`,
    name: "راهنمای انتخاب رشتهٔ کنکور کامپیوتر",
    description: "مسیر شفاف انتخاب رشتهٔ ارشد و دکتری کامپیوتر: تخمین رتبه، بررسی کد رشته‌محل‌ها و ظرفیت دانشگاه‌ها، و مقایسهٔ رتبه‌های قبولی سال‌های گذشته.",
    url: absoluteUrl("/admissions"),
    inLanguage: "fa-IR",
    isPartOf: { "@id": absoluteUrl("/#website") },
    mainEntity: {
      "@type": "ItemList",
      name: "مراحل انتخاب رشتهٔ کنکور کامپیوتر",
      numberOfItems: 4,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "دیدن کارنامه‌های قبولی", url: absoluteUrl("/report-cards") },
        { "@type": "ListItem", position: 2, name: "تخمین رتبهٔ ارشد مهندسی کامپیوتر", url: absoluteUrl("/rank-calculator/master-computer-engineering") },
        { "@type": "ListItem", position: 3, name: "جست‌وجوی کدها و ظرفیت دانشگاه‌ها", url: absoluteUrl("/programs") },
        { "@type": "ListItem", position: 4, name: "چینش فهرست انتخاب‌ها", url: absoluteUrl("/choices") },
      ],
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "انتخاب رشته", item: absoluteUrl("/admissions") },
    ],
  },
];

export default function AdmissionsHubPage() {
  return (
    <main className="page-container">
      <StructuredData data={structured} />
      <PageHeader eyebrow="آیندهٔ تحصیلی" title="مسیر انتخاب رشته" description="از تخمین رتبه تا مقایسه و اولویت‌بندی دانشگاه‌ها و گرایش‌ها، مسیر تصمیم‌گیری‌ات را مرحله‌به‌مرحله جلو ببر." />
      <div className="surface-card surface-card-muted analysis-note">
        <p><strong>مبنای تصمیم را شفاف نگه می‌داریم:</strong> ابتدا کارنامه‌های واقعی منتشرشده با رضایت داوطلبان را می‌بینی، بعد با تخمین بازه‌ای رتبه، کد رشته‌محل‌های مستند به دفترچهٔ رسمی را بررسی می‌کنی.</p>
        <p>آمار نمونه‌های کوچک نمایش داده نمی‌شود و هیچ درصد یا بازه‌ای تضمین قبولی نیست.</p>
      </div>
      <AdmissionsJourney />
    </main>
  );
}
