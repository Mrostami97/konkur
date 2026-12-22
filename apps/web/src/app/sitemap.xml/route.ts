import { absoluteUrl } from "../../lib/seo";
import { apiGetPublic } from "../../lib/api";
import type { Availability } from "../../lib/availability";
import { staticSitemapIndexLastmod, topicSitemapEntries } from "../../lib/public-sitemaps";

export const dynamic = "force-dynamic";

const sitemapPaths = [
  "/sitemaps/pages.xml",
  "/sitemaps/guides.xml",
  "/sitemaps/articles.xml",
  "/sitemaps/subjects.xml",
  "/sitemaps/topics.xml",
  "/sitemaps/courses.xml",
  "/sitemaps/resources.xml",
  "/sitemaps/report-cards.xml",
  "/sitemaps/admissions.xml",
  "/sitemaps/videos.xml",
] as const;

function xml(value: string) {
  return value.replace(/[<>&'\"]/g, (character) => ({
    "<": "&lt;",
    ">": "&gt;",
    "&": "&amp;",
    "'": "&apos;",
    '\"': "&quot;",
  })[character] ?? character);
}

export async function GET() {
  let paths: readonly string[];
  try {
    const [topics, availability] = await Promise.all([
      topicSitemapEntries(),
      apiGetPublic<Availability>("/site/availability"),
    ]);
    if (!topics.complete || !availability || !Number.isFinite(availability.reportCards)) {
      throw new Error("Sitemap availability is incomplete");
    }
    paths = sitemapPaths.filter((path) => {
      if (path === "/sitemaps/topics.xml") return topics.entries.length > 0;
      if (path === "/sitemaps/courses.xml") return availability.courses === undefined || availability.courses > 0;
      return true;
    });
  } catch {
    // An API outage is not evidence that published content was removed.
    // Ask crawlers to retry instead of accepting a truncated sitemap index.
    return new Response("Sitemap data temporarily unavailable", {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "300" },
    });
  }
  const entries = paths.map((path) => {
    const lastmod = typeof staticSitemapIndexLastmod === "function" ? staticSitemapIndexLastmod(path) : undefined;
    return `<sitemap><loc>${xml(absoluteUrl(path))}</loc>${lastmod ? `<lastmod>${xml(lastmod)}</lastmod>` : ""}</sitemap>`;
  }).join("");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</sitemapindex>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "no-store" } },
  );
}
