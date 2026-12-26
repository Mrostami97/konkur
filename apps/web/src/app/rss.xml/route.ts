import { articles as allArticles, editorialDateIso, guides, subjects } from "../../content/editorial";
import { isMergedArticle, isMergedGuide, withoutMergedArticles, withoutMergedGuides } from "../../lib/merged-pages";

const articles = withoutMergedArticles(allArticles);
import { phase12EditorialPages } from "../../content/phase12";
import { phase33Guides } from "../../content/phase33-guides";
import { phase35PhdGuides } from "../../content/phase35-phd-guides";
import { phase36Guides } from "../../content/phase36-guides";
import { phase37UniversityGuides } from "../../content/phase37-university-guides";
import { phase38StrategicGuides } from "../../content/phase38-strategic-guides";
import { phase41Guides } from "../../content/phase41-textbooks-and-blueprints";
import { phase47Guides } from "../../content/phase47-conceptual-and-decisions";
import { phase51Guides } from "../../content/phase51-final-gaps";
import { phase52Guides } from "../../content/phase52-roi-and-registration";
import { phase54Guides } from "../../content/phase54-student-hub";
import { phase55Guides } from "../../content/phase55-exam-night-and-labs";
import { phase57Guides } from "../../content/phase57-elite-and-career";
import { phase58Guides } from "../../content/phase58-postgrad-and-apply";
import { phase80Guides } from "../../content/phase80-high-intent-guides";
import { phase81Guides } from "../../content/phase81-subject-mastery-guides";
import { phase82Guides } from "../../content/phase82-remaining-subjects-guides";
import { phase84Guides } from "../../content/phase84-seasonal-and-it-mastery-guides";
import { phase86Guides } from "../../content/phase86-advanced-chapters-guides";
import { phase88Guides } from "../../content/phase88-msc-life-and-cs1209-guides";
import { articleShareImage, type PublicAsset, type PublicContentBlock } from "../../components/PublicContent";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../lib/api";
import { isSupersededCalendarImage } from "../../lib/registration-notice";
import { absoluteUrl, SITE_DESCRIPTION, type PageShareImage } from "../../lib/seo";
import { buildSubjectShareImageMap, guideShareImage, resolveArticleFallbackShareImage } from "../../lib/subject-share-image";
import { effectiveArticleSubjectCodes } from "../../lib/topic-hub";

function xml(value: string) { return value.replace(/[<>&'\"]/g, (character) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[character] ?? character); }

type FeedEntry = { title: string; description: string; path: string; publishedAt: string; image?: PageShareImage };
type PublicArticle = {
  slug: string;
  title: string;
  summary: string;
  contentType?: string | null;
  publishedAt?: string | null;
  taxonomyTags?: string[];
  subjectCodes?: string[];
  topicCodes?: string[];
  contentBlocks?: PublicContentBlock[];
  assets?: PublicAsset[];
};

async function publishedArticles() {
  try {
    const value = await apiGetPublic<PublicArticle[]>("/articles?view=summary", { revalidate: PUBLIC_PAGE_REVALIDATE });
    return { items: value ?? [], complete: Array.isArray(value) };
  } catch {
    return { items: [], complete: false };
  }
}

function validDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date(0) : date;
}

export async function GET() {
  const apiResult = await publishedArticles();
  const apiArticles = apiResult.items;
  const publishedSlugs = new Set(apiArticles.map((item) => item.slug));
  const titleBySlug = new Map(subjects.map((subject) => [subject.slug, subject.title]));
  const subjectImages = buildSubjectShareImageMap(apiArticles, titleBySlug);
  const allStaticGuides = [
    ...guides,
    ...phase12EditorialPages,
    ...phase33Guides,
    ...phase35PhdGuides,
    ...phase36Guides,
    ...phase37UniversityGuides,
    ...phase38StrategicGuides,
    ...phase41Guides,
    ...phase47Guides,
    ...phase51Guides,
    ...phase52Guides,
    ...phase54Guides,
    ...phase55Guides,
    ...phase57Guides,
    ...phase58Guides,
    ...phase80Guides,
    ...phase81Guides,
    ...phase82Guides,
    ...phase84Guides,
    ...phase86Guides,
    ...phase88Guides,
  ];
  const entries: FeedEntry[] = [
    ...withoutMergedGuides(allStaticGuides)
      .filter((item) => !publishedSlugs.has(item.slug))
      .map((item) => ({
        title: item.title,
        description: item.description,
        path: `/guides/${item.slug}`,
        publishedAt: editorialDateIso(item.publishedAt),
        image: guideShareImage(item.slug, subjectImages, item.title),
      })),
    ...articles.filter((item) => !publishedSlugs.has(item.slug)).map((item) => ({ title: item.title, description: item.description, path: `/articles/${item.slug}`, publishedAt: editorialDateIso(item.publishedAt) })),
    // A published article or guide can share a slug with a merged one; its URL redirects too.
    ...apiArticles.filter((item) => !(item.contentType === "GUIDE" ? isMergedGuide(item.slug) : isMergedArticle(item.slug))).map((item) => ({
      title: item.title,
      description: item.summary,
      path: `${item.contentType === "GUIDE" ? "/guides" : "/articles"}/${item.slug}`,
      publishedAt: item.publishedAt ?? new Date(0).toISOString(),
      image:
        articleShareImage({
          title: item.title,
          contentBlocks: Array.isArray(item.contentBlocks) ? item.contentBlocks : [],
          assets: Array.isArray(item.assets) ? item.assets.filter((asset) => !isSupersededCalendarImage(asset.checksum)) : [],
        }) ?? resolveArticleFallbackShareImage(item, subjectImages, effectiveArticleSubjectCodes(item), titleBySlug),
    })),
  ];
  const unique = new Map(entries.map((entry) => [entry.path, entry]));
  const sorted = [...unique.values()].sort((left, right) => validDate(right.publishedAt).getTime() - validDate(left.publishedAt).getTime());
  const items = sorted.map((item) => {
    const url = absoluteUrl(item.path);
    const media = item.image
      ? `<media:content url="${xml(item.image.url)}" medium="image" type="image/png"${item.image.width ? ` width="${item.image.width}"` : ""}${item.image.height ? ` height="${item.image.height}"` : ""}>${item.image.alt ? `<media:description type="plain">${xml(item.image.alt)}</media:description>` : ""}</media:content>`
      : "";
    return `<item><title>${xml(item.title)}</title><link>${xml(url)}</link><guid isPermaLink="true">${xml(url)}</guid><description>${xml(item.description)}</description><pubDate>${validDate(item.publishedAt).toUTCString()}</pubDate>${media}</item>`;
  }).join("");
  const latest = sorted[0] ? validDate(sorted[0].publishedAt).toUTCString() : new Date(0).toUTCString();
  const channelImage = `<image><url>${xml(absoluteUrl("/brand/konkurcom-logo.png"))}</url><title>کنکور کامپیوتر</title><link>${xml(absoluteUrl("/"))}</link></image>`;
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/"><channel><title>کنکور کامپیوتر</title><link>${absoluteUrl("/")}</link><atom:link href="${absoluteUrl("/rss.xml")}" rel="self" type="application/rss+xml"/><description>${xml(SITE_DESCRIPTION)}</description><language>fa-IR</language><lastBuildDate>${latest}</lastBuildDate>${channelImage}${items}</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "no-store" } });
}
