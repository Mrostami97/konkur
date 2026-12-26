import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { MobileNav } from "../components/MobileNav";
import { PublicChrome } from "../components/PublicChrome";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";
import { TelegramBridge } from "../components/TelegramBridge";
import { ServiceWorkerRegistration } from "../components/ServiceWorkerRegistration";
import { StructuredData } from "../components/StructuredData";
import { WebVitalsReporter } from "../components/WebVitalsReporter";
import { subjects } from "../content/editorial";
import { absoluteUrl, INDEXABLE_ROBOTS, OWNER_PERSON_ID, SHARE_IMAGE, SITE_ALTERNATE_NAMES, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "../lib/seo";
import "./globals.css";
import "./design-system.css";

const googleSiteVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();
const bingSiteVerification = process.env.BING_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "کنکور کامپیوتر | مرجع کنکور ارشد و دکتری کامپیوتر", template: "%s | کنکور کامپیوتر" },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ["کنکور ارشد کامپیوتر", "کنکور دکتری کامپیوتر", "کنکور IT", "علوم کامپیوتر", "منابع کنکور کامپیوتر"],
  authors: [{ name: "کنکور کامپیوتر" }],
  creator: "کنکور کامپیوتر",
  publisher: "کنکور کامپیوتر",
  robots: INDEXABLE_ROBOTS,
  openGraph: { type: "website", locale: "fa_IR", siteName: SITE_NAME, title: "کنکور کامپیوتر", description: SITE_DESCRIPTION, url: "/", images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image", title: "کنکور کامپیوتر", description: SITE_DESCRIPTION, images: [SHARE_IMAGE.url] },
  manifest: "/manifest.json",
  alternates: {
    languages: {
      "fa-IR": "/",
      "x-default": "/",
    },
    types: {
      "application/rss+xml": "/rss.xml",
    },
  },
  ...(googleSiteVerification || bingSiteVerification
    ? {
        verification: {
          ...(googleSiteVerification ? { google: googleSiteVerification } : {}),
          ...(bingSiteVerification ? { other: { "msvalidate.01": bingSiteVerification } } : {}),
        },
      }
    : {}),
};

export const viewport: Viewport = {
  themeColor: "#0c1b2e",
};

// The header lists every subject; the footer only the ones most candidates
// look for, so its column stays the height of its neighbours.
const NAV_SUBJECTS = subjects.map(({ slug, title }) => ({ slug, title }));
const FOOTER_SUBJECT_SLUGS = [
  "data-structures-algorithms",
  "algorithms",
  "digital-logic",
  "computer-architecture",
  "operating-systems",
  "discrete-math",
  "artificial-intelligence",
  "databases",
];
const FOOTER_SUBJECTS = FOOTER_SUBJECT_SLUGS.flatMap((slug) => NAV_SUBJECTS.filter((subject) => subject.slug === slug));

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa-IR" dir="rtl">
      <head>
        {/* The one font file every page needs before first paint. */}
        <link rel="preload" href="/fonts/Vazirmatn-Variable.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body>
        <StructuredData data={[
          {
            "@context": "https://schema.org",
            "@type": "EducationalOrganization",
            "@id": absoluteUrl("/#organization"),
            name: SITE_NAME,
            alternateName: [...SITE_ALTERNATE_NAMES],
            url: absoluteUrl("/"),
            description: SITE_DESCRIPTION,
            logo: { "@type": "ImageObject", url: absoluteUrl("/brand/konkurcom-logo.png"), width: 600, height: 600 },
            image: absoluteUrl(SHARE_IMAGE.url),
            areaServed: "IR",
            knowsLanguage: "fa-IR",
            founder: { "@id": OWNER_PERSON_ID },
            sameAs: [
              "https://t.me/kunkurcomputer",
              "https://t.me/kunkurcomputerbot",
              "https://www.linkedin.com/company/kunkurcomputer/",
              "https://github.com/Mrostami97",
              "https://github.com/Mrostami97/konkur-computer-1406",
              "https://github.com/Mrostami97/iran-cs-admissions-1405-open-data",
              "https://github.com/Mrostami97/konkur-computer-english-vocab-1406",
              "https://github.com/Mrostami97/iran-cs-phd-1406-calculator",
              "https://github.com/Mrostami97/iran-cs-apply-1136-open-data",
              "https://mrostami97.github.io/konkur-computer-1406/",
              "https://mrostami97.github.io/iran-cs-apply-1136-open-data/",
              "https://zenodo.org/records/25152419",
              "https://zenodo.org/records/25643550",
              "https://zenodo.org/records/25452041",
              "https://zenodo.org/records/25452641",
              "https://zenodo.org/records/25452643",
              "https://zenodo.org/records/25452645",
              "https://www.kaggle.com/datasets/muhammadrostami/iran-computer-engineering-exam-konkur-1386-1405",
              "https://www.kaggle.com/datasets/muhammadrostami/iran-cs-1405-capacities-685-and-rank-medians",
              "https://www.kaggle.com/datasets/muhammadrostami/iran-cs-konkur-english-vocab-120-words-and-anki",
              "https://www.kaggle.com/datasets/muhammadrostami/iran-cs-and-it-phd-1406-exam-weights-and-simulator",
              "https://www.kaggle.com/datasets/muhammadrostami/iran-cs-apply-1136-decisions-and-137-konkur-topics",
              "https://colab.research.google.com/github/Mrostami97/iran-cs-admissions-1405-open-data/blob/main/notebooks/iran_cs_1405_capacities_eda.ipynb",
              "https://colab.research.google.com/github/Mrostami97/konkur-computer-english-vocab-1406/blob/main/notebooks/iran_cs_english_vocab_120_eda.ipynb",
              "https://colab.research.google.com/github/Mrostami97/iran-cs-phd-1406-calculator/blob/main/notebooks/phd_1406_score_simulator.ipynb",
              "https://colab.research.google.com/github/Mrostami97/iran-cs-apply-1136-open-data/blob/main/notebooks/iran_cs_apply_1136_eda.ipynb",
              "https://huggingface.co/datasets/error1997/konkur-computer-1406-budget",
              "https://huggingface.co/datasets/error1997/iran-cs-admissions-1405-capacities",
              "https://huggingface.co/datasets/error1997/konkur-computer-english-vocab-120",
              "https://huggingface.co/datasets/error1997/iran-cs-apply-1136-decisions",
              "https://huggingface.co/spaces/error1997/konkur-computer-1406-calculator",
              "https://dev.to/mrostami97",
              "https://hashnode.com/@mrostami97",
              "https://kunkurcomputer.hashnode.dev/",
              "https://konkur-computer-1406.readthedocs.io/en/latest/",
              "https://www.npmjs.com/package/konkur-computer-rank-1406",
              "https://pypi.org/project/konkur-computer-rank-1406/",
              "https://observablehq.com/@mrostami97",
              "https://hackmd.io/@mrostami97/konkur-computer-1406",
              "https://www.youtube.com/@kunkurcomputer",
              "https://www.aparat.com/kunkurcomputer",
              "https://virgool.ir/@stackexchangn1997",
            ],
          },
        ]} />
        <PublicChrome>
          <SiteHeader subjects={NAV_SUBJECTS} />
          <span id="main-content" tabIndex={-1} />
        </PublicChrome>
        {children}
        <PublicChrome>
          <SiteFooter subjects={FOOTER_SUBJECTS} />
          <MobileNav />
        </PublicChrome>
        <ServiceWorkerRegistration />
        <WebVitalsReporter />
        <TelegramBridge />
      </body>
    </html>
  );
}
