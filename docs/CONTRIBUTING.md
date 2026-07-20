# Contributing to PromptIn

Thank you for collaborating on PromptIn. This guide keeps the MVP safe, reviewable, and easy to extend.

## Branch strategy

Never develop long-lived work directly on `main`.

```
main
 └── feature/team-development   (recommended first branch)
 └── feature/supabase
 └── feature/auth
 └── feature/dashboard
 └── feature/prompt-library
 └── feature/analytics
 └── feature/settings
 └── fix/<bug-name>
 └── refactor/<area>
```

Workflow:

1. `git checkout main && git pull`
2. `git checkout -b feature/<topic>`
3. Implement + test locally
4. Open a Pull Request into `main`
5. Review → merge

## Commit message guidelines

Prefer concise, imperative subjects focused on **why**:

```
add library studio handoff for curated templates
fix analyzer consensus when one provider fails
update dashboard quick analytics empty state
```

Avoid noisy messages like `update` / `fix stuff`.

## Pull Request checklist

- [ ] No secrets (`.env.local`, API keys, tokens)
- [ ] `npm run lint` passes
- [ ] `npm run typecheck` passes
- [ ] `npm run build` passes (**stop `dev` first**)
- [ ] Demo mode still works when Supabase is unset
- [ ] Gemini + Groq paths still work (or documented mock)
- [ ] Repository interfaces preserved if storage changed
- [ ] UI changes match existing PromptIn visual language
- [ ] Docs updated when architecture/behavior changes

## Coding standards

- TypeScript strictness as configured in the repo
- Prefer small, focused modules over mega-files
- Match existing formatting (Prettier + ESLint via husky/lint-staged)
- Avoid drive-by refactors unrelated to the PR
- Do not redesign landing/auth/studio/analyzer/library unless the task requires it

## Folder architecture

```
src/
  app/                 # routes + API only
  features/<domain>/   # feature UI, hooks, repos, types
  components/          # shared primitives
  config/              # routes, env, site
  providers/           # Query/Theme/Toast
  lib/                 # cross-cutting helpers
  styles/              # globals + tokens
```

### Naming conventions

- Components: `PascalCase.tsx`
- Hooks: `use-*.ts`
- Repositories: `*-repository.ts`
- Schemas: `*-schemas.ts`
- Types: `types/index.ts` or colocated `types.ts`

### Component organization

Keep presentational UI near the feature. Promote to `src/components` only when reused by 2+ domains.

### Repository pattern

- UI talks to repository/hooks, not IndexedDB APIs directly
- Keep method names stable when swapping IndexedDB → Supabase
- Prefer adapter layers over rewriting every component

### Server / client separation

- AI keys and provider SDKs stay server-side (`src/features/ai`, `src/app/api/ai`)
- Mark client components with `"use client"` only when needed
- Never prefix AI secrets with `NEXT_PUBLIC_`

### Environment handling

1. Copy `.env.example` → `.env.local`
2. Fill placeholders locally
3. Never commit `.env.local`
4. Document new env vars in `.env.example` + README/docs

## How to safely add features

1. Create `src/features/<name>/` with clear boundaries
2. Add route under `src/app/(workspace)/dashboard/...` if needed
3. Wire nav in `src/features/dashboard/lib/nav.ts` + `src/config/routes.ts`
4. Prefer local repository first if offline MVP is enough
5. Add docs notes in HANDOFF/ARCHITECTURE when the surface is persistent

## How to safely modify existing features

1. Read the feature’s existing hooks/repos before editing UI
2. Preserve public props/interfaces used by other modules
3. Keep Gemini, Groq, Demo Mode, and Version History working
4. Avoid coupling UI forms directly to Supabase client calls — use services/repos
5. If changing analyzer scoring shapes, update version mapping helpers too

## Development hygiene

- One `next dev` only
- Never run `build` while `dev` is running
- Use `npm run dev:clean` after cache corruption
- Prefer a non-OneDrive clone path for reliability

See [DEVELOPMENT.md](./DEVELOPMENT.md).
