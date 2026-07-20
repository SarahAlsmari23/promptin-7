# Supabase Handoff (Not Implemented)

This document recommends a database shape for migrating PromptIn from IndexedDB to Supabase.

**Do not treat this as already shipped.** A starter `profiles` migration exists at:

`supabase/migrations/20260716120000_profiles.sql`

## Goals

- Preserve repository interfaces in the app
- Keep AI keys server-side
- Enable RLS so users only access their data
- Support future sharing/teams without rewriting UI

## Recommended tables

### `profiles` (exists)

| Column                      | Type                   | Notes          |
| --------------------------- | ---------------------- | -------------- |
| `id`                        | uuid PK → `auth.users` |                |
| `email`                     | text                   |                |
| `full_name`                 | text                   |                |
| `avatar_url`                | text                   |                |
| `provider`                  | text                   | email/google/… |
| `preferences`               | jsonb                  | UI prefs       |
| `subscription`              | text                   | free/pro/team  |
| `created_at` / `updated_at` | timestamptz            |                |

### `prompts`

| Column                      | Type            | Notes       |
| --------------------------- | --------------- | ----------- |
| `id`                        | uuid PK         |             |
| `user_id`                   | uuid → profiles | owner       |
| `title`                     | text            |             |
| `category`                  | text            |             |
| `current_version_id`        | uuid null       | FK versions |
| `is_favorite`               | boolean         |             |
| `created_at` / `updated_at` | timestamptz     |             |

Indexes: `(user_id, updated_at desc)`, `(user_id, is_favorite)`.

### `prompt_versions`

| Column                      | Type            | Notes                                      |
| --------------------------- | --------------- | ------------------------------------------ |
| `id`                        | uuid PK         |                                            |
| `prompt_id`                 | uuid → prompts  |                                            |
| `user_id`                   | uuid → profiles | denormalized for RLS                       |
| `version_number`            | int             |                                            |
| `title`                     | text            |                                            |
| `content`                   | text            |                                            |
| `source`                    | text            | original/manual_edit/ai_optimized/restored |
| `parent_version_id`         | uuid null       |                                            |
| `prompt_score`              | numeric null    |                                            |
| `gemini_score`              | numeric null    |                                            |
| `groq_score`                | numeric null    |                                            |
| `consensus_score`           | numeric null    |                                            |
| `recruiter_score`           | numeric null    |                                            |
| `rctcf_breakdown`           | jsonb           |                                            |
| `change_summary`            | jsonb/text[]    |                                            |
| `applied_suggestions`       | jsonb/text[]    |                                            |
| `is_favorite`               | boolean         |                                            |
| `created_at` / `updated_at` | timestamptz     |                                            |

Indexes: `(prompt_id, version_number)`, `(user_id, created_at desc)`.

### `library_favorites`

| Column        | Type        |
| ------------- | ----------- |
| `user_id`     | uuid        |
| `template_id` | text        | catalog id |
| `created_at`  | timestamptz |

PK: `(user_id, template_id)`.

### `library_usage_events`

| Column        | Type        |
| ------------- | ----------- |
| `id`          | uuid        |
| `user_id`     | uuid        |
| `template_id` | text        |
| `variant_id`  | text null   |
| `action`      | text        | opened/copied/customized/analyzed |
| `created_at`  | timestamptz |

Index: `(user_id, created_at desc)`.

### `analytics_events` (optional)

| Column       | Type        |
| ------------ | ----------- |
| `id`         | uuid        |
| `user_id`    | uuid        |
| `event_type` | text        | analyze/optimize/restore/export… |
| `payload`    | jsonb       |
| `created_at` | timestamptz |

Useful for server-side aggregates later; MVP can keep deriving analytics from versions.

### `user_preferences`

Either store inside `profiles.preferences` **or** a dedicated table:

| Column       | Type        |
| ------------ | ----------- |
| `user_id`    | uuid PK     |
| `analytics`  | jsonb       | time range, chart style, toggles |
| `optimize`   | jsonb       | tone/length prefs                |
| `updated_at` | timestamptz |

### `goals` / `achievements` (optional cloud)

Can remain local initially. If synced:

- `user_goals(id, user_id, kind, label, target, progress, completed_at)`
- `user_achievements(user_id, achievement_id, unlocked_at)`

## Relationships

```
auth.users 1—1 profiles
profiles 1—N prompts
prompts 1—N prompt_versions
profiles 1—N library_favorites
profiles 1—N library_usage_events
profiles 1—N analytics_events
```

## Recommended RLS

Enable RLS on all user tables.

Example policies (conceptual):

- `select/insert/update/delete` where `auth.uid() = user_id`
- For `prompt_versions`, allow access when `user_id = auth.uid()` (or via join to owned prompt)
- Service role only on server for admin/migration jobs
- Never expose `SUPABASE_SERVICE_ROLE_KEY` to the client

## Migration strategy

1. Keep IndexedDB working (dual-write optional)
2. Implement Supabase repository adapters behind the existing interfaces
3. On first authenticated login, offer import of local prompts/versions
4. Mark local records with `synced_at` / remote ids
5. Switch reads to cloud when online; cache locally for offline
6. Remove demo auth only after email/OAuth flows are verified in staging + production

## App coupling rules

- UI must not import Supabase client deeply inside every component
- Prefer `features/*/repository` or `services/*`
- AI remains on Next.js route handlers even after Supabase lands
- Official Prompt Library catalog can stay as versioned JSON in the repo

## Out of scope for this handoff

- Implementing tables beyond the existing profiles migration
- Building admin tooling
- Marketplace schema
