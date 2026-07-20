# PromptIn Development Workflow

This document prevents the recurring **CSS / Tailwind / raw-HTML** regression.

## Root cause (confirmed)

Symptoms (unstyled HTML, missing Tailwind, oversized SVGs) appear when the browser HTML references a CSS chunk such as:

`/_next/static/css/app/layout.css?...`

…but that file returns **404** from a corrupted or half-written `.next` cache.

Primary trigger in this workspace:

1. **`npm run build` and `npm run dev` sharing the same `.next` directory at the same time**
2. Interrupted builds / Force-killed Node processes leaving incomplete manifests
3. **Multiple `next dev` instances** racing on one `.next` folder
4. **OneDrive Desktop sync** can briefly lock or partially sync generated `.next` artifacts (project path: `OneDrive\Desktop\promptin`)

Source layout, Tailwind, and PostCSS were verified healthy:

- `src/app/layout.tsx` imports `@/styles/globals.css`
- `src/styles/globals.css` starts with `@import "tailwindcss"`
- `postcss.config.mjs` uses `@tailwindcss/postcss`
- No Analytics `layout.tsx` bypasses the root shell

## Hard rules

1. **Never run `build` and `dev` at the same time.**
2. **Stop the dev server before running `npm run build`.**
3. After an interrupted build, or if styles vanish: **delete `.next`**, then start a single `dev` again.
4. Run **only one** Next.js dev server for this repo.
5. Prefer a **non-OneDrive** project path for day-to-day work, e.g. `C:\Projects\promptin` (move only with explicit permission).

## Safe daily commands

### Clean start (recommended after cache corruption)

```bash
npm run dev:clean
```

This removes `.next` and `node_modules/.cache`, then starts one `next dev`. It does **not** delete `node_modules`, source, or `.env.local`.

### Normal start

```bash
npm run dev
```

### Quality gate (never while `dev` is running)

```bash
# 1) Stop dev first (Ctrl+C)
npm run lint
npm run typecheck
npm run build
# 2) Stop after build finishes
# 3) Optional clean before starting dev again:
npm run dev:clean
```

## If styles disappear again

1. Confirm CSS request status in Network: `layout.css` must be **200**, not 404/500.
2. Stop all PromptIn `next`/`npm run dev` processes.
3. Delete `.next` (and optionally `node_modules/.cache`).
4. Start **one** server with `npm run dev:clean`.
5. Hard-refresh the browser.

## OneDrive note

Keeping the repo under OneDrive increases the chance of stale or locked generated files. A permanent local clone at `C:\Projects\promptin` is the strongest prevention after stopping concurrent build/dev. Do not move the project without owner approval.

## Chart sizing note

Analytics chart SVGs include inline `width`/`height`/`maxWidth` fallbacks so they cannot expand to viewport scale if CSS fails to load. That is a safety net — always restore CSS via a clean `.next` rather than relying on unstyled fallbacks.
