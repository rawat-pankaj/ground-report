-- Security finding 5 (2026-11-20): take away the table permissions of Supabase's
-- public API roles.
--
-- Why: Supabase's public API (PostgREST, used with the "anon" key) acts as the
-- roles "anon" and "authenticated". Today they hold full rights on every table,
-- and only row-level security (on, with no policies) stops them reading or
-- writing anything. Revoking the rights is a second lock: if RLS were ever
-- switched off on a table by mistake, the public API would still get nothing.
--
-- Safe for the site: PeopleLens connects as "postgres" (Prisma), never as
-- "anon" or "authenticated", and does not use the Supabase JS client or the
-- anon key. "postgres" and "service_role" keep their rights.
--
-- Run once in the Supabase SQL editor (project PeopleLens). It can be run again
-- safely. Nothing in prisma/schema.prisma changes.

begin;

-- 1. Existing tables, sequences and functions in the public schema.
revoke all on all tables    in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from anon, authenticated;

-- 2. Future objects created by "postgres" (the SQL editor runs as postgres, so
--    tables added later by these SQL files are covered).
alter default privileges for role postgres in schema public revoke all on tables    from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated;

commit;

-- 3. Check: every row should show false in the last two columns.
select c.relname as table_name,
       has_table_privilege('anon', c.oid, 'select, insert, update, delete') as anon_has_rights,
       has_table_privilege('authenticated', c.oid, 'select, insert, update, delete') as authenticated_has_rights
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
order by 1;
