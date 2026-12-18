import { readFileSync } from "node:fs";

// Duplicate pages merged into one canonical page; see src/content/merged-pages.json.
const mergedPages = JSON.parse(readFileSync(new URL("./src/content/merged-pages.json", import.meta.url), "utf8"));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Docker builds emit a dependency-traced runtime bundle instead of copying
  // the whole workspace. Regular local Windows builds keep Next's default
  // output because creating pnpm trace symlinks requires Developer Mode.
  output: process.env.NEXT_OUTPUT_MODE === "standalone" ? "standalone" : undefined,
  reactStrictMode: true,
  // Cached public pages (articles, guides) may be served stale for at most an
  // hour while they are re-rendered; Next's default is a year, which a CDN that
  // honours stale-while-revalidate could keep serving after an edit.
  expireTime: 3600,
  // Crawlers get the whole <head> before the body: Next otherwise streams a
  // slow page's title, description and canonical after </head> for Googlebot
  // (it renders JavaScript), which plain-HTML readers miss. Next's own list,
  // plus Googlebot and the other search and preview bots Iranian readers use.
  htmlLimitedBots:
    /Googlebot|[\w-]+-Google|Google-[\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight|TelegramBot|PetalBot|SeznamBot|zarebin|gerdoo|GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|PerplexityBot/i,
  images: {
    // Resized copies are kept a week rather than Next's default minute: on a
    // slow link every revalidation is another round trip. Images whose
    // content can change under the same path are served unoptimized.
    minimumCacheTTL: 60 * 60 * 24 * 7,
  },
  async headers() {
    return [
      {
        source: "/icons/solar-sprite.v1.svg",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/icons/3d/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=604800" }],
      },
      {
        source: "/brand/subjects/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=604800" }],
      },
    ];
  },
  async redirects() {
    // 301 rather than Next's default 308: the classic permanent redirect every crawler handles.
    return mergedPages.redirects.map(({ from, to }) => ({ source: from, destination: to, statusCode: 301 }));
  },
  async rewrites() {
    const apiOrigin = (process.env.INTERNAL_API_URL ?? "http://localhost:3001").replace(/\/$/, "");
    return [
      {
        source: "/api/:path*",
        destination: `${apiOrigin}/:path*`,
      },
    ];
  },
  async headers() {
    // These files are static and change only when the web build changes. A
    // month of browser/CDN freshness removes repeat downloads on the public
    // reading journey while stale-while-revalidate keeps a new deployment
    // from waiting on every visitor's first request.
    const staticCache = "public, max-age=2592000, stale-while-revalidate=2592000";
    return [
      { source: "/fonts/:path*", headers: [{ key: "Cache-Control", value: staticCache }] },
      { source: "/brand/:path*", headers: [{ key: "Cache-Control", value: staticCache }] },
      { source: "/icons/3d/:path*", headers: [{ key: "Cache-Control", value: staticCache }] },
    ];
  },
};

export default nextConfig;
