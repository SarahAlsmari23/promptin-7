-- PromptIn favorites table: add prompt_content
-- Makes `favorites` a fully standalone, self-contained table — every field
-- needed to display a favorite (title, category, content) lives on the
-- row itself. Favorites has no foreign key to saved_prompts and never
-- reads from it; the Favorite star button is the only thing that writes
-- to this table, independent of My Prompts / Save Version.
--
-- Apply in Supabase SQL editor or via CLI: supabase db push
--
-- NOTE: as with the earlier favorites/saved_prompts migrations, verify
-- your live `favorites` table's real columns before assuming this file is
-- authoritative. This statement is safe to run whether the column already
-- exists or not.

alter table public.favorites
  add column if not exists prompt_content text not null default '';
