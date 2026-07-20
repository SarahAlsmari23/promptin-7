# PromptIn Authentication

## Configuration check

PromptIn detects missing Supabase public env vars automatically.

Required:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Optional but recommended:

- `NEXT_PUBLIC_APP_URL`

If either required value is missing, auth pages show a configuration banner and auth actions return a clear error instead of crashing.

## Development demo auth

Temporary local bypass while Supabase is not configured.

Set in `.env.local`:

```bash
NEXT_PUBLIC_DEMO_AUTH=true
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Both conditions are required:

- `NODE_ENV === "development"`
- `NEXT_PUBLIC_DEMO_AUTH === "true"`

When enabled, `/login` shows **Continue with Demo Account**. The session is stored in an httpOnly cookie (`promptin_demo_auth`) and never creates Supabase records. Production builds always disable this path.

Remove the demo module under `src/features/auth/demo/` after real auth is configured.

## Setup

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local` and fill:

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

3. Run the SQL migration in `supabase/migrations/20260716120000_profiles.sql`.
4. In Supabase Auth settings:
   - Enable Email provider
   - Enable Google provider
   - Add redirect URL: `http://localhost:3000/auth/callback`
5. Confirm email templates point to your app URL when needed.
6. Restart `npm run dev` after editing env vars.

## Routes

| Path               | Purpose                            |
| ------------------ | ---------------------------------- |
| `/login`           | Email + Google sign in             |
| `/register`        | Create account                     |
| `/forgot-password` | Request reset email                |
| `/reset-password`  | Set new password (from email link) |
| `/verify-email`    | Email verification instructions    |
| `/auth/callback`   | OAuth / magic-link exchange        |
| `/dashboard`       | Protected workspace shell          |

## Flow

1. User signs in with Google or email/password.
2. Supabase issues a session cookie via SSR helpers.
3. Middleware refreshes the session and guards `/dashboard`.
4. First login creates a `profiles` row via DB trigger (with server-side fallback).
5. Authenticated users landing on auth pages are redirected to `/dashboard`.
