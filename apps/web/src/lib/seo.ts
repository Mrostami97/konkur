import type { Metadata } from "next";

export const SITE_NAME = "کنکور کامپیوتر";
export const SITE_ALTERNATE_NAMES = ["مرجع کنکور کامپیوتر", "کنکور کامپیوتر محمد رستمی"] as const;
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://kunkurcomputer.ir").replace(/\/$/, "");
export const SITE_DESCRIPTION = "کنکور ارشد و دکتری مهندسی کامپیوتر، فناوری اطلاعات و علوم کامپیوتر؛ راهنما، منابع، برنامه‌ریزی، کارنامه‌ها و تحلیل آزمون‌ها.";
export const PRIVATE_PAGE_METADATA: Metadata = { robots: { index: false, follow: false } };

/**
 * The picture a shared link and a search result's large preview show: 1200x630,
 * the size Google Discover and Telegram/WhatsApp previews ask for. The square
 * logo it replaced was cut into a strip in every "large image" card.
 */
export const SHARE_IMAGE = {
  url: "/brand/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "کنکور کامپیوتر؛ کنکور ارشد و دکتری مهندسی کامپیوتر، فناوری اطلاعات و علوم کامپیوتر",
} as const;

/**
 * Indexable pages let Google show a large image preview, a full-length snippet
 * and video previews (Google's max-image-preview/max-snippet/max-video-preview);
 * without them Discover and rich results fall back to a thumbnail.
 */
export const INDEXABLE_ROBOTS: NonNullable<Metadata["robots"]> = {
  index: true,
  follow: true,
  googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
};

export function absoluteUrl(path = "/") {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export const DATASET_LICENSE_PATH = "/source-policy";

/**
 * Plain `Organization` creator object for Schema.org `Dataset` JSON-LD.
 * Google's Dataset validator flags `EducationalOrganization` (referenced via
 * `/#organization`) as "Invalid object type for field creator"; an inline
 * `Organization` avoids graph-merging with the root `EducationalOrganization`.
 */
export function datasetCreator() {
  return {
    "@type": "Organization" as const,
    name: SITE_NAME,
    url: absoluteUrl("/"),
  };
}

/**
 * Turns an API-relative media path (`/media/<sha256>`) into the public
 * `/api/media/<sha256>` path that nginx proxies to the API. Absolute HTTP(S)
 * URLs and local static paths (`/brand/...`) pass through unchanged.
 */
export function publicMediaSrc(rawPath: string) {
  const trimmed = rawPath.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const normalized = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  if (normalized.startsWith("/media/")) return `/api${normalized}`;
  return normalized;
}

/** Absolute public URL for an uploaded media asset (OG, JSON-LD, Image Sitemap). */
export function absoluteMediaUrl(rawPath: string) {
  const src = publicMediaSrc(rawPath);
  return /^https?:\/\//i.test(src) ? src : absoluteUrl(src);
}

/**
 * Strips internal seed-placeholder bios («… برای تکمیل و تأیید پیش از انتشار عمومی»)
 * so editor notes never appear on public author or instructor pages.
 */
export function publicBio(value?: string | null) {
  const bio = value?.trim();
  return bio && !/پیش از انتشار عمومی|در انتظار (?:تکمیل|تأیید)/.test(bio) ? bio : null;
}

// The owner is described once, on /about. Articles he writes point at the same
// @id so search and answer engines see one person, not two.
export const OWNER_PROFILE_SLUG = "mohammad-rostami";
export const OWNER_PERSON_ID = absoluteUrl("/about#mohammad-rostami");
export const OWNER_AVATAR_URL = "/brand/mohammad-rostami-avatar.webp";
export const OWNER_PHOTO_URL = "/brand/mohammad-rostami.png";
export const OWNER_SAME_AS = [
  "https://t.me/kunkurcomputer",
  "https://github.com/Mrostami97",
  "https://www.youtube.com/@kunkurcomputer",
  "https://www.aparat.com/kunkurcomputer",
  "https://www.kaggle.com/muhammadrostami",
  "https://huggingface.co/error1997",
  "https://dev.to/mrostami97",
  "https://kunkurcomputer.hashnode.dev",
  "https://pypi.org/project/konkur-computer-rank-1406/",
  "https://zenodo.org/records/25643550",
] as const;

export function personReference(profile: { slug: string; displayName: string }) {
  return {
    "@type": "Person",
    ...(profile.slug === OWNER_PROFILE_SLUG ? { "@id": OWNER_PERSON_ID } : {}),
    name: profile.displayName,
    url: absoluteUrl(`/authors/${profile.slug}`),
  };
}

/** A review is a modification date only when it happened after publication. */
export function articleModifiedTime(publishedTime?: string | null, reviewedAt?: string | null) {
  if (!publishedTime || !reviewedAt) return undefined;
  const published = Date.parse(publishedTime);
  const reviewed = Date.parse(reviewedAt);
  return Number.isFinite(published) && Number.isFinite(reviewed) && reviewed >= published
    ? new Date(reviewed).toISOString()
    : undefined;
}

/**
 * The <title> of a page. The root layout appends « | کنکور کامپیوتر » to every
 * title, which pushed half the site's titles (111 of 237 indexed pages,
 * measured 2026-11-10) past what a search result shows, so the words that
 * matter were cut for the sake of a brand name Google already prints above
 * the result. A title that is long on its own stands alone; a short one keeps
 * the brand.
 */
const TITLE_WITH_BRAND_MAX = 62;
export function documentTitle(title: string): NonNullable<Metadata["title"]> {
  const withBrand = `${title} | ${SITE_NAME}`;
  return withBrand.length > TITLE_WITH_BRAND_MAX ? { absolute: title } : title;
}

export interface PageShareImage {
  url: string;
  alt?: string;
  width?: number;
  height?: number;
}

export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  noIndex = false,
  publishedTime,
  modifiedTime,
  image: customImage,
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  noIndex?: boolean;
  publishedTime?: string | null;
  modifiedTime?: string | null;
  image?: PageShareImage;
}): Metadata {
  const url = absoluteUrl(path);
  const ogImage = customImage
    ? {
        url: customImage.url.startsWith("http") ? customImage.url : absoluteUrl(customImage.url),
        ...(customImage.width ? { width: customImage.width } : {}),
        ...(customImage.height ? { height: customImage.height } : {}),
        alt: customImage.alt ?? title,
      }
    : { ...SHARE_IMAGE, url: absoluteUrl(SHARE_IMAGE.url) };
  const genuineModifiedTime = articleModifiedTime(publishedTime, modifiedTime);
  return {
    title: documentTitle(title),
    description,
    alternates: {
      canonical: url,
      ...(!noIndex ? { languages: { "fa-IR": url, "x-default": url } } : {}),
      types: {
        "application/rss+xml": absoluteUrl("/rss.xml"),
      },
    },
    robots: noIndex ? { index: false, follow: true } : INDEXABLE_ROBOTS,
    openGraph: {
      type,
      locale: "fa_IR",
      siteName: SITE_NAME,
      title,
      description,
      url,
      images: [ogImage],
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(type === "article" && genuineModifiedTime ? { modifiedTime: genuineModifiedTime } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
  };
}
