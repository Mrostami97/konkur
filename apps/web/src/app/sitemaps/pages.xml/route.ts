import { pagesSitemapLastmods, resultsSitemapEntries, sitemapResponse, withoutEmptyListings } from "../../../lib/public-sitemaps";
import { absoluteUrl } from "../../../lib/seo";

const publicPages = [
  "/",
  "/about",
  "/budget",
  "/consultations",
  "/corrections",
  "/courses",
  "/editorial-policy",
  "/evidence",
  "/exams",
  "/instructors",
  "/products",
  "/daily",
  "/english-vocab",
  "/gpa-calculator",
  "/percent-calculator",
  "/phd",
  "/poster-1406",
  "/selection-simulator",
  "/study-planner",
  "/subject-planner",
  "/universities",
  "/questions/authored",
  "/rank-calculator/master-computer-engineering",
  "/source-policy",
] as const;

export async function GET() {
  const [pages, results, lastmods] = await Promise.all([
    withoutEmptyListings(publicPages),
    resultsSitemapEntries(),
    pagesSitemapLastmods(),
  ]);
  return sitemapResponse([
    ...pages.map((path) => {
      const lastmod = lastmods.get(path);
      return { loc: absoluteUrl(path), ...(lastmod ? { lastmod } : {}) };
    }),
    ...results,
  ]);
}
