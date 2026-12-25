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
  "/apply",
  "/brilliant-talents",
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
  "/topics",
  "/universities",
  "/questions/authored",
  "/rank-calculator/master-computer-engineering",
  "/source-policy",
] as const;

const HOME_INFOGRAPHICS = [
  {
    loc: absoluteUrl("/brand/infographics/doroos-zarayeb-konkur-arshad-computer-1406.png"),
    title: "جدول تصویری دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (مجموعه ۱۲۷۷ با ضرایب ۱، ۲ و ۴)",
  },
  {
    loc: absoluteUrl("/brand/infographics/manabe-konkur-arshad-computer-1406.png"),
    title: "اینفوگرافیک بهترین منابع کنکور ارشد کامپیوتر ۱۴۰۶ برای هر ۱۱ درس کد ۱۲۷۷",
  },
];

const BUDGET_INFOGRAPHICS = [
  {
    loc: absoluteUrl("/brand/infographics/doroos-zarayeb-konkur-arshad-computer-1406.png"),
    title: "اینفوگرافیک دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (ضرایب ۱-۲-۴ و ۵ درس حذف‌شده)",
  },
];

export async function GET() {
  const [pages, results, lastmods] = await Promise.all([
    withoutEmptyListings(publicPages),
    resultsSitemapEntries(),
    pagesSitemapLastmods(),
  ]);
  return sitemapResponse([
    ...pages.map((path) => {
      const lastmod = lastmods.get(path);
      return {
        loc: absoluteUrl(path),
        ...(lastmod ? { lastmod } : {}),
        ...(path === "/" ? { images: HOME_INFOGRAPHICS } : {}),
        ...(path === "/budget" ? { images: BUDGET_INFOGRAPHICS } : {}),
      };
    }),
    ...results,
  ]);
}
