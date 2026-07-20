# PromptIn Handoff

This document prepares a teammate to continue long-term development on the PromptIn MVP.

## Product summary

PromptIn is a LinkedIn-focused prompt engineering product. Users craft prompts in Prompt Studio, score/improve them in Prompt Analyzer with Gemini + Groq consensus, browse an official Prompt Library, save versions locally, and view analytics coaching insights.

## Completed modules

| Module                  | Location                             | Status                    |
| ----------------------- | ------------------------------------ | ------------------------- |
| Landing page            | `src/features/marketing`             | Complete                  |
| Auth architecture       | `src/features/auth`                  | Scaffolded + demo mode    |
| Demo authentication     | `src/features/auth/demo`             | Temporary, dev-only       |
| Dashboard               | `src/features/dashboard`             | Complete                  |
| Prompt Studio           | `src/features/prompt-studio`         | Complete                  |
| Prompt Engine           | `src/features/prompt-engine`         | Complete                  |
| Prompt Analyzer         | `src/features/prompt-analyzer`       | Complete                  |
| Optimization            | `/api/ai/improve` + analyzer UI      | Complete                  |
| Version History         | `src/features/prompt-versions`       | Complete (IndexedDB)      |
| Prompt Library          | `src/features/prompt-library`        | Complete (config catalog) |
| My Prompts              | `src/features/prompt-versions` UI    | Complete                  |
| Analytics + AI Insights | `src/features/analytics`             | Complete (local compute)  |
| AI layer                | `src/features/ai` + `src/app/api/ai` | Gemini + Groq live        |

## Temporary systems

### Demo Authentication

- Enabled only when `NODE_ENV=development` **and** `NEXT_PUBLIC_DEMO_AUTH=true`
- Cookie: `promptin_demo_auth` (httpOnly)
- Does not create Supabase users
- Keep until real auth is verified end-to-end
- Details: [AUTH.md](./AUTH.md)

### IndexedDB persistence

Local-first MVP storage (not Supabase yet):

| DB                         | Purpose                                     |
| -------------------------- | ------------------------------------------- |
| `promptin_prompt_versions` | Prompt records + versions                   |
| `promptin_prompt_library`  | Library favorites / recent                  |
| `promptin_analytics`       | Analytics prefs, goals, achievement unlocks |

Preserve repository interfaces when migrating to Supabase so UI stays decoupled.

## Feature notes

### Prompt Library

- Official curated gallery from imported PromptIn collection
- Config: `src/features/prompt-library/data/imported-catalog.json`
- Import report: [PROMPT_LIBRARY_IMPORT.md](./PROMPT_LIBRARY_IMPORT.md)
- Attachments 2–3 were missing at import time; do not invent replacements
- Raw PDF extract is gitignored; do not commit source PDFs

### Prompt Studio

- Guided category → template → interview → review flow
- Templates under `src/features/prompt-studio/config/templates`
- Library can hand off into Studio via `library:` dynamic templates
- Draft state persisted with Zustand

### Prompt Analyzer

- RCTCF scoring, dual-provider analysis, recruiter view
- Optimize + version compare + history panels
- Uses existing AI routes; do not duplicate provider logic

### Optimization + Version History

- Improve: Gemini generates (default), Groq reviews (default)
- Versions track `source`: `original` | `manual_edit` | `ai_optimized` | `restored`
- Scores stored on each version for analytics

### Analytics

- Computed from local repositories (no extra AI calls for insights)
- Insights are deterministic rule-based coaching
- Charts are custom SVG (no chart library dependency)
- See [DEVELOPMENT.md](./DEVELOPMENT.md) for CSS/cache workflow

### AI Layer (Gemini + Groq + Consensus)

- Server-only keys
- Consensus = average of both provider scores when both succeed
- Health endpoint: `/api/ai/health`
- Do not remove Gemini or Groq
- Details: [AI.md](./AI.md)

## Architecture decisions

1. **Feature-first folders** under `src/features/*`
2. **Repository pattern** for IndexedDB (swap later for Supabase)
3. **Server-side AI** only — never expose keys to the browser
4. **Demo auth** is a temporary local bypass, not production auth
5. **Library is curated config**, not a public marketplace
6. **One Next.js process** — never run `build` and `dev` together

## Development workflow

```bash
git checkout -b feature/<topic>
npm install
cp .env.example .env.local   # fill locally
npm run dev:clean
# work → PR into main
```

Stop `dev` before `npm run build`. Prefer `npm run dev:clean` after interrupted builds.

## Known limitations

- No cloud sync yet (device-local IndexedDB)
- Supabase profiles migration exists but full product sync is not wired
- Prompt Library was imported from one of three intended source files
- Generation latency in analytics is estimated when timestamps allow
- Recruiter sub-dimension bars use content heuristics when detailed metrics are not persisted
- OneDrive Desktop paths can corrupt `.next` CSS chunks — prefer `C:\Projects\promptin`

## Future roadmap

See [ROADMAP.md](./ROADMAP.md) and [SUPABASE_HANDOFF.md](./SUPABASE_HANDOFF.md).

## Team rules (summary)

Allowed: improve UI, refactor, add features, implement Supabase, fix bugs.

Not allowed: commit secrets, remove Gemini/Groq, remove demo mode before real auth works, tightly couple UI to Supabase, move AI keys client-side.

Full guide: [CONTRIBUTING.md](./CONTRIBUTING.md).
