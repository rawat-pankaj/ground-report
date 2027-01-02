import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { readJson, badBody, getClientIp } from "../../../lib/http";
import { parseVideoId, videoUrl } from "../../../lib/videoId";
import { isSameOrigin } from "../../../lib/adminAuth";

// Visitors suggest single videos only (channel suggestions were removed on
// 2027-01-02; old ones stay in the database as type "channel").
const MAX_INPUT_LENGTH = 500;
const MAX_REASON_LENGTH = 1000;
const MAX_CONTACT_LENGTH = 200;

const RATE_LIMIT_MAX = 10;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour

export async function POST(request) {
  // Only the /suggest form on this site may send suggestions; another site's
  // page posting here from a visitor's browser is refused.
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Cross-site request refused" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MS);

  // Every try counts, and it is recorded BEFORE counting, so many requests
  // sent at the same moment can't all slip under the limit (security review
  // 2027-01-02). Not caught: if the write fails, the suggestion is refused
  // rather than taken without a limit.
  await prisma.nominationRateLimit.create({ data: { ipAddress: ip } });
  const recentCount = await prisma.nominationRateLimit.count({
    where: { ipAddress: ip, createdAt: { gte: windowStart } },
  });
  // Clear rows older than the window so the table stays small. Awaited
  // (a serverless function can stop once it answers); a failure only means
  // the rows are cleared next time.
  await prisma.nominationRateLimit
    .deleteMany({ where: { createdAt: { lt: windowStart } } })
    .catch(() => {});

  if (recentCount > RATE_LIMIT_MAX) {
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

  // One link shape for every suggestion, whatever the visitor pasted
  // (tracking parameters and timestamps dropped), so a video already waiting
  // for review is easy to spot: it is not saved twice, and the visitor gets the
  // usual thank-you either way (so repeating it shows a spammer nothing).
  const link = videoUrl(videoId);
  const alreadyPending = await prisma.nomination.findFirst({
    where: { input: link, status: "pending" },
    select: { id: true },
  });
  if (!alreadyPending) {
    await prisma.nomination.create({
      data: { type: "video", input: link, reasonText, submitterContact },
    });
  }

  // Nothing from the database goes back to the visitor.
  return NextResponse.json({ ok: true });
}
