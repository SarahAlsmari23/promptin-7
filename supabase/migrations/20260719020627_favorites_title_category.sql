-- PromptIn favorites table update
-- The Favorite (star) button now writes directly to `favorites` and is the
-- ONLY code path that inserts/deletes rows here — it no longer depends on
-- My Prompts' data flow or on saved_prompts at all.
--
-- Each row now stores title/category alongside prompt_id, so favoriting
-- doesn't require prompt_id to be a valid saved_prompts.id (it may be any
-- prompt identifier the star button was rendered against). Because of
-- that, prompt_id can no longer be a uuid column with a foreign key to
-- saved_prompts — it's a plain text identifier.
--
-- Apply in Supabase SQL editor or via CLI: supabase db push
--
-- NOTE: as with saved_prompts, verify your live `favorites` table's real
-- columns before assuming this file is authoritative — this migration is
-- written to be safe to run whether the table doesn't exist yet, exists
-- from the original 20260719013059_favorites.sql (uuid prompt_id + FK,
-- no title/category), or already has some other shape.

create extension if not exists "pgcrypto";

-- Fresh install: create with the current shape directly.
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  prompt_id text not null,
  title text not null default 'Untitled prompt',
  category text not null default 'General',
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, prompt_id)
);

-- Upgrade path: bring an existing table (e.g. from the original migration)
-- up to the current shape. Each statement is safe to run repeatedly and
-- safe to run against a table that already matches.
alter table public.favorites
  add column if not exists title text not null default 'Untitled prompt';

alter table public.favorites
  add column if not exists category text not null default 'General';

-- prompt_id must accept ids from any source (not just saved_prompts uuids),
-- so it can't stay a uuid column, and can't keep a foreign key.
alter table public.favorites
  drop constraint if exists favorites_prompt_id_fkey;

alter table public.favorites
  alter column prompt_id type text using prompt_id::text;

create index if not exists favorites_user_id_idx
  on public.favorites (user_id);

create index if not exists favorites_prompt_id_idx
  on public.favorites (prompt_id);

alter table public.favorites enable row level security;

drop policy if exists "Users can view own favorites" on public.favorites;
create policy "Users can view own favorites"
  on public.favorites
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can add own favorites" on public.favorites;
create policy "Users can add own favorites"
  on public.favorites
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can remove own favorites" on public.favorites;
create policy "Users can remove own favorites"
  on public.favorites
  for delete
  using (auth.uid() = user_id);
