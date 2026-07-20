/**
 * Development-only demo authentication.
 * Isolated so it can be deleted after Supabase is configured.
 *
 * NEVER enable in production. Both checks are required:
 * - process.env.NODE_ENV === "development"
 * - process.env.NEXT_PUBLIC_DEMO_AUTH === "true"
 */

export const DEMO_AUTH_COOKIE = "promptin_demo_auth";
export const DEMO_AUTH_COOKIE_VALUE = "active";

export const DEMO_USER = {
  id: "00000000-0000-4000-a000-0000000000d1",
  email: "turki@promptin.demo",
  fullName: "Turki Albalawi",
  firstName: "Turki",
  initials: "TA",
  role: "AI Graduate",
  plan: "Pro Demo",
  provider: "demo",
} as const;

export type DemoUser = typeof DEMO_USER;

/** True only in local development when the demo flag is explicitly enabled. */
export function isDemoAuthEnabled(): boolean {
  if (process.env.NODE_ENV === "production") {
    return false;
  }

  return process.env.NEXT_PUBLIC_DEMO_AUTH === "true";
}

export function isDemoSessionCookieValue(
  value: string | undefined | null,
): boolean {
  return value === DEMO_AUTH_COOKIE_VALUE;
}
