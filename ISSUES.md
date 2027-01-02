# Ground Report — Issues & Backlog

> Status: `[ ]` open · `[~]` in progress · `[x]` done  
> Update this file and commit alongside code changes to keep it in sync.

---

## 🐛 Known Issues

- [ ] **Featured card empty space** — `row-span-2` forces the hero card taller than its content when adjacent cards have short headlines. Workaround: accepted as-is for now. Fix: remove `row-span-2` from `FeaturedCard` in `app/page.jsx`.
- [x] **No featured video — silent empty state** — If no video is marked "featured" in admin, the hero section disappears with no message. Should show an admin-only hint like "No featured story set — go to Admin to pin one." Done 2026-10-28, see "Admin Hint When Nothing Is Featured" at the end of this file.
- [x] ~~**Vercel Speed Insights PR**~~ — merged 2026-08-02, real data now flowing. Turned into a multi-round debugging saga — see "Speed Insights Rollout" below.
- [x] **Beat filter is case-sensitive** — OBSOLETE (2026-10-28): the `/api/videos` route was removed on 2026-10-27 and beat is no longer a public filter. Original note: `app/api/videos/route.js` uses Prisma `beatTags: { contains: beat }`, which maps to case-sensitive SQL `LIKE` on Postgres. Verified live: `/api/videos?beat=paper leak` → 3 results, `/api/videos?beat=Paper Leak` → 0. Masked today because admin normalizes beat tags to lowercase, so internal links always match. Becomes a real bug if beat URLs are ever exposed/typed by users (relevant to the backlog "clickable beat tags" item). Fix: add `mode: "insensitive"` to the `contains` filter.


---

## ✨ Pending Features

- [ ] **View count display** — ⚠️ **Entry corrected 2026-07-31.** This previously claimed the `viewCount` DB column existed and that fetch/cron code was written. An audit found none of that was true in any usable sense: `app/api/cron/update-views/route.js` **does not exist in the repo**, no code anywhere referenced `viewCount`, and the column was 0-of-98 populated. The column has since been dropped (see "Dead Code & Schema Cleanup" below). Treat this as **from-scratch work**: add the column, write the YouTube view-fetch, add a cron route, set `CRON_SECRET`, configure cron-job.org, and display in abbreviated format (1.2M, 45K). Note when re-adding: if the column is `bigint`, Prisma returns a JS `BigInt`, which `JSON.stringify` throws on — that would break every route returning video objects unless serialization is handled.
- [x] **Mobile review** — Done 2026-07-27, verified on a real device. See "Mobile Compatibility & QA" section below.

- [ ] **cron-job.org setup** — Needed for daily view count refresh once view counts are enabled. Sign up at cron-job.org, create job pointing to `https://ground-report-sable.vercel.app/api/cron/update-views?secret=CRON_SECRET`, schedule daily.

---

## 💡 Ideas / Backlog

- [ ] **Filter by channel** — Allow users to see all videos from a specific channel by clicking the channel name on a card.
- [x] **Search** — Basic keyword search across video titles. Done 2026-10-28, see "On-site Search" at the end of this file.
- [ ] **"More like this" beat links** — On the featured card, clicking a beat tag could filter the grid to that beat.
- [ ] **Admin: bulk language/tag edit** — Currently tags are edited one video at a time. A bulk-select-and-tag flow would speed up curation.
- [ ] **Admin: sort/filter dashboard** — Admin video list grows long. Filtering by language, beat, or status would help.
- [ ] **Nomination email alert** — When a new suggestion comes in via the public form, send a notification email to the admin.
- [ ] **About section on home page - Translate to Hindi
- [x] **Page footer** — done 2026-10-28 (see "Card Labels, Dates and Footer").

---

## ✅ Done

- [x] ~~Public feed with language filter (All / हिंदी / English)~~ — later removed from the homepage UI (2026-07-27); language field/data and admin editing kept, see Known Issues history.
- [x] Feed ordered by curation date (`addedAt DESC`)
- [x] Beat tag deduplication and lowercase normalization
- [x] Beat filter chips removed from public UI (tags stay in DB, power admin)
- [x] Featured hero card (col-span-2) with admin pin toggle
- [x] 4-column grid layout on desktop, 2-column on mobile
- [x] Featured card enriched: Watch on YouTube CTA, all beat tags, language badge
- [x] Language badges and beat stamps removed from regular cards (clean look)
- [x] Thumbnail cropping fix (`items-start` on flex row)
- [x] Blue masthead (#1A6EBD, Archivo Narrow 28px, white text)
- [x] "+ Suggest a video" red CTA button in masthead
- [x] Admin link hidden from public nav (accessible via `/admin` directly)
- [x] New tagline: "Ground-level reporting on issues that affect ordinary people! | Picked by hand | Not by algorithm"
- [x] Admin pages: nav links visible (ink color), Archivo Narrow headings, "The Desk" label removed
- [x] Suggest page: consistent font scheme, "Route a tip to the desk" removed
- [x] Vercel Analytics added
- [x] Git workflow: local → GitHub → Vercel auto-deploy
- [x] RLS enabled on all Supabase tables
- [x] Admin save feedback (Saved / error flash on field edits)
- [x] Next.js 16 async params/searchParams fixes
- [x] Language normalization (Hindi/hindi/हिंदी → hi)
- [x] viewCount column added to DB (Supabase migration run)
- [X] About section on home page - English
- [X] Hindi text at small sizes — Devanagari script at 13px (regular story cards) can feel cramped on dense titles. Consider bumping `StoryCard` headline to 14px.
- [X] Card hover state — Only the headline turns red on hover. A subtle border darkening or background shift on the card itself would make it feel more clearly clickable.
- [X] Thumbnail of Featured story is not very clear, it is getting pixeleted
- [X] Today's date on top of page
- [X] Feature Story visible tag in Admin section
- [X] News/Story Categories
- [X] Custom domain — Not started. Can be added via Vercel dashboard → Domains. (peoplelens.in)
- [X] Admin Page cleanup - Navbar arrangment, Authentication check, Admin logged in user

---

## 🧪 Testing Log

**2026-07-25 — Live testing pass** (About, /suggest, filtered URLs, public API), tested against production `ground-report-sable.vercel.app`:

- [x] **`/about`** — 200, prerendered (static). Title/meta correct, all sections render (intro, "What we look for", "How videos are chosen", "Anyone can contribute"), links back to `/` and `/suggest` work. Note: English-only (Hindi translation still open in backlog).
- [x] **`/suggest`** — 200, prerendered. Form renders with channel/video toggle + all 3 fields (link/name, reason, optional contact) + submit. Backend `app/api/nominations/route.js` (POST → `Nomination` table) reviewed: validates non-empty `input`, defaults `type` to "channel", trims optional fields, returns 400 on empty input. Minor: page `<title>` falls back to the generic site title rather than a suggest-specific one (SEO nit, not a bug).
- [x] **Public API `/api/videos`** — 200, valid JSON, 63 videos, correct shape (each includes nested `channel`), ordered by `addedAt DESC`, all `status: published`. Featured video correctly carries `featured: true`.
- [x] **`/api/videos?language=en`** — 200, 8 results, all `language: en`. Correct.
- [x] **`/api/videos?language=xx`** (invalid) — 200, `{"videos":[]}`. Graceful empty, no error.
- [x] **`/api/videos?beat=paper leak`** — 200, 3 results, all match. URL-encoded space handled.
- [x] **Filtered page `/?language=en`** — 200, "English" tag active, 8 cards, featured hero correctly suppressed under filter, dateline renders. Confirms Option-1 date change works on filtered views.
- [x] **404 handling** — bad route (`/nonexistent-xyz`) returns proper 404 with masthead intact, no crash.
- [x] **FINDING: beat filter case-sensitive** — obsolete, see Known Issues above.

---

## 🔒 Admin Security Audit — 2026-07-26

Full review of every `/admin` page, `/api/admin/*` route, and the auth layer (`proxy.js`), prompted by the admin nav/auth cleanup earlier this session.

**Fixed:**
- [x] **Nomination status had zero validation** (`PATCH /api/admin/nominations/[id]`) — any string could be written straight to the DB. Fixed: whitelisted to `pending`/`approved`/`rejected`, invalid values now return 400.
- [x] **Video status had weak validation** (`PATCH /api/admin/videos/[id]`) — old code used a truthy check only (`if (body.status)`), no whitelist, and silently ignored empty strings instead of rejecting them. Fixed: whitelisted to `published`/`hidden`, invalid values return 400.

**Open — real security/robustness items, roughly priority order:**
- [x] ~~Public `/api/nominations` has no rate limit or input length cap~~ — **fixed 2026-07-27**, see "Public Nomination Rate Limiting" section below.
- [x] **Session cookie is the plaintext admin password, not a signed token** — FIXED 2026-10-31 (signed, expiring token; see "Admin Security Polish" at the end of this file). Original note: `admin_session` cookie value literally equals `ADMIN_PASSWORD`. Functional and cookie flags (httpOnly/secure/sameSite) are correct, but there's no way to invalidate one leaked session without rotating the password for everyone. Acceptable tradeoff for a small trusted-editor tool per the comment in `proxy.js`; worth revisiting if the team grows.
- [x] **Timing-unsafe password comparison** FIXED 2026-10-31 (login now compares SHA-256 digests with timingSafeEqual; the cookie check is an HMAC verify). Original note: (`===`) in both `proxy.js` and `/api/auth/login` — low real-world risk for a human-typed password, but not constant-time.
- [x] **No try/catch around `request.json()`** FIXED 2026-10-31 (all routes use a safe reader and answer 400). Original note: across admin API routes — a malformed request body would throw an unhandled 500 instead of a clean error.
- [ ] **YouTube lookup routes' error handling is unpolished** — `lib/youtube.js` doesn't currently leak the API key in errors (checked), but a non-JSON error response from YouTube (e.g. during an outage) would throw an ugly generic error rather than a handled one.
- [x] **`DELETE` on categories/videos doesn't pre-check existence** STALE: both DELETE routes already checked first (found 2026-10-31); now they also handle the race. The real gap was PATCH on a missing id (fixed). Original note: — deleting an already-gone `id` throws a Prisma "not found" error instead of a clean 404. Cosmetic only.

**Confirmed safe (checked, not assumed):**
- No XSS risk anywhere in admin — no `dangerouslySetInnerHTML`, React's auto-escaping covers all rendered user-submitted content (nomination `input`/`reasonText` included). *(Still true for admin. As of 2026-10-11 the public video page uses one escaped `dangerouslySetInnerHTML` for JSON-LD — see below.)*
- `proxy.js` correctly covers every `/admin/*` page and `/api/admin/*` route found in the repo.
- Cookie flags (`httpOnly`, `secure` in production, `sameSite: lax`) are correctly set.

**Performance — fixed 2026-07-26:**
- [x] **`toggleStatus` and `setFeatured` in `/admin/page.jsx` used the slow full-list-reload pattern** — every click refetched all videos + categories on top of the actual save. Fixed: both now patch local state directly from the PATCH response (single round-trip, matching the `toggleCategory` fix from earlier). `setFeatured` also correctly clears `featured` on other videos locally, mirroring the server's un-feature-others behavior, so no stale "Featured" badge lingers.
- [x] **Bonus fix: `remove()` (Delete) had no error handling and also reloaded the full list** — now checks the DELETE response, alerts on failure instead of failing silently (closes audit finding on silent delete failure), and patches local state on success instead of reloading.

---

## 🏷️ Browser Tab Titles — 2026-07-26

- [x] **Admin login page had a "Desk access" eyebrow label above the heading** — removed (second time; first fix appears to have been reverted somewhere — worth checking git history if it recurs again).
- [x] **Admin tab title showed the full public tagline** ("PeopleLens — independent journalism, curated") instead of a distinct label — `/admin/layout.jsx` was a client component so couldn't export its own `metadata`. Fixed by extracting the nav into `AdminNav.jsx` (client) and making `layout.jsx` a server component that exports its own title. Initially set to "Admin — PeopleLens", later reordered to **"PeopleLens - Admin"** per explicit request (2026-07-27) — this is the current, final value.
- [x] **Homepage tab title carried the tagline too** — shortened `app/layout.jsx` title from "PeopleLens — independent journalism, curated" to just "PeopleLens". `description` (used for search/link previews, not the tab) left unchanged.

---

## 🎨 Admin Masthead Label — 2026-07-26

- [x] **Bold "Admin" text in the admin nav bar looked like a broken/unclickable nav link, sitting inline with real links** — replaced with a proper mode indicator: the blue masthead now reads "PeopleLens / Admin" next to the wordmark, and "Log out" moved up into that same masthead row. `admin/layout.jsx` simplified to just the page nav (Published Videos, Suggested Videos, etc.) on its own row underneath. New `MastheadBar.jsx` replaces the old `MastheadNav.jsx` (deleted) to handle both public and admin masthead states in one place.
- [x] **"Log out" and the full admin nav were visible on the login page itself, before authenticating** — both now correctly hidden on `/admin/login`; the login screen shows only the PeopleLens wordmark and the password form.

---

## ⚡ Homepage Performance & Caching Architecture — 2026-07-27

**The problem:** category/language filter clicks on the homepage were slow — every click was a full page reload hitting Postgres fresh (`export const dynamic = "force-dynamic"`), with no caching layer at all, compounded by cross-region latency (Vercel `iad1` ↔ Supabase `ap-south-1`) and non-parallelized queries.

**Root cause found:** removing `force-dynamic` alone doesn't enable caching, because reading `searchParams` (needed for `?category=`/`?language=`/`?beat=` filters) is itself a Next.js "dynamic API" that forces per-request rendering regardless of that flag. The page-level response will correctly always show `cache-control: private, no-store` / `x-vercel-cache: MISS` — that's expected and doesn't indicate a problem.

**Fix implemented:** moved caching from the *page* to the *data fetching*, which doesn't depend on `searchParams` at the page level:
- [x] The three Prisma queries (categories with counts, featured hero, filtered video list) are wrapped in `unstable_cache` (`app/page.jsx`), tagged `"videos"`. The video query takes `language`/`beat`/`category` as real function arguments so each filter combination gets its own cache entry, not one shared/colliding key.
- [x] Category filter pills converted from plain `<a href>` to Next.js `<Link>` for client-side navigation — removes the full-page-reload feel on top of the data-layer fix.
- [x] Every admin write route that changes public-facing content now calls `revalidateTag("videos")` instead of the earlier `revalidatePath("/")`: `videos/[id]` (PATCH + DELETE), `videos` (POST), `categories` (POST), `categories/[id]` (PATCH + DELETE). Tag-based invalidation is the correct primitive here since the cache is keyed by filter arguments, not the route path.
- [x] `nominations/[id]` deliberately left alone — approving/rejecting a suggestion doesn't touch `Video` or `Category`, so it can't affect what's cached.

**Verification note (why this took a few rounds):** HTTP-level cache headers (`x-vercel-cache`) cannot distinguish "page not cached" from "data not cached" — both look identical from outside, which caused an initial false read that the fix wasn't working. Confirmed the fix is real by adding temporary `console.log` markers inside each cached function, hitting the same filtered URL twice, and checking Vercel function logs: the DB query log line appeared on the first request only — the second, identical request produced no query log at all, proving Postgres was skipped. Logging has since been removed; the cached functions are clean.

**Known edge case (not a bug, just documented behavior):** near-simultaneous concurrent requests for the *same uncached* filter combination can both miss the cache and both hit the DB (observed in logs — two requests 1ms apart for the same filter both queried). `unstable_cache` doesn't do in-flight request coalescing. Only matters under real concurrent load on a not-yet-cached key; harmless in practice for this traffic pattern.

**Separate finding surfaced during this work, not yet actioned:** Vercel logs showed a burst of ~50 near-identical `GET /` requests within about one second, unrelated to this fix. Worth a look at Vercel Analytics or bot traffic sometime — not investigated further here.

---

## 📱 Mobile Compatibility & QA — 2026-07-27

**Context:** the site had never been opened on a phone despite targeting an audience that is overwhelmingly mobile. Code review at a 380px viewport found six concrete problems.

**Root finding:** `app/globals.css` had **no responsive breakpoints at all** — 244 lines, and the only `@media` rule was `prefers-reduced-motion`. Every fixed size (28px wordmark, 11px chips) applied identically to a desktop monitor and a phone. All responsiveness came from a handful of Tailwind `lg:` classes in markup.

**Fixed:**
- [x] **Masthead overflowed narrow screens** — 28px `PEOPLELENS` wordmark + "About" + "+ Suggest a video" totalled roughly 408px of non-wrapping content inside a 380px viewport. Fixed: wordmark drops to 20px on mobile, nav gap tightens, and the CTA shortens to "+ Suggest". The CTA's inline styles moved into a `.masthead-cta` class so it can respond to viewport at all.
- [x] **Category row consumed the whole first screen** — 13 `white-space: nowrap` pills in a `flex-wrap` container ≈ 1,140px of chips into ~330px usable width, wrapping to about five rows (~165px). Combined with the date, tagline and credo line, no video content was visible without scrolling. Fixed with a new `.filter-strip` class: wraps on desktop, becomes a single horizontally swipeable row on mobile, with negative margins bleeding it to the screen edges to signal scrollability. Confirmed on device that it reads and behaves as swipeable.
- [x] **Tap targets too small** — `.tag` was `padding: 5px 10px` at 11px font ≈ 25px tall, well under Apple's 44px / Google's 48px guidance and packed with 8px gaps. Bumped to `padding: 11px 14px` at 12px on mobile.
- [x] **Featured card dead space on mobile** — `row-span-2` forced a two-row height, but at 2 columns the card is already full-width so nothing sits beside it; it just stretched. Changed to `lg:row-span-2` so the 2×2 block is desktop-only. This also partly addresses the long-standing "Featured card empty space" known issue.
- [x] **Sticky hover states on touch** — `.story-card:hover` (border darkening + shadow) and the headline colour change persist after a tap on touch devices. Disabled inside the mobile breakpoint.
- [x] **Cramped horizontal padding** — `px-6` (24px each side) left only ~332px of content on a 380px screen. Reduced to `px-4 sm:px-6` in both `app/layout.jsx` and `app/MastheadBar.jsx`.

**Verified on device (Vercel URL, real phone):** masthead fits, category strip swipes naturally, long Devanagari headlines in half-width cards render fine — that last one was the main thing not diagnosable from code. Single-column-below-400px was prepared as a fallback but proved unnecessary.

**Note:** the same `page.jsx` in this change also removed the temporary `[CACHE-PROOF]` `console.log` lines from the caching work above — that cleanup had been prepared but never deployed, so it rode along here. The `unstable_cache` setup itself is untouched and intact.

**Files touched:** `app/globals.css` (new mobile breakpoint block + `.filter-strip` / `.masthead-cta` classes), `app/page.jsx`, `app/MastheadBar.jsx`, `app/layout.jsx`. Desktop rendering is unchanged — every rule is inside a mobile media query or an `sm:`/`lg:` prefix.

---

## 🚦 Public Nomination Rate Limiting — 2026-07-27

**The problem:** `POST /api/nominations` (the `/suggest` form's backend) had no rate limit and no input length cap — genuinely open to the internet, unauthenticated by design. Risk was DB bloat from oversized payloads, the admin nominations queue getting flooded with scripted spam, and wasted function/DB load from casual bot abuse. Not an auth bypass or injection risk (both already confirmed safe in the security audit) — this was specifically a cost/abuse-resistance gap on the one open public write endpoint.

**Fixed:**
- [x] **New `NominationRateLimit` table** (Postgres, RLS enabled to match every other table) tracks one row per submission with `ipAddress` + `createdAt`, indexed on `(ipAddress, createdAt)`. A rolling window (not fixed buckets) avoids the classic burst-at-boundary flaw of fixed-window rate limiting.
- [x] **Limit: 10 submissions per IP per rolling hour**, returns `429` past that. Checked *before* the request body is parsed, so an over-limit caller doesn't cost a JSON parse either.
- [x] **Length caps, truncated not rejected**: `input` → 500 chars, `reasonText` → 1000, `submitterContact` → 200. Truncation (`.slice()`) rather than a hard error, so a genuine visitor who writes a long reason doesn't hit a confusing failure — matches the friendlier tone appropriate for a public form vs. the stricter enum-rejection used on the admin-side status fields.
- [x] **Self-pruning**: every submission opportunistically deletes rate-limit rows older than the window, so the table doesn't grow unbounded — no separate cron job needed. Both the rate-limit insert and the cleanup are fire-and-forget (`.catch(() => {})`, not awaited/blocking) so a hiccup there can never fail a nomination that already succeeded.
- [x] IP read from `x-forwarded-for` (first entry — Vercel's edge sets this authoritatively for real traffic), falling back to `x-real-ip`.

**Validated:** both files (`app/api/nominations/route.js`, `prisma/schema.prisma`) confirmed deployed byte-for-byte as written; `NominationRateLimit` table live in Supabase with correct schema; correct commit ("Nominations Rate limit") live on production including `peoplelens.in`; route correctly 405s on GET (POST-only); code logic order re-verified on the live deployed file. Not directly load-tested with a real POST (intentionally avoided writing synthetic data into the live nominations table) — an end-to-end check would need one real submission through `/suggest` followed by confirming a row appears in both `Nomination` and `NominationRateLimit`.

**Requires after deploy:** `npx prisma generate` so the Prisma client picks up the new `NominationRateLimit` model — same requirement as every prior schema change this project.

---

## 🌐 Custom Domain Not Serving Correctly — 2026-07-27

**The problem:** `www.peoplelens.in` showed the mobile fixes correctly on the direct Vercel URL, but not on the custom domain — turned out to be four separate causes stacked on top of each other, each only visible after the previous one was cleared:

- [x] **GoDaddy "Domain Forwarding / URL Masking" was framing the real site inside a legacy HTML frameset** instead of pointing DNS directly at Vercel — this is also where the "PoepleLens" tab-title typo (reported days earlier and never explained at the time) was actually coming from; the frameset page had its own stale, differently-branded title. Fixed by removing the forwarding/masking rule at the registrar.
- [x] **Generic DNS record values didn't match what Vercel actually wanted** — Vercel's dashboard gave domain-specific values (`A` → `216.198.79.1`, `www` `CNAME` → `123d949c33f1ab7e.vercel-dns-017.com.`) rather than the generic ones in Vercel's general docs. Used the exact values shown on the project's own Domains page.
- [x] **Vercel's own domain entries were set to "Redirect to Another Domain"** (307 → `ground-report-sable.vercel.app`) instead of "Connect to an environment" — meant the custom domain worked but always bounced the address bar to the `.vercel.app` URL. Switched both `peoplelens.in` and `www.peoplelens.in` to connect directly to Production.
- [x] **Stale DNS cache on the original testing network** — after the above fixes, one specific desktop network still 404'd while mobile (different network) worked immediately; a second desktop on the same network also failed. Confirmed via `dnschecker.org` that DNS had fully propagated globally (`216.198.79.1` everywhere) — the network's own router/ISP resolver just hadn't refreshed yet. Resolved itself (or via a phone-hotspot workaround) rather than needing further changes.

**Verified working:** confirmed via direct fetch (`200`, correct "PeopleLens" title, no redirect) and by the user on mobile, then on a PC via a different network. No code changes were involved — this was entirely registrar/Vercel dashboard configuration.

---

## 🔐 Admin Security Review — Round 2, and Login Brute-Force Fix — 2026-07-28

A second, deeper pass specifically hunting for anything an external attacker could exploit (as opposed to the first round's broader code-quality sweep). One real gap found and fixed; several specific, researched threats confirmed *not* present rather than just assumed safe.

**Fixed:**
- [x] **`/api/auth/login` had no rate limiting or lockout** — unlimited scripted password guesses were possible against the one endpoint on the site reachable without already being authenticated. Fixed: new `LoginAttempt` table (Postgres, same RLS/rolling-window pattern as `NominationRateLimit`); max **5 attempts per IP per rolling 15 minutes**, checked before the password is even compared, returns `429` past that. Every attempt (success or failure) is recorded. Failed attempts also get a **750ms artificial delay** before responding — free defense-in-depth on top of the rate limit. Self-pruning, same as the nomination limiter.
- [x] **`ipAddress: "unknown"` bucket edge case reviewed** — if `x-forwarded-for` is ever absent, all such requests share one counter. Checked directly against Vercel's own docs: Vercel overwrites this header and does not forward client-supplied values, specifically to prevent spoofing — so this isn't attacker-exploitable, and the "unknown" fallback essentially never triggers on real Vercel traffic.

**Specifically checked and confirmed NOT vulnerable (researched, not assumed):**
- **CVE-2025-29927** (critical, publicly-exploitable Next.js middleware/auth-bypass vulnerability disclosed March 2025 — a crafted header could skip `proxy.js` entirely and reach `/admin` unauthenticated). Checked the actual pinned version in `package.json`: `next: "^16.2.10"`, well past every patched threshold (12.3.5 / 13.5.9 / 14.2.25 / 15.2.3+). Not vulnerable.
- **SSRF via the YouTube lookup routes** (`lookup-channel`, `lookup-video`, `channel-videos`) — traced `lib/youtube.js` line by line: the fetch target is always the hardcoded `API_BASE` constant; admin-pasted input only ever lands in query-parameter values, never in the fetch URL itself. No path for the server to be tricked into fetching an attacker-chosen URL.
- **Secrets leaking into the client bundle** — searched every `"use client"` component for `process.env` usage and any `NEXT_PUBLIC_` misuse. `ADMIN_PASSWORD` and `YOUTUBE_API_KEY` only ever appear in server-only files.
- **Mass assignment on video updates** (`PATCH /api/admin/videos/[id]`) — the update object is built field-by-field from an explicit allowlist, not a raw spread of the request body.
- **Rate-limit bypass via IP spoofing** — same Vercel-header-overwrite finding as above; the nomination rate limiter from 2026-07-27 is not trivially bypassable this way either.
- **IDOR via ID guessing** — all IDs are `cuid()`-based (long, non-sequential). Not practically guessable.

**New minor finding, not yet fixed:**
- [x] ~~**`body.region` on the video PATCH route has zero validation**~~ — **resolved 2026-07-31 by deletion rather than validation.** The audit found `region` was never read, never populated (0/98 rows), and collected by no admin form — so both write paths and the column itself were removed. See "Dead Code & Schema Cleanup" below.

**Validated:** both new files (`app/api/auth/login/route.js`, `prisma/schema.prisma`) confirmed deployed byte-for-byte via diff; `LoginAttempt` table live in Supabase with correct schema and RLS; correct commit ("admin login rate-limiter") live in production. Logic re-verified on the live file. Not load-tested with real repeated login attempts (no POST-capable tool available this session) — a manual check would be deliberately mistyping the password 5-6 times on `/admin/login` and confirming the 6th attempt returns "Too many login attempts."

> ⚠️ **Follow-up: that untested caveat mattered.** When the manual test was actually run, the rate limit appeared not to work at all. Two separate bugs were behind it — see "Architecture Review & Course Correction" below. Worth remembering as a general lesson: "deployed and logically correct" is not the same as "verified working."

---

## 🏗️ Architecture Review & Course Correction — 2026-07-28

A deliberate step back to critique the recently-built work rather than add to it. It found two live bugs and reversed an approach that was about to ship.

### The review's main findings

- **The `/api/videos` rate limiter (built, never deployed) was self-defeating.** It added a `COUNT`, an `INSERT`, and a `deleteMany` to every request — **four database operations where there had been one** — in order to defend against a *hypothetical* amplification of database load. Under the exact attack it targeted, it made things worse. It also enforced at the wrong tier: the function had already been invoked and a Postgres connection opened *before* the limit was evaluated, so the expensive part had already happened.
- **It defended a parameter that should simply have been deleted.** `beat` appeared on the homepage only inside `hrefFor(...)`, passed through to preserve state — **no UI element anywhere produced it** (the beat filter chips were removed from the public UI long ago). The correct fix was deleting a vestigial parameter, not building infrastructure around it.
- **Wrong storage tier, now duplicated three times.** Postgres is a poor substrate for rate-limit state (durable and transactional, for data that is ephemeral and disposable). Redis/Upstash or edge enforcement — Vercel's WAF/BotID, which reject *before* a function is invoked — are the conventional choices. Three structurally identical tables and three copy-pasted `getClientIp` implementations had accumulated.
- **The CSP oversells itself.** `script-src 'unsafe-inline'` (required by Next.js App Router's inline hydration scripts) gives up most of a CSP's XSS value. The directives genuinely doing work are `frame-ancestors`, `object-src`, `base-uri`, `form-action`, and blocking third-party script/style origins.
- **Core caching rests on `unstable_cache`** — the name is the maintainer's warning. Next.js 16 has `use cache` with `cacheTag`/`cacheLife` as the stable successor. Worth planning a migration rather than discovering it at an upgrade.
- **No instrumentation.** Every threat addressed recently was inferred from reading code, not observed in traffic. The right sequence is measure → confirm → size the mitigation; skipping to mitigation is how you end up with a limiter costing more than the attack.

### Two live bugs it surfaced in the login rate limiter

- [x] **The attempt-recording write was not awaited.** `prisma.loginAttempt.create(...)` had no `await`, on the reasoning that it "must never block the login." In a serverless runtime the container can be frozen the moment a response is returned, so the write could be killed before reaching Postgres — leaving the counter near zero and **silently disabling the rate limit entirely**. It failed open, with no error anywhere. Fixed by awaiting both the insert and the cleanup `deleteMany` (logins are rare; the latency is irrelevant). The misleading comment that justified the original approach was rewritten so it doesn't invite the same mistake again.
- [x] **The login page hardcoded "Incorrect password" for every failure.** `if (res.ok) {...} else { setError("Incorrect password") }` discarded the server's message, so a `429` "Too many login attempts" was displayed as a wrong password. This masked the first bug and made a *working* limiter look broken. Fixed by reading `data.error` with the old string as fallback.
- **How it was diagnosed:** the `LoginAttempt` table showed exactly 5 rows, one IP, consecutive, all inside the window. That's the precise signature of a *working* limiter — attempts 1-5 recorded, attempt 6 rejected before the write. The data pointed at the UI, not the limiter. Confirmed working end to end after both fixes.

### The homepage package, revised

The four-file package was reduced to three and shipped:

| | Original (not shipped) | Revised (shipped) |
|---|---|---|
| `beat` param | length-capped at 50 chars, kept | **deleted entirely** from homepage and `/api/videos` |
| `/api/videos` | + rate limiter (4 DB ops/request) | no rate limiter |
| New DB table | `PublicApiRateLimit` | none — and the already-created table was **dropped** |
| Security headers | added | added, unchanged |

- [x] `beat` removed from `app/page.jsx` (all 8 references: cached-query parameter, filter, `hrefFor` signature, both pill call sites) and from `app/api/videos/route.js`. `beatTags` remains in the DB and the admin editor — this only removed it as a *public URL filter*.
- [x] `language` kept and length-capped (20 chars) — still honoured so older bookmarked links work, though no UI produces it either. Cheap equality match, unlike `beat`'s substring scan.
- [x] Security headers live in `next.config.mjs`: CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`.
- [x] Orphan `PublicApiRateLimit` table dropped from Supabase (verified empty first). Schema back to seven tables, all RLS-enabled.

**Validated:** all three files confirmed deployed byte-for-byte; headers confirmed present on both page *and* API responses; `?beat=paper leak` confirmed inert (returns the full unfiltered list rather than the 3 matching videos); `?category=poetry` confirmed still filtering correctly with the right pill active and clean hrefs — no regression from the changed `getVideos`/`hrefFor` signatures.

**Still worth watching:** `connect-src 'self'` is the CSP directive most likely to break something quietly — check the Vercel Analytics dashboard in a day or two to confirm data is still flowing.

### Carried forward

- [ ] Consolidate rate limiting onto Vercel WAF/BotID or Upstash; retire the duplicated Postgres tables and `getClientIp` copies.
- [ ] Plan the `unstable_cache` → `use cache` migration.
- [ ] Add basic alerting, so the next threat is observed rather than theorized.
- [x] Decide whether `/api/videos` should exist at all — the site itself doesn't consume it (the homepage queries Prisma directly). The most secure endpoint is one that doesn't exist. **Removed 2026-10-27** at the owner's request (also deleted the two unused `public/icon-*.png` files); recoverable from git history.

---

## 🧹 Dead Code & Schema Cleanup — 2026-07-31

A deliberate audit for unused code, columns, and files — prompted partly by the `beat` removal, which orphaned things downstream.

### Method

Rather than eyeballing, each candidate was checked three ways: what the homepage actually reads, what the code references, and what the **data** shows. That last one settled several cases — a column referenced in code but empty in all 98 rows is dead regardless of what the code implies.

### Removed

- [x] **`Video.region` column** — 0 of 98 rows populated. Never read by the homepage, public API, or admin UI. **No admin form collected it** — neither add page had a region input. Yet it had *two* write paths (`POST /api/admin/videos` and `PATCH /api/admin/videos/[id]`). Both paths removed, column dropped.
- [x] **`Video.viewCount` column** — 0 of 98 rows non-zero, **zero code references anywhere**, and absent from `prisma/schema.prisma` entirely. This was live **schema drift**: had anyone run `prisma migrate dev`, Prisma would have generated a migration to drop it as an unknown column. Dropped deliberately instead.
- [x] **`app/BeatFilters.jsx`** — orphaned client component rendering the old beat filter chips, with an internal `hrefFor` building `?beat=` URLs — the exact parameter deleted the day before. Nothing imported it; the only file mentioning "BeatFilters" was itself. Verified it was the sole user of no CSS class, so deleting it stranded nothing.

### Verified clean — no action needed

- **CSS**: all 21 classes in `globals.css` are genuinely referenced. No dead styles.
- **Homepage code**: every import (`prisma`, `unstable_cache`, `Link`) is used, and every declared function (`timeAgo`, `hrefFor`, `getCategories`, `getHero`, `getVideos`, `FeaturedCard`, `StoryCard`) is called. **No dead code in `page.jsx`** — the waste was all in the schema and that orphaned component.
- **Full DB drift audit, all seven tables**: `Channel`, `Nomination`, `Category`, `VideoCategory`, `NominationRateLimit`, `LoginAttempt` all match the Prisma schema column-for-column. `viewCount` was the single drift point in the entire database.
- **`beatTags`**: 98/98 populated, actively used by admin tagging. Keep.
- **`language`**: 98/98 populated. No UI produces `?language=` anymore, but it's deliberately kept working for old bookmarked links — vestigial *by choice*, not by accident.
- **`Channel.lastBrowsedAt`**: genuinely used by the channel-browse flow.
- **`/admin/add` vs `/admin/add-video`**: previously flagged as possible duplicates — they're not. Distinct purposes (channel vs video), both linked in the nav.

### A near-miss worth recording

The first version of this cleanup **added `viewCount BigInt @default(0)` to the schema** to resolve the drift non-destructively — described at the time as safe. It was not. Prisma returns a JS `BigInt` for a `bigint` column, and `JSON.stringify` throws on `BigInt`. Four routes serialize video objects: `GET /api/videos`, `GET /api/admin/videos`, `POST /api/admin/videos`, and `PATCH /api/admin/videos/[id]`. Pushing it would have 500'd **the entire admin video management UI plus the public API**. Caught before deploy only because a check of `main` revealed the push hadn't happened yet. Dropping the column was the correct resolution.

### Sequencing (this mattered)

Columns were dropped **only after** the code deploy, never before. The live Prisma client had `region` in its schema and selected it on every video query — dropping the column first would have 500'd the homepage instantly. Order was: deploy code → confirm the live API response no longer contained `region` → then drop. Verified healthy before and after.

**Final state:** `Video` is 11 columns, matching the Prisma schema field-for-field. **Zero drift across the entire database.**

### Still outstanding

- [x] **~40 `*_old*.jsx` / `*_old*.js` backup files** — removed 2026-10-27 (27 tracked files, nothing referenced them). Original note: still in the repo. Next.js ignores them entirely (they don't match its routing filenames) so they can't affect the running site, but they make it materially harder to tell what's current — which matters now that dead-code audits are a recurring activity. Deliberately held back as a separate commit: largest diff, least consequence.

---

## 🔍 SEO Technical Foundation — 2026-08-01

An audit prompted by a beat-tags feature idea (parked — see below), which surfaced that the site had no SEO infrastructure at all. Full pass shipped and verified live.

### Audit findings

- [x] **No `robots.txt`, no `sitemap.xml`, anywhere.** Confirmed via a full repo tree search — neither existed in any conventional location, nor did a `public/` folder.
- [x] **No Open Graph or Twitter Card tags on any page.** Sharing any link showed a bare URL with no preview.
- [x] **No `metadataBase` or canonical URL config.** Minor duplicate-content risk given both `peoplelens.in` and `www.peoplelens.in` resolve live.
- [x] **No favicon.** `favicon.ico` returned Next.js's own 404 page.
- [x] **`/suggest` had no metadata at all** — it's a client component (`"use client"`), which structurally cannot export `metadata`. It was silently inheriting the homepage's generic title/description.
- [x] **Structural ceiling confirmed, not assumed:** pulled the full route table. Exactly four public routes exist — home, about, suggest, and home's own `?category=`/`?language=` filter states. No `/video/[id]`, no `/category/[slug]`. Sitemaps and structured data can only be as good as what they point to.

### Shipped

- [x] **Favicon** — designed 3 concepts (red square, blue lens mark, red circle), tested each at true 16px render size before choosing. Blue lens mark rejected at that stage: legible at full size, degraded to a fuzzy dot at 16px. Shipped: signal-red circle, lowercase serif "p" (`app/favicon.ico`, plus `public/icon-192.png` / `icon-512.png` for future manifest use).
  - Near-miss during rollout: `app/suggest/page.jsx` (the actual form) went missing from `main` between being reviewed and being pushed — cause unknown, not something this session's edits touched. `layout.jsx` alone doesn't render a route; Next.js correctly 404'd. Caught during validation, restored from the last-known-good fetch, confirmed working after redeploy.
- [x] **`app/robots.js`** — allows `/`, disallows `/admin` and `/api/`, links the sitemap.
- [x] **`app/sitemap.js`** — home, about, suggest, plus one entry per category with actual published content (mirrors the same "hide empty categories" rule the homepage's filter pills already use). Honest limitation: category entries are `?category=slug` query strings, not clean paths — because clean category routes don't exist yet. Best available option on the current architecture, tied directly to the parked structural decision below.
- [x] **`metadataBase` + site-wide OG/Twitter defaults** added to the root layout.
  - Caught before shipping: an initial draft added a `title.template`, which would have retroactively wrapped every page's own already-correct title — including `/admin`'s specifically-ordered "PeopleLens - Admin". Reverted to a plain default title; every existing page title is untouched.
- [x] **`/about` and `/suggest` given their own OG/Twitter overrides**, so sharing those links shows their own title, not the homepage's. `/suggest`'s fix required a new `app/suggest/layout.jsx` (server component) since the page itself can't carry metadata — same technique as the earlier admin-layout split.
- [x] **OG share image** (`app/opengraph-image.png`, 1200×630) — designed 3 concepts (full red, split-panel, quiet paper+badge), chosen for legibility when crushed down to real feed-thumbnail size, not just at full resolution. Shipped: split panel, red "p" mark left, wordmark + tagline right. Twitter card type upgraded from `summary` to `summary_large_image` to match.

### Validated

Every item above confirmed live via direct fetch/diff against what was written, correct commit deployed each time, and the actual rendered `<head>` output checked (not just that files existed) — `og:image` dimensions, `twitter:card` type, per-page title/description all confirmed correct on `/`, `/about`, and `/suggest`.

### Parked — deliberate, not forgotten

- [ ] **Real category routes (`/category/[slug]`).** (Individual video pages shipped 2026-10-11; category routes are still open.) The actual structural fix for the sitemap's query-string limitation, and a prerequisite for `VideoObject` structured data / rich results. Genuine multi-file feature: new routes with `generateMetadata()`, a content decision (embed-only is "thin content" per Google's own guidance — likely needs at least a short curator note per video), sitemap rework, and a change to how homepage cards link out (currently straight to YouTube). Deliberately not backed into as a side effect of this pass.
- [ ] **Beat tags → structured, searchable entities.** The feature idea that started this whole audit. Current `beatTags` is a single free-text `String?` column, admin-only, unused everywhere else in the app — confirmed by full code trace. Real decision needed: own table (mirroring `Category`), fold into `Category` itself, or a native Postgres array. Deliberately kept (not deleted) specifically because this discussion named a plausible future use for it — unlike `region`/`viewCount`, which had none.

---

## 📊 Speed Insights Rollout — 2026-08-02

Merging the long-dormant Vercel bot PR (see Known Issues, resolved above) turned into a genuine multi-round debugging exercise — logged in full because the failure mode is worth remembering, not just the fix.

### What went wrong

- [x] **The bot's PR was built against a stale `layout.jsx`** — from before the container-width change (`max-w-3xl` → `max-w-6xl`) and padding adjustment made earlier in the project. Merging it didn't cleanly reconcile the two versions.
- [x] **GitHub auto-merged without conflict markers — and still produced broken JSX.** No `<<<<<<<`/`=======`/`>>>>>>>` appeared, which looked like success, but the merge left two `<main>` tags, a duplicated `<Analytics />`, a `<SpeedInsights />` indented with raw tabs, and a `</body>` closing in the wrong place — all sitting in the file as invalid JSX. **Lesson: "auto-merged, no conflicts" is not the same as "merged correctly."** Git can silently combine non-overlapping line ranges into a structurally broken result.
- [x] **The same corruption reappeared three times** across this rollout, each after a fix had been applied and confirmed correct in isolation — because each new `git pull` re-triggered the same automatic (and wrong) merge resolution between local and remote history. A local edit/push cycle could not break the loop on its own.
- [x] **`package.json` had a real, separate merge conflict** (this one *did* show markers) — local guessed `@vercel/speed-insights: ^1.1.0`, the bot's actual PR specified `^2.0.0`. Resolved by keeping the bot's real version rather than the guess.
- [x] **Installing the package and rendering the component was necessary but not sufficient.** Even with fully correct code confirmed live and bundled (verified via the page's React Server Components manifest), the Speed Insights dashboard still showed the "Get Started" onboarding screen. Root cause: Vercel has a **separate project-level activation step** — `POST /speed-insights/toggle` in their API, or `vercel project speed-insights` via CLI, or an Enable button in the dashboard — independent of the code being present at all.

### How it was actually resolved

- [x] Repeated local pull/push cycles kept reproducing the corruption. **Broke the loop by editing `app/layout.jsx` directly in GitHub's web UI** — full select-all, delete, paste the correct content, commit straight to `main`. That bypassed whatever was going wrong in the local git state, and the fix finally held.
- [x] `package.json` conflict resolved by keeping the bot's real `^2.0.0`, confirmed via `git status`/conflict markers rather than assumption.
- [x] Verified the code fix independently at each step: raw-content diff against what was written, aggressive cache-busting to rule out stale reads, and `state: READY` on the actual Vercel deployment — not just "the file looks right."
- [x] Found and flipped the separate dashboard/API activation step. Confirmed working: real Core Web Vitals data now visible in Speed Insights.

### Why this matters going forward

This closes the "no instrumentation" gap flagged in the Architecture Review (2026-07-28) — every performance claim since then had been inferred from code or logs, never observed in real traffic. That's no longer true for Core Web Vitals specifically.

**Worth remembering if a bot-generated PR ever surfaces again:** check what base commit it was built against before merging — a PR sitting unmerged for a while is likely stale relative to `main`, and merging it may silently corrupt whatever file it touches even without triggering a visible conflict.

---

## 📈 Admin Stats Section — 2026-08-23

New "Stats" tab added to the admin nav, alongside the existing Published Videos / Suggested Videos / Add video / Add channel / Categories tabs.

### What it shows

- **Header cards**: total videos, published, hidden, featured, channel count
- **Curation activity chart**: videos added per day, plain inline SVG bar chart, toggleable between 30 days / 90 days / 1 year (default 30, days backfilled to zero rather than skipped so gaps aren't misrepresented as a compressed timeline)
- **Top sources**: horizontal bar chart, top 12 channels by video count
- **Categories** and **language** breakdowns, same horizontal-bar treatment
- **Suggestions**: pending / approved / rejected counts

### Design decisions

- [x] **No new database tables or columns.** Everything needed (`addedAt`, `publishedAt`, channel relation, category relation, language) already existed. Pure read-only aggregation via `groupBy`/`count` against existing tables — retroactively covers full history (188 videos at build time), not just data going forward.
- [x] **No charting library added.** Given the `package.json` merge-conflict saga from the Speed Insights rollout, deliberately built the chart as plain inline SVG rather than pulling in a new npm dependency — nothing to version-pin, nothing that can produce a install-time merge conflict.
- [x] **Already covered by existing auth.** `proxy.js`'s wildcard matchers (`/admin/:path*`, `/api/admin/:path*`) automatically protected the new routes — no changes needed there.

### What went wrong during rollout — a new, distinct failure mode

Unlike prior incidents (stale PR merges, missing dependencies), this was a **file-placement mistake**, not a code or Git-history problem:

- [x] **The new `page.jsx` was saved to `app/api/admin/stats/page.jsx` instead of `app/admin/stats/page.jsx`** — two visually similar but structurally different folder trees (`app/admin/` for UI pages, `app/api/admin/` for API routes) that share the same final segment name (`stats`), making the mistake easy to make when creating brand-new nested folders locally.
- [x] **Next.js's build error was precise and correctly diagnostic**: *"Conflicting route and page at /api/admin/stats: route at /api/admin/stats/route and page at /api/admin/stats/page"* — a folder can be an API route or a page, not both. The error pointed directly at the cause.
- [x] **First fix attempt was incomplete**: a correct copy of the page was created at the right path, but the wrong copy was left in place rather than deleted, so the collision persisted. Confirmed via diff that both copies had identical content — pure duplication, no risk in deleting the stray one.
- [x] Resolved by deleting `app/api/admin/stats/page.jsx` directly on GitHub, leaving `route.js` alone in that folder and `page.jsx` alone in `app/admin/stats/`.

**Lesson for next time a new nested route is added:** double-check the full path, not just the filename, before creating new files — `stats` under `app/admin/` and `stats` under `app/api/admin/` look identical at a glance but are not interchangeable.

### Validated

File structure confirmed correct via direct fetch (route.js present alone, page.jsx present alone in the correct folder, stray duplicate gone, nav link present). Vercel's own deployment-status API was intermittently unavailable during validation (transient connector issue, unrelated to the site itself) — final confirmation came from an independent fetch of the live homepage (full content, correct metadata) plus the user directly confirming the Stats page renders correctly when logged in.

---

## 🔒 Public-Surface Security Review & Dependency Upgrade — 2026-08-24

An adversarial review of the public homepage ("how would someone actually compromise this?"), plus the resulting fixes.

### Fixed

- [x] **`?category=` was unvalidated, allowing unbounded cache-key growth.** `getVideos()` is `unstable_cache`-wrapped and keyed on its arguments, so every distinct `?category=` value minted a new cache entry *and* a fresh DB query. Anyone could script `/?category=<random>` to force unlimited entries — the homepage has no rate limiting (deliberately, to avoid throttling real visitors). **Fixed by whitelisting** against the real category list (`getCategories()` already runs first), bounding the key space to the ~21 categories that actually exist. Invalid values now fall back to the unfiltered feed rather than an empty grid.
  - **This was a repeat of the `beat` amplification issue** solved earlier by deleting `beat`. When `category` was assessed at that time it was waved through as "a cheap indexed lookup" — which addressed *query cost* but missed *cache-key growth*, the actual core of the problem. Same flaw, second occurrence.
- [x] **Next.js 16.2.10 → 16.2.11** — closes 9 published CVEs (4 high, 5 medium) from the July 2026 release. Pinned with `--save-exact` (no caret) so `npm audit fix` can't silently drift the version again.

### Assessed and deliberately accepted

- **3 remaining npm advisories** (`postcss` ×2, `nanoid`, `sharp`): `postcss`/`nanoid` are build-time only and never run at request time; `sharp`'s image-parsing CVEs are gated behind `next.config.mjs`'s `remotePatterns` allowlist (three YouTube domains), so an attacker can't feed it their own image. **Do not run `npm audit fix --force`** — it resolves these only by jumping to 16.3, which is unvalidated here.
- **Which July CVEs actually applied:** checked each against real feature usage. The most dangerous — a *middleware/proxy bypass that would defeat `proxy.js` and expose `/admin` unauthenticated* — requires an `i18n.locales` config this app doesn't have. SSRF and Server Action issues also didn't apply (no `rewrites()`, no `"use server"`, Vercel-hosted). That was luck, not design.

### ⚠️ Local Windows builds fail — this is expected, do not chase it

`npm run build` fails locally with `Error [InvariantError]: Invariant: Expected workStore to be initialized. This is a bug in Next.js.` — **on every version tested: 16.2.10, 16.2.11, and 16.3.2.**

Key evidence it's environmental, not a code or version problem:
- **16.2.10 — the exact version then running fine in production — also fails locally.** This was the decisive test.
- Each run fails on a *different* page (`/admin/add-video`, `/_global-error`, `/_not-found`), i.e. non-deterministic — pointing at the parallel prerender workers, not any page's code.
- Two of those three are Next.js's own internal error boundaries, not app code.
- Next.js labels it "a bug in Next.js" in the error text itself.
- Vercel's Linux builds succeed consistently.

**Lesson:** when a build breaks right after a version bump, establish a baseline on the *known-good* version before assuming the bump caused it. Attributing the first failure to the 16.3 upgrade cost several rounds of unnecessary version-juggling.

### Also noted

- **16.3.2 was reached accidentally** via `npm audit fix` (a *minor* bump, not the patch-level change expected). Reverted. Worth knowing `audit fix` can move minors.
- **August 26 release targets 16.3 and 15.5, not 16.2** — so a deliberate 16.3 migration will be needed to receive it, ideally re-testing the prerender behaviour at that point.
- [x] **Apex→www 308 redirect appears to strip query strings** — checked 2026-10-27: `peoplelens.in/about?x=1` → 308 to `www.peoplelens.in/about?x=1`, query string kept. Not reproduced (tested on `/about`; `/?category=` not tried). Original note: `peoplelens.in/?category=poetry` may lose the filter while `www.peoplelens.in/?category=poetry` works.

### Verified clean (checked, not assumed)

No raw SQL anywhere (`$queryRaw`/`$queryRawUnsafe` absent — all Prisma parameterized); no XSS surface (as of 2026-08-24: `dangerouslySetInnerHTML`/`eval`/`innerHTML` absent — **superseded 2026-10-11: one escaped JSON-LD use now exists on `/video/[id]`, see below** — and every `href` built via `URLSearchParams` resolving to relative paths, so no `javascript:` injection); no open redirect (only `window.location` assignment is a hardcoded `"/"`); no mass assignment (no `...body` spreads); no secrets in the client bundle (no `NEXT_PUBLIC_` vars, no `process.env` in any client component); `status: "published"` enforced on all homepage queries, the public API, *and* the sitemap.

**CSP caveat:** `script-src 'unsafe-inline'` is required by Next's App Router hydration, which means the CSP provides **almost no XSS protection**. Fine today since no XSS vector exists, but it is not a safety net if one is ever introduced.

---

## 🔎 Discoverability Review & On-Page Fixes — 2026-08-25

A search-results reality check ("what actually shows up if someone searches for this"), which surfaced a real strategic problem alongside two small, genuinely useful technical gaps.

### The big finding — not fixable with code

- **Searching "PeopleLens" returns none of this site.** It returns **Microsoft Research's own "PeopleLens"** (an AI accessibility project, covered by TechCrunch/WinBuzzer/ACM) and **peoplelens.ai**, an established sales-intelligence SaaS company with LinkedIn/Crunchbase/podcast presence. Both have far more domain authority than a new site can realistically out-rank for that exact term, likely ever.
- **Implication:** stop optimizing for the brand name — nobody searching "PeopleLens" is looking for this site anyway — and optimize for what the site actually covers (India, ground reporting, specific beats). This directly shaped the title/description rewrite below.
- **PARI (People's Archive of Rural India)** surfaced as a directly comparable, established Indian independent-journalism site with a Wikipedia page — a plausible benchmark and backlink/community target, not previously identified.

### Fixed

- [x] **Homepage had zero heading tags.** No `<h1>`, `<h2>`, or `<h3>` anywhere — the tagline and the "Category" label were both plain styled `<p>`/`<div>`. This is one of the strongest on-page signals Google uses to determine page topic, and it was entirely absent. Fixed: tagline → `<h1>`, "Category" label → `<h2>` (with `fontWeight: 400` added to counter the browser's default heading bold, so the visual result is unchanged). Also an accessibility win — screen readers navigate by heading structure.
- [x] **Title and description were brand-only, containing zero topic keywords** — no "India," no beat names, no language. Given the brand-collision problem above, a brand-only title was close to the worst option: competing on an unwinnable term while signalling nothing about winnable ones. Rewrote to `"PeopleLens — Independent Ground Reporting from India"` with a description naming India, specific beats (education, corruption, infrastructure, protests), and both languages. Added a `keywords` meta array. OG/Twitter tags updated to match.

### Validated

Both files confirmed deployed byte-for-byte via diff. Live homepage fetch confirmed: `<h1>` and `<h2>` present and correctly ordered, title/description/keywords/OG/Twitter all showing the new copy, full video feed and all 21 category pills rendering normally — no regression from the markup change.

### Not fixed here — deliberately out of scope for a code change

- [ ] **Backlinks** — still the largest actual lever, and entirely non-technical. PARI and the channels already featured on the site are the most natural starting points.
- [ ] **Real category routes** (video pages shipped 2026-10-11) — unchanged from prior assessment; still the structural ceiling on ranking depth.

---

## ⬆️ Tech Upgrade Audit — 2026-10-07

A dependency/runtime check against what is current as of October 2026. Conclusion: **one upgrade is worth doing soon (Next.js), one platform setting to verify (Node), everything else deliberately deferred.**

### Current state (from `main`)

| Package | Pinned / resolved | Latest | Verdict |
|---|---|---|---|
| next | 16.2.11 (exact) | 16.4.0 (16.3.8 = patched LTS) | **Upgrade soon** |
| react / react-dom | ^18.3.1 | 19.3.0 | Defer (optional) |
| @prisma/client / prisma | ^5.20.0 → 5.22.0 | 7.10.0 (8.0 RC out) | Defer (major migration) |
| tailwindcss | ^3.4.13 → 3.4.19 | 4.3.3 | Defer (rewrite, no user-visible gain) |
| @vercel/analytics | 2.0.1 | 2.0.1 | Current |
| @vercel/speed-insights | 2.0.0 | 2.0.0 | Current |
| postcss / autoprefixer / sharp | 8.5.23 / 10.5.4 / 0.34.5 | — | Fine (earlier accepted advisories stand) |

### Next.js — why 16.2.11 is now behind

- **Sept 22 out-of-band (16.3.6):** critical RCE in Node `ImageResponse` (`next/og`), GHSA-vcvr-r3jv-pc5j, affects `>=16.2.0 <16.3.6`. **Not applicable here** — the app has no `ImageResponse` / OG-image route (`app/opengraph-image.jsx` is 404; OG tags are static metadata). Re-verify if an OG-image route is ever added.
- **Sept 30 release (16.3.8 / 15.5.27):** seven fixes — image-optimizer SSRF (high, 16.x), two cache-poisoning bugs (medium, 15.x/16.x), metadata-image `dynamicParams` bypass (medium, 16.x), Draft Mode / `use cache` leak (16.3.x only), dev-only MCP disclosure (low). **Relevant to us:** the SSRF and cache-poisoning items touch 16.x; the app uses `images.remotePatterns` (YouTube hosts only), which limits but doesn't remove exposure.
- **Still open upstream:** two further issues (one critical, one high) were deferred pending upstream coordination — expect another bump when they ship.
- **Target: `next@16.3.8` pinned exactly** (Active LTS). 16.4.0 is one day old; wait for a patch release unless a reason emerges.
- Past lessons apply: 16.3.2 "failed" locally only because the Windows local build is environmentally broken (16.2.10 fails identically). **Validate on a Vercel preview, not locally.** Do not use `npm audit fix --force`.

### Node.js on Vercel

- Vercel **disabled Node 20 on 2026-10-01**. Existing deployments keep running; **new deployments fail** if the project is still on 20.
- [x] Verify Project Settings → Node.js Version is 22.x or 24.x (done 2026-10-27: 24.x). `engines` in `package.json` set to `24.x` (done 2027-01-02, see "Repo Housekeeping — 2027-01-02").

### Deferred, with reasons

- **React 18 → 19:** Next 16 supports both; nothing forces it.
- **Prisma 5.22 → 7.x:** major migration; current pooling/RLS/direct-connection setup works and no security driver identified. Revisit alongside schema work.
- **Tailwind 3 → 4:** config + CSS rewrite for no visible benefit.

### Action list

- [x] Verify Vercel Node version is not 20 (done 2026-10-27: 24.x)
- [x] ~~Bump `next` to exactly `16.3.8`~~ — superseded: upgraded to 16.4.1 on 2026-10-28 (see "Next.js 16.4.1 Upgrade" at the end of this file).
- [ ] Re-check for the next Next.js security release (two issues still pending upstream)

Sources: nextjs.org/blog (upcoming-nextjs-security-release-september-2026; nextjs-security-update-september-22-2026), Netlify changelog 2026-09-30, Vercel changelog "Node.js 20 is being deprecated".

---

## 🧭 Feature Roadmap — Competitive Review — 2026-10-11

A review of the live site against comparable products to find upgrade opportunities. **Core finding:** every card sends the visitor straight to YouTube, so PeopleLens has almost no pages of its own to rank, share or show its curation on. Most of the high-value work below fixes that.

### Current public surface (as audited)

Homepage only: featured story, grid of ~100 videos, 22 category pills (top 8 + "More"), About page, "Suggest a video" form (`/suggest`). Cards show title, channel and relative age, and link out to YouTube. **Absent:** search, paging/"load more", footer, channel pages, category labels on cards, absolute dates, public language filter, per-video pages.

### Comparable products

| Product | Notable features | Takeaway for PeopleLens |
|---|---|---|
| Ground News | Multi-outlet story view, weekly "Blindspot" report, bias/factuality ratings, freemium | Borrow the "stories ignored by one side / by TV" angle; **skip** bias ratings |
| PARI | ~26 categories, FACES project by place, translations in 12+ languages, education resources, library | Borrow place-based browsing and bilingual pages |
| Newslaundry (NL Sena) | Readers fund specific stories with budgets shown | Borrow as "support this journalist" links that pay them directly |
| Dailyhunt / Inshorts | Many Indian languages; very short summaries | Partly: a short curator's note per video |
| YouTube | Recommendation algorithm, subscriptions | The thing PeopleLens is the alternative to |

Context: Indian journalists moving to YouTube report that view revenue doesn't cover reporting costs and crowdfunding culture is weak. Their reporting does have real-world impact (e.g. a no-water village got state tankers within a day).

### Tier 1 — Foundations (do first, mostly small)

- [x] **Per-video pages** (`/video/[id]`) — *shipped 2026-10-11, see the section below.* Original spec: `/video/[id]`: embedded player (`youtube-nocookie.com`, needs CSP `frame-src`), curator's note, category tags, date/place, related stories. Biggest SEO and shareability gain.
- [ ] **Channel pages** (`/channel/[slug]`): all curated videos from one journalist, YouTube subscribe link, support links.
- [ ] **Real category routes** (`/category/[slug]`) replacing `?category=`. Indexable, and sidesteps the open apex→www query-string-stripping issue.
- [x] **Search** across title, channel and category (Postgres full-text; no YouTube API quota). Shipped 2026-10-28, see "On-site Search" below.
- [x] **"Load more" / paging.** Single page with 100+ videos keeps growing.
- [x] **Category label + absolute date on cards**; the parked **footer**. Shipped 2026-10-28, see "Card Labels, Dates and Footer" below.
- [ ] **Hindi / English toggle** (language data already stored).
- [ ] **RSS feed** (`/feed.xml`).

Note: video, channel and category pages share the same plumbing (dynamic routes, metadata, sitemap entries) — build them together.

### Tier 2 — Differentiators

- [ ] **"Why this matters" curator's note** (1–2 lines per video) — makes the curation visible.
- [ ] **"Under-reported" badge/section** for stories mainstream TV skipped (admin flag; PeopleLens's version of Blindspot).
- [~] **Browse by place** — the `place` field now exists and is filled on add (see Place Suggestions, 2026-10-11); a public state filter / map is still to do. Original idea: state/district tag per video → state filter → later an India map.
- [ ] **Story threads + impact notes**: link follow-ups on the same issue and record outcomes.
- [ ] **Support this journalist**: UPI / membership / Patreon links on channel pages (money goes to them directly).
- [ ] **Weekly digest**: email and/or WhatsApp Channel.
- [ ] **Public suggestion credit + status**: "Suggested by a reader"; let suggesters see if theirs was accepted.

### Tier 3 — Admin & curation quality

- [ ] **New-upload review queue**: daily Vercel cron (Hobby allows one) pulls latest uploads from followed channels into a review list; nothing goes live without approval.
- [x] **Dead-video checker**: detect deleted/private videos. — shipped 2026-10-11 as Admin → Link check; first run: all 233 available. See section below.
- [ ] **Email alert on new suggestions**; **bulk edit** for categories/tags (both previously in backlog).

### Tier 4 — Bigger bets (later)

- [ ] Bookmarks via browser local storage (small); follow channels/categories needs accounts (large).
- [ ] Installable PWA with push for new featured stories.
- [ ] AI-drafted summaries from YouTube captions (incl. Hindi↔English), curator-approved.
- [ ] Public transparency page (most-covered issues this month, share of reader-suggested videos).

### Deliberately not recommended

- **Bias / factuality scores** — needs a ratings system one person can't defend.
- **Comments** — ongoing moderation burden.

### Suggested order

1. Video + channel + category pages → 2. Search + paging → 3. Curator's note + under-reported badge.

Sources: Wikipedia (Ground News; People's Archive of Rural India), Newslaundry "NL Sena: For the Love of Independent Media", CS Monitor "Why some Indian journalists are trading newsrooms for YouTube".

---

## 🎬 Video Detail Pages & Link Check — 2026-10-11

### Shipped: per-video pages (`/video/[youtubeVideoId]`) — validated live

Roadmap Tier 1 item #1. The biggest structural gap from the competitive review: every card used to leave the site for YouTube, so PeopleLens had almost nothing of its own to rank, share, or show its curation on.

- **Page (Option B, article layout):** title, channel · date · place, category tags, embedded player (`youtube-nocookie.com`), curator's "Why this matters" note (label switches to Hindi for `language = hi`), "Watch on YouTube →" + "Copy link", channel card (links to the channel on YouTube — there are no channel pages yet), four related stories (same-category first, topped up with newest).
- **Data:** two nullable columns on `Video` — `curatorNote` (≤1000 chars) and `place` (≤100 chars); ~0.2–0.7 KB per video, negligible against the 500 MB free tier. Added in Supabase first (`ALTER TABLE ... ADD COLUMN`), code deployed after, so the live site was never exposed to a missing column. Edited in Admin → Published Videos (saved on blur through the existing PATCH route, which now validates type and length server-side). Published videos get a "View page" button.
- **Homepage:** layout unchanged. Grid cards now link to `/video/…`; the featured hero deliberately still links straight to YouTube.
- **SEO:** per-page title/description/canonical/OG/Twitter, `VideoObject` JSON-LD, and every published video in the sitemap (`revalidate = 3600`, so new videos appear without a redeploy). Hidden/unknown/malformed IDs return 404 with `noindex`.
- **Caching:** `unstable_cache` tagged `videos` (already revalidated by every admin write). A miss **throws inside** the cached function so random `/video/<anything>` URLs can't mint cache entries — same concern as the homepage category whitelist.
- **CSP:** added `frame-src https://www.youtube-nocookie.com`.

**Validated live:** player embeds and renders; `frame-src` present in the live CSP; canonical/OG image/JSON-LD correct; unknown and malformed IDs → 404; homepage grid cards → `/video/…`; sitemap has 233 video URLs (257 total); all eight files on `main` byte-identical to what was built; admin note/place fields tested by Pankaj. **Not testable live:** hidden-video 404 (all 233 videos are published) — passed in a local build against a stubbed database.

**Security note:** the JSON-LD block is the first `dangerouslySetInnerHTML` in the codebase. It serializes server-side data and escapes `<` as `\u003c`, so a title or note cannot close the script tag, but the earlier "no `dangerouslySetInnerHTML` anywhere" statements are no longer literally true (annotated above).

### Corrected finding: the homepage hides 133 videos

Earlier in this review I assumed ~130 of the 233 videos were hidden because the homepage shows ~100. **Wrong** — all 233 are `published`. The homepage query is capped at `take: 100`, so the 133 oldest videos are reachable only through the sitemap, search engines, and related-story links.

- [x] **"Load more" / paging on the homepage** (roadmap Tier 1 #5, done 2026-10-11) — now more pressing, since the cap silently drops older stories from the main feed.

### Dead-video checker — shipped and run

Admin → Link check (`POST /api/admin/check-videos`): batches `videos.list` (1 quota unit per 50 videos), flags videos that are deleted, private, upload-failed/rejected, or blocked in India, and offers Verify / Hide / Remove per row. Read-only by design — nothing is hidden automatically. If YouTube errors (quota/key), it reports the failure rather than flagging the whole catalogue.

- [x] **`link-check/page.jsx` was pushed to `app/api/admin/link-check/` instead of `app/admin/link-check/`** (nav link 404'd; same class of mistake as the stats page in August). Moved with `git mv`; page now loads from the admin nav.
- [x] **First run, 2026-10-11 15:41 IST: 233 videos checked, all available.** ~5 quota units used.
- [ ] Re-run periodically (e.g. monthly) — videos get deleted/privated over time. A scheduled run with an alert would need a destination for the alert (not built).

### Also confirmed on `main` since the last update

- 60-day option in Admin → Stats (`RANGE_OPTIONS`).
- `lib/youtube.js`: fixed `getChannelVideos` returning `data.nextPageToken` instead of `data2.nextPageToken` (would have thrown a ReferenceError when browsing a channel's videos).
- Category "More" toggle and hero/grid layout fixes (shipped earlier; logged here for completeness).

### Still open

- [x] **Homepage "load more" / paging (done 2026-10-11, see below)** — the homepage is capped at 100 of 233 videos (see corrected finding above). Highest-value next item.
- [x] Next.js 16.2.11 → **16.4.1** — done 2026-10-28, see "Next.js 16.4.1 Upgrade" at the end of this file. (Target changed 2026-10-22; was 16.3.8.) Original note: parked by owner, not urgent but do within a week or two. A 14 Oct out-of-band release (16.4.1) fixes three further issues that 16.3.8 does not include; none appears to apply to this app (see "Next.js Security Re-check" below). Test with a local build before pushing.
- [x] Verify Vercel Node version is not 20 (done 2026-10-27: 24.x).
- [x] Apex→www redirect appears to strip query strings (checked 2026-10-27: query string kept on `/about?x=1`).
- [x] Channel pages and real `/category/[slug]` routes — built 2026-11-19, see "Channel and Category Pages" at the end of this file.
- [x] Suggest places for the existing videos — originally built and parked 2026-10-11 (the zip was lost); **rebuilt 2026-11-12**, see "Place Backfill Rebuilt" at the end of this file. The owner still has to run the scan and save on the live site.
- [ ] Admin "export notes" button — deliberately deferred; curator's notes live only in Postgres, so revisit once a meaningful number are written.
- [x] Possibly delete the paused duplicate Supabase project "GroundReport" (Tokyo) if unused. **Deleted by the owner 2026-11-19** after checking nothing used it (local `.env` and the live site both use `ground-report`, Mumbai); only `ground-report` (since renamed "PeopleLens") remains in Supabase.
- [ ] **Parked 2026-11-10:** click-to-play video on video pages (show the full-size thumbnail with a play button; load the YouTube player only on click; no CSP change needed). From the 9 Nov site review, should-fix 6.
- [x] **Done 2026-11-10:** "Why this matters" notes started. Checked: 17 of 276 published videos have a note, and all 17 video pages show it on the live site. More get added over time with "Draft from description" on Published Videos (owner content work, no code needed).

### Ideas, not scheduled

Moved here from `CLAUDE.md` on 2026-11-20 (owner's choice). Not planned; picked up only if the owner asks.

- [ ] Dark mode.
- [ ] A branded share card per video (1200×630 with headline and channel; option B of the 31 Oct share-image mockup).
- [ ] Hindi site text and a Hindi About page.
- [ ] Better search (search v2).
- [ ] Beat tags.
- [ ] Instagram.
- [ ] Rate-limit consolidation (the suggestion form and admin login each have their own table).
- [ ] Moving from `unstable_cache` to `use cache`.
- [ ] Other header designs from the October header mockups.
- [x] Repo housekeeping: an `engines` field in `package.json` and a `.gitattributes` file (would stop the LF/CRLF warnings on every commit) (done 2027-01-02, see "Repo Housekeeping — 2027-01-02").

---

## 📍 Place Suggestions on Add — 2026-10-11

When adding videos, the **Place** field is now pre-filled with a suggestion the admin can edit or clear before publishing. Motivation: place is useful on the video page and for a future state filter, and typing it by hand for every new video is friction.

- **What it uses (no AI, no network, no extra quota):** a creator-set YouTube recording location if present, else a keyword match on the title, else on the first 300 characters of the description. The match list is all Indian states/UTs plus ~75 major cities, in English and Hindi, in `lib/places.js`. A city yields "City, State"; otherwise the state. Earliest mention wins.
- **Hindi words deliberately NOT matched** because they are ordinary words in headlines: "गया" (went), "पुरी" (whole), "सूरत" (face), "कोटा" (quota); Latin "Puri" likewise. Latin "UP" is case-sensitive so "up" never matches.
- **Add video:** Place box under the video with a note ("Suggested from the video details — edit or clear it…" / "No place found…"). **Add channel:** a per-video place box on every row, seeded from the suggestion; typed edits survive "Load more".
- **Saved through** `POST /api/admin/videos` (per-video `place`, trimmed, capped at 100 chars, non-text → null). `lookupVideo` now also requests `recordingDetails` (same single quota unit).
- **Safe by design:** it only suggests — nothing is saved that the admin has not seen.

**Validated:** unit-tested on 19 sample titles (Hindi and English, including the false-positive traps above); helpers tested against a mocked YouTube API; compiled in a scratch Next build; all five files on `main` byte-identical to what was built. **Live test by Pankaj (2026-10-11):** the newest video added got "Delhi" — saved correctly (confirmed in the database).

**Known limits:** a village/district not in the list gets no suggestion; with two places in one title the first wins; description matching can pick up a channel's home city (hence review before publishing).

- [x] **Optional: "suggest places for existing videos"** (done: Admin → Tools → Places, rebuilt 2026-11-12; see "Place Backfill Rebuilt". On 2027-01-02, 78 of 311 published videos still had no place, mostly ones the keyword matching can't place) — a one-off admin action that fills only *empty* places and shows a list to approve before saving anything. Two older videos (e.g. one titled "Delhi में 10 October को हुए Protests…") have no place because they were added before this shipped.
- [ ] Add more cities/districts if suggestions miss often (send misses and the expected place).

---

*Last updated: 2026-10-11*

## ➕ Homepage "Load more" — 2026-10-11

**Problem:** the homepage was capped at `take: 100`, so the 133 oldest of 233 videos were reachable only via sitemap, search engines and related links.

**Built:** the page now renders the first 50 cards (hero excluded) and a full-width "Load more stories" button; each click fetches the next 50 from a public `GET /api/feed?offset=N` and appends them. Language and category filters carry through.

- **Files:** `lib/feed.js` (cached `getFeedPage`, `getCategories`, `getHero`), `app/api/feed/route.js`, `app/StoryCard.jsx` (shared card), `app/LoadMore.jsx` (client button), `app/page.jsx`.
- **Cache safety:** cache keys are the function arguments, so every argument comes from a small validated set: offset must be an integer, a multiple of 50 and ≤ 2000 (otherwise 400 `invalid offset`); category is checked against existing slugs; language must be two letters. Cached with tag `"videos"`, so admin writes invalidate it. Response header `s-maxage=60, stale-while-revalidate=300`.
- **Ordering:** `addedAt desc, id desc` (stable tie-break) and the client de-duplicates by id, so a video added mid-session can't appear twice.
- **Errors:** a failed fetch shows "Could not load more stories — please try again." and the button stays usable.
- **Hero** still links straight to YouTube (unchanged).

**Testing:** local browser test 50 → 100 → 130 unique cards on desktop and mobile; API pages 50/50/30; bad offsets return 400. **Live (after deploy):** homepage shows 50 cards + button; clicking appended further cards; `/api/feed?offset=7` and `offset=50` confirmed by the owner in a browser.

**Follow-ups (optional):** infinite scroll instead of a button; hero is not de-duplicated when a filter is active (by design — filtered views show every match).

### Place backfill for existing videos — built, parked (2026-10-11)

New Admin → **Places** page. "Find places" scans videos with a blank Place (up to 500), asks YouTube for each one's recording location, title and description (~5 quota units total at 50 ids per call), and lists suggestions from the same `suggestPlace` logic used when adding a video. The admin edits or unticks rows and clicks Save; nothing is written during the scan.

- **Files:** `lib/youtube.js` (adds `suggestPlacesForVideos`), `app/admin/AdminNav.jsx` ("Places" link), `app/admin/place-suggestions/page.jsx`, `app/api/admin/suggest-places/route.js` (scan, read-only), `app/api/admin/suggest-places/apply/route.js` (save).
- **Safety:** save only fills videos whose Place is still empty (so a hand-typed place is never overwritten), trims, skips blanks, caps at 100 chars and 500 items, then `revalidateTag("videos")`. A YouTube error aborts the scan instead of looking like "no places found".
- **Caveat:** the first place mentioned in the title wins, so titles naming two places can suggest the wrong one; videos with no place in the text are left for manual entry. Not yet tested against the live database. No schema change.
- **Status:** not pushed. To resume, copy the zip's files into the repo and push.

## 🌐 SEO & Discoverability Review — 2026-10-11

A second look at how the site gets found, after video pages shipped. Checked live: `robots.txt`, `sitemap.xml`, one video page, the About page, and what a web search returns. **Not checked:** Google Search Console / Bing Webmaster data (indexed-page counts, queries, errors) — I have no access to it.

### Current state

- [x] **Crawling:** `robots.txt` allows `/`, blocks `/admin` and `/api/`, and links the sitemap.
- [x] **Sitemap:** 258 URLs — homepage, `/about`, `/suggest`, 21 `?category=` URLs, 234 video pages (with `lastmod`).
- [x] **Video pages:** unique title, description, canonical, OG/Twitter tags, H1, related stories, category links. JSON-LD `VideoObject` is in the code but could not be confirmed by the page reader (it strips scripts) — verify one page in Google's Rich Results Test.
- [x] **About page:** states editorial standards and a contact address (`contact@peoplelens.in`).
- Web search for `site:peoplelens.in` and for the site with "independent journalism India" returned nothing from the site. Inconclusive (the search tool does not support `site:`), but consistent with a very young site with almost no inbound links.

### Gaps, in priority order

- [ ] **Backlinks / off-site presence — the biggest lever, not a code task.** Tell the featured channels, PARI-style independent-journalism sites, media-watch accounts and newsletters; post in relevant communities; set up X/Instagram/YouTube profiles for PeopleLens and link them from the site; share new stories tagging the original channels.
- [ ] **Search Console checks (no code):** Pages report to see how many of the 258 URLs are indexed and why others are not; resubmit the sitemap; do the same in Bing Webmaster Tools.
  - **2026-11-19:** owner set up Search Console (a Google verification TXT record was already on peoplelens.in, DNS at GoDaddy) and requested indexing for a few new pages; Google answered "URL is not on Google", as expected for days-old pages. Still to do: confirm the sitemap shows "Success" (about 370 URLs: 3 static, 22 categories, 68 channels, ~281 videos), read the Pages report after a week or two, and optionally import into Bing Webmaster Tools.
  - **2026-11-19, Bing:** "Import from Google Search Console" found no sites (probably because the Google property is a Domain property); the site was added to Bing Webmaster Tools directly and the owner submitted `https://www.peoplelens.in/sitemap.xml` there. Check Bing's Sitemaps page for the discovered count in a few days. **Same day:** Bing crawled it already: status **Success, 385 URLs discovered**, even though the Bing site is listed as `peoplelens.in/` (no www) and the sitemap URLs use www, so no second www site is needed.
  - **2026-11-19, Google:** Search Console Sitemaps shows `/sitemap.xml` **Success, 385 discovered pages**, read the same day. "Discovered videos: 0" is expected: that column only counts video-sitemap entries, and ours is a plain sitemap; video pages are found from each page's `VideoObject` JSON-LD and show up later under Indexing → Videos. Still to do: the Pages report in a week or two.
- [x] **Video sitemap** — built 2026-11-20, see "Video Sitemap" at the end of this file. Was: add `<video:video>` entries (thumbnail, title, description, player URL) to the sitemap so Search Console counts video pages directly. Optional; the JSON-LD already describes each video.
- [x] **IndexNow** (built 2026-11-20, see "IndexNow" at the end of this file) — ping Bing (and Yandex) when a story is published or updated in Admin, so new stories show up in Bing within hours. Needs a key file in `public/` and one call from the admin write routes; no database change. Google does not use IndexNow.
- [ ] **Thin video pages.** A page with only title, byline, embed and related links (no curator note) is weak content. Fill "Why this matters" (2–3 sentences) starting with the newest and most topical videos.
- [ ] **Channel pages** (e.g. a page for "Sharad Sharma on Ground") and real `/category/[slug]` routes replacing `?category=`. People search by channel and topic; these pages also give internal links and richer sitemap entries. Recommended next code item.
- [x] **Larger social preview image** for video pages — done 2026-10-31 with `maxresdefault` where available (owner picked option A over a branded 1200×630 card; see "Share Image" at the end of this file). The branded card is a possible later step.
- [ ] **About page does not name who runs the site.** Add a person or organisation line — a trust signal for a news-adjacent site.
- [ ] **Hindi site chrome and Hindi About page** (already parked) — currently only titles are Hindi.
- [x] **Parked, relevant to discovery:** on-site search, footer, category label and absolute date on cards. All done 2026-10-28.

### Context carried over

- The name "PeopleLens" collides with Microsoft Research's project and peoplelens.ai (see Discoverability Review, 2026-08-25), so optimise for topics (India, ground reporting, beats, channels) rather than the brand name.

## 🔗 Hero Card Opened YouTube Directly — 2026-10-22

**Found by the owner while using the app.** The featured (hero) card on the homepage still linked straight to `youtube.com/watch?v=…` (new tab), while every other card opened `/video/<id>`. Cause: when video pages and Load more were built, the grid cards were switched to the video page but the hero was left unchanged and only noted as such — an oversight. Effect: the most prominent story skipped the curator's note, related stories and the on-site page.

**Fix:** `FeaturedCard` in `app/page.jsx` is now a `next/link` `Link` to `/video/<youtubeVideoId>` (same tab); the button label changed from "Watch on YouTube →" to "Read & watch →". No other change.

**Verified:** owner confirmed on the live portal that the hero now opens the video page.

## ▦ Blank Cells in the Last Row of the Homepage Grid — 2026-10-22

**Found by the owner (screenshot):** after the first page of stories the last row was half empty on desktop.

**Cause:** the page size was 50. The desktop grid has 4 columns and the featured card occupies a 2×2 block (4 cells), so 50 cards + hero = 54 cells = 13 full rows + 2 empty cells. Later pages of 50 would have left the same gap at the end.

**Fix:** `PAGE_SIZE` in `lib/feed.js` changed from 50 to **48** (a multiple of 4 and even, for the 2-column mobile grid). With the hero: 48 + 4 = 52 cells = 13 rows; without it (category views) and for every later page: 48 = 12 rows. The page, `LoadMore` and `/api/feed` all read the constant, so nothing else changed; offsets are now multiples of 48. (This supersedes the "50 first, +50 per click" wording in the Load more section above.) The final, partial batch of the catalogue can still end mid-row — unavoidable.

**Verified:** owner confirmed on the live portal that the last row now fills correctly.

## 🛡️ Next.js Security Re-check — 2026-10-22

Re-checked the advisories after the owner asked whether the upgrade is really important. A new **out-of-band release on 14 Oct 2026 (Next.js 16.4.1 / 15.5.28)** fixes three issues; 16.3.8 (the earlier target) does **not** include them, so the upgrade target is now **16.4.1**.

| Issue | Severity | Applies here? |
|---|---|---|
| RCE in `use cache` functions returning typed arrays (GHSA-673q-mjm6-r5xr) | Critical | **No** — needs Cache Components; `next.config.mjs` does not enable it (this app uses `unstable_cache`). |
| RCE via `sharp` processing untrusted SVGs (CVE-2026-96889) | Critical | **Very unlikely** — needs untrusted SVGs on glibc Linux; no `dangerouslyAllowSVG`; images are YouTube JPEGs; the share image is a static PNG (no `ImageResponse`). |
| DoS in App Router apps with a Server Action (GHSA-p3m5-59mp-jv5r) | High | **Believed no** — the admin uses API routes, not Server Actions (not confirmed by a full-codebase search). |

- No public exploitation of these three as of 15 Oct per the sources read. The sources do not state whether Vercel-hosted apps are affected, so the assessment rests on this app's own configuration.
- `next.config.mjs` top-level options are only `images` (with `remotePatterns` for i.ytimg.com, yt3.ggpht.com, yt3.googleusercontent.com) and `headers`.
- Recommendation: upgrade to 16.4.1 within a week or two after a local build test (it is a bigger jump than 16.3.8); not an emergency.
- Sources: Netlify changelog 2026-10-14; The Hacker News (Oct 2026); vercel/next.js security advisories.

## 🧰 Development Moved to Claude Code — 2026-10-27

Development now continues in Claude Code (desktop app, Code tab, Local environment) opened on `D:\Projects\ground-report`, replacing the earlier flow of zipped files copied by hand. A `CLAUDE.md` at the repo root carries the stack, architecture rules, working agreements and the parked list, so each session starts with that context.

**Setup findings**
- The first local `npm run build` failed while prerendering `/sitemap.xml`: `POSTGRES_PRISMA_URL` was not defined in the local `.env`. The code reads **`POSTGRES_PRISMA_URL`** (pooled connection, port 6543, `?pgbouncer=true`) and **`POSTGRES_URL_NON_POOLING`** (direct connection, port 5432), plus `YOUTUBE_API_KEY` and `ADMIN_PASSWORD` (`prisma/schema.prisma`, `lib/youtube.js`, `proxy.js`). These match the names Vercel's Supabase integration creates.
- **`.env.example` and the README still say `DATABASE_URL` — outdated.** Update them to the four names above (names only, no values).
- The pooled user must be `postgres.<project-ref>`; the live project is `ground-report` (Mumbai, `ap-south-1`; renamed **"PeopleLens"** in the Supabase dashboard on 2026-11-19, same ref `vhuzrnjcadpwlzpqufmv`). The paused Tokyo project "GroundReport" is a different, unused project.
- The next error was "authentication failed": the local password was not the live database password. The database password was **reset in Supabase**, the new connection strings were set in Vercel for `POSTGRES_PRISMA_URL` and `POSTGRES_URL_NON_POOLING`, the site was redeployed, and the same values were put in the local `.env`.
- Vercel hides "sensitive" variable values after saving, so they cannot be read back; copy connection strings from Supabase (Connect) instead.
- The database password and `ADMIN_PASSWORD` are separate values.

**Verified:** live homepage and a previously unopened video page load on the new credentials; admin works (owner-tested); the local `npm run build` now passes (23 pages, sitemap included).

**Follow-ups**
- [x] Fix `.env.example` and README variable names (done 2026-10-27).
- [x] (done 2026-10-27, all `_old` files removed) Remove or ignore the old backup files in the repo root (`ISSUES_old2.md`, `ISSUES_old3.md`, `next.config.mjs_old`, `package_old.json`) if they are committed.
- [x] Push `CLAUDE.md` (corrected variable names) to `main` (done).
- [ ] Keep the database password in a password manager.

## 🩺 Portal Health Check — 2026-10-27

Quick check of the live site after the credentials fix.

**Live site (www.peoplelens.in)**
- `/`, `/about`, `/suggest`, `/sitemap.xml`, `/robots.txt`, a video page: 200. `/api/feed?offset=0`: 200 with current data (newest video 2026-10-26).
- `/api/feed?offset=7` (not a multiple of `PAGE_SIZE`): 400. Unknown video id: 404. Both as intended.
- `/admin` → 307 to `/admin/login`; `/api/admin/stats` without the cookie: 401.
- `peoplelens.in/about?x=1` → 308 to `www`, query string kept.
- CSP, HSTS and `X-Frame-Options: DENY` present.

**Vercel (read from the dashboard by the owner):** Node.js Version is 24.x; Logs filtered to Errors over the last 24 hours were empty. The Vercel connector in Claude Code gets 403 on this project's deployments and logs, so these checks need the dashboard (or a re-authorised connector).

**Build:** local `npm run build` passes (23 pages).

**Open observation:** the first request to an uncached page took about 6 seconds (homepage, `/api/feed`, a video page) and about 0.2–0.5 s afterwards. Probably cache misses after invalidation or a cold function on Hobby; not investigated.
- [x] Look into the ~6 s cold-cache first load (investigated and partly fixed 2026-10-27, see "Homepage Speed" below).
- [x] Optionally add `"engines"` to `package.json` so the Node version is pinned in the repo (done 2027-01-02, see "Repo Housekeeping — 2027-01-02").

## ⚡ Homepage Speed — 2026-10-27

Investigated the ~6 s first load of uncached pages. Pushed as `b3d3b61`.

**Findings**
- Response header `X-Vercel-Id` showed `bom1::iad1`: edge in Mumbai, but the page function ran in Virginia (`iad1`, Vercel's default) while the Supabase database is in Mumbai (`ap-south-1`). Every cache-miss query and each new database connection crossed continents.
- The homepage is dynamic (it reads `searchParams` for `?category=`), so it runs a function on every visit and is served `Cache-Control: private, no-store`; the edge can never cache it.
- `getCategories()`, `getHero()` and `getFeedPage()` were awaited one after another.
- All 49 `<img>` tags loaded eagerly (none lazy); the hero uses `maxresdefault.jpg` with no priority hint.
- Four Google font families are pulled in via CSS `@import` (`app/globals.css`), a render-blocking chain.

**Shipped**
- `vercel.json` pins functions to `bom1` (Hobby allows one region).
- `app/page.jsx`: `getCategories()` and `getHero()` now run in parallel (`getHero` takes no arguments, so the cache key set stays bounded).
- `app/StoryCard.jsx`: `loading="lazy"` and `decoding="async"` on grid thumbnails; hero image gets `fetchPriority="high"`.

**Result (live):** `X-Vercel-Id` is now `bom1::bom1`. First request to the homepage 1.5 s (was about 6 s). Follow-up samples the same day: homepage after ~7 idle minutes 0.32 s, `/?category=x` 0.23 s, eight first-time video pages 0.17–0.24 s each (all `bom1::bom1`), so the 1.5 s looks like an outlier; an idle gap of an hour or more was not tested. Repeat requests still about 0.43 s to first byte, so the warm cost is the dynamic render, not the region. Local build passed (23 pages).

**Next steps**
- [ ] Make the homepage static by moving filtering to real `/category/[slug]` routes (already parked as roadmap Tier 1); it could then be served from the edge in roughly 50 ms. Biggest remaining win.
- [x] Self-host the fonts and drop `fonts.googleapis.com` from the CSP. Done 2026-10-30 (self-hosted `@font-face` files rather than `next/font`, see "Fonts and Hero Image" at the end of this file).
- [x] Consider a smaller hero image than `maxresdefault.jpg`. Done 2026-10-30 (optimized WebP through the Next.js image optimizer).
- [x] Take a few more cold-load samples (done 2026-10-27, see Result above). Optional: re-test after a much longer idle gap; Vercel runtime logs would help (the Claude Code connector gets 403 on this project).

## 🧹 Clean-up — outside the repo, parked (2026-10-28)

Repo clean-up is done (27 `_old` backups, two unused icons and `/api/videos` removed; env var names fixed in README and `.env.example`). These items sit outside the repo and are **parked by the owner for later review**:
- [x] Review the paused duplicate Supabase project "GroundReport" (Tokyo) and delete it if unused. **Deleted 2026-11-19.**
- [x] In the Vercel dashboard (Settings → Environment Variables), check for a leftover `DATABASE_URL`; the code reads only `POSTGRES_PRISMA_URL`, `POSTGRES_URL_NON_POOLING`, `YOUTUBE_API_KEY` and `ADMIN_PASSWORD`. The Claude Code connector cannot see this project, so this needs a manual check. **Done 2026-11-19:** the owner checked and no `DATABASE_URL` remains in Vercel (a project-wide search found nothing in the code reading it).
- [x] Optional: add a `.gitattributes` (done 2027-01-02, see "Repo Housekeeping — 2027-01-02") to silence Git's "LF will be replaced by CRLF" warnings on Windows.

## 🔎 On-site Search — 2026-10-28

Shipped as `c46a410`. Roadmap Tier 1 search item.

**What it is**
- A search row above the category pills on the homepage (owner picked mockup option B over a masthead box and a masthead icon), and a `/search?q=` results page that reuses `StoryCard`. Plain GET form: no client JavaScript, no CSP change.
- `lib/search.js`: Postgres full-text search with the `simple` config (no stemming; keeps whole Devanagari words intact, checked against the live database). Each word is a prefix match. Weights: title, then place and category names, then channel, then curator's note. Published videos only, top 24.
- No database change: the vectors are computed at query time over about 250 rows. Add a stored `tsvector` column and a GIN index if the library grows past roughly 10,000 videos.
- Not wrapped in `unstable_cache` on purpose (the key would be free text). Input is cleaned instead: 60 characters, 5 words, only letters, combining marks and digits, passed as one bound parameter. Queries are not stored or logged. The results page is `noindex, follow`.

**Checked live:** `सच` 8 stories, `bihar` 3, `bihar police` 2, `2026` 1, nonsense gives a clean "No stories", empty, `' OR 1=1 --`, and a 300-character query all return a normal page. Function runs in `bom1`; results in 0.2–0.9 s on the first calls.

**Known limits and follow-ups**
- [ ] Romanized Hindi ("bhrashtachar") does not match Devanagari titles; needs transliteration or an alias list.
- [ ] Spelling variants (chandrabindu vs anusvara, nukta) and typos do not match; `pg_trgm` (available, not installed) could add typo tolerance.
- [ ] No live suggestions while typing (would need an API route and client code).
- [ ] If search abuse ever shows up: edge-cache through a route handler with `s-maxage`, or fold it into the parked rate-limit consolidation.

## 🏷️ Card Labels, Dates and Footer — 2026-10-28

Shipped as `96ad784`. Roadmap Tier 1 item "category label + absolute date on cards, and the footer".

**Cards (owner first picked mockup option 2, a thumbnail chip, which shipped as `96ad784`, then switched to option 1 the same day: a red category label above the title)**
- A small red mono category label sits above the title (`.card-eyebrow`); the meta line now shows the channel and an absolute date (`26 Oct 2026`, fixed to India time so server and "Load more" renders agree). Applies to the homepage grid, "Load more" and search results. The featured card was left unchanged at first (it kept "3 days ago"); it was brought in line afterwards, see the last list below.
- Label rule: the video's category with the most videos overall (`lib/feed.js` orders the relation by category video count and takes 1; `lib/search.js` does the same in SQL). No database change. `getFeedPage` returns a flat `categoryName` instead of the relation.
- Observation: this rule gives "Corruption" on 19 of the first 48 cards and "Protest & Rights" on 15, so the labels are lopsided. Option if it bothers readers: use the video's least common category, at the cost of the label varying more.

**Footer (owner picked F3, centered)**
- `app/Footer.jsx` in the shared layout: About and Suggest a video links, "Every video belongs to its creator and plays from YouTube. PeopleLens only links to it and adds context.", and "© <year> PeopleLens". The page body is now a full-height flex column, so the footer sits at the bottom on short pages.
- It also appears on admin pages (shared layout); hide it there if it bothers.

**Checked live (for the chip version, before the switch):** chips and dates on the homepage, "Load more" (`/api/feed?offset=48`: 48 of 48 videos have a label), search results, footer on `/`, `/about`, `/suggest`, `/search` and a video page. `/admin` 307, `/api/admin/stats` 401, bad offset 400. Tested on a real phone by the owner on 2026-10-28 (footer, card labels and dates, featured card, search): all looked good.
- [x] Featured card now gets the category label above the title and the absolute date too (owner picked mockup H1, 2026-10-28). `getHero` in `lib/feed.js` fetches the same most-used category and returns a flat `categoryName`; `FeaturedCard` in `app/page.jsx` shows it with `formatDate`. Note: the featured video's label comes from the same rule as the grid, so it can look off for a hand-picked story (the current one reads "Protest & Rights" for an E20 fuel story).
- [ ] Decide whether the label rule (most-used category) should change.

## 🧭 Header: Strapline and Search Pill — 2026-10-28

Goal: give the stories more room at the top of the landing page (about 285 px of header before the first story row).

**Shipped (commits `6fbc3a2`, `400b14a`, `f4598d1`)**
- Strapline moved under the PEOPLELENS wordmark in the blue bar on public pages. First as "Community suggested | Picked by hand | Not by algorithm" (`6fbc3a2`). After the owner's feedback that it crowded the search pill, shortened to "Picked by hand · Not by algorithm" (`f4598d1`; "Community suggested" dropped). One line from 768 px up; on phones the two phrases stack on two lines (`.masthead-strap` spans). The old phone-only copy in the homepage body is gone.
- Search moved into the bar as a rounded light pill (owner liked it in mockup option M1): magnifier icon, placeholder, a "/" hint chip, and a working "/" keyboard shortcut (`MastheadBar.jsx`, a small client effect). Plain GET form to `/search`, so Enter works without JavaScript. At 1024 px and up the bar is a three-column grid (`1fr 400px 1fr`) so the pill sits at the true centre; below that (phones and tablets) the bar shows just a search icon that opens `/search`. The old full-width search row on the homepage is gone. "About" stays in the phone bar (checked at 375 and 360 px).
- Search (pill, "/" shortcut and phone icon) shows on the home page only, `/` and its `?category=` views (`pathname === "/"`). About, Suggest, video pages and `/search` have none; `/search` keeps its own box.
- An earlier version (search box with a Search button, About hidden on phones) was built and reverted before it was committed.

**Checked live (`f4598d1`):** pill and icon markup on `/` and `/?category=corruption` only, none on `/about`, `/suggest`, `/search` or a video page, the new strapline spans everywhere, the old copy gone, and the usual routes behave (admin pages have no search or strapline in the bar).

**Phone follow-ups (owner feedback after reviewing on a phone)**
- Tapping the phone search icon used to open a bare `/search` page, so the stories vanished. Now (`d6f3cc1`, mockup option S1) it opens a search box that drops down under the bar on the home page and pushes the stories down instead of replacing them. Close with the X, Esc, the icon again, or a page change; Enter goes to `/search?q=`. The icon still links to `/search` without JavaScript or on a modified click. 16 px input text so iOS does not zoom.
- The strapline was on two lines on phones. Now (`e21e230`, mockup option P3) it is one line (10 px) in its own row under the top row of the bar; the logo, search icon, About and "+ Suggest" stay together in the top row. Phone bar padding trimmed (`py-3 md:py-4`); the bar is about 81 px at 375 px, down from about 90 px. Considered and not chosen: About leaving the phone bar (P1), a menu icon (P2), Suggest as a red plus (P4).
- Checked live (`e21e230`): the strapline markup (desktop and phone row) is on every public page, and the production stylesheet has the row and drop-down styles. The layout and the drop-down were verified locally at 375 and 360 px, and the owner checked the earlier phone versions on a real phone. Not yet seen on a phone for `e21e230`.

**Category label (2026-10-28, `03877c9`)**
- The small "CATEGORY" caption above the pills was removed from view: the chips explain themselves ("All" highlighted, plain category names, "More (13)") and it cost about 18 px of height. It stays in the markup as a visually hidden `<h2 class="sr-only">Category</h2>` so screen readers keep the section heading. Checked live (the hidden heading is present, the visible one is gone) and tested on a phone by the owner: fine.

**Parked / open (owner reviewing)**
- [x] Shorten the date and headline line (mockup options D1 headline left plus short date right, D2 headline only, D3 date inline). **Decided 2026-10-30: D1.** The headline is on the left and the short date ("Fri, 30 Oct 2026", built from `Intl` parts because the en-IN format adds a comma after the month) on the right of one line (`app/page.jsx`); on a phone the date wraps under the headline, which saves little there. About 30 px saved on desktop. (The owner flipped between D1 and "leave as is" while this was being built; the last choice, D1, is what shipped.) The "Category" label above the pills was hidden separately (see "Category label").
- [ ] Modern header directions M1 (light bar), M2 (search-first blue band), M3 (ribbon plus underline tabs) were mocked up on a design canvas (https://claude.ai/artifact/4ReLzXj9QPE9SHfXqM1yM6, private). Only M1's search pill was taken so far; the rest is parked.
- [x] The `/search` results page showed its own large search box under the bar's pill on wide screens. No longer an issue: since the bar's pill and icon appear on the home page only (`f4598d1`), `/search` has just its own box, which is kept (it is prefilled with the query and is the only way to refine a search from the results page).
- [x] **Parked (owner, 2026-10-28), since done (`917c8e9`, checked live 2027-01-02: 8 topic chips and 4 latest stories on `/search` with no query, and after a search that finds nothing):** `/search` with no query shows only the box and a hint, so it looks empty (for example when opened from a typed address). Idea: fill that case with the category chips and the latest stories (mockup option S3 from the phone search options). Small; not started.

## ⬆️ Next.js 16.4.1 Upgrade — 2026-10-28

Parked item from the 2026-10-22 security re-check, done on request.

**Changes:** `next` pinned exactly to `16.4.1` (`npm install next@16.4.1 --save-exact`); `package-lock.json` updated (Next's own platform packages, two optional `sharp` wasm packages added, a nested `postcss` removed). React stays on 18 (16.4.1 still accepts `^18.2.0`). Nothing in the app code changed.

**Verified locally on 16.4.1 (before pushing):**
- `npm run build` passes, 24 pages.
- Smoke test against `next start`: `/`, `?category=` views (a bad category falls back to the full feed), `/about`, `/suggest`, `/search` (English and Hindi queries), a video page (an unknown id is 404), sitemap, robots, OG image, `/admin` 307, `/admin/login`, `/api/admin/stats` 401, `/api/feed` (offset 0 and 48; a bad offset is 400). Security headers (CSP, X-Frame-Options, nosniff) intact.
- Browser check: desktop home page renders; at phone width the search icon opens and closes the drop-down box (focus lands in the input), no horizontal overflow, no console errors, all images load.

**New warning:** the build now prints "React 18 support is deprecated in Next.js 16 and will be removed in Next.js 17. Please upgrade to React 19." Nothing breaks on 16.x.
- [x] Plan a React 19 upgrade before moving to Next.js 17 (done 2027-01-02, see "React 19 Upgrade — 2027-01-02") (check `react`, `react-dom` and anything depending on them; run a local build and the same smoke test).

**Left alone:** `npm audit` reports 4 findings (2 moderate, 2 high) in other packages (for example `source-map-js`); unrelated to this upgrade. `npm audit fix` can move minor versions (it did once before), so any fix should be reviewed first.
- [x] Review the `npm audit` findings and fix them deliberately (not with a blind `audit fix`). Done 2026-10-31, see "npm Audit Fix" at the end of this file.

## 📌 Admin Hint When Nothing Is Featured — 2026-10-28

Closes the old "No featured video — silent empty state" known issue.

- `app/page.jsx`: when no published video is marked featured, a dashed red note ("ADMIN ONLY · No featured story set. Go to Admin to pin one.") appears above the grid, **only for a signed-in admin** (the `admin_session` cookie equals `ADMIN_PASSWORD`, the same check as `proxy.js`) and **only on the unfiltered homepage** (category and language views never show a hero, so no hint there). Visitors see no change.
- Reading the cookie does not change caching: the page was already dynamic (it reads `searchParams`) and the data still comes from the `unstable_cache` queries.
- Tested locally with a temporary switch that forced "no featured": visitor sees no hint, a valid admin cookie sees it, a wrong cookie does not, the category view does not; desktop and phone screenshots looked right. The switch was removed before committing, and with the real data (a featured video exists) neither a visitor nor an admin sees the hint.
- Not testable live without un-featuring the current video (production data; not touched).

**Follow-up (2026-10-28, same day)**
- Owner confirmed the homepage hint live on `www.peoplelens.in`. Gotcha learned while testing: the admin login cookie is **per hostname**. Logging in at `ground-report-sable.vercel.app` does not log you in at `www.peoplelens.in`, so the hint (and every admin page) only works on the host where you signed in. If the hint seems missing, open `/admin` on that same host; if it redirects to the login page, sign in there.
- The same hint was added to the Admin page (`app/admin/page.jsx`, a client component): a dashed red note above the video list when no video is both featured and published, with a second wording when the featured video exists but is hidden ("Publish it, or set another video as featured"). A hidden featured video also leaves the homepage without a hero, which the first version of the check did not distinguish. Previewed by mockup; the Admin page is behind the login cookie, so it was verified by build only, not by browsing it locally.

## ♿ Design Critique: Suggest Form and Accessibility Fixes — 2026-10-29

From a design critique of the live site (home on desktop and phone, a video page, the Suggest form). Priorities 1 and 2 were done; the rest is listed below.

**Done**
- Suggest form (`app/suggest/page.jsx`): each visible label is now linked to its field (`htmlFor`/`id`), so screen readers get a name instead of only the placeholder; the "A channel / A specific video" buttons carry `aria-pressed`; the contact field gets `inputMode="email"` and `autoComplete="email"` (email keyboard on phones) but stays `type="text"` on purpose, since it has always accepted any contact (a phone number, a handle) and `type="email"` would reject those.
- Phones: `.input` is 16 px below 768 px (14 px made iPhones zoom the page when a field took focus). Desktop stays 14 px. Admin forms share `.input`, so they get 16 px on phones too.
- Header contrast: the strapline and the About link were partly transparent white (about 4.2:1 on the blue bar at 10 px, under 4.5:1); both are now full white.
- Keyboard focus: the site's red focus ring was almost invisible on the blue bar (about 1.2:1); inside `.masthead` the ring is now white.
- New "Skip to content" link (first Tab stop, visible only when focused) to `<main id="main">`.
- Phone tap targets: About (20 px tall), "+ Suggest" (28 px) and the search icon (36 px) now have invisible extended tap areas of at least 44 px (an `::after` box; the 12 px gap between them keeps the areas from overlapping). The header looks the same and is still 81 px tall.

**Verified locally:** build passes; on a phone-width view the fields are 16 px, labelled and the email keyboard hint is set; Tab shows the skip link first, then white rings on the search box and the Suggest button; tap areas measured 46×44 (About), 98×52 (Suggest), 46×60 (search icon); no horizontal overflow.

**Still open from the critique**
- [ ] Channel pages and category routes: the video page's "Channel →" leaves for YouTube while the card beside it says "N stories on PeopleLens".
- [x] Strip trailing hashtags from displayed titles, and absolute dates in "Related stories" like the grid: done 2026-10-30 (owner picked mockup option 2), see "Video Page Polish" at the end of this file.
- [ ] Video pages are thin without a "why this matters" note (content work for the owner; the curator note field already exists in Admin).
- [x] Raise the 10–11 px mono text: done 2026-10-29 for the card category label and the channel/date line (now 11 px; the strapline stays 10 px). See "Card Text Size and Language Tag" below.
- [x] Language cue on cards: done 2026-10-29 (owner picked mockup B: a small outlined "HI"/"EN" tag at the right of the category row).
- [ ] The parked Hindi site chrome (the interface text is still English only).

## 🏷️ Card Text Size and Language Tag — 2026-10-29

From the design critique, owner picked mockup B.

- Category label and the channel/date line on cards are now 11 px (were 10 px). The strapline stays 10 px.
- A small outlined language tag ("HI" or "EN", from the stored `language` field, which is `hi` for 206 videos, `en` for 47 and empty for 1) sits at the right of the category row on grid cards, search results and the featured card. A video with no language shows no tag. The tag has a hidden "Language: Hindi/English" label for screen readers and a hover title.
- Code: `CardLabel` (exported from `app/StoryCard.jsx`) is shared by the grid and the featured card; `language` is now selected in `getFeedPage` (`lib/feed.js`) and in the search SQL (`lib/search.js`); `getHero` already returned the whole row. Styles: `.card-label-row`, `.card-eyebrow`, `.card-lang` in `app/globals.css`.
- Phones: the two-column cards have only about 150 px for text, so below 768 px the label row uses tighter letter-spacing and gap; with that, none of the 7 category labels in the first 48 cards is truncated (a longer category name still would be, with the full name in the hover title).
- Checked locally on desktop and at 375 px (no overflow, 11 px label and date, the tag on every card). The featured card was not visible locally because no video is featured right now; it uses the same `CardLabel`.

## 🗂️ Channel and Category Pages: plan, parked (2026-10-30)

Owner reviewed the plan and mockups and **parked** it for now. Nothing is built. Resume from here.

**Scope**
- `/channel/<slug>` page: channel avatar and name, "N stories on PeopleLens", "Watch channel on YouTube", category chips to filter within the channel, story grid and "Load more".
- `/category/<slug>` page: H1 and story count, the same chips with the current one active, the grid and "Load more" (the existing feed filtered by category).
- Links: channel name on cards and the video page's "Channel →" go to `/channel/…` (the video page currently sends people to YouTube while saying "N stories on PeopleLens"); category labels, video tags and the home chips go to `/category/…`; old `/?category=<slug>` links get a permanent (308) redirect to `/category/<slug>`.
- SEO: per-page title, description and canonical; sitemap entries for every channel and category; the pages people search for (by channel and by topic).

**Rules it must follow**
- Use the cached queries tagged `"videos"` (admin routes already revalidate them). An unknown channel or category must throw inside the cached function so made-up URLs cannot create cache entries. Keep `/api/feed` offsets as multiples of `PAGE_SIZE` (max 2000); add a validated `channel` parameter for "Load more" on channel pages.

**Open decision: how a channel appears in the URL**
- Readable slug (`/channel/doublecheck-by-sanket-upadhyay`), better for search: needs one owner-run SQL step before the deploy (add a `slug` column to `Channel`, fill it for the 66 channels, add a unique index; fall back to the id when a name has no Latin letters). Recommended.
- YouTube channel id (`/channel/UC9x…`): no database change; ugly URLs; slugs can be added later with redirects.

**Later, separate step:** the homepage reads the admin cookie (for the "no featured story" hint), so it renders on every visit. Moving that hint into a small client-side piece would let the homepage be static (about 50 ms instead of about 0.4 s).

**Risks:** the slug SQL has to run before the code deploys, otherwise channel pages fail; test locally against real data and show screenshots before pushing.

## 🔤 Fonts and Hero Image — 2026-10-30

Finishes the homepage-speed work. Owner chose: do both, and trim the 500 weights.

**Fonts (self-hosted)**
- Before: `app/globals.css` started with an `@import` of Google Fonts, so every page waited for the CSS from `fonts.googleapis.com`, then the font files from `fonts.gstatic.com`: 46 `@font-face` rules and 31 files in the stylesheet; a Hindi reader downloaded 13 files, about 497 KB.
- Now: 8 font files (284 KB in total, all unicode ranges) live in `public/fonts/`, fetched once from Google Fonts (IBM Plex and Archivo Narrow are OFL-licensed), with the rules in `app/fonts.css` (imported first in `app/layout.jsx`) and the `@import` removed. I used plain `@font-face` instead of `next/font` on purpose: the CSS and inline styles all name the families literally ("IBM Plex Sans", "Archivo Narrow" ...), and `next/font` renames them to generated names.
- Weights kept: Archivo Narrow 700; IBM Plex Sans 400 and 600; IBM Plex Sans Devanagari 400 and 600; IBM Plex Mono 400. Dropped: Archivo Narrow 600, Plex Sans 500, Devanagari 500, Mono 500 (nothing used them, except `.btn` and one admin label, which went from 500 to 600; the admin hint's `<strong>` became a 600 span so it does not get a fake bold).
- The Latin files are variable fonts, so one file serves both Plex Sans weights. `unicode-range` makes the browser fetch only the files a page needs. The four files every page needs are preloaded (Plex Sans Latin, Archivo Narrow Latin, Plex Mono Latin, Devanagari 600, since most titles are Hindi). `Cache-Control: public, max-age=31536000, immutable` on `/fonts/*` in `next.config.mjs`: **a changed font must get a new file name.**
- CSP: removed `https://fonts.googleapis.com` from `style-src` and `https://fonts.gstatic.com` from `font-src`.
- Measured locally: the home page requests 4 font files, 151 KB in total, none from another host (about 497 KB before for the same Hindi page).
- To add a weight or family later: download the woff2 into `public/fonts/`, add an `@font-face` block to `app/fonts.css`, and preload it only if every page needs it.

**Hero image**
- The featured card used YouTube's 1280x720 JPEG (about 217 KB). `app/HeroImage.jsx` (client component) now serves it through the Next.js image optimizer (`next/image`, quality 75, `sizes="(min-width: 1024px) 560px, 100vw"`, eager, high priority): a WebP of about 24 KB on desktop and 31 KB at 375 px, measured locally. Measured sizes at other widths for the same image: 640 px 24 KB, 828 px 35 KB, 1080 px 53 KB, 1200 px 64 KB.
- Only the hero goes through the optimizer (one source image at a time), so the free plan's limit of 1,000 source images a month is not a concern; the 48 grid thumbnails are untouched. `images.minimumCacheTTL` is 30 days.
- Fallback: if a video has no `maxresdefault` thumbnail (the optimizer returns 404 for a missing one, checked with a made-up id), the component switches to `hqdefault` (4:3 with black bars, cropped away by `object-cover`). The fallback was reasoned out and the 404 confirmed, but not seen on screen.

## 🎬 Video Page Polish — 2026-10-30

From the design critique; owner picked mockup option 2.

- **Hashtags:** `displayTitle()` in the new `lib/title.js` strips a trailing run of hashtags ("... Explanation! #gyaneshkumar #eci" becomes "... Explanation!"); a title that is only hashtags stays as it is. It is used wherever a title is shown: `StoryCard` (grid, search, related), the featured card, the video page heading, its iframe `title`, the browser tab title and the Open Graph and Twitter titles. The stored title is untouched and the VideoObject JSON-LD keeps the original. Only 4 of 255 published titles end in hashtags (checked in the database), all of them trailing, none mid-title.
- **Related stories** on the video page now render the same `StoryCard` as the home grid: category label, HI/EN tag, absolute date ("29 Oct 2026") instead of "today" / "1 day ago". Their query uses the new shared `CARD_SELECT` and `toCardVideo` exported from `lib/feed.js` (also used by `getFeedPage`), so the grid, search and related cards read the same fields. The video page's own `timeAgo` and `formatDate` copies were removed; it uses the shared `formatDate` from `StoryCard`.
- Checked locally: heading and `<title>` and `og:title` have no hashtags, the JSON-LD still has the original; the related cards show label, language tag and absolute dates on desktop and at 375 px (two columns, no truncated labels, no overflow); the other routes still return 200.

## 🔐 Admin Security Polish — 2026-10-31

From the earlier review of the admin API (the items under "Security" in the known issues). Owner approved the plan; session length stays 30 days and the signing key is derived from `ADMIN_PASSWORD` (no new setting in Vercel).

- **Signed session cookie.** `lib/session.js` creates and verifies a token `"<expiry>.<HMAC-SHA256>"` with Web Crypto (works in `proxy.js`, route handlers and server components; `crypto.subtle.verify` compares in constant time). The key is `peoplelens-admin-session-v1:` plus `ADMIN_PASSWORD`, so changing the password signs every session out. The `admin_session` cookie no longer contains the password: used by `proxy.js` (now async), `/api/auth/login`, `/api/auth/logout` and the home page's "no featured story" hint. **After this deploy everyone is logged out once** (the old plain-password cookie is rejected) and must sign in again on each hostname.
- **Constant-time password check** at login (SHA-256 digests plus `timingSafeEqual`).
- **Safe JSON bodies.** `lib/http.js` has `readJson()` and `badBody()`; every route that reads a body (login, the admin categories, videos, nominations, YouTube lookups, and the public nominations route) answers `400 {"error":"Invalid request body"}` for malformed, empty or `null` JSON instead of a 500. Fields read from a body are checked to be strings where it mattered.
- **Missing ids.** The two DELETE routes already checked first (the older note was stale) and now also handle a delete race; the real gap was PATCH: updating a missing category, video or nomination threw a database error (500). All three now answer 404. **Found while doing this:** `PATCH /api/admin/videos/<missing id>` with `featured: true` un-featured every other video *before* failing, so it could silently clear the featured story; the video is now looked up first.
- `categoryIds` on a video PATCH must be a list of text ids (400 otherwise).

**Verified locally** (real requests to `next start`, with a token minted by the same code; nothing was written to the database, checked by counting rows before and after): no cookie 401; valid token 200 on `/api/admin/stats` and `/admin`; tampered, expired, garbage and old plain-password cookies all 401 (and `/admin` redirects 307); bad, empty and `null` bodies 400 on all eleven routes; missing ids 404 on PATCH and DELETE; unauthenticated PATCH 401. **Not exercised:** the real login (it writes a rate-limit row to the live database and counts against the owner's IP), so the login path was checked by reading the code; the owner confirms it live by signing in.

## 🧹 npm Audit Fix — 2026-10-31

Closes the "review the `npm audit` findings" item. `npm audit` now reports **0 vulnerabilities** (it reported 4: 2 high, 2 moderate).

**The four findings (all indirect packages, none reachable by a visitor)**
- `source-map-js` (high, event-loop DoS from a crafted source map): used by `postcss` (via `next` and `autoprefixer`); it only parses build output. The only one in the production dependency tree, because `next` depends on `postcss`; it does not run per request.
- `browserslist` (high, unbounded memory use / crash from a hostile `browserslist-stats.json`): from `autoprefixer`, build time only.
- `baseline-browser-mapping` (moderate, crash on invalid input): from `browserslist` and `next`, a build-time data lookup.
- `postcss-selector-parser` (moderate, slow parsing of a pathological selector): from `tailwindcss`, build time only.

**What was done**
- Checked first with `npm audit fix --dry-run`, then ran `npm audit fix` (not `--force`). It changed **8 packages**, all within the version ranges already allowed: `source-map-js` 1.2.1 to 1.2.2, `postcss-selector-parser` 6.1.4 to 6.1.5, `browserslist` 4.28.6 to 4.29.5, `baseline-browser-mapping` 2.10.43 to 2.11.34, `update-browserslist-db` 1.2.3 to 1.3.4, and three data packages (`node-releases`, `electron-to-chromium`, `caniuse-lite`).
- **Not moved:** `package.json` is unchanged; `next` stays exactly 16.4.1; React 18.3.1, Prisma 5.22.0, Tailwind 3.4.19, PostCSS 8.5.23 and Autoprefixer 10.5.4 are unchanged (the earlier problem, `audit fix` bumping Next's minor, did not happen; the dry run showed it would not).
- Verified locally: the build passes (only the known React 18 deprecation warning); the compiled stylesheet is **byte-identical to the live one** (19,589 bytes, 267 rules, 0 differences), so the Tailwind and PostCSS updates changed no output; the usual routes, the admin gate and the font files all respond as before.

## 🖼️ Share Image: Full-size Thumbnail — 2026-10-31

From the design critique; owner picked mockup option A (full-size YouTube thumbnail) over option B (a branded 1200×630 card made per video).

- **Problem:** a shared video link used YouTube's 480×360 `hqdefault`. Facebook needs 600 px or more for a large card, so it showed a small side thumbnail, and other platforms scaled the small image up.
- **Change (`app/video/[id]/page.jsx`):** `og:image`, the Twitter image and the VideoObject JSON-LD `thumbnailUrl` now use `maxresdefault` (1280×720) when YouTube has it, with the real width and height in the Open Graph tags; otherwise they keep `hqdefault` (480×360). Whether `maxresdefault` exists is checked once, with a `HEAD` request (3 s timeout) inside the cached video-page data (`getVideoPage`), and remembered with the page; a failed check counts as "no", so it only means the smaller image is used until the page cache is refreshed. 8 of the 255 published videos have no full-size thumbnail (YouTube answers 404 for them).
- **Checked locally:** a video with a full-size thumbnail gets the 1280×720 image in `og:image`, `twitter:image` and the JSON-LD; one without (`-pHBgBhScm4`) gets the 480×360 one; an unknown video still returns 404; other routes unchanged. Real previews on WhatsApp, Facebook and X were not tried (they cache link previews and need the live page); the owner can paste a video link there, or use each platform's link debugger, to see them.
- **Possible later step:** option B, a branded card with the headline, channel and a PeopleLens tag. It needs an image generator on the server, and Hindi titles need a Devanagari font file in a format it supports (it reads TTF/OTF, not woff2), so it is more work and a little compute per new video page.

## 📖 README Refresh — 2026-10-31

`README.md` was rewritten (it was last updated 27 Oct and still described the old "Ground report" app).

- **Corrected:** the project name (PeopleLens), the feature list, the seven tables, and the database steps. The old `npx prisma migrate dev` / `migrate deploy` steps were wrong because the repo has no `prisma/migrations` folder; a fresh database is now created with `npx prisma db push` (or the SQL that `prisma migrate diff ... --script` prints), followed by turning on RLS, and changes to a live database go through hand-written SQL in the Supabase editor before the code deploys.
- **Added:** Node 22+, the login cookie behaviour, a warning that local `.env` may point at the live database, the `bom1` region note, the seven admin pages, the quota notes for search and link check, and pointers to `CLAUDE.md` and `ISSUES.md`.
- `.env.example`: the direct-connection comment no longer says "migrations".
- **Not tested:** `prisma db push` was deliberately not run (the only `.env` points at the live database). `prisma validate` and the `migrate diff` SQL output (no database connection) were checked.

## 🔎 Site Review: Text Sizes, Tap Targets and a Real 404 — 2026-11-09

From the 9 Nov site review (must-fix items 2 and 3); owner picked 404 mockup option B.

**Text sizes and tap targets**
- Nothing public is below 12px any more: strapline 10 to 12px, card category label 11 to 12px, HI/EN tag 10 to 12px (line height 18px), card and page meta (`.story-meta`) 11 to 12px, filter chips 11 to 12px, "Featured" badge and "Read & watch" 10 to 12px, form labels, eyebrows, the search button and footer links 11 to 12px, footer note 12 to 13px, "N stories on PeopleLens" on video pages 10 to 12px, back links on About and Suggest 11 to 12px.
- Header links: 14px on desktop and tablet (were 12px; the "+ Suggest a video" button 11px); 13px on phones (were 11px) with 44px-high tap areas for the search icon, About and Suggest (About was about 36×20px). The header is about 10px taller.
- Left at 11px on purpose: the decorative "/" key hint in the search pill and the admin-only header labels.

**404 page (`app/not-found.jsx`, new)**
- Replaces Next.js's default "This page could not be found." Shows "404 · Page not found", "This story isn't here", a line saying the video may have been removed or the link mistyped, the search box, a "Browse all stories" button and the 4 latest stories as normal grid cards.
- Title "Page not found — PeopleLens", `noindex`. Unknown video ids keep their own title, "Story not found — PeopleLens".
- The latest stories come from the same cached `getHero` + `getFeedPage` call as the homepage (same arguments, so the same cache entry; no extra database work). A database error falls back to the page without the stories.

**Checked locally** (`npm run build` passes; `next start` against the live database, read-only): an unknown URL and an unknown video id both return 404 with the new page and 4 cards; phone header links measure 44px high; no sideways scrolling at 375, 768 or 1024px; header links do not wrap at 768 or 1024px.

**Still open from the review:** "Why this matters" notes (content), featured-card empty band, thumbnail loading placeholder, click-to-play video facade, grid date order, phone date wrapping, homepage headline, empty search page, dark mode, chip scroll hint.

## ✍️ Draft "Why this matters" Notes from YouTube Descriptions — 2026-11-10

From the 9 Nov review (must-fix 1): none of the 275 videos had a note. Owner approved the mockup. Drafts only; nothing is saved without the curator.

- **`lib/draftNote.js` (new):** plain-text cleaner, no AI, no network (like `lib/places.js`). Keeps the first lines of the YouTube description that read like a summary and drops links, hashtags, timestamps, "subscribe"/social/app/sponsor lines (English and Hindi), credit lines ("Produced by", "रिपोर्ट:"), lines under 25 characters and lines that mention the channel's own name (compared without spaces, so "TheRedMike" matches "The Red Mike"). Caps the draft at about 300 characters, ending on a sentence where it can.
- **Add video:** the lookup now also returns the description and a draft (no extra quota; it came with the same call). A new "Why this matters" box under Place is pre-filled and marked "Draft from YouTube description" until edited, with "Show full description" and "Clear". The note is saved only when you click Publish (`POST /api/admin/videos` now accepts `curatorNote`, trimmed, max 1000 characters). The page no longer sends the description or suggestions back to the server.
- **Published Videos:** an empty note box has a "Draft from description" button (`POST /api/admin/youtube/video-description`, admin-only, 1 quota unit per click; 400 for a bad id, 404 when YouTube no longer has the video). The draft fills the box with "Save note" / "Discard draft" and does **not** save when you click away; typed notes still save on leaving the box, as before.
- **Tested on 9 real descriptions:** 8 gave a usable summary. TheRedMike's description is only its channel blurb; the English blurb is now dropped, but its Hindi version ("रेड माइक …") still comes through, so that draft has to be discarded by hand.
- **Checked locally** (`npm run build` passes; `next start` against the live database with a 1-hour test session, nothing saved): Add video shows the draft, the chip and the full description; on Published Videos the button fills a draft, "Discard draft" empties it, and no write request was sent. Not exercised: clicking Publish or "Save note" (they write to the live database); the owner tries them on the live site.

## 📰 Curator's Note on the Featured Card — 2026-11-10

Owner picked mockup option A (plain text under the title, not a boxed "Why this matters").

- **`app/page.jsx` (`FeaturedCard`):** when the featured story has a `curatorNote`, it shows under the channel and date as a standfirst: 15px, `--ink-soft`, cut to 3 lines. No note, no line, so the card looks as before. `getHero` already returned every video field, so there is no new query and no cache change.
- Grid cards do not show notes (too tight in the 2-column phone grid, and most videos have none yet).
- **Checked locally** with a temporary test note (removed before commit; `npm run build` passes): 3 lines at 375, 1024, 1280 and 1440px, no sideways scrolling. On desktop the note makes the 2x2 featured block, and so the two rows beside it, about 18–21px taller; the "empty band" from the review was smaller than the note. Not checked live: no story has a saved note yet.

## 📅 Dates on Admin Published Videos — 2026-11-10

- Each row's grey line under the title now reads "Channel · Published 9 Nov 2026 · Added 10 Nov 2026" (`app/admin/page.jsx`, using `formatDate` from `app/StoryCard.jsx`, same format and India time zone as the public cards). Both dates, because the list is sorted by date added, not by YouTube's publish date. Either part is left out when the date is missing.
- No new query: `GET /api/admin/videos` already returned `publishedAt` and `addedAt`.
- `npm run build` passes. Not checked in a browser (the admin page needs a login); the owner checks it live.

## 🗓️ Card Placeholder and Shorter Dates — 2026-11-10

From the 9 Nov review (should-fix 5, 7 and 8). Owner chose to keep the grid ordered by date added (option B), so the order is unchanged.

- **Grey placeholder:** story card thumbnails have a `#eceae3` background, so the grid shows grey boxes, not blank white ones, while lazy images load (`app/StoryCard.jsx`).
- **Shorter dates on cards:** new `formatCardDate`: "9 Nov" for this year's dates, "24 Jan 2022" for older ones, India time. Used by story cards only (grid, Load more, search, related stories); the featured card, video page and admin keep the full `formatDate`. The date is in a `nowrap` span, so it never splits across lines; long channel names still wrap onto a second line (40 of 48 cards on a 375px phone), with the date kept whole. Known limit: pages are cached until the next admin change, so just after New Year a cached card may show last year's dates without the year until then.
- **Grid order:** unchanged (date added, newest first), by owner's choice; the cards keep showing the YouTube publish date.
- **Checked locally** (`npm run build`, `next start`, 375px): 48 cards, no date split across lines, grey placeholder applied, no sideways scrolling; related stories and search use the short dates; the video page keeps "9 Nov 2026".

## 🔍 Empty Search Page: Topics and Latest Stories — 2026-11-12

From the 9 Nov review (nice-to-have 10); owner picked mockup 2b.

- `/search` with no query now shows, under the hint line, "Or browse a topic" (the 8 biggest categories, linking to `/?category=<slug>`, same as the homepage's visible chips) and "Latest stories" (4 story cards). Searches with a query are unchanged.
- New `getLatestStories(count)` in `lib/feed.js`: same `getHero` + `getFeedPage` call as the homepage's first batch, so it reuses that cache entry; never throws. The 404 page (`app/not-found.jsx`) now uses it too instead of its own copy. Categories come from the cached `getCategories`. No extra database work.
- **Checked locally** (`npm run build`, `next start`, 375px): empty search shows 8 topic links and 4 cards, no sideways scrolling; `?q=delhi` still shows 24 results and no extra sections; the 404 page still shows 4 cards.
- **Homepage headline rewrite: dropped** by the owner on 12 Nov (keep "Stories that matter & issues that affect ordinary people!"). Not a pending item. The phone chip-row fade was built the same day (next section).

## 👉 Phone Category Chips: Right-edge Fade — 2026-11-12

From the 9 Nov review (nice-to-have 12, corrected: the chips only scroll sideways on phones; on tablet and desktop they wrap and nothing is hidden).

- `app/CategoryPills.jsx`: the chip row is wrapped in `.filter-strip-wrap`; it tracks the row's scroll position (on scroll, on resize, and when "More" expands the list) and adds `.at-end` once the row is scrolled to the end or doesn't overflow.
- `app/globals.css` (phones only, under 768px): a 48px fade from transparent to the page colour on the right edge, reaching the screen edge; `pointer-events: none` so chips under it stay tappable; it fades out at the end of the row.
- **Checked locally** (`npm run build`, `next start`): at 375px the fade shows at the right edge, disappears when the row is scrolled to the end and comes back at the start, no sideways page scroll; at 1280px there is no fade.

## 🔍 No-results Search Shows Topics Too — 2026-11-12

Owner reported the "empty search page" showed no topics or stories on PC. The page with no query did (checked live at 1280px); the gap was a search that **finds nothing** ("No stories for …"), which only had a "Browse all stories" button.

- `app/search/page.jsx`: a search with no results now also shows "Or browse a topic" (8 topics) and "Latest stories" (4 cards) under the "No stories for …" panel. Searches with results are unchanged.
- **Checked locally** (`npm run build`, `next start`, 1280px): no query, `xyzqq` and a Hindi word with no matches each show 8 topics and 4 cards; `delhi` still shows its 24 results and nothing extra; no sideways scrolling.

## 📍 Place Backfill Rebuilt (Admin → Places) — 2026-11-12

The 11 Oct version was never pushed and its `place-backfill.zip` could not be found, so it was rebuilt from the notes above. 221 of 281 published videos had no place.

- **`lib/youtube.js`:** new `suggestPlacesForVideos(ids)`: `videos.list` with `snippet,recordingDetails`, 50 ids per call (~5 quota units for the catalogue), same `suggestPlace` as Add video. A YouTube error throws, so a failed scan never looks like "no places".
- **`POST /api/admin/suggest-places`** (read-only): videos with an empty place (any status, newest first, up to 500); a video YouTube no longer returns falls back to its stored title.
- **`POST /api/admin/suggest-places/apply`:** saves `{ items: [{ id, place }] }`; each place is written only if that video's place is **still empty** (`updateMany` with that condition, so a hand-typed place is never overwritten); trims, skips blanks, caps at 100 characters and 500 items; `revalidateTag("videos")` when anything was saved. Bad body → 400.
- **`app/admin/place-suggestions/page.jsx` + "Places" in the admin menu** (the menu now wraps on narrow screens): "Find places", then one row per suggestion with a tick box, the editable place and a YouTube link; "Save N places" saves the ticked rows and removes them from the list.
- **`lib/places.js`:** "Jantar Mantar" / "जंतर मंतर" (and hyphenated forms) now suggest Delhi; 33 of the blank videos are Jantar Mantar protest videos.
- **Checked locally** (`npm run build`, `next start` against the live database with a 1-hour test session; Save not clicked): the scan returns suggestions for **144 of 221** (Delhi 79, Uttarakhand 13, Bihar 5, Jharkhand 5, Dehradun 4, …); the page lists 144 rows; both endpoints answer 401 without the cookie; apply answers 400 for a bad body and saves nothing for empty or blank items.
- **Review before saving:** some suggestions come from the description or the creator's recording location and can be off (e.g. "What are curtains hiding from the BRICS leaders" → Delhi; an Arctic video → "Svalbard and Jan Mayen", which is right). Untick or edit those first.
- **Run by the owner on the live site, 2026-11-12:** places saved; published videos with a place went from 60 to **204 of 281** (77 still without one, as expected). Spot-checked live video pages show the new places (Gurugram, Uttarakhand, Bengaluru, Delhi). Two kept as suggested worth a later look: the BRICS curtains video (Delhi) and the Arctic video ("Svalbard and Jan Mayen"). Older hand-typed places use a few styles ("Delhi, India", "Delhi,India", "India") that the backfill did not touch.

## 🗂️ Channel and Category Pages — 2026-11-19

Owner picked readable channel addresses (option A). Resumes the plan parked on 30 Oct.

- **Database (owner ran it in Supabase before the deploy):** `prisma/sql/2026-11-18-channel-slugs.sql` added `Channel.slug` (text, unique index `Channel_slug_key`) and filled it for all 68 channels; checked afterwards: 68 of 68 with a slug, all distinct. `prisma/schema.prisma` now has `slug String? @unique`. New channels get a slug when first added (`app/api/admin/videos/route.js`, `uniqueSlug` in the new `lib/slug.js`; "-2", "-3" on a clash); an existing channel without one gets it the next time a video from it is added.
- **`/category/<slug>`** (`app/category/[slug]/page.jsx`): topic name, story count, chips to the other topics, the grid and "Load more". The slug is checked against the cached category list, so an unknown one is a 404. Title, description and canonical per topic. The header search pill shows here too (it used to be the homepage's `?category=` view).
- **`/channel/<slug>`** (`app/channel/[slug]/page.jsx`): avatar, name, "N stories on PeopleLens", "Watch on YouTube →", chips for the channel's own topics (`?category=`, checked against that channel's topics; the canonical is the plain channel page), the grid and "Load more".
- **Data (`lib/feed.js`):** `getChannelPage(slug)` and `getChannelFeedPage(channelId, category, offset)`, both `unstable_cache` with the `"videos"` tag; an unknown or malformed slug throws inside the cached function, so it is never cached. `/api/feed` takes a validated `channel` parameter (unknown → 404); offsets still multiples of 48 up to 2000.
- **Links:** `/?category=<slug>` now redirects permanently (308) to `/category/<slug>` (`/?language=…&category=…` keeps the old behaviour); the home and category chips, the video page's category tags and breadcrumb, and the search page's topics all link to `/category/…`; the video page's "Channel →" opens the channel page (YouTube if a channel has no slug). Story cards stay one link each, so channel names on cards are not separate links.
- **Sitemap:** category URLs are now `/category/<slug>` (22), plus every channel page (68).
- **Checked locally** (`npm run build`, `next start` against the live database, read-only): category and channel pages render with real data at 375 and 1280px with no sideways scrolling; unknown or malformed slugs give 404; `?category=bogus` on a channel page falls back to all; `/?category=environment` → 308 to `/category/environment`; `/api/feed?channel=…` works and returns 404 for an unknown channel; the sitemap lists 68 channel and 22 category URLs and no `?category=` URLs. A first local run showed a stale story count from the old local data cache; after clearing `.next/cache/fetch-cache` the count matched the database (46 environment stories).
- **Not changed:** the Next.js build printed a security notice for `next` 16.2.0–16.4.4 (two moderate advisories about `'use cache'` with root params, GHSA-mfr8-8qww-v76h and GHSA-vc7v-qv4w-wrv8; `npm audit` suggests 16.4.6). This app uses `unstable_cache`, not `'use cache'`. Left for the owner to decide.
- **Live check, 2026-11-19:** category and channel pages, the 308 redirect, `/api/feed?channel=` and the sitemap all worked right after the deploy. Video pages kept linking "Channel →" to YouTube until the owner made one admin change: their cached data predated `Channel.slug`, and Vercel's data cache survives deploys. After that change, three video pages checked link to `/channel/<slug>`. Lesson for future schema additions: make one admin change after the deploy to refresh cached pages.

## 🛡️ Next.js 16.4.6 Security Patch — 2026-11-19

The build on 19 Nov stopped once with a Next.js "SecurityFatalError" notice (a re-run continued). `npm audit` reported two moderate advisories for `next` 16.2.0–16.4.4: GHSA-mfr8-8qww-v76h ("information disclosure across root params when a `'use cache'` function is called through `unstable_cache()`") and GHSA-vc7v-qv4w-wrv8 (cache leak in nested `'use cache'` functions).

- **Not reachable here:** the code has no `'use cache'`, `cacheLife`, `cacheTag` or `cacheComponents`; it only uses `unstable_cache`. Patched anyway so builds stop warning (and can't be stopped by the notice on Vercel).
- **Change:** owner approved; `npm install next@16.4.6 --save-exact` after a `--dry-run` (16.4.5 is the first fixed release). Only 3 packages changed: `next`, `@next/env`, `@next/swc-win32-x64-msvc` (16.4.1 → 16.4.6). React, Prisma, Tailwind unchanged. `npm audit`: 0 vulnerabilities. The notice's suggested `next upgrade --agent=security …` command was **not** run.
- **Checked locally** (`npm run build`, `next start`): the build passes with only the known React 18 deprecation warning; home (49 cards), `/category/environment` (46), `/channel/sharad-sharma-on-ground` (14), a video page, `/search` (empty and `delhi`), About, Suggest, 404, the `?category=` 308, the admin gate (`/admin` → login, `/api/admin/stats` 401), `/api/feed`, sitemap, robots, self-hosted fonts (year-long cache header) and the CSP header all behave as before; all four font families load. Browser console errors are only the Vercel Analytics / Speed Insights scripts, which exist only on Vercel.
- `CLAUDE.md` updated (version pin and the note about the build's upgrade notice).

## 🔒 Category Addresses Stay Fixed on Rename — 2026-11-19

Follow-up to the category pages: renaming a category used to re-make its slug, so `/category/<old-slug>` links (shared, bookmarked, in the sitemap and Google) would break.

- `app/api/admin/categories/[id]/route.js` (PATCH): a rename now changes **only the name**; the slug set at creation stays. The duplicate check is on the name only. Creating a category still makes its slug from the name, as before.
- `app/admin/categories/page.jsx`: each category shows its address as `/category/<slug>` (12px, was the bare slug at 10px), so it's clear what stays fixed.
- Channel slugs already work this way (set once; a channel renaming itself on YouTube doesn't change its PeopleLens address).
- **Checked locally** (`npm run build`, `next start` with a 1-hour test session; no rename was saved): 401 without the cookie, 400 for a bad body or empty name, 409 for a name another category already has, 404 for an unknown id. An actual rename was not run (it writes to the live database); the owner can confirm by renaming one and opening its old address.
- **Live check, 2026-11-19:** the owner renamed "Documentaries" to "Documentary"; the slug stayed `documentaries`, and `/category/documentaries` shows the new name (title and heading "Documentary", 15 stories). `/category/documentary` is a 404, as expected (the address didn't move).

## 🧹 One Spelling per Place — 2026-11-19

Owner asked to tidy place names (47 spellings in use, e.g. "Delhi", "Delhi, India", "delhi", "Delhi,India", "india, delhi").

- **Standard:** "City, State" or "State" with the usual capitalisation, as Add video and Admin → Places already suggest; "India" only when nothing more specific is given.
- **`lib/places.js`:** new `normalizePlace()`: splits on commas, tidies spacing, gives every known state, union territory and city its usual capitalisation, drops "India" when a more specific place is present, keeps anything unknown as typed. Now applied when a place is saved from Add video / Add channel (`POST /api/admin/videos`), the Published Videos place box (`PATCH /api/admin/videos/[id]`) and Admin → Places. (The Published Videos box keeps showing what was typed until the page is reloaded.)
- **Existing data:** `prisma/sql/2026-11-19-tidy-places.sql` (owner runs it in Supabase) changes 19 spellings on 44 videos, each by exact match, generated from the live data with `normalizePlace` plus one hand fix ("uttara pradesh, india" → "Uttar Pradesh"). After it runs, one small admin change refreshes cached pages.
- **Left as they are, for the owner to judge:** "Sikkim, Uttarakhand" (1 video; Sikkim is not in Uttarakhand), "Delhi, Bihar" and "Ladakh, Arunachal Pradesh" (two places on one video, after the SQL), "Svalbard and Jan Mayen" (Arctic video), and 13 videos with just "India".
- **Checked:** `npm run build` passes; `normalizePlace` tested on the real spellings (above) plus "  Gaya ,  bihar " → "Gaya, Bihar" and an empty place.
- **Owner ran the SQL, 2026-11-19:** 47 spellings → 33; every remaining spelling is in the standard form (Delhi 110, Uttarakhand 20, India 14, Uttar Pradesh 9, …). The judgment cases above are unchanged. Live pages pick up the new spellings after the next admin change.

## ⚡ Ready-made (Static) Homepage — 2026-11-19

Owner approved the mockup. Resumes the "Later, separate step" noted under "Channel and Category Pages: plan, parked".

- **Why it was dynamic:** `app/page.jsx` read the admin cookie (for the "no featured story" note), `searchParams` (old `?category=` / `?language=` links) and the server clock (the header date), so every visit was built on the server. Measured before the change from the owner's PC: home 0.18–0.36 s to first byte (`x-vercel-cache: MISS`, `no-store`) vs a ready-made page (About) 0.11–0.20 s. (The earlier "about 50 ms instead of about 0.4 s" estimate was too optimistic.)
- **Now:** the homepage reads none of those on the server; the build marks it `○ /` (static) and Vercel serves a saved copy, rebuilt when the `"videos"` tag is revalidated (any admin change), like the data already was.
  - `app/TodayDate.jsx`: the header date, filled in by the browser (India time), empty for a split second.
  - `app/AdminHint.jsx`: the admin-only note, shown when no story is featured and the readable `pl_admin=1` marker cookie is present (`lib/adminMarker.js`). Login sets it next to the signed session (same 30 days); logout clears it. It proves nothing (admin pages and routes still check the signed session); visitors make no extra request. **The owner needs to log in again once** for the marker to exist.
  - `proxy.js`: old `/?category=<slug>` links → 308 to `/category/<slug>` (a malformed value → `/`); the matcher only sends `/` there when `?category=` is present, so ordinary homepage visits don't run it. Old `?language=hi` links now show all stories (no UI for it since October).
- **Checked locally** (`npm run build`, `next start`): route table shows `○ /`; `/` served with `x-nextjs-cache: HIT`, 49 cards, date "Thu, 19 Nov 2026", no hydration errors; "Load more" adds the next 48; `/?category=environment` → 308 `/category/environment`; `/?language=hi&category=corruption` → 308 `/category/corruption`; `/?language=hi` → the normal homepage; admin gate unchanged (307 / 401). The admin note itself could not be shown locally (a story is featured).
- **To check live after deploy:** first-byte time on `/` with `x-vercel-cache: HIT`, and that an admin change (e.g. featuring a different story) shows on the homepage — that is the rebuild-on-change behaviour this relies on.
- **Live check, 2026-11-19:** after the deploy the owner logged in and featured a different story (Kcmp4bXEgR4, "India's Energy Capital is Poisoning its Own People"); the live homepage showed it as the featured card straight away, served as `x-vercel-cache: HIT`, so admin changes do rebuild the saved page. Home first byte from the owner's PC: 0.15–0.19 s over five requests (was 0.18–0.36 s, all MISS), about the same as the About page.

## 🏷️ Supabase Renames — 2026-11-19

The owner renamed the Supabase organization ("iTech" → "ItechNova") and the project ("ground-report" → **"PeopleLens"**). Display names only: the project ref `vhuzrnjcadpwlzpqufmv` (Mumbai, `ap-south-1`) and the organization id are unchanged, so the connection strings in Vercel and `.env`, the Vercel–Supabase integration and the Supabase connector all keep working; checked afterwards that the project is healthy and the live site responds. The GitHub repo and local folder keep the name `ground-report`.

## 📣 IndexNow — 2026-11-20

Owner approved. Tells Bing (and other IndexNow engines such as Yandex) about changed pages right away, so new and edited stories can show in Bing within hours. Google does not use IndexNow; it keeps reading the sitemap.

- **Key file:** `public/6af50d47cd21e00a49a5a1318b1278fc.txt` (contains the key; served as text/plain). The key is public by design; `lib/indexnow.js` holds the same value, so renaming one means renaming the other.
- **`lib/indexnow.js`:** `pingIndexNow(paths)` POSTs to `api.indexnow.org` with host `www.peoplelens.in`, the key, the key location and the full URLs (deduplicated, blanks dropped, max 10,000). **Only when `VERCEL_ENV === "production"`**, so local runs and preview deploys never ping. 5 s timeout; errors are swallowed (a failed ping just means the next crawl finds it).
- **Pings run after the response** (`after()` from `next/server`), so admin saves are not slowed:
  - Add video / Add channel (`POST /api/admin/videos`): the homepage, the channel page and each new published video page.
  - Any edit on Published Videos (`PATCH /api/admin/videos/[id]`): that video page; plus the homepage and channel page when it is hidden, published or featured. (Typed fields save on leaving the box, so one video can be announced a few times while editing; harmless.)
  - Delete (`DELETE`): the video page (now gone) and the homepage.
  - Admin → Places save: the published video pages whose place was filled.
- **Checked locally** (`npm run build`, `next start`): the key file is served (200, `text/plain`, the key); the homepage is still static (`○ /`); the admin routes still need the session (401). The helper was tested with a fake network: no call without `VERCEL_ENV=production`; with it, the request body has the right host, key, key location and full URLs; a network error is swallowed. No real ping was sent.
- **To check live:** after the next story is added or edited, Bing Webmaster Tools → **IndexNow** should list the submitted URLs (it can take a little while to appear).
- **Live check, 2026-11-20:** key file live (200, text/plain, the key; the bare domain 308s to it). After the owner's first edit, Bing's IndexNow page listed nothing yet. A manual test ping for `/` got **200** from both `www.bing.com/indexnow` and `api.indexnow.org`, so pings are accepted. Likely the report lags, or it files www pings under a `www.peoplelens.in` site (Bing has the site as `peoplelens.in/`). Owner to look again on 2026-11-21; if still empty, add `https://www.peoplelens.in` as a second site in Bing.

## 📘 CLAUDE.md Review — 2026-11-20

Owner asked for an accuracy review after the last few weeks' changes. `CLAUDE.md` was checked line by line against the code and rewritten: stale items fixed (Supabase project name, the parked list still listing finished work, cache-key rules, the `ISSUES.md` size), and the recent rules added (static homepage, channel/category slugs, place normalisation, IndexNow, `prisma/sql/` for one-off SQL, refreshing cached pages after a schema change, local testing against the live database, dependency upgrade rules, a short site map). The unscheduled ideas list moved here, under "Still open" → "Ideas, not scheduled".

## 🧪 Home Page Test — 2026-11-20

Owner asked for a thorough test of the live homepage for defects.

**Passed (live, www.peoplelens.in):** page, title, description and share tags; browser-filled date; admin note hidden for visitors; header search on desktop (the "/" shortcut focuses it, "delhi" → 24 results) and the phone search drop-down ("corruption" → 24); all 23 category chips (including "More (14)") return 200; the featured card with its curator note; "Load more" to the end: **292 stories = 292 published in the database**, no duplicates, no errors, the button disappears at the end; all 292 story links return 200 and all 292 thumbnails load; layouts at 375 / 768 / 1024 / 1440 px with no sideways scrolling (2 columns on phones and tablets, 4 on desktop, header items don't overlap); `/?category=…` → 308, a malformed category → 308 to `/`, `/?language=hi` → the homepage, bare domain and http → 308 to https www; skip link to `<main>`, images all have alt text, the phone search icon has a label.

**Defects found and fixed (not yet deployed):**
1. **Header search box missing from the rebuilt homepage → React hydration error #418.** When Vercel rebuilds the static homepage after an admin change, `usePathname()` on the server returns `/index` (the live page's RSC payload had `"c":["","index"]`), so `MastheadBar` didn't recognise the homepage and left out the search pill and icon; the browser then added them, React logged error #418 and re-rendered the page. Locally built pages (built at `/`) didn't show it. Fix: `app/MastheadBar.jsx` treats `/index` as the homepage too.
2. **No canonical tag on the homepage** (category, channel and video pages had one). Fix: `app/page.jsx` exports `metadata.alternates.canonical = "/"` (title and description still come from the layout; the page stays static).

**Checked locally** (`npm run build`, `next start`): route table still `○ /`; the built homepage HTML now has the search box and `<link rel="canonical" href="https://www.peoplelens.in">`; no React errors in the browser console. **To check live after deploy:** make one admin change, then load the homepage and confirm the console has no error #418 and the page source has the search box.
- **Live check, 2026-11-20 (after deploy `dffdd46` and an owner admin change):** the homepage HTML now has the search box and `<link rel="canonical" href="https://www.peoplelens.in">`; a fresh browser tab shows **no console errors** (no React #418). This time the page's RSC payload showed the path as `""` rather than `"index"`, so it isn't certain the `/index` rebuild case was exercised; if error #418 ever returns on the homepage, check that payload again.

## 🧪 Other Public Pages Test — 2026-11-20

Owner asked for the same thorough test on the other public pages (live site).

**Passed:**
- All **385 sitemap URLs** return 200 (home, About, Suggest, 22 categories, 68 channels, 292 videos), all on `www`.
- **All 292 video pages:** title, canonical, description, share image (284 use the full-size thumbnail), valid `VideoObject` JSON-LD (name, thumbnail, upload date, embed URL), one H1, the youtube-nocookie player, "Channel →" to `/channel/…`, a "Watch on YouTube" link and related stories (never the video itself). 33 show a "Why this matters" note. No console errors on a sample page.
- **All 22 category pages:** story count shown, the grid plus "Load more" totals and the database all agree (e.g. Protest & Rights 137, loaded to the end on a phone with no duplicates); canonical correct; the active chip highlighted.
- **All 68 channel pages:** counts match the database; canonical; "Watch on YouTube" link; 141 channel topic-filter links checked, each returns a sensible subset.
- **Search:** English, Hindi, mixed, channel names, places, topics, a 200-character query, emoji, `%`, `<script>` and `' OR 1=1 --` all return 200; nothing is echoed unescaped; results pages are `noindex`.
- **Suggest:** the channel/video toggle changes the field label; an empty submit is blocked by the browser.
- **About:** links work. Phone width (375 px): no sideways scrolling on channel, category, search or About.

**Defects / gaps found (not fixed yet; owner to decide):**
1. **Suggest form gets stuck on a network failure.** If the request fails (offline, flaky mobile data), `handleSubmit` in `app/suggest/page.jsx` has no `try/catch`: the button stays disabled on "Sending…" with no message until the page is reloaded (tested with a stubbed network failure; nothing was sent).
2. **Suggest form hides the server's reason.** Every failure shows "Something went wrong — try again", including the rate limit ("Too many suggestions from this connection. Please try again later."), where trying again won't help.
3. **Suggest fields have no length limits in the browser** while the server silently cuts the link at 500, the reason at 1,000 and the contact at 200 characters.
4. **"Copy link" on video pages gives no feedback when copying is blocked** (some in-app browsers): the button just does nothing.
5. **No canonical tag** on About, Suggest and Search (minor; Search is `noindex` anyway).
6. Content, not code: 4 published videos have no category (e.g. QKtjnDpYPAQ, heIjMRebuxo, ADHXQn6WoHE), so their pages have no topic links.
7. By design: search needs every word to match, so long natural queries ("delhi pollution aqi monitors stop recording") can return nothing even when a closely matching story exists. A "search v2" idea, not a defect.

### Suggest form fixes (defects 1–3 above) — 2026-11-20

Owner approved fixing 1–3. All in `app/suggest/page.jsx`:
- **Network failure:** the request is wrapped in `try/catch`; on no response the form shows "Couldn't reach PeopleLens. Check your connection and try again." and the button is usable again (it used to stay on "Sending…").
- **Server's reason shown:** on an error response the form shows the server's `error` text (e.g. the rate-limit message) and falls back to "Something went wrong — try again." when there is none (or the reply isn't JSON). The message has `role="alert"`, so screen readers announce it.
- **Length limits in the browser:** `maxLength` 500 (link), 1,000 (reason) and 200 (contact), the same as `app/api/nominations/route.js`, so nothing is cut off unseen.
- **Checked locally** (`npm run build`, `next start`, fake server answers only; nothing reached the database): network failure → the new message and an enabled button; 429 → the rate-limit text; a non-JSON 502 → the generic message; 200 → "Suggestion received."; the three fields report maxLength 500 / 1000 / 200.
- Defects 4 (Copy link feedback) and 5 (canonical on About/Suggest/Search) are still open; 6 is content; 7 is a search idea.
- **Live check, 2026-11-20 (deploy `08b75ef`, fake server answers in the browser, nothing submitted):** network failure → "Couldn't reach PeopleLens…" with the button enabled; 429 → the rate-limit text; field limits 500 / 1000 / 200.

### Copy link → Share on phones, and canonical tags (defects 4–5 above) — 2026-11-20

Owner picked mockup option B for the button and approved the canonical tags.
- **`app/video/[id]/CopyLinkButton.jsx`:** on phones (coarse pointer + Web Share API) the button reads **"Share ↗"** and opens the phone's share sheet with the story title and link; on computers it stays **"Copy link"** ("Link copied" for 1.8 s). If copying fails, or sharing fails for any reason other than the reader closing the sheet, a note ("Couldn't copy automatically. Press and hold the link below to copy it.", `role="alert"`) and a read-only box with the page address appear, already selected. The server renders "Copy link"; a phone switches to "Share ↗" right after load.
- **Canonical tags:** About → `/about`, Suggest → `/suggest` (in `app/suggest/layout.jsx`, since the page is a client component), Search → `/search` for every `?q=` variant.
- **Checked locally** (`npm run build`, `next start`): the built About and Suggest pages carry their canonical links. Desktop: "Copy link" → "Link copied" → back; blocked clipboard → note plus selected address box. Phone width with a stubbed share API: the label is "Share ↗", the share call gets the title without " — PeopleLens" and the page URL, closing the sheet shows nothing, a share error falls back to the note and box; no sideways scrolling, no React errors. (The browser pane has no real share API, so without the stub it correctly shows "Copy link".) Real share sheets on an actual phone are for the owner to try.
- **Live check, 2026-11-20 (deploy `91c4f85`):** canonical tags live on `/about`, `/suggest` and `/search` (including `?q=` variants → `/search`). On desktop the video page button reads "Copy link"; with the clipboard blocked the note and the selected address box appear; no console errors. The owner tried "Share ↗" on a phone: the share sheet opened with the story link.

## 🎞️ Video Sitemap — 2026-11-20

Owner approved after the explanation (modest gain: each video page already has `VideoObject` JSON-LD; this mainly makes Search Console count and report the video pages).

- `app/sitemap.js`: every published video's entry now has a `<video:video>` block (Google's video sitemap extension): title (via `displayTitle`, trailing hashtags hidden), thumbnail (`hqdefault`, which always exists), description (the "Why this matters" note, else the title; max 2,048 characters), player (the youtube-nocookie embed), publication date, and uploader (the channel name, linked to its `/channel/` page).
- **Next.js writes these fields into the XML without escaping**, so the code escapes `& < > " '` itself; and it prints the uploader's `info` attribute even when it is missing (`<video:uploaderundefined>`), so the uploader is only added with its channel link.
- **Checked locally** (`npm run build`): the sitemap has the `xmlns:video` namespace, 385 URLs and 292 video blocks (all with a publication date and uploader), no unescaped `&`, no "undefined", no description over 2,048 characters, and Python's strict XML parser reads it without error. No visible change on the site; the sitemap still refreshes hourly.
- **To check after deploy:** the live sitemap, then Search Console → Sitemaps ("Discovered videos" should move from 0 towards 292 over the following days) and Indexing → Videos.
- **Live check, 2026-11-20 (deploy `a6288eb`):** `https://www.peoplelens.in/sitemap.xml` returns 200 `application/xml` with the `xmlns:video` namespace, 385 URLs and 292 video blocks, no "undefined", and parses as well-formed XML. Search Console's video count should follow over the coming days.

## 📝 Copied-note Hint and Notes Check — 2026-11-20

Background: a check of the 33 saved "Why this matters" notes against their YouTube descriptions found 31 copied word for word, 1 mostly copied, 1 equal to the title and none in the owner's own words. Copied text adds nothing original for search engines. Owner picked both mockup options.

- **`lib/noteCheck.js` (new):** `classifyNote(note, { description, title })` → `own`, `copied` (90%+ of the note's 4-word phrases also in the YouTube description or title), `title` (just the title), `promo` (keeps a channel ad/link line, via `hasChannelPromo()` from `lib/draftNote.js`) or `empty`. Plain text, any script, no AI, no network.
- **`lib/draftNote.js`:** the promotion patterns also catch "न्यूज़ अलर्ट", "लाइव टीवी", "news alerts", "live TV", "our app"/"the app" (so drafts drop BBC's app line too); new `hasChannelPromo()`.
- **A — hint while editing** (`app/admin/NoteHint.jsx`, under the note box on Add video and on Published Videos): yellow when the note is copied, the title or has a channel ad, with a one-line suggestion; green "Your own words added." once it isn't. Only shown when the YouTube description is known (Add video, or after "Draft from description" on Published Videos). Advice only; saving is never blocked.
- **B — Admin → Notes** (`app/admin/notes/page.jsx`, new "Notes" menu item; `POST /api/admin/check-notes`, read-only, ~1 quota unit per 50 notes via the new `getVideoSnippets()` in `lib/youtube.js`): "Check notes" labels every saved note **Has channel ad / Same as title / Copied / Own words**, problems first, with the note text and an **Edit note** link to `/admin#v-<id>`; Published Videos rows now have that id and the page scrolls to it once the list loads. A YouTube error is reported, never shown as "all own words".
- **Checked locally** (`npm run build`, `next start`, 1-hour test session; nothing saved): the check endpoint answers 401 without the cookie; with it, **33 notes: Copied 30, Same as title 1 (drG3Lk9Wu28), Has channel ad 1 (kyVacbXUA5I, BBC's app line), Own words 1 (ADHXQn6WoHE, 76% overlap)**; the Notes page shows the same; "Edit note" scrolls Published Videos to that video. On Published Videos, "Draft from description" shows the yellow hint, adding a sentence turns it green, "Discard draft" clears it, and no save request was sent. Add video shows the yellow hint on the looked-up draft.
- **Live check, 2026-11-20 (deploy `60f9860`):** the owner ran Admin → Notes → "Check notes" on the live site; it listed the 33 notes with the channel-ad and same-as-title ones at the top, as locally.
- **Owner edit, 2026-11-20:** the BBC Hindi note (kyVacbXUA5I) no longer has the app line ("BBC News हिन्दी को चुनें…"); the rest is still the channel's own text, so the check now labels it **Copied** rather than Own words. The Himalaya note (drG3Lk9Wu28) is still the title.

## 🗃️ Published Videos: Search, Filters, Sort and Bulk Edit — 2026-11-20

Owner approved the mockup ("Build as shown"); only sort/filter and bulk edit (not email alerts or notes export).

- **Search, filters, sort** (`app/admin/VideoFilters.jsx`, in the browser on the already-loaded list, so instant and free): search across title, channel and place; Status (All / Published / Hidden); Topic; Language (All / Hindi / English / Not set); "Missing" shortcuts **No note, No place, No topic, Featured** (combinable); sort by newest/oldest added (default; the featured story stays on top), newest/oldest on YouTube, title A–Z, channel A–Z (titles compared without a leading space or quote mark); "Showing N of M" and "Clear filters".
- **Bulk edit**: a tick box on every row and "Select all N shown"; with anything ticked a sticky dark bar (`app/admin/BulkBar.jsx`) offers **+ Add topic, − Remove topic, Language, Set place, Hide, Publish** and "Clear selection". Hiding asks for confirmation. After an action the list reloads and every row remounts so its boxes show the new values; a green "Updated N videos." or a red "Could not save: …" appears. **No bulk delete** (deliberate) and no bulk notes.
- **`POST /api/admin/videos/bulk`** (new): `{ ids (max 500), action, categoryId | value }`; `addCategory` (skips duplicates) / `removeCategory` (404 for an unknown category), `language` (`hi`, `en` or empty), `place` (through `normalizePlace`, empty clears), `status` (`published` / `hidden`). Unknown ids are ignored. Clears the `"videos"` cache and pings IndexNow (homepage + the videos) when anything changed.
- **Checked locally** (`npm run build`, `next start`, 1-hour test session; nothing written): the endpoint answers 401 without the cookie and 400/404 for a bad body, no ids, an unknown action, a bad language/status/place and an unknown category; every action with made-up ids returns `{"updated":0}`. In the browser the counts match the database (293 videos; No note 259, Hindi 239, language not set 1, No topic 0, Featured 1, Hidden 0; "jantar" finds 31); sorts work (oldest on YouTube: a BBC News video from 6 Jun 2019; the featured story first by default); "Select all 31 shown" shows the bar; a bulk language change (stubbed reply) sent `{action:"language", value:"", ids:31}` and showed "Updated 31 videos."; a stubbed 404 showed "Could not save: Category not found"; "Clear selection" hides the bar. Real bulk saves are for the owner to try on the live site.
- **Fix (same day): result message out of view.** The owner added and removed topics live and they worked, but "Updated 2 topic links." never showed: it was printed above the list, off-screen once scrolled down. It now sits inside the sticky bar itself (green, or red for "Could not save"), and "Clear selection" clears it. Checked locally with a stubbed reply: scrolled 6,000px down, the message shows 90px from the top of the screen. **Live: the owner confirmed it works (2026-11-20).**

## 🧭 Admin Redesign, Option A: Grouped Menu, One-Line Filters, Folded Rows — 2026-11-20

The owner found the new filters messy (each dropdown on its own full-width line) and asked for a design review of the whole admin. The review found the cause (the shared `.input` style sets `width: 100%`, which beat the dropdowns' auto width) and the bigger problem: every video on Published Videos was an always-open edit form (~300px each, ~90,000px for the list). Two mockups were shown; the owner picked **Option A** (keep the top menu, fix the filter bar, fold each video into one row).

- **Menu** (`app/admin/AdminNav.jsx`): nine links grouped into six: Published, Suggested (red count of pending suggestions), Add (sub-tabs "One video" / "From a channel"), Topics, Tools (sub-tabs "Notes check" / "Places" / "Link check"), Stats. The current group is underlined; sub-tabs show while inside Add or Tools. No pages or addresses changed.
- **Filter bar** (`app/admin/VideoFilters.jsx`): search, status, topic, language and sort on one line (own `.filter-control` style, not `.input`); shortcut chips show counts ("No note · 258", "No place · 77", "No topic · 0", "Featured · 1") and an × when on; "N of M" only while filtering.
- **Folded rows** (`app/admin/page.jsx`): one ~58px line per video (thumbnail, title, channel · place · language · topics, badges Featured / Hidden / Note or No note). Click to open the editor in place: Place, **Language as a Hindi / English / Not set dropdown** (was free text), topics, the note, then Hide, Set as featured, View page, and Remove set apart on the right. Saved values now update the folded row and the filter counts straight away. "Featured" is shown once (was twice). The unused **beat-tags box is no longer shown** (the data and API stay; beat tags is still only an idea). Links from Admin → Notes (`/admin#v-<id>`) open that video's row. One "+ Add" button replaces "+ Video" / "+ Channel".
- **Small fixes:** Link check's description is no longer all-caps monospace; Stats shows Hindi / English instead of hi / en.
- **Checked locally** (`npm run build`, `next start`, 1-hour test session, all saving blocked in the test page): filters sit on one line at 1280px; 292 rows at 58px each; the Suggested badge shows 1; "No place" filters to 77 of 292; Tools and Add sub-tabs mark the right page; `/admin#v-…` opens that row; Stats shows Hindi 239 / English 53; at phone width (375px) nothing scrolls sideways. Saving from the new editor is for the owner to try on the live site. **Live (2026-11-20):** `bfb7a76` deployed; public pages answer 200, `/admin` still sends visitors to login, and the live stylesheet has the new admin styles. The owner checked the admin pages: the menu, the one-line filters with counts, and a real place or language edit (Saved, and the folded row updated) all work.
- **Not done (Option B ideas, not scheduled):** side menu, table view with an edit panel, a merged Add page that detects the link type, a single Checks page with last results, thumbnails and titles on Suggested Videos (**done 2027-01-02**, see "Suggest a Video: Videos Only, Suggested Page Option C — 2027-01-02").

## 🔐 Security Test: End-User and Admin — 2026-11-20

Owner asked to test the portal against SQL injection, malicious URLs and other hacking. Agreed rules: live site read-only; attack tests on a local copy (made-up ids only, no suggestion or login submissions, because local runs use the live database); scanners only against a local copy with its own database (not set up, so none run); Supabase, Vercel and GitHub settings read and reported, not changed.

**Passed (118 local attack tests, 115 passed; the 3 failures are finding 2):** SQL injection into search, page addresses, the feed API and every admin endpoint (Prisma parameters; search keeps only letters/digits; `pg_sleep` caused no delay); script injection (all payloads escaped; JSON-LD escapes `<`); open redirects through `/?category=` (always same-site); forged, expired, re-signed and malformed admin cookies (401); the `x-middleware-subrequest` bypass header (401); `//`, `./`, `../`, trailing slash and `%2F` path tricks; broken or wrong-typed request bodies (400). Live (read-only): CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy and HSTS present; http and bare domain redirect to https www; `/admin` → login, `/api/admin/*` → 401; error replies leak nothing; no source maps; robots blocks `/admin` and `/api/`; `npm audit` 0 issues. Supabase: RLS on for all 7 tables with no policies, so the public Supabase API reads and writes nothing (advisor: INFO only). Git history: only placeholder secrets; `.env` never committed. Admin password: 24 characters (length and character types checked only).

**Findings (none lets anyone read or change data):**
1. **Medium: encoded "admin" skips the page gate on Vercel.** `https://www.peoplelens.in/%61dmin/stats` (and `/%61dmin`) serves the admin page shell without login (200) because `proxy.js` matches the raw path while Vercel routes the decoded one. No data is shown: every admin page loads data from `/api/admin/*`, and `/api/%61dmin/...` never reaches the handlers (a broken body gave a 500 page, not the handler's 400). Locally these addresses give 404. Fix: also check the session in `app/admin/layout.jsx` (server) and inside every admin API route (shared helper), so the gate no longer depends on the proxy matcher alone.
2. **Low (admin-only): loose input checks.** `lookup-video` / `lookup-channel` crash on non-text input and return the internal message ("e.trim is not a function"); PATCH video `language` / `beatTags` crash on non-text, `featured` is not checked as true/false, unknown `categoryIds` give a 500; POST videos trusts the browser for YouTube ids, titles and thumbnail addresses; `channel-videos` puts `uploadsPlaylistId` / `pageToken` into the YouTube request without encoding (extra settings can be slipped into that one call; same host, key not exposed); category names have no length limit.
3. **Low: rate limits use the first `x-forwarded-for` address.** Vercel sets this header itself, so it should not be spoofable there, but `x-real-ip` / `x-vercel-forwarded-for` is the safer source. Not tested live (it would write rows).
4. **Info: extra CSRF layer.** Admin writes rely on the `SameSite=Lax` cookie (which blocks cross-site form posts) and accept any content type; an Origin check on admin writes would add a second layer. Sessions last 30 days; changing the password is the only "sign out everywhere".
5. **Info: Supabase grants.** `anon` and `authenticated` still hold table privileges (blocked by RLS); revoking them would remove the dependency on RLS staying on.
6. **Owner to check (could not be read from here):** Vercel project settings (the Vercel tool sees no project in the ItechNova team; `gh` is not installed): preview Deployment Protection, which environments get `ADMIN_PASSWORD` and the database variables, "Sensitive" env vars, Firewall / Attack Challenge Mode. GitHub (repo is **public**): who has write access, branch protection on `main`, Dependabot alerts and secret scanning (free for public repos).

- [x] Findings 1–4 fixed the same day (see below). Finding 5 (revoking `anon` / `authenticated` table grants): SQL in `prisma/sql/2026-11-20-revoke-public-api-grants.sql`, **run by the owner 2026-11-20**. Rechecked: `anon` and `authenticated` have no rights on any of the 7 tables and none by default on new tables, sequences or functions created by `postgres`; `postgres` keeps full rights; the live site (homepage, About, a category, search, feed, a video page) still answers 200. The `supabase_admin` defaults still list the two roles; they only apply to objects Supabase itself creates, and the `postgres` role cannot change them.

## 🔐 Security Fixes 1–4 — 2026-11-20

Owner approved fixes 1–4 from the security test above.

- **1. Gate no longer depends on the proxy alone.** New `lib/adminAuth.js` (`requireAdmin(request)`): every admin API handler (20 handlers in 16 files) checks the session itself and answers 401. All admin pages except login moved into the route group `app/admin/(gated)/` (addresses unchanged), whose server layout checks the session and redirects to `/admin/login`. The admin pages are now built per request (`ƒ`), as expected; the homepage is still static (`○ /`).
- **2. Input checks (admin routes):** YouTube lookups accept text only (max 500 characters); video ids taken from pasted links must be 11 YouTube characters; playlist id and page token must be YouTube characters and are URL-encoded, as is a channel id from a link. Video PATCH: `language` / `beatTags` must be text (max 20 / 300), `featured` true or false, `categoryIds` must all exist; un-featuring other videos now happens only after every check has passed. Adding videos: channel id `UC` + 22, video id 11 characters, title and channel name required (max 300 / 200), thumbnails only from YouTube's image hosts (else empty), up to 200 videos, dates checked. All 292 videos and 68 channels in the database already match these formats. Topic names max 60 characters (server and both boxes).
- **3. Rate limits** (login, suggestions) use `getClientIp()` in `lib/http.js`: `x-real-ip`, then `x-vercel-forwarded-for`, then the first `x-forwarded-for`.
- **4. Cross-site changes refused:** `requireAdmin` answers 403 to admin changes (not GET) whose `Origin` is another site or whose `Sec-Fetch-Site` is `cross-site`.
- **Checked locally** (`npm run build`, `next start`, 1-hour test session, made-up ids only): the attack test set grew to 135 checks, all passing (the 3 earlier failures included; new: cross-site Origin and Sec-Fetch-Site → 403, same-site → allowed, wrong types → 400, bad YouTube ids → 400, 61-character topic → 400, `?v=` with injected text → refused). In the browser the admin list loads (292), Stats loads, and a test edit and a bulk change (made-up ids) pass the new checks. The encoded-address gap (`/%61dmin`) only shows on Vercel, so it is checked after deploy.
- **Live (2026-11-20, `c9f6c4b`):** `/%61dmin` and `/%61dmin/stats` no longer show the admin page; they now get Vercel's generic "500: This page couldn't load" page with no admin content. Public dynamic pages behave the same way when addressed with an encoded letter (`/se%61rch` also gives that 500), so this is how Vercel handles encoded addresses, not this app. `/admin` → login, `/api/admin/*` → 401 (cross-site too), public pages and the sitemap 200, homepage still served from cache. The owner tried an edit and a bulk change on the live admin: both work.

## 🔐 Vercel and GitHub Settings Check — 2026-11-20

Owner is going through the dashboard checklist from the security test (finding 6).

- [x] Vercel → Deployment Protection: Vercel Authentication on (Standard Protection), so preview links need the owner's sign-in.
- [x] Vercel → Protection Bypass for Automation: empty.
- [x] Vercel → Environment Variables: all four are type **Secret** (Vercel's current name for Sensitive), redeployed by the owner. The two database URLs are Production only (so preview builds have no database); `YOUTUBE_API_KEY` and `ADMIN_PASSWORD` were Production and Preview; the owner removed Preview, so all four are now Production only. Live after the redeploy: public pages, search (database, not cached), feed, sitemap and a video page 200; `/api/admin/*` 401. The owner signed out and back in: the admin password works.
- [x] Vercel → Firewall: checked by the owner (Attack Challenge Mode off; traffic normal).
- [x] Vercel → Members: only the owner. Only one login method is connected, and the owner turned 2FA on for it, so the Vercel account is protected by that provider's 2FA.
- [x] GitHub → no collaborators (checked by the owner). Ruleset `protect-main` (owner, 2026-12-30): active on the default branch, rules Restrict deletions and Block force pushes only (no required pull requests), empty bypass list. Checked through the GitHub API.
- [x] GitHub → Dependabot alerts, secret scanning and push protection on (owner). Dependabot security updates stay off.
- [x] GitHub Apps (owner): Vercel is the only app with access to the repo; Google AI Studio was taken off it. 2FA on GitHub is on.
- [x] 2FA on Supabase turned on by the owner (2026-12-05).

## 🔎 Search Console Review — 2026-12-05

Owner went through Google Search Console (Domain property `peoplelens.in`) with Claude.

- **Security & Manual actions:** no issues.
- **Sitemaps:** `https://www.peoplelens.in/sitemap.xml` status Success, last read 29 Nov 2026.
- **Pages:** 365 indexed, 48 not indexed.
  - Page with redirect 3, Not found (404) 2, Excluded by noindex 1 (expected: redirects, removed videos, `/search` is noindex on purpose).
  - Discovered – currently not indexed 28, Crawled – currently not indexed 14. The 14 include a font file, `favicon.ico` and old `/?category=` links crawled in Aug–Sept before the 308 redirect existed (they will move to "Page with redirect"), plus video pages. The four video pages listed (`Xca8tDPu7fE`, `8FeQDnXBup4`, `8k1X1keuHDQ`, `5Jz4X5fW4Pg`) all have **no "Why this matters" note**: thin pages to Google.
  - Database check (read only): of 300 published videos, **258 have no note** and 5 have one under 150 characters. Writing notes, starting with the four above (then Request indexing), is the main way to get the remaining pages indexed. No code fix.
  - **2027-01-02:** owner wrote notes for all four; checked live (each page carries its note as the description). `Xca8tDPu7fE`'s note (45 characters) repeats part of the video title; the owner chose to request indexing as is. Owner requested indexing for all four in Search Console (2027-01-02). Recheck in Search Console URL inspection in 1–2 weeks; if that page stays "Crawled – currently not indexed", give it a longer note in own words.
  - **2027-01-02, top-impression pages:** owner wrote notes for `E31K_2Nxtp8` (MRI in Delhi, 206 characters), `g0tGYOWlE_o` (Sonagachi, 62 characters, close to the title) and `bunZDrDOMBg` (Musahar, 294 characters); all checked live. Suggested: lengthen the Sonagachi note, and add search words (Bihar, Dalit, caste, rat catchers) to the Musahar one. Owner chose to request indexing as is and requested it for all three (2027-01-02); recheck these three in 1–2 weeks along with the four above.
- **Video indexing:** 266 video pages indexed, 0 with problems (jump from ~215 to 266 after the video sitemap).
- **Videos structured data (Enhancements):** 0 invalid, 33 valid (a sample). One non-critical item: **Missing field 'url' (in 'author')** on all 33. **Fixed:** the VideoObject JSON-LD on `/video/<id>` now gives the author's YouTube channel address as `url` (`app/video/[id]/page.jsx`). Checked in a local build and live after the deploy (two video pages show the channel url). Owner clicked **Validate fix** on that row (2026-12-05); Google rechecks over the following days to weeks.
- **Core Web Vitals:** no field data yet (normal for a small site). Measured by Claude in the browser at phone size (fast connection; PageSpeed API was out of quota): homepage LCP 2.2 s on the first, cold visit and 0.36 s after, CLS 0.016; video page LCP 0.64 s (the title), CLS 0; category page LCP 0.5 s, CLS 0. Server response 30–45 ms. All inside Google's "good" limits (LCP under 2.5 s, CLS under 0.1). Worth a PageSpeed Insights run on a slow-phone profile another day.
- **HTTPS:** 45 HTTPS URLs (a sample), 0 non-HTTPS. Checked live: `http://` and the bare domain 308-redirect to `https://www.`, HSTS max-age 2 years, Let's Encrypt certificate valid until 26 Feb 2027 (Vercel renews it).
- **Performance (Web search, last 3 months, export 2026-12-05):** 519 impressions, 2 clicks, 142 pages with at least one impression. Growing: Sep 12, Oct 122, Nov 343 impressions, Dec on a similar or higher pace. 84% India; mobile 371 impressions at average position 14, desktop 143 at 46. Video results: 176 impressions, position 19.
  - Most searches are **channel names** (e.g. "sharad sharma on ground": 51 impressions at position 5.8, no clicks; channel pages rank on page 1). People searching a channel's name mostly want the channel on YouTube, so few clicks are expected there.
  - **Topic searches rank low** (e.g. "mri price in delhi" around position 80–100 for `/video/E31K_2Nxtp8`). The pages getting the most impressions mostly have no note (6 of the top 7 video pages); notes in own words are what can lift them.
  - **Brand search:** "peoplelens" averages position 5 and "people lens" 9 (tiny numbers). Idea: add `WebSite` structured data (name "PeopleLens", alternate name "People Lens") to the homepage so Google knows the site's name; only video pages have JSON-LD today. **Done 2026-12-05:** `app/page.jsx` now carries a fixed `WebSite` JSON-LD block (name, alternate names, url); the homepage stays static (`○ /`). Checked live after the deploy: the block is on the homepage, served prerendered. Owner requested indexing of the homepage in Search Console (2026-12-05).

## 🛡️ Security Review and Next.js 16.5.3 — 2026-12-30

Read-only review before new work (no changes until the owner's go-ahead).

**Findings**
1. **Next.js 16.4.6 was in range of all 8 advisories fixed in 16.5.2 (15 Dec 2026).** They were on Next's own security page but not yet in the database `npm audit` reads, so the audit showed nothing. Checked each against PeopleLens; none is exploitable as built:
   - GHSA-4f2j-f7g9-g3gf (credential leak via Server Action redirect chains): no Server Actions.
   - GHSA-rq6j-fh97-5944 (custom `distDir` inside `public/`): default output folder.
   - GHSA-88fg-wmqf-r2vf (HEAD on streaming Route Handlers), GHSA-8887-pcm3-cj28 (TIFF), GHSA-7v27-pfr2-q832 (PNG via remotePatterns): only affect servers you run yourself, and on Vercel the image optimiser accepts only YouTube image hosts.
   - GHSA-v7pf-f7p7-pj9g (XSS via `<Link>` href from user input): every link target is a database id or slug, or fixed text; the admin nomination link encodes the input into a fixed admin path.
   - GHSA-v3w4-h9c5-whmh (proxy query-matcher bypass): the only query matcher is the old `/?category=` redirect; admin is checked in the layout and in `requireAdmin`.
   - GHSA-ccxq-p9j9-rxm5 (`next/font/google` certificates): fonts are self-hosted.
2. `npm audit`: two moderate, build-time only (`postcss-selector-parser` via Tailwind, `semver` via `sharp`). Visitors can't reach either.
3. `X-Powered-By: Next.js` header on every response (low). Fix: `poweredByHeader: false` in `next.config.mjs`. **Done (owner approved), same day:** local build passed (homepage still `○ /`) and the header is gone from pages, the feed and admin API answers, with the CSP still present. Pushed as `5e99ab2`; checked live: no `X-Powered-By` on pages, the feed, the admin redirect or the admin API 401, and CSP and HSTS are still sent. Dependabot dropped to 1 moderate alert (Tailwind's `postcss-selector-parser`, build time only).
4. Still open: ruleset on `main` in GitHub.

Still holding from the 2026-11-20 test: admin pages redirect to login and admin APIs answer 401 (cross-site POST too). Encoded admin addresses get a generic Vercel 500 with no admin content. Injection strings in search, channel and video addresses are handled safely, bad feed offsets get 400, `/.env` and `/.git/config` give 404, and there are no open redirects. All security headers are present. Supabase: RLS on all 7 tables, and `anon` / `authenticated` have no rights (the advisor lists only the expected "RLS enabled, no policy" info).

**Upgrade (owner approved):** `npm install next@16.5.3 --save-exact`, after a `--dry-run`. It changed only Next's own packages: the new `@next/safe-image-optimization` platform builds, plus `sharp` 0.35.6, which also cleared the `semver` warning. One moderate audit warning remains (Tailwind's `postcss-selector-parser`).
- Local build passed; the route table is unchanged and the homepage is still `○ /`.
- Local smoke test passed:
  - public pages, search (including a script-tag query), category, channel and video pages, with 404s for unknown slugs and ids;
  - sitemap, robots, `/api/feed` (offset 48 OK, 49 refused), the `/?category=` 308;
  - admin redirect, 401 and cross-site POST refusal;
  - both JSON-LD blocks, CSP;
  - the hero image through `/_next/image` returns 200; an off-list host is refused with 400.
- Pushed as `2721bca`. Checked live after the deploy: the site's scripts report Next.js 16.5.3; public pages, 404s, sitemap, feed offsets, the `/?category=` 308, the admin redirect, 401s and cross-site refusal, `/.env` 404, the hero image (200) and off-list image host (400), both JSON-LD blocks and the security headers all behave as before. On push GitHub reported 2 moderate Dependabot alerts (the two build-time packages above); `semver` is cleared in the new lockfile, so Dependabot should drop to 1 after its rescan (the owner can check in GitHub → Security).

## 📦 Upgrade Review and Small Updates — 2026-12-31

**Review (read only):**
- **Prisma 5.22.0 (Nov 2024) is no longer maintained.** Prisma 5 has had no release since; current lines are 6.x (last Apr 2026), 7.x (`@prisma/client` 7.10.1) and 8.0 (Dec 2026). Low risk today (server only, own database, no advisory against 5.22). Upgrading to 7 changes how it connects (config file, separate driver), so it's half a day to a day of work. Plan it as its own change, after React 19. **Done 2027-01-02** (see "Prisma 7 Upgrade — 2027-01-02").
- React 18 → 19: **done 2027-01-02** (see "React 19 Upgrade — 2027-01-02").
- Fine as they are:
  - Next.js 16.5.3; Node 24.24 locally and 24.x on Vercel (supported to April 2028); npm 11.21.
  - Tailwind 3.4.19, which npm tags `v3-lts`, still maintained; no reason to move to the v4 rewrite.
  - Supabase Postgres 17.6; `@vercel/analytics` 2.0.1.

**Small updates (owner approved):** `npm audit fix` and `npm install @vercel/speed-insights@2.1.1 postcss@8.5.35 autoprefixer@10.7.1`, both after a `--dry-run`.
- `postcss-selector-parser` 6.1.5 → 6.1.6 (inside Tailwind 3's range). **`npm audit`: 0 vulnerabilities.**
- Speed Insights 2.0.0 → 2.1.1, postcss 8.5.23 → 8.5.35, autoprefixer 10.5.4 → 10.7.1, plus their browser-data helpers. Next, React and Tailwind are unchanged.
- Local build passed (homepage still `○ /`). Smoke test passed: public pages, a 404, sitemap, feed, admin redirect and 401.
- The built CSS is **byte-for-byte identical** to the live site's, so nothing visible changes. Speed Insights is still bundled.
- Pushed as `7e32be0`. Checked live: public pages, a 404, sitemap, feed, admin redirect and 401, hero image all as before; live CSS byte-for-byte identical to before; still Next.js 16.5.3, no `X-Powered-By`, CSP present, Speed Insights bundled. At push time GitHub still listed 1 Dependabot alert (before its rescan of the new lockfile).

## ⚛️ React 19 Upgrade — 2027-01-02

**Impact analysis first (owner asked for minimum downtime):**
- Next 16's App Router uses its own bundled React (`next/dist/compiled/react`, 19.3.0-canary) for every page, whatever `package.json` says. The live homepage scripts already reported `19.3.0-canary-89d7b2b4-20261123`, so visitors were already on React 19. The installed `react`/`react-dom` 18.3.1 only mattered for the few non-App-Router parts and for the "React 18 support goes away in Next 17" warning.
- Code scan: none of the APIs React 19 removes (`propTypes`/`defaultProps`, `forwardRef`, string refs, `ReactDOM.render`, `findDOMNode`, legacy context, class lifecycles). The two search forms use `action="/search"` as a plain HTML form (unchanged in 19).
- Peers: Next 16.5.3, `@vercel/analytics` and `@vercel/speed-insights` all accept React 19. Dry run: only `react`, `react-dom` and `scheduler` change; `loose-envify` and `js-tokens` go.
- Downtime: none expected. Vercel switches to a new deployment only after its build succeeds; Instant Rollback brings the previous one back if needed.

**Done:** `react` and `react-dom` ^18.3.1 → ^19.3.1. `npm ls` shows a single React; `npm audit` 0 vulnerabilities.

**Checked locally (`npx next start`, port 3123):** build passes with no warnings (the React 18 notice is gone); homepage still `○ /`. Homepage, video, category, channel, search, about, suggest (both tabs) and admin login 200; unknown page 404 with the latest stories; `/admin` 307, admin API 401, feed bad offset 400, `/?category=` 308; CSP present. In the browser: grid, category menu, infinite scroll, header date, video note and player all work; no React or hydration errors in the console (only the Vercel Analytics/Speed Insights scripts, which exist only on Vercel).

**Pushed as `4bb5e1b`; checked live after the deploy (2027-01-02):** all the same addresses give the same answers (pages 200, unknown page 404, `/admin` 307, admin API 401, bad feed offset 400, `/?category=` 308, sitemap 200); CSP and HSTS present, no `X-Powered-By`; homepage served from cache (`x-vercel-cache: HIT`). In the browser: homepage grid and infinite scroll, a video page with its note and player, no console errors.

## 🗄️ Prisma 7 Upgrade — 2027-01-02

Owner asked for the Prisma 5 → 7 upgrade (maintenance: Prisma 5 gets no more fixes; Prisma 7 drops the Rust engine, so functions are smaller and start faster).

**What changed**
- `prisma` (dev) and `@prisma/client` 5.22.0 → **7.10.1**, exact pins; new `@prisma/adapter-pg` 7.10.1 (brings `pg` 8.23).
- `prisma/schema.prisma`: generator `prisma-client` with `output = "../lib/generated/prisma"`; the datasource no longer holds the addresses. `lib/generated` is git-ignored (generated on install and in the build).
- New `prisma.config.mjs` (CLI only): loads `.env` with Node's `process.loadEnvFile` when present and uses the direct address; no new dependency.
- `lib/prisma.js`: `new PrismaClient({ adapter: new PrismaPg(...) })`. The pooled address is taken apart into host/port/user/password/database, so `pgbouncer=true` is dropped and TLS is always on without certificate checks (same as Prisma 5; `pg` would otherwise turn `sslmode=require` into full verification and fail on Supabase's pooler certificate, and with no sslmode it would not encrypt at all). Pool of 5 per server instance; Supavisor does the real pooling.
- **Security finding during the install:** the Prisma 7.10.1 CLI depends on `effect` 3.20.0 (ReDoS, GHSA-7589-6fvf-x4pw) and `mysql2` 3.24.4 (MySQL-only SQL injection, GHSA-f763-mv98-7rv9): 4 high alerts, build time only. `npm audit` only offered `--force` to Prisma 8.0.2 (released 31 Dec 2026, a rewrite; not adopted). Fixed with `package.json` `overrides`: `effect` 3.22.6, `mysql2` 3.26.7. `npm audit`: 0 vulnerabilities.
- README: Prisma 7, and the `migrate diff` flag renamed (`--to-schema`).
- Unchanged: all queries, `$queryRaw` in search, the P2025 "not found" check, the database itself (no SQL to run).

**Checked locally (`npx next start`, port 3123, live database, read-only)**
- Build passes with no warnings; homepage still `○ /`; the sitemap (built from the database) generates.
- Compared with the live site (still Prisma 5): `/api/feed` pages 0, 48 and 96 **byte-identical**; the same story links on the homepage, a category, a channel, search in English and in Hindi, the 404 page; same description, dates and names in two video pages' JSON-LD; same sitemap addresses.
- Admin API with a short-lived test session (deleted afterwards): videos 310, suggestions 6, categories 22, matching the database; stats (grouped counts) complete; an update to a missing id gives 404; the admin pages load. No writes were made.
- Deploy safety: Vercel builds the sitemap from the database, so if the new connection failed on Vercel the build would fail and the current site would stay live.

**Pushed as `608169a`; checked live after the deploy (2027-01-02):** Vercel build succeeded (it reads the database for the sitemap). Pages, feed, sitemap, 404, admin 307/401, bad feed offset 400 and the old-link 308 all as before; searches for made-up words (new cache keys, so real database queries) answer in about 0.2 s; CSP present. Vercel runtime logs could not be read from here (the Vercel connector does not see the project). Owner made a small edit in the live admin: it saved fine, so writes work on Prisma 7 too. Upgrade complete.

## 🧹 Repo Housekeeping — 2027-01-02

- **`.gitattributes`:** `* text=auto eol=lf`, plus `binary` for fonts and images. Git now keeps LF in the repository and in the working folder whatever `core.autocrlf` says (this machine has `true` in Git for Windows' system config), so the "LF will be replaced by CRLF" warnings stop. The repository already stored every text file as LF; the 15 files checked out as CRLF were converted to LF in place (no content change; `git add --renormalize .` changed nothing else). `git ls-files --eol`: 92 text files `i/lf w/lf`, 10 binary.
- **`engines`:** `"node": "24.x"` in `package.json`, matching Vercel's project setting (24.x) and local Node 24.24; Prisma 7 needs 20.19+, 22.12+ or 24+. Vercel follows this field over the dashboard setting, so the Node version now lives in the repo.
- Local build passes, homepage still `○ /`; `npm audit` 0.
- Pushed as `28ee0b1` (the commit printed no CRLF warnings); checked live: pages, feed, sitemap, search, 404, admin 307/401 and the old-link 308 as before; a font file served live is byte-identical to the repository copy (binary files untouched).

## 📥 Suggest a Video: Videos Only, Suggested Page Option C — 2027-01-02

Owner picked mockup **Option C** (preview card plus automatic checks) and asked to drop channel suggestions from the public site. Owner's answers: format-only link check; an already-published video shows its page instead of being saved; automatic approval when the video is added; old channel suggestions stay under Reviewed.

**Public**
- `/suggest` (`app/suggest/page.jsx`): no channel/video tabs; "Video link", "What does this report cover?", optional contact. New intro: "Seen a ground report on YouTube that more people should watch? Send us the link and we'll review it by hand." After sending: "A human will watch it before it's added to the feed" and a "Suggest another video" button.
- Link check in the browser and on the server with `lib/videoId.js` (`parseVideoId`, now also used by `lib/youtube.js`): watch links (www, m., music.), youtu.be, /shorts/, /live/, /embed/, or a bare 11-character id; channel links, other sites (including look-alikes such as `youtube.com.evil.com`) and free text get "Please paste a link to a YouTube video…". No YouTube request on submit.
- `POST /api/nominations`: saves `type: "video"` with the link stored as `https://www.youtube.com/watch?v=<id>` (tracking and time parameters dropped); an already-published video answers 409 with its page, shown as "Good pick — this video is already on PeopleLens: <title>", and nothing is saved; the reply no longer returns the saved row (`{ ok: true }`). Rate limit unchanged (10 per hour per connection).
- About page and the `/suggest` description (search results, link previews) now mention videos only.

**Admin → Suggested** (`app/admin/(gated)/nominations/page.jsx`, `app/api/admin/nominations/route.js`)
- Pending suggestions show the thumbnail (plain `<img>` from `i.ytimg.com`), title, channel, YouTube date and length (`getVideoPreviews` in `lib/youtube.js`: one `videos.list` call, 1 quota unit per 50 per page visit), the visitor's reason and contact.
- Checks: "Not added yet" / "Already published on PeopleLens" / "On PeopleLens but hidden" / "Video unavailable (deleted or private)" / "Not a video link", and "Channel already on PeopleLens · N videos" or "New channel" (database, free). If YouTube can't be asked, the page says "Previews unavailable" and still works.
- Buttons: "Review & pick" (hidden for unavailable videos), "Watch on YouTube ↗", "Reject"; an already-published video gets "Open its page" and "Mark approved" instead. Cards stack on phones.
- Reviewed list unchanged apart from the review date.

**Approval:** "Review & pick" opens Add video with `?video=<id>&nomination=<id>`, which now looks the video up straight away; publishing sends `nominationId`, and `POST /api/admin/videos` marks that suggestion approved if it is still pending and is for the video just saved; then it returns to Suggested.

**No database change.** Old suggestions keep `type` `channel`/`video`.

**Checked locally** (`npx next start`, live database; nothing written: 6 suggestions, 310 videos and channel timestamps unchanged afterwards)
- Build passes; `/` and `/suggest` static.
- API: empty, channel link, free text, other site, look-alike host, non-text input and bad JSON all 400 with the message; youtu.be and /shorts/ links to a published video 409 with its page.
- Form in the browser: a channel link shows the message without sending; a published video shows "Good pick — this video is already on PeopleLens" with a link to `/video/bunZDrDOMBg`.
- YouTube helper with real ids: title, channel, date, length (19:58, 54:22) and an `i.ytimg.com` thumbnail; a made-up id comes back missing (unavailable).
- Admin page with a 10-minute test session (deleted afterwards): the real page (0 pending, 6 reviewed with dates); sample suggestions fed in the browser show each case as in the mockup, thumbnails load under the CSP, no sideways scroll at 375px. Add video from "Review & pick" looks the video up by itself, and its save request (blocked in the test page) carries `nominationId`.
- Not tested locally (would write to the live database): a real suggestion being saved, and the approval after a real publish. Owner to try on the live site.

**Pushed as `cbc3e1b`; checked live (2027-01-02):** `/suggest` has no tabs and the new intro; its description is the new one; the About page has the new line (old channel wording gone). The live API refuses an empty input, a channel link and a look-alike host (400) and answers a youtu.be link to a published video with its page (409). Other pages 200, admin page 307, admin API 401. Nothing saved (still 6 suggestions, 310 videos). **Owner end-to-end test on the live site (2027-01-02): all worked** (suggested a new video, the card showed the preview and checks, Review & pick looked it up, Publish saved it and the suggestion moved to Reviewed as approved).

## 🔒 Code Review and Security Fixes — 2027-01-02

Owner asked for a full review (old code to remove for speed, security holes), results only; then picked "Security fixes first".

**Review results (not implemented unless noted)**
- Speed: S1 serve video/category/channel pages from the Vercel cache (built per visit: 0.2–0.5 s first byte vs 0.13 s for the cached homepage; needs a way to stop made-up addresses filling the cache). S2 click-to-play (parked item; the YouTube player loads about 0.5–1 MB on every video page). S3 remove the unused `?language=` plumbing (`lib/feed.js`, `app/api/feed/route.js`, `app/LoadMore.jsx`, `app/CategoryPills.jsx`). S4 index on `Video.channelId` (Supabase advisor). S5 smaller Published Videos payload (about 280 KB).
- Old code: unused `timeAgo()` in `app/StoryCard.jsx`; `normalizeLanguage`/`normalizeBeatTags` copied in two admin routes; a local `slugify` in the categories route; beat tags saved on all 310 videos but never shown or searched (use in search or stop asking); `Channel.lastBrowsedAt` written, never read.
- Security: X1 login limit bypassable with simultaneous attempts (**fixed**). X2 Suggest form: cross-site posts, duplicates, same timing gap (**fixed**). X3 database certificate not checked (pending). X4 sessions last 30 days (owner: keep). X5 encoded admin addresses give a generic error page, no data (owner: leave). X6 Published Videos, Link check and Places stop at 500 videos (311 now; lift before about 450).
- Checked fine: `npm audit` 0, headers present, every admin API checks the session, inputs checked, no secrets in errors, RLS notes intended, fonts/CSS/images lean.

**Fixes (X1, X2)**
- `app/api/auth/login/route.js`: the attempt is saved first, then counted (more than 5 in 15 minutes: 429); refused attempts count; a failed save refuses the login instead of switching the limit off.
- `app/api/nominations/route.js`: cross-site posts refused (403, `isSameOrigin` from `lib/adminAuth.js`); every try counts and is saved before counting (more than 10 per hour: 429); old-row cleanup awaited; a video already pending is not saved again and the visitor gets the usual thank-you (owner's choice).

**Checked locally** (`npx next start`, live database; owner agreed to temporary rate-limit rows, all under test or local addresses and cleared automatically within an hour; no suggestion or video written: 7 suggestions, 311 videos before and after)
- Build passes.
- Suggest: cross-site by `Sec-Fetch-Site` and by `Origin` → 403; published video → 409; 12 sent at once → all 429; one at a time → 10 × 400 then 429; the /suggest page itself still reaches the API (same-site).
- Login: 8 wrong passwords at once → all 429 (none checked); one at a time → 5 × 401 then 429.
- Not tested locally (would write a real suggestion): the duplicate-pending skip. Owner to try live: suggest the same new video twice, see one card.


**Checked live after `43bc6bc` (2027-01-02):** cross-site posts to `/api/nominations` refused (403, by `Origin` and by `Sec-Fetch-Site`); from the site, a published video still 409; all public pages 200, admin 307/401. Duplicate check on the live site: the same test video (`zzTESTzz001`, made-up id) suggested twice in two link shapes, both answered the thank-you, **one** row saved (the first reason); owner to reject it in Admin → Suggested. Sign-in route live: wrong password 401, bad body 400 (both count as tries). Owner signed in with the real password on the live site and rejected the test card: **all working**.

## ⚡ Cached Video and Topic Pages (S1) — 2027-01-02

From the code review (S1). Video and category pages were built on every visit (0.2–0.5 s to first byte, occasional ~1 s cold starts); the homepage is served from Vercel's cache in about 0.13 s.

**Checked before deciding:** a local experiment showed ISR also caches "not found" pages, including for made-up addresses, and on Hobby ISR writes are capped (200,000 units/month, 8 KB each; going over can pause the team). Owner's usage for the last 30 days: ISR writes 854 / 200,000; function invocations 31,576 / 1,000,000. Estimate with S1: at most about 3,000 units per edit day (every video and topic page rebuilt once), roughly 45,000 a month in the worst case. Filling the allowance with fake addresses would take about 40,000 made-up requests. A Vercel Firewall rate-limit rule is an optional extra (billed per request; not set up).

**Change**
- `app/video/[id]/page.jsx`, `app/category/[slug]/page.jsx`: `generateStaticParams()` returning `[]` → built on first visit, then served from the cache until an admin change revalidates the `videos` tag (same as the homepage).
- `proxy.js`: the matcher also catches `/video/<not an 11-character id>` and `/category/<not a slug>` (only those; normal visits don't run it) and answers them with the site's ready-made not-found page (404), so they never reach the cache. Well-formed made-up ids are cached as 404 pages under the `videos` tag (cleared by the next admin change, dropped after 31 days unused).
- Channel pages stay dynamic (they read `?category=`); moving that filter into the address would be a separate change.
- A failed experiment, for the record: calling `connection()` before `notFound()` to avoid caching made-up ids turns them into 500 errors.

**Checked locally** (`npx next start`, live database, read-only)
- Build: `○ /`, `● /category/[slug]`, `● /video/[id]`.
- Real video and topic pages: first visit MISS, then HIT (also with `?utm=`); a made-up 11-character id: 404, cached; `/video/bad`, too long, `%61bc`, an extra path part, `/category/Politics`, `/category/a%20b`: 404 from the static not-found page, nothing stored.
- Title, description, canonical, JSON-LD, headings and story links of 2 video and 2 topic pages identical to the live site. Moving between pages in the browser works (home → video → topic).
- Not testable locally: that an admin save clears the cached pages on Vercel (same mechanism as the homepage). Owner to check live: edit a note, see it on that video page straight away.


**Pushed as `6fc4bea`; checked live (2027-01-02):** video and topic pages from the cache in about 0.14–0.18 s (first visit after a change about 0.2–1 s); `/video/bad`, `/category/Politics`, `/category/nosuchtopic` 404; a made-up 11-character id cached as 404; homepage, About, Suggest, search, feed, a channel page, sitemap unchanged; admin 307/401; old `/?category=` 308. **Admin save clears cached pages:** owner added "TEST" to a note (E31K_2Nxtp8); the next live request answered REVALIDATED with the new text, then HIT.

## 🧽 Old Code Tidy-up (S3 and small items) — 2027-01-02

From the code review. No change on screen and no database change.
- **Language filter removed** (no page had used it since the filter's UI went): `cleanLanguage` and the language argument of `getFeedPage` (`lib/feed.js`; now `getFeedPage(category, offset, excludeId)`), the `language` parameter of `/api/feed`, the `language` prop of `app/LoadMore.jsx` and the old `/?language=` link form in `app/CategoryPills.jsx`. One cache dimension fewer. An old `?language=` link still opens the homepage (canonical `/`); `/api/feed?language=hi` now returns all stories.
- `timeAgo()` removed from `app/StoryCard.jsx` (never called).
- `normalizeLanguage`/`normalizeBeatTags`: one copy in the new `lib/videoFields.js` instead of one in each of `app/api/admin/videos/route.js` and `.../videos/[id]/route.js`.
- Categories route uses `slugify` from `lib/slug.js` instead of its own copy: same slug for all 22 existing names (checked), and accents are now dropped ("Café" → "cafe").
- `Channel.lastBrowsedAt` is no longer written when videos are added (it was never read). The column stays; it could be dropped later with SQL.
- **Not changed (owner to decide):** beat tags are saved on all 310 videos but never shown or searched: add them to search, or stop asking for them.

**Checked locally** (`npx next start`, live database, read-only): build passes (`○ /`, `● /category/[slug]`, `● /video/[id]`); `/api/feed` answers byte-identical to live for offsets 0/48/96, two categories and a channel, and the same 400 for a bad offset; homepage, a topic page, a channel page (with and without `?category=`), a video page, search, empty search and the 404 page identical to live (titles, headings, canonical, links); in the browser "Load more" adds 48 stories and the topic chips link to `/category/<slug>`; no console errors.
Not testable without writing: the admin routes that changed (adding a video, editing a video, adding a category). They build, and the helpers are the same code moved; owner's next normal admin use covers them.


**Pushed as `02bb50e`; checked live (2027-01-02):** all public pages 200 (channel with and without `?category=`), `/video/bad` 404, admin 307/401; `/api/feed` offset 48 returns 48 stories, category and channel feeds 200, a bad offset 400; `?language=hi` now returns the same as all stories; topic chips link to `/category/<slug>`. After warm-up, homepage, video, topic and feed from the cache in about 0.13–0.2 s (first requests right after the deploy were slower while new copies were built).

**Owner added a new video after `02bb50e` (2027-01-02): works.** Saved with language "hi" and beat tags cleaned by `lib/videoFields.js`, place "Jammu & Kashmir", published; the channel's `lastBrowsedAt` left untouched (no longer written); the video page is live (200) and on the homepage.

## 📏 Admin Video Caps Raised (X6) — 2027-01-02

From the code review: Published Videos, Link check and Places read at most 500 videos (Notes 1000, bulk edit 500 ids), so past 500 the oldest would have dropped off silently. Now one cap, `MAX_ADMIN_VIDEOS = 5000` in `lib/videoFields.js`, used by `/api/admin/videos` (GET), `check-videos`, `check-notes`, `suggest-places` (+ `apply`) and `videos/bulk`. A full Link check of 5000 videos would cost 100 YouTube quota units (of 10,000 a day).

**Checked locally** (`npx next start`, live database, read-only, 10-minute test session, deleted): build passes; Published Videos list 312 videos (all); Link check checked 312, 0 problems; Places scan 78 without a place, 0 suggestions; Notes check 62 notes; bulk edit with no body refused (400). About 20 YouTube quota units used.


**Pushed as `3868abf`; owner checked live (2027-01-02):** Admin → Published Videos shows all 312 videos.

## 🗂️ Index on Video.channelId (S4) — 2027-01-02

From the code review (Supabase performance advisor: "Unindexed foreign keys", INFO). Owner asked to add it after the explanation (gain negligible at 312 videos; grows with the catalogue).
- `prisma/sql/2027-01-02-video-channel-index.sql`: `CREATE INDEX IF NOT EXISTS "Video_channelId_idx" ON "Video" ("channelId");` — **run by the owner in the Supabase SQL editor (2027-01-02).**
- `prisma/schema.prisma`: `@@index([channelId])` on Video (Prisma's default name matches).
- Checked: the index exists; the "unindexed foreign key" advisor note is gone; counting one channel's published videos now reads that channel's 32 rows through the index instead of all 312 (0.33 ms vs 0.47 ms). The advisor now shows "Unused index" (INFO) only because the index is new; it clears once the site's queries use it. Build passes.

