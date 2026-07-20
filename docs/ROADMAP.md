# PromptIn Roadmap

Upcoming phases after the current local-first MVP.

## Phase 1 — Supabase foundation

- Wire env-configured Supabase clients for real sessions
- Apply/extend SQL migrations
- Replace demo-only identity with authenticated users (keep demo until verified)
- Cloud-backed profiles

## Phase 2 — Google OAuth

- Complete Google provider setup in Supabase
- Callback hardening + account linking
- Avatar/name sync into profiles

## Phase 3 — Cloud Sync

- Sync prompts + versions across devices
- Conflict strategy (last-write / version append)
- Offline-first queue (IndexedDB → sync)

## Phase 4 — Real User Profiles

- Editable profile, preferences, subscription tier
- Default tone/language settings
- Onboarding for graduates / job seekers

## Phase 5 — Prompt Sharing

- Share a prompt version via link
- Visibility: private / unlisted / shared
- Optional view-only recipients

## Phase 6 — Team Collaboration

- Workspaces / teams
- Shared prompt folders
- Role-based access (owner/editor/viewer)

## Phase 7 — Public Prompt Marketplace

- Publish curated/public templates (separate from official library)
- Ratings, categories, licensing
- Distinct from PromptIn’s official gallery

## Phase 8 — Admin Panel

- Content moderation
- Catalog publishing tools
- Usage / abuse monitoring

## Phase 9 — Notifications

- Optimize finished / sync conflicts
- Weekly coaching summary email (opt-in)
- In-app notification center

## Phase 10 — Performance Optimization

- Route/code splitting audits
- IndexedDB query batching
- AI request timeouts/retries polish
- Image/font budgets

## Phase 11 — Deployment

- Production hosting (e.g. Vercel)
- Preview environments per PR
- Secret management + monitoring
- Disable demo auth in production builds (already enforced by NODE_ENV)

## Continuous

- Improve Studio / Analyzer / Library / Analytics UX
- Expand official prompt catalog when source files are provided
- Keep Gemini + Groq dual path and consensus
- Maintain repository interfaces during migrations
