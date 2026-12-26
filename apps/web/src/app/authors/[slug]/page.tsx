import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentBlocks } from "../../../components/ContentBlocks";
import {
  PublicBreadcrumbs,
  RelatedContentGrid,
  accessModeLabel,
  contentTypeLabel,
  formatPublicDate,
  resourceKindLabel,
  type PublicContentBlock,
  type RelatedPublicItem,
} from "../../../components/PublicContent";
import { StructuredData } from "../../../components/StructuredData";
import { EmptyState } from "../../../components/ui";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../../lib/api";
import { isBookletArchiveResource } from "../../../lib/booklet-archive-routes";
import { toPersianDigits } from "../../../lib/format";
import {
  OWNER_AVATAR_URL,
  OWNER_PERSON_ID,
  OWNER_PHOTO_URL,
  OWNER_PROFILE_SLUG,
  OWNER_SAME_AS,
  absoluteMediaUrl,
  absoluteUrl,
  pageMetadata,
  publicBio,
  publicMediaSrc,
} from "../../../lib/seo";

interface ContributorArticle {
  slug: string;
  title: string;
  summary: string;
  contentType: "ARTICLE" | "GUIDE" | "NEWS" | "CASE_STUDY";
  publishedAt: string | null;
  href: string;
}

interface ContributorResource {
  slug: string;
  title: string;
  summary: string;
  kind: string;
  accessMode: string;
  publishedAt: string | null;
  href: string;
}

interface TaughtCourse {
  slug: string;
  title: string;
  description: string;
  subject: { code: string; title: string } | null;
  href: string;
}

interface PublicContributor {
  kind: "PERSON" | "ORGANIZATION";
  slug: string;
  displayName: string;
  roleTitle: string | null;
  shortBio: string | null;
  bioBlocks: PublicContentBlock[];
  avatarUrl: string | null;
  thesisUrl: string | null;
  sameAs: string[];
  updatedAt: string;
  authoredArticles: ContributorArticle[];
  reviewedArticles: ContributorArticle[];
  authoredResources: ContributorResource[];
  reviewedResources: ContributorResource[];
  taughtCourses: TaughtCourse[];
}

export const revalidate = 300;
export function generateStaticParams() {
  return [];
}
const cached = { revalidate: PUBLIC_PAGE_REVALIDATE };

const loadContributor = cache(async (slug: string) => {
  try {
    const contributor = await apiGetPublic<PublicContributor>(`/contributors/${encodeURIComponent(slug)}`, cached);
    return {
      contributor: contributor ? { ...contributor, shortBio: publicBio(contributor.shortBio) } : contributor,
      unavailable: false,
    };
  } catch {
    return { contributor: null, unavailable: true };
  }
});

function authorMetaDescription(contributor: PublicContributor): string {
  const base =
    contributor.shortBio ??
    `${contributor.displayName}${contributor.roleTitle ? `، ${contributor.roleTitle}` : ""}؛ مقاله‌ها، درس‌نامه‌ها، جزوه‌ها و دوره‌های او برای کنکور ارشد و دکتری کامپیوتر.`;
  if (base.length >= 120) return base.slice(0, 158);
  const padded = `${base.replace(/[.،؛\s]+$/, "")}؛ آموزش رایگان و منابع ۱۴۰۶.`;
  return padded.length <= 158 ? padded : base;
}

export async function generateMetadata({ params: pendingParams }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await pendingParams;
  const result = await loadContributor(params.slug);
  if (!result.contributor) return {};
  return pageMetadata({
    title: `${result.contributor.displayName}؛ مدرس و نویسندهٔ ارشد کامپیوتر`,
    description: authorMetaDescription(result.contributor),
    path: `/authors/${result.contributor.slug}`,
  });
}

function articleItems(items: ContributorArticle[], prefix?: string): RelatedPublicItem[] {
  return items.map((item) => ({
    href: item.href,
    title: item.title,
    summary: item.summary,
    label: prefix ? `${prefix} ${contentTypeLabel(item.contentType)}` : contentTypeLabel(item.contentType),
  }));
}

function resourceItems(items: ContributorResource[], prefix?: string): RelatedPublicItem[] {
  return items.map((item) => ({
    href: item.href,
    title: item.title,
    summary: item.summary,
    label: `${prefix ? `${prefix} ` : ""}${resourceKindLabel(item.kind)} · ${accessModeLabel(item.accessMode)}`,
  }));
}

export default async function AuthorPage({ params: pendingParams }: { params: Promise<{ slug: string }> }) {
  const params = await pendingParams;
  const result = await loadContributor(params.slug);
  if (!result.contributor) {
    if (result.unavailable) throw new Error("Public contributor service is unavailable");
    notFound();
  }
  const contributor = result.contributor;
  const path = `/authors/${contributor.slug}`;
  const breadcrumbs = [
    { name: "خانه", href: "/" },
    { name: "نویسندهٔ مطالب", href: "/editorial-policy" },
    { name: contributor.displayName },
  ];
  const personEntity: Record<string, unknown> = {
    "@type": contributor.kind === "ORGANIZATION" ? "Organization" : "Person",
    name: contributor.displayName,
    url: absoluteUrl(path),
  };
  // The owner's full description lives on /about; share its @id so every page names one person.
  if (contributor.slug === OWNER_PROFILE_SLUG) {
    personEntity["@id"] = OWNER_PERSON_ID;
    personEntity.worksFor = { "@id": absoluteUrl("/#organization") };
  }
  if (contributor.roleTitle && contributor.kind === "PERSON") personEntity.jobTitle = contributor.roleTitle;
  if (contributor.shortBio) personEntity.description = contributor.shortBio;
  const avatarSrc = contributor.avatarUrl
    ? publicMediaSrc(contributor.avatarUrl)
    : contributor.slug === OWNER_PROFILE_SLUG
      ? OWNER_AVATAR_URL
      : null;
  if (contributor.avatarUrl) {
    personEntity.image = absoluteMediaUrl(contributor.avatarUrl);
  } else if (contributor.slug === OWNER_PROFILE_SLUG) {
    personEntity.image = absoluteUrl(OWNER_PHOTO_URL);
  }
  const mergedSameAs =
    contributor.slug === OWNER_PROFILE_SLUG
      ? [...new Set([...OWNER_SAME_AS, ...contributor.sameAs])]
      : contributor.sameAs;
  if (mergedSameAs.length > 0) personEntity.sameAs = mergedSameAs;
  if (contributor.thesisUrl) {
    personEntity.subjectOf = {
      "@type": "CreativeWork",
      name: "پایان‌نامهٔ ثبت‌شده",
      url: contributor.thesisUrl,
    };
  }
  const profilePageSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${absoluteUrl(path)}#webpage`,
    name: `${contributor.displayName}؛ مدرس و نویسندهٔ ارشد کامپیوتر`,
    description:
      contributor.shortBio ??
      `${contributor.displayName}${contributor.roleTitle ? `، ${contributor.roleTitle}` : ""}؛ مقاله‌ها، درس‌نامه‌ها، جزوه‌ها و دوره‌های او برای کنکور ارشد و دکتری کامپیوتر.`,
    url: absoluteUrl(path),
    inLanguage: "fa-IR",
    ...(contributor.updatedAt ? { dateModified: contributor.updatedAt } : {}),
    isPartOf: { "@id": absoluteUrl("/#website") },
    mainEntity: personEntity,
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.href ?? path),
    })),
  };
  // One list of the writer's canonical pages: omit noindex booklet-archive PDFs
  // (310+ archive rows belong in /guides/booklets-and-answer-keys, not on the
  // author profile) and avoid splitting into separate written/reviewed grids.
  const canonicalResources = (items: ContributorResource[]) =>
    items.filter((item) => !isBookletArchiveResource(item));
  const seen = new Set<string>();
  const authored = [
    ...articleItems(contributor.authoredArticles),
    ...resourceItems(canonicalResources(contributor.authoredResources)),
    ...articleItems(contributor.reviewedArticles),
    ...resourceItems(canonicalResources(contributor.reviewedResources)),
  ].filter((item) => !seen.has(item.href) && Boolean(seen.add(item.href)));

  return (
    <main className="page-container trust-page">
      <StructuredData data={[profilePageSchema, breadcrumbSchema]} />
      <PublicBreadcrumbs items={breadcrumbs} />

      <section className="surface-card profile-card" aria-labelledby="author-name">
        {avatarSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="author-avatar author-avatar-large"
            src={avatarSrc}
            alt={`تصویر ${contributor.displayName}`}
            width={64}
            height={64}
          />
        ) : (
          <span className="author-avatar author-avatar-large" aria-hidden="true">
            {contributor.displayName.slice(0, 1)}
          </span>
        )}
        <div>
          <span className="eyebrow">نویسنده</span>
          <h1 id="author-name">{contributor.displayName}</h1>
          {contributor.roleTitle && <strong>{contributor.roleTitle}</strong>}
          {contributor.shortBio && <p>{contributor.shortBio}</p>}
          <div className="subject-tags">
            {contributor.sameAs.map((url, index) => (
              <a href={url} key={url} target="_blank" rel="noreferrer">
                پیوند رسمی {toPersianDigits(index + 1)}
              </a>
            ))}
          </div>
          {contributor.thesisUrl && (
            <a className="button button-secondary" href={contributor.thesisUrl} target="_blank" rel="noreferrer">
              مشاهدهٔ پایان‌نامه ↗
            </a>
          )}
          <p>آخرین به‌روزرسانی پروفایل: {formatPublicDate(contributor.updatedAt)}</p>
        </div>
      </section>

      {contributor.bioBlocks.length > 0 && (
        <section className="surface-card" aria-labelledby="author-biography">
          <div className="section-heading"><div><h2 id="author-biography">دربارهٔ نویسنده</h2></div></div>
          <ContentBlocks blocks={contributor.bioBlocks} />
        </section>
      )}

      {contributor.taughtCourses.length > 0 && (
        <section className="surface-card" aria-labelledby="author-courses">
          <div className="section-heading">
            <div>
              <h2 id="author-courses">دوره‌هایی که تدریس می‌کند</h2>
              <p>
                اول جلسه‌های نمونه و ابزارهای <Link className="text-link" href="/">کنکور ارشد کامپیوتر ۱۴۰۶</Link> را رایگان ببین، بعد اگر راضی بودی با حداقل هزینه از{" "}
                <Link className="text-link" href="/products">صفحهٔ محصولات</Link> تهیه کن.
              </p>
            </div>
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
              <Link href="/instructors">فهرست مدرسان ←</Link>
              <Link href="/consultations">رزرو مشاوره ←</Link>
            </div>
          </div>
          <div className="pg-grid pg-grid-wide">
            {contributor.taughtCourses.map((course) => (
              <Link className="pg-card" href={course.href} key={course.slug}>
                <h3>{course.title}</h3>
                {course.subject && <span className="pg-card-meta">{course.subject.title}</span>}
                <p>{course.description}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <RelatedContentGrid
        title="مطالب"
        description={`مقاله‌ها، راهنماها و منابعی که ${contributor.displayName} نوشته است.`}
        items={authored}
      />
      {authored.length === 0 && contributor.taughtCourses.length === 0 && (
        <EmptyState
          title="هنوز مطلبی از این نویسنده منتشر نشده است"
          description="مطالب تازه به‌محض انتشار همین‌جا می‌آیند."
        />
      )}
    </main>
  );
}
