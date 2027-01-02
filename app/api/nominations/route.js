import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { readJson, badBody, getClientIp } from "../../../lib/http";
import { parseVideoId, videoUrl } from "../../../lib/videoId";

// Visitors suggest single videos only (channel suggestions were removed on
// 2027-01-02; old ones stay in the database as type "channel").
const MAX_INPUT_LENGTH = 500;
const MAX_REASON_LENGTH = 1000;
const MAX_CONTACT_LENGTH = 200;

const RATE_LIMIT_MAX = 10;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour

export async function POST(request) {
  const ip = getClientIp(request);
  const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MS);

  const recentCount = await prisma.nominationRateLimit.count({
    where: { ipAddress: ip, createdAt: { gte: windowStart } },
  });

  if (recentCount >= RATE_LIMIT_MAX) {
    return NextResponse.json(
      { error: "Too many suggestions from this connection. Please try again later." },
      { status: 429 }
    );
  }

  const body = await readJson(request);
  if (!body || typeof body !== "object") return badBody();
  const text = (value) => (typeof value === "string" ? value : "");
  const input = text(body.input).trim().slice(0, MAX_INPUT_LENGTH);

  if (!input) {
    return NextResponse.json({ error: "Please paste a link to a YouTube video." }, { status: 400 });
  }
  // Format only: no YouTube request here. Deleted or private videos are
  // flagged on the admin Suggested page instead.
  const videoId = parseVideoId(input);
  if (!videoId) {
    return NextResponse.json(
      { error: "Please paste a link to a YouTube video (for example youtube.com/watch?v=… or youtu.be/…)." },
      { status: 400 }
    );
  }

  // Already on the site: point the visitor to it and save nothing.
  const existing = await prisma.video.findUnique({
    where: { youtubeVideoId: videoId },
    select: { youtubeVideoId: true, title: true, status: true },
  });
  if (existing?.status === "published") {
    return NextResponse.json(
      {
        error: "This video is already on PeopleLens.",
        existing: { path: `/video/${existing.youtubeVideoId}`, title: existing.title },
      },
      { status: 409 }
    );
  }

  const reasonText = text(body.reasonText).trim().slice(0, MAX_REASON_LENGTH) || null;
  const submitterContact = text(body.submitterContact).trim().slice(0, MAX_CONTACT_LENGTH) || null;

  await prisma.nomination.create({
    // One link shape for every suggestion, whatever the visitor pasted
    // (tracking parameters and timestamps dropped).
    data: { type: "video", input: videoUrl(videoId), reasonText, submitterContact },
  });

  // Record this submission for rate limiting, and opportunistically clear
  // old rows so the table doesn't grow unbounded. Best-effort: if this
  // fails, the nomination itself has already succeeded.
  await prisma.nominationRateLimit
    .create({ data: { ipAddress: ip } })
    .catch(() => {});
  prisma.nominationRateLimit
    .deleteMany({ where: { createdAt: { lt: windowStart } } })
    .catch(() => {});

  // Nothing from the database goes back to the visitor.
  return NextResponse.json({ ok: true });
}
