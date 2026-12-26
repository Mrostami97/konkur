import {
  OFFICIAL_CHANNEL_VIDEOS,
  aparatEmbedUrl,
} from "../../../content/channel-videos";
import { bahmaniEvidence, studentVideo } from "../../../content/evidence";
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
 * published on /free-videos (YouTube + Aparat) plus the 2 verified student/PhD
 * videos published on /evidence (Sharif PhD sources + Michigan Tech AI seminar).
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

  const evidenceUrl = absoluteUrl("/evidence");
  const evidenceVideosXml = [
    [
      "<video:video>",
      `<video:thumbnail_loc>${escapeXml(absoluteUrl("/evidence/phd-1403-karnameh.jpg"))}</video:thumbnail_loc>`,
      `<video:title>${escapeXml(studentVideo.title)}</video:title>`,
      `<video:description>${escapeXml(studentVideo.description)}</video:description>`,
      `<video:content_loc>${escapeXml(absoluteUrl(studentVideo.src))}</video:content_loc>`,
      "<video:duration>90</video:duration>",
      "<video:publication_date>2026-09-23</video:publication_date>",
      "<video:family_friendly>yes</video:family_friendly>",
      "<video:live>no</video:live>",
      "</video:video>",
    ].join(""),
    [
      "<video:video>",
      `<video:thumbnail_loc>${escapeXml(absoluteUrl(bahmaniEvidence.photo.src))}</video:thumbnail_loc>`,
      `<video:title>${escapeXml(bahmaniEvidence.seminar.title)}</video:title>`,
      `<video:description>${escapeXml(bahmaniEvidence.seminar.description)}</video:description>`,
      `<video:player_loc allow_embed="yes">${escapeXml(bahmaniEvidence.seminar.embedUrl)}</video:player_loc>`,
      "<video:duration>4473</video:duration>",
      "<video:publication_date>2026-12-26</video:publication_date>",
      "<video:family_friendly>yes</video:family_friendly>",
      "<video:live>no</video:live>",
      "</video:video>",
    ].join(""),
  ].join("");

  const body =
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">` +
    `<url><loc>${escapeXml(pageUrl)}</loc>${videosXml}</url>` +
    `<url><loc>${escapeXml(evidenceUrl)}</loc>${evidenceVideosXml}</url>` +
    `</urlset>`;

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
