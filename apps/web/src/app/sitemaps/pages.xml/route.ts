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
  "/cs-tools",
  "/curriculum",
  "/english-vocab",
  "/gpa-calculator",
  "/gpa-convert",
  "/percent-calculator",
  "/phd",
  "/poster-1406",
  "/selection-simulator",
  "/students",
  "/study-planner",
  "/subject-planner",
  "/term-gpa",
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
