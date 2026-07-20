import "server-only";

import { cookies } from "next/headers";

import {
  DEMO_AUTH_COOKIE,
  DEMO_AUTH_COOKIE_VALUE,
  isDemoAuthEnabled,
  isDemoSessionCookieValue,
} from "@/features/auth/demo/constants";
import {
  createDemoProfile,
  createDemoSupabaseUser,
} from "@/features/auth/demo/user";

const DEMO_COOKIE_OPTIONS = {
  path: "/",
  sameSite: "lax" as const,
  httpOnly: true,
  secure: false,
  maxAge: 60 * 60 * 24 * 14,
};

export async function hasDemoSession(): Promise<boolean> {
  if (!isDemoAuthEnabled()) {
    return false;
  }

  const cookieStore = await cookies();
  return isDemoSessionCookieValue(cookieStore.get(DEMO_AUTH_COOKIE)?.value);
}

export async function setDemoSessionCookie(): Promise<void> {
  if (!isDemoAuthEnabled()) {
    throw new Error("Demo authentication is disabled.");
  }

  const cookieStore = await cookies();
  cookieStore.set(
    DEMO_AUTH_COOKIE,
    DEMO_AUTH_COOKIE_VALUE,
    DEMO_COOKIE_OPTIONS,
  );
}

export async function clearDemoSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(DEMO_AUTH_COOKIE, "", {
    ...DEMO_COOKIE_OPTIONS,
    maxAge: 0,
  });
}

export async function getDemoSessionIdentity() {
  if (!(await hasDemoSession())) {
    return null;
  }

  return {
    user: createDemoSupabaseUser(),
    profile: createDemoProfile(),
    isDemo: true as const,
  };
}
