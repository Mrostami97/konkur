import {
  OFFICIAL_CHANNEL_VIDEOS,
  aparatEmbedUrl,
} from "../../../content/channel-videos";
import { SHARE_IMAGE, absoluteUrl } from "../../../lib/seo";

export const dynamic = "force-dynamic";

function escapeXml(value: string) {
  return value.replace(/[<>&'"]/g, (ch) => ({
    "<": "&lt;",
    ">": "&gt;",
    "&": "&amp;",
    "'": "&apos;",
    '"': "&quot;",
  })[ch] ?? ch);
}

/**
 * Standards-compliant Google Video Sitemap for the 16 free educational lectures
 * published on /free-videos (YouTube + Aparat) so Search Console discovers and
 * indexes video metadata alongside VideoObject JSON-LD.
 */
export async function GET() {
  const pageUrl = absoluteUrl("/free-videos");
  const videosXml = OFFICIAL_CHANNEL_VIDEOS.map((video) => {
    const thumbnail = video.youtubeId
      ? `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`
      : absoluteUrl(SHARE_IMAGE.url);
    const player = video.youtubeId
      ? `https://www.youtube.com/embed/${video.youtubeId}`
      : aparatEmbedUrl(video.aparatUid);
    return [
      "<video:video>",
      `<video:thumbnail_loc>${escapeXml(thumbnail)}</video:thumbnail_loc>`,
      `<video:title>${escapeXml(video.title)}</video:title>`,
      `<video:description>${escapeXml(video.description)}</video:description>`,
      `<video:player_loc allow_embed="yes">${escapeXml(player)}</video:player_loc>`,
      `<video:duration>${video.durationSeconds}</video:duration>`,
      `<video:publication_date>${escapeXml(video.uploadDate)}</video:publication_date>`,
      "<video:family_friendly>yes</video:family_friendly>",
      "<video:live>no</video:live>",
      "</video:video>",
    ].join("");
  }).join("");

  const body =
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">` +
    `<url><loc>${escapeXml(pageUrl)}</loc>${videosXml}</url>` +
    `</urlset>`;

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
