import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { requireAdmin } from "../../../../lib/adminAuth";
import { parseVideoId } from "../../../../lib/videoId";
import { getVideoPreviews } from "../../../../lib/youtube";

export const dynamic = "force-dynamic";

// Suggestions for the admin Suggested page. Pending video suggestions also get
// a preview and checks (Option C, 2027-01-02):
// - from YouTube (one videos.list call, 1 quota unit per 50): title, channel,
//   date, length, thumbnail; a video YouTube doesn't return is unavailable;
// - from our own database (free): is the video already on PeopleLens, and is
//   its channel, with how many published videos.
export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const nominations = await prisma.nomination.findMany({
    orderBy: { submittedAt: "desc" },
  });

  const pendingIds = [
    ...new Set(
      nominations
        .filter((n) => n.status === "pending" && n.type === "video")
        .map((n) => parseVideoId(n.input))
        .filter(Boolean)
    ),
  ];

  let previews = {};
  let previewError = "";
  if (pendingIds.length) {
    try {
      previews = await getVideoPreviews(pendingIds);
    } catch (err) {
      // The page still works without previews; it just says why.
      previewError = err.message;
    }
  }

  const videosHere = pendingIds.length
    ? await prisma.video.findMany({
        where: { youtubeVideoId: { in: pendingIds } },
        select: { youtubeVideoId: true, status: true },
      })
    : [];
  const videoStatus = new Map(videosHere.map((v) => [v.youtubeVideoId, v.status]));

  const channelIds = [...new Set(Object.values(previews).map((p) => p.channelId).filter(Boolean))];
  const channelsHere = channelIds.length
    ? await prisma.channel.findMany({
        where: { youtubeChannelId: { in: channelIds } },
        select: {
          youtubeChannelId: true,
          slug: true,
          _count: { select: { videos: { where: { status: "published" } } } },
        },
      })
    : [];
  const channelInfo = new Map(channelsHere.map((c) => [c.youtubeChannelId, c]));

  const withChecks = nominations.map((n) => {
    if (n.status !== "pending" || n.type !== "video") return n;
    const videoId = parseVideoId(n.input);
    if (!videoId) return { ...n, check: { videoId: null } };
    const preview = previews[videoId] || null;
    const channel = preview ? channelInfo.get(preview.channelId) : null;
    return {
      ...n,
      check: {
        videoId,
        preview,
        // Only meaningful when YouTube answered.
        unavailable: !previewError && !preview,
        onSite: videoStatus.get(videoId) || null, // "published" | "hidden" | null
        channelOnSite: channel ? { slug: channel.slug, videos: channel._count.videos } : null,
      },
    };
  });

  return NextResponse.json({ nominations: withChecks, previewError });
}
