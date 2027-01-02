-- PeopleLens: an index on Video."channelId" (Supabase performance advisor:
-- "Unindexed foreign keys"). Lets "this channel's videos" (channel pages, the
-- story count on video pages, Admin -> Stats) go straight to the channel's rows
-- instead of reading every video. Run once in the Supabase SQL editor.
-- Adds an index only: no data changes, instant on a table this size, safe to
-- run twice. Matches @@index([channelId]) in prisma/schema.prisma
-- (Prisma's default name "Video_channelId_idx").
CREATE INDEX IF NOT EXISTS "Video_channelId_idx" ON "Video" ("channelId");
