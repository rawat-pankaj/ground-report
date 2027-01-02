import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { readJson, badBody, getClientIp } from "../../../../lib/http";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, createSessionToken } from "../../../../lib/session";
import { ADMIN_MARKER_COOKIE } from "../../../../lib/adminMarker";

export const dynamic = "force-dynamic";

// Compare SHA-256 digests with timingSafeEqual so the time taken does not depend
// on how many leading characters of the password were right.
function passwordMatches(candidate) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const a = createHash("sha256").update(candidate).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const FAILED_ATTEMPT_DELAY_MS = 750;


function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(request) {
  const ip = getClientIp(request);
  const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MS);

  // Record this attempt FIRST, then count, so the count includes it. Counting
  // first let many attempts sent at the same moment all see "fewer than 5" and
  // all be tried (security review 2027-01-02). Refused attempts are recorded
  // too, so hammering keeps the address locked out. Awaited and not caught: a
  // write that silently failed would leave the counter at zero and switch the
  // limit off, so a database error refuses the login instead.
  await prisma.loginAttempt.create({ data: { ipAddress: ip } });
  const recentAttempts = await prisma.loginAttempt.count({
    where: { ipAddress: ip, createdAt: { gte: windowStart } },
  });
  await prisma.loginAttempt
    .deleteMany({ where: { createdAt: { lt: windowStart } } })
    .catch(() => {});

  if (recentAttempts > RATE_LIMIT_MAX) {
    return NextResponse.json(
      { error: "Too many login attempts. Please try again in a few minutes." },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  const body = await readJson(request);
  if (!body || typeof body !== "object") return badBody();
  const trimmed = (typeof body.password === "string" ? body.password : "").trim();

  if (!trimmed || !passwordMatches(trimmed)) {
    await delay(FAILED_ATTEMPT_DELAY_MS);
    return NextResponse.json(
      { error: "Incorrect password" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const res = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  // A signed, expiring token (see lib/session.js), not the password itself.
  res.cookies.set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  // Readable marker for admin-only hints on public pages (see lib/adminMarker.js).
  res.cookies.set(ADMIN_MARKER_COOKIE, "1", {
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return res;
}
