import type { MetadataRoute } from "next";
import { absoluteUrl, SITE_URL } from "../lib/seo";

const privatePaths = [
  "/admin",
  "/instructor",
  "/tg",
  "/account",
  "/today",
  "/attempts",
  "/choices",
  "/lessons",
  "/rank-estimate",
];

export default function robots(): MetadataRoute.Robots {
  // /login is a public form with noindex metadata. Crawlers must be able to
  // fetch that directive; disallowing the form can leave its bare URL indexed.
  return {
    rules: [
      // Prefix matching would otherwise hide the public /instructors directory
      // behind the shorter /instructor rule for the private teaching panel.
      { userAgent: "*", allow: ["/", "/instructors"], disallow: privatePaths },
      {
        userAgent: ["GPTBot", "ChatGPT-User", "OAI-SearchBot", "Google-Extended", "ClaudeBot", "PerplexityBot"],
        allow: [
          "/",
          "/llms.txt",
          "/rss.xml",
          "/products",
          "/guides/",
          "/subjects",
          "/subjects/",
          "/topics",
          "/topics/",
          "/consultations",
          "/articles/",
          "/lesson-notes",
          "/questions/subjects",
          "/questions/subjects/",
          "/questions/authored",
          "/budget",
          "/courses/",
          "/instructors",
          "/exams",
          "/free-videos",
          "/resources/",
          "/authors/",
          "/about",
          "/evidence",
          "/report-cards",
          "/english-vocab",
          "/gpa-calculator",
          "/gpa-convert",
          "/percent-calculator",
          "/poster-1406",
          "/selection-simulator",
          "/students",
          "/apply",
          "/brilliant-talents",
          "/cs-tools",
          "/curriculum",
          "/study-planner",
          "/subject-planner",
          "/term-gpa",
          "/phd",
          "/admissions",
          "/rank-calculator/",
          "/universities",
          "/universities/",
          "/programs/",
        ],
        disallow: privatePaths,
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: SITE_URL,
  };
}
