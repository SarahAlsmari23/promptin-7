# PromptIn

PromptIn is an AI-powered **Prompt Engineering Hub** specialized for LinkedIn professionals.

It helps users craft, analyze, optimize, and reuse recruiter-ready LinkedIn prompts with dual-model AI consensus (Gemini + Groq), a curated Prompt Library, version history, and analytics coaching insights.

This repository is the **main collaborative codebase** for the PromptIn MVP.

To visite PromptIn : https://promptin-project.vercel.app
## Current status

Stable MVP with:

- Premium landing page
- Authentication architecture + development demo auth
- Dashboard
- Prompt Studio
- Prompt Analyzer
- Prompt Optimization + Version History
- Prompt Library (curated official collection)
- My Prompts
- Analytics & AI Insights
- Gemini + Groq integrations and consensus scoring

## Tech stack

| Layer              | Choice                                                        |
| ------------------ | ------------------------------------------------------------- |
| Framework          | Next.js 15 (App Router)                                       |
| UI                 | React 19, Tailwind CSS v4, Framer Motion                      |
| Forms / validation | React Hook Form, Zod                                          |
| Client state       | Zustand, TanStack Query                                       |
| Auth (ready)       | Supabase Auth + Google OAuth scaffolding                      |
| AI                 | Google Gemini + Groq (server-side only)                       |
| Local persistence  | IndexedDB (prompts, versions, library prefs, analytics prefs) |

## Architecture overview

```
src/
  app/                 # Routes, layouts, API handlers
  components/          # Shared UI / brand primitives
  features/            # Domain modules (studio, analyzer, library, analytics, ai, auth…)
  providers/           # App-wide React providers
  config/              # Routes, site, typed env
  lib/                 # Shared utilities
  styles/              # Global CSS + design tokens
```

Feature modules prefer:

- **UI components** in `features/<name>/components`
- **Repository interfaces** for persistence
- **Server AI** under `app/api/ai/*` + `features/ai`
- **Typed schemas** with Zod

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full map.

## Installation

```bash
git clone https://github.com/turki2003-AIC/promptin.git
cd promptin
npm install
cp .env.example .env.local
```

Edit `.env.local` with your local values (never commit this file).

### Environment variables

| Variable                                    | Purpose                                           |
| ------------------------------------------- | ------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`                       | App origin (e.g. `http://localhost:3000`)         |
| `NEXT_PUBLIC_DEMO_AUTH`                     | `true` enables demo login in development only     |
| `NEXT_PUBLIC_SUPABASE_URL`                  | Supabase project URL (when ready)                 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`             | Supabase anon key (when ready)                    |
| `SUPABASE_SERVICE_ROLE_KEY`                 | Server-only Supabase key (optional, never public) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional Google OAuth helpers                     |
| `GROQ_API_KEY`                              | Server-side Groq key                              |
| `GOOGLE_GEMINI_API_KEY`                     | Server-side Gemini key                            |
| `GROQ_MODEL` / `GOOGLE_GEMINI_MODEL`        | Optional model overrides                          |

Details: [docs/AI.md](docs/AI.md), [docs/AUTH.md](docs/AUTH.md), `.env.example`.

## Development commands

```bash
npm run dev          # Start Next.js (one server only)
npm run dev:clean    # Delete .next then start a clean dev server
npm run lint
npm run typecheck
npm run build        # Stop dev first — never run build + dev together
npm run start
```

Workflow rules: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Current storage architecture

| Data                       | Storage                              | Notes                            |
| -------------------------- | ------------------------------------ | -------------------------------- |
| Saved prompts + versions   | IndexedDB `promptin_prompt_versions` | Analyzer / optimize / My Prompts |
| Library favorites + recent | IndexedDB `promptin_prompt_library`  | Official gallery prefs           |
| Analytics prefs / goals    | IndexedDB `promptin_analytics`       | Local coaching prefs             |
| Studio draft               | Zustand + localStorage               | Guided interview draft           |
| Demo session               | httpOnly cookie                      | Dev-only                         |

Supabase is scaffolded (profiles migration exists) but **not required** for local MVP usage.

## AI architecture

- Keys are **server-side only** (no `NEXT_PUBLIC_` AI keys)
- Analyze: `POST /api/ai/analyze` (Gemini + Groq → consensus)
- Improve: `POST /api/ai/improve` (generator + reviewer roles)
- Health: `GET /api/ai/health`
- Consensus: `round((gemini + groq) / 2)` when both succeed

## Documentation

| Doc                                                  | Purpose                                    |
| ---------------------------------------------------- | ------------------------------------------ |
| [docs/HANDOFF.md](docs/HANDOFF.md)                   | Teammate handoff of completed systems      |
| [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md)         | Branching, PRs, coding standards           |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)         | System architecture                        |
| [docs/ROADMAP.md](docs/ROADMAP.md)                   | Upcoming product phases                    |
| [docs/SUPABASE_HANDOFF.md](docs/SUPABASE_HANDOFF.md) | Recommended schema / RLS (not implemented) |
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)           | Dev workflow / CSS cache prevention        |
| [docs/AI.md](docs/AI.md)                             | Provider models and consensus              |
| [docs/AUTH.md](docs/AUTH.md)                         | Auth + demo mode                           |

## Collaboration quick start

```bash
git clone https://github.com/turki2003-AIC/promptin.git
cd promptin
git checkout -b feature/team-development
npm install
cp .env.example .env.local
# fill keys locally
npm run dev:clean
```

Never commit `.env.local`. Never develop long-lived work directly on `main`.

## Roadmap (summary)

Supabase sync · Google OAuth · cloud profiles · prompt sharing · teams · marketplace · admin · notifications · deploy.

Full list: [docs/ROADMAP.md](docs/ROADMAP.md).

## License

Private collaborative project — rights reserved by the PromptIn team.
