import { cache } from "react";
import { subjects } from "../../../content/editorial";
import { SYLLABUS } from "../../../lib/syllabus";
import { SubjectsIndex, type BankCounts } from "./SubjectsIndex";
import { apiGetPublic } from "../../../lib/api";
import { absoluteUrl, pageMetadata } from "../../../lib/seo";
import { StructuredData } from "../../../components/StructuredData";
import { toPersianDigits } from "../../../lib/format";
import "../questions.css";

const bankCounts = cache(async (): Promise<BankCounts | null> => {
  try {
    return await apiGetPublic<BankCounts>("/questions/counts", { revalidate: 600 });
  } catch {
    return null;
  }
});

const withTree = () => subjects.filter((subject) => SYLLABUS[subject.slug]);
const sumOver = (counts: Record<string, number> | undefined) => withTree().reduce((sum, subject) => sum + (counts?.[subject.slug] ?? 0), 0);

// The rest of /questions stays private (layout.tsx); this index is public, so it says so explicitly.
export async function generateMetadata() {
  const counts = await bankCounts();
  const total = sumOver(counts?.subjects);
  const solved = sumOver(counts?.solved);
  return pageMetadata({
    title: "بانک تست کنکور ارشد و دکتری کامپیوتر به تفکیک درس و فصل",
    description: total
      ? `${toPersianDigits(total)} تست کنکور ارشد و دکتری کامپیوتر به تفکیک درس و فصل‌های سرفصل ۱۴۰۶${solved ? `، ${toPersianDigits(solved)} تست با پاسخ تشریحی` : ""}؛ با تعداد تست هر فصل، تمرین تست‌به‌تست و آزمون از هر فصل.`
      : "تست‌های کنکور ارشد و دکتری کامپیوتر به تفکیک درس و فصل‌های سرفصل ۱۴۰۶، با تعداد تست هر فصل، پاسخ تشریحی و آزمون از هر فصل.",
    path: "/questions/subjects",
  });
}

/** Server shell: every 1406 subject with a syllabus tree, and how many chapters it has. */
export default async function SubjectsIndexPage() {
  const catalog = subjects
    .filter((subject) => SYLLABUS[subject.slug])
    .map((subject) => ({ code: subject.slug, title: subject.title, chapters: SYLLABUS[subject.slug].filter((c) => !c.offSyllabus).length }));
  // Counts on the server, so search engines see them; the student's progress loads in the browser.
  const counts = await bankCounts();
  const listed = catalog.filter((subject) => !counts || counts.subjects[subject.code]);
  return (
    <>
      <StructuredData
        data={[
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
              { "@type": "ListItem", position: 2, name: "بانک سؤال فصل‌به‌فصل", item: absoluteUrl("/questions/subjects") },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "@id": `${absoluteUrl("/questions/subjects")}#webpage`,
            name: "بانک تست کنکور ارشد و دکتری کامپیوتر به تفکیک درس و فصل",
            description: "فهرست کامل دروس بانک سؤال کنکور ارشد و دکتری کامپیوتر مطابق سرفصل ۱۴۰۶؛ مشاهدهٔ تعداد تست‌های هر درس و تمرین فصل‌به‌فصل با پاسخ تشریحی.",
            url: absoluteUrl("/questions/subjects"),
            inLanguage: "fa-IR",
            isPartOf: { "@id": absoluteUrl("/#website") },
            mainEntity: {
              "@type": "ItemList",
              name: "بانک سؤال کنکور کامپیوتر به تفکیک درس",
              numberOfItems: listed.length,
              itemListElement: listed.map((subject, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: `بانک سؤال ${subject.title}`,
                url: absoluteUrl(`/questions/subjects/${subject.code}`),
              })),
            },
          },
        ]}
      />
      <SubjectsIndex catalog={catalog} initialCounts={counts} />
    </>
  );
}
