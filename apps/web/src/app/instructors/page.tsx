import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ComingSoon } from "../../components/ComingSoon";
import { StructuredData } from "../../components/StructuredData";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../lib/api";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata, personReference, publicBio } from "../../lib/seo";

export const revalidate = 300;

interface Instructor {
  id: string;
  slug: string;
  displayName: string;
  roleTitle: string | null;
  shortBio: string | null;
  avatarUrl: string | null;
  thesisUrl: string | null;
  courses: { slug: string; title: string }[];
}

const loadInstructors = cache(async () => {
  try {
    return await apiGetPublic<Instructor[]>("/instructors", { revalidate: PUBLIC_PAGE_REVALIDATE });
  } catch {
    return null;
  }
});

const INSTRUCTORS_TITLE = "مدرسان کنکور ارشد کامپیوتر ۱۴۰۶؛ سوابق، شریف و دوره‌ها";
const INSTRUCTORS_DESCRIPTION =
  "آشنایی با مدرسان کنکور ارشد و دکتری کامپیوتر ۱۴۰۶ (کارشناسی ارشد دانشگاه شریف): سوابق تدریس، مستندات، همایش میشیگان‌تک و شروع رایگان پیش از خرید کم‌هزینه.";

export async function generateMetadata(): Promise<Metadata> {
  const instructors = await loadInstructors();
  return pageMetadata({
    title: INSTRUCTORS_TITLE,
    description: INSTRUCTORS_DESCRIPTION,
    path: "/instructors",
    noIndex: instructors === null || instructors.length === 0,
  });
}

const INSTRUCTORS_FAQS = [
  {
    question: "سوابق تحصیلی و تدریس مدرسان کنکور کامپیوتر چیست؟",
    answer:
      "تدریس و تألیف محتوا توسط محمد رستمی (کارشناس ارشد مهندسی نرم‌افزار گرایش الگوریتم و محاسبات از دانشگاه صنعتی شریف و دستیار آموزشی اسبق شریف) با مستندات شفاف پایان‌نامه، کارنامهٔ دکتری و تطبیق کلاس با سؤالات کنکور انجام می‌شود.",
  },
  {
    question: "چطور پیش از ثبت‌نام سبک تدریس مدرس را رایگان بررسی کنم؟",
    answer:
      "کافی است وارد /free-videos شوی و ۱۶ فیلم آموزشی رایگان یا جلسه‌های نمونهٔ هر دوره را بدون ثبت‌نام ببینی؛ بعد اگر با شیوهٔ تدریس ارتباط گرفتی، با حداقل هزینه همان تک‌درس را از /products تهیه کنی.",
  },
  {
    question: "آیا دانشجویان دانشگاه‌های خارج از ایران هم از دوره‌های مدرسان استفاده کرده‌اند؟",
    answer:
      "بله؛ به‌عنوان نمونه سرکار خانم بهمنی (دانشجوی دکتری هوش مصنوعی دانشگاه Michigan Tech آمریکا) با استفاده از دورهٔ نظریهٔ زبان‌ها و ماشین‌های همین مجموعه نمرهٔ A (بالای ۹۴ از ۱۰۰) در درس PhD TOC کسب کردند که نظر صوتی و ویدیوی همایششان در /evidence#bahmani-michigan-tech منتشر شده است.",
  },
  {
    question: "آیا امکان رزرو جلسهٔ مشاورهٔ مستقیم با مدرس وجود دارد؟",
    answer:
      "بله؛ از صفحهٔ /consultations می‌توانی مشاورهٔ تک‌جلسه‌ای برنامه‌ریزی، رفع اشکال یا انتخاب رشته رزرو کنی و همچنین قبل از آن تمام ابزارهای برنامه‌ریزی و تخمین رتبه را رایگان امتحان کنی.",
  },
] as const;

export default async function InstructorsPage() {
  const instructors = await loadInstructors();
  const instructorsFaqSchema = faqSchemaFromPairs([...INSTRUCTORS_FAQS], absoluteUrl("/instructors"));
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${absoluteUrl("/instructors")}#webpage`,
      name: INSTRUCTORS_TITLE,
      description: INSTRUCTORS_DESCRIPTION,
      url: absoluteUrl("/instructors"),
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      ...(instructors && instructors.length > 0
        ? {
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: instructors.length,
              itemListElement: instructors.map((instructor, index) => ({
                "@type": "ListItem",
                position: index + 1,
                item: personReference(instructor),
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
        { "@type": "ListItem", position: 2, name: "مدرسان", item: absoluteUrl("/instructors") },
      ],
    },
    ...(instructorsFaqSchema ? [instructorsFaqSchema] : []),
  ];

  return (
    <main>
      <StructuredData data={structured} />
      <div className="pg-hero-wrap">
        <div className="pg-shell pg-hero">
          <p className="pg-eyebrow">مدرسان</p>
          <h1>چه کسی این دوره‌ها را تدریس می‌کند</h1>
          <p className="pg-lede">
            هر مدرس صفحهٔ خودش را دارد: سوابق، پایان‌نامه، دوره‌هایی که تدریس می‌کند و مشاوره‌هایی که ارائه
            می‌دهد.
          </p>
        </div>
      </div>

      <section className="pg-shell pg-sec" aria-labelledby="instructors-title">
        <div className="pg-head">
          <h2 id="instructors-title">فهرست مدرسان</h2>
          <Link href="/consultations">رزرو مشاوره ←</Link>
        </div>

        {instructors === null ? (
          <p className="pg-eyebrow">فهرست مدرسان فعلاً در دسترس نیست. کمی بعد دوباره امتحان کن.</p>
        ) : instructors.length === 0 ? (
          <ComingSoon
            icon="building"
            title="صفحهٔ مدرسان به‌زودی"
            text="هر مدرس با انتشار اولین دوره‌اش صفحهٔ خودش را می‌گیرد: سوابق، دوره‌ها و مشاوره‌ها. تا آن زمان، سوابق تدریس و نتایج کلاس‌ها را در مستندات ببین."
            alternatives={[
              { href: "/about", label: "دربارهٔ محمد رستمی" },
              { href: "/evidence", label: "مستندات تدریس" },
              { href: "/subjects", label: "نقشهٔ درس‌ها" },
            ]}
          />
        ) : (
          <div className="pg-grid pg-grid-wide">
            {instructors.map((instructor) => {
              const bio = publicBio(instructor.shortBio);
              return (
                <Link className="pg-card" href={`/authors/${instructor.slug}`} key={instructor.id}>
                  <h3>{instructor.displayName}</h3>
                  {instructor.roleTitle && <span className="pg-card-meta">{instructor.roleTitle}</span>}
                  {bio && <p>{bio}</p>}
                  <span className="pg-card-meta">
                    {instructor.courses.map((course) => course.title).join("، ")}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section className="pg-shell pg-sec" aria-labelledby="instructors-standards-title">
        <div className="pg-head">
          <h2 id="instructors-standards-title">شیوهٔ تدریس و معیار انتخاب مدرسان</h2>
          <Link href="/courses">همهٔ دوره‌ها ←</Link>
        </div>
        <div className="pg-grid pg-grid-wide">
          <article className="pg-card">
            <h3>آموزش از پایه تا حل تست کنکور</h3>
            <p>
              در دوره‌های کنکور کامپیوتر ابتدا ایده و شهود هر مبحث مطابق سرفصل ۱۴۰۶ ساخته می‌شود و سپس همان مفاهیم روی
              سؤال‌های واقعی کنکورهای ارشد و دکتری محک می‌خورند تا تغییر صورت سؤال، داوطلب را غافلگیر نکند.
            </p>
          </article>
          <article className="pg-card">
            <h3>نمونهٔ رایگان پیش از تصمیم‌گیری</h3>
            <p>
              پیش از ثبت‌نام می‌توانی جلسه‌های نمونهٔ رایگان هر دوره را بدون نیاز به خرید در{" "}
              <Link className="text-link" href="/free-videos">صفحهٔ ویدیوهای رایگان</Link> ببینی، با ابزارهای{" "}
              <Link className="text-link" href="/">کنکور ارشد کامپیوتر ۱۴۰۶</Link> شروع کنی و تنها در صورت رضایت با حداقل هزینه تک‌درس را از{" "}
              <Link className="text-link" href="/products">محصولات کنکور کامپیوتر</Link> تهیه کنی.
            </p>
          </article>
          <article className="pg-card">
            <h3>مستندات واقعی، بدون ادعای بی‌پشتوانه</h3>
            <p>
              سوابق تحصیلی، پایان‌نامه و مستندات تطبیق کلاس با سؤالات کنکور به‌همراه{" "}
              <Link className="text-link" href="/evidence#bahmani-michigan-tech">نظر صوتی دانشجوی دکتری میشیگان‌تک</Link> در{" "}
              <Link className="text-link" href="/evidence">صفحهٔ مستندات تدریس</Link> و{" "}
              <Link className="text-link" href="/editorial-policy">سیاست تحریریه</Link> قابل بررسی است.
            </p>
          </article>
        </div>
      </section>

      <section className="pg-shell pg-sec" aria-labelledby="instructors-faq-title">
        <div className="pg-head">
          <h2 id="instructors-faq-title">پرسش‌های پرتکرار دربارهٔ مدرسان و شیوهٔ تدریس</h2>
        </div>
        <div style={{ display: "grid", gap: "0.75rem" }}>
          {INSTRUCTORS_FAQS.map((item) => (
            <details key={item.question} className="pg-card" open={item === INSTRUCTORS_FAQS[0]}>
              <summary style={{ cursor: "pointer", fontWeight: 700 }}>{item.question}</summary>
              <p style={{ marginTop: "0.5rem" }}>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
