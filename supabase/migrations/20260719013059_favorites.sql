-- PromptIn favorites table + RLS
-- Backs the Favorite button on My Prompts (saved_prompts rows).
-- Apply in Supabase SQL editor or via CLI: supabase db push
--
-- This is a join table, not a copy of the prompt: favoriting stores a
-- reference (prompt_id) to the row in saved_prompts, not a duplicate of
-- its content. Toggling favorite = insert a row (favorite) or delete the
-- matching row (un-favorite); there is no update path.
--
-- NOTE: if `favorites` already exists in your project, this file is a
-- no-op for the table/policies it defines (IF NOT EXISTS / DROP...CREATE
-- guards) — it will NOT alter an existing table's columns, defaults, or
-- constraints. Verify your live table's columns match what the app writes
-- (user_id, prompt_id) before assuming this file is a substitute for
-- checking your actual schema — the same way saved_prompts turned out to
-- already exist with a slightly different shape.

create extension if not exists "pgcrypto";

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  prompt_id uuid not null references public.saved_prompts (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, prompt_id)
);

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
