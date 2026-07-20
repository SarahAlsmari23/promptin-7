-- PromptIn saved_prompts table + RLS
-- Backs the "Save Version" / "Save to Version History" buttons.
-- Apply in Supabase SQL editor or via CLI: supabase db push
--
-- Saved prompts are insert-only — clicking Save Version always creates a
-- new row, never edits an existing one. There is deliberately no
-- updated_at default/trigger; the app does not read or write that column.
--
-- NOTE: if `saved_prompts` already exists in your project (e.g. it was
-- created manually before this migration was written), this file is a
-- no-op for the table/policies it defines below (all statements use
-- IF NOT EXISTS / DROP...CREATE guards) — it will NOT alter an existing
-- table's columns, defaults, or constraints. Verify your live table's
-- columns match what the app writes (user_id, title, category, content,
-- created_at) before assuming this file is a substitute for checking your
-- actual schema.

create extension if not exists "pgcrypto";

create table if not exists public.saved_prompts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  category text not null default 'General',
  content text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists saved_prompts_user_id_idx
  on public.saved_prompts (user_id);

create index if not exists saved_prompts_user_created_idx
  on public.saved_prompts (user_id, created_at desc);

alter table public.saved_prompts enable row level security;

drop policy if exists "Users can view own saved prompts" on public.saved_prompts;
create policy "Users can view own saved prompts"
  on public.saved_prompts
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own saved prompts" on public.saved_prompts;
create policy "Users can insert own saved prompts"
  on public.saved_prompts
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own saved prompts" on public.saved_prompts;
create policy "Users can delete own saved prompts"
  on public.saved_prompts
  for delete
  using (auth.uid() = user_id);
