# PromptIn Architecture

## Overview

PromptIn is a Next.js 15 App Router application organized by **feature modules**. The MVP is local-first (IndexedDB) with server-side dual AI providers and a Supabase-ready auth scaffold.

```
Browser (Dashboard / Studio / Analyzer / Library / Analytics)
        │
        ├─ Zustand / TanStack Query (client state)
        ├─ IndexedDB repositories (local persistence)
        │
        └─ Route Handlers /api/ai/*
                 │
                 ├─ Gemini adapter
                 └─ Groq adapter
                          └─ Consensus + improve pipeline
```

## Feature modules

| Module          | Path                       | Responsibility                                 |
| --------------- | -------------------------- | ---------------------------------------------- |
| Marketing       | `features/marketing`       | Landing page                                   |
| Auth            | `features/auth`            | Forms, actions, demo session, Supabase clients |
| Dashboard       | `features/dashboard`       | Shell, nav, home widgets                       |
| Prompt Studio   | `features/prompt-studio`   | Guided interview templates                     |
| Prompt Engine   | `features/prompt-engine`   | Prompt assembly / preview                      |
| Prompt Analyzer | `features/prompt-analyzer` | Scoring UI + handoff                           |
| Prompt Versions | `features/prompt-versions` | IndexedDB versions, optimize UI, My Prompts    |
| Prompt Library  | `features/prompt-library`  | Curated catalog + gallery UX                   |
| Analytics       | `features/analytics`       | Local analytics compute + charts               |
| AI              | `features/ai`              | Providers, schemas, dual analyze/improve       |

## Repositories

Local repositories abstract persistence:

- `getPromptVersionsRepository()` → prompts + versions
- `getPromptLibraryPrefsRepository()` → favorites/recent
- `getAnalyticsPrefsRepository()` → prefs/goals/achievements

Future Supabase implementations should satisfy the same interfaces/method shapes so UI remains stable.

## Prompt Engine

- Builds structured LinkedIn prompts from Studio answers
- Preview route under `/dashboard/studio/preview`
- Can hand off content into Analyzer

## AI layer

```
app/api/ai/analyze  → dual-analyze (Gemini + Groq)
app/api/ai/improve  → generator + reviewer
app/api/ai/generate → generation path
app/api/ai/health   → provider connectivity
```

Adapters live in `features/ai/adapters/*`. Keys loaded from server env via typed config.

Consensus:

```
round((gemini_score + groq_score) / 2)
```

## Routing

| Route                    | Feature                    |
| ------------------------ | -------------------------- |
| `/`                      | Landing                    |
| `/login`, `/register`, … | Auth group                 |
| `/dashboard`             | Home                       |
| `/dashboard/studio`      | Prompt Studio              |
| `/dashboard/analyzer`    | Analyzer                   |
| `/dashboard/library`     | Prompt Library             |
| `/dashboard/prompts`     | My Prompts                 |
| `/dashboard/analytics`   | Analytics                  |
| `/dashboard/settings`    | Settings + analytics prefs |

Layouts:

- `src/app/layout.tsx` — root providers + global CSS
- `src/app/(workspace)/layout.tsx` — dashboard shell
- `src/app/(auth)/layout.tsx` — auth chrome

## Authentication

- Supabase SSR clients ready when env configured
- Demo auth cookie bypass for local development
- Middleware protects `/dashboard/*`
- Profiles SQL migration: `supabase/migrations/20260716120000_profiles.sql`

## Prompt Library

- Config-driven catalog JSON (not hardcoded cards)
- Search/filter/collections/favorites
- Studio + Analyzer handoffs
- Official curated content (not a marketplace)

## Analytics

- Loads versions + library prefs
- Deterministic insights (no AI calls)
- Achievements/goals stored locally
- Export CSV/MD/TXT/PDF(print)

## Version History

- Per-prompt version chain in IndexedDB
- Sources: original, manual edit, AI optimize, restore
- Score fields power analytics time series

## Current storage

| Concern          | Today                       | Tomorrow                         |
| ---------------- | --------------------------- | -------------------------------- |
| Auth users       | Demo cookie / Supabase Auth | Supabase Auth                    |
| Profiles         | Migration ready             | Supabase `profiles`              |
| Prompts/versions | IndexedDB                   | Supabase tables                  |
| Library catalog  | Static JSON                 | Static + optional cloud overlays |
| Analytics events | Derived locally             | Optional event table             |

## Future Supabase migration

1. Keep repository interfaces
2. Implement cloud adapters behind feature flags
3. Migrate prompts/versions with user ownership + RLS
4. Sync favorites/preferences
5. Remove demo auth only after verified OAuth/email flows

See [SUPABASE_HANDOFF.md](./SUPABASE_HANDOFF.md).
