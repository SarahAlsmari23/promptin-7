"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { routes } from "@/config/routes";
import {
  authFailure,
  authSuccess,
  mapSupabaseAuthError,
  type AuthActionResult,
} from "@/features/auth/lib/errors";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/features/auth/lib/schemas";
import { ensureProfileForUser } from "@/features/auth/lib/session";
import { createSupabaseServerClient } from "@/services/supabase/server";

const REMEMBER_COOKIE = "promptin_remember_me";
const MISSING_SUPABASE_CONFIG =
  "Authentication is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.";

async function getOrigin() {
  const headerStore = await headers();
  const origin = headerStore.get("origin");
  if (origin) return origin;

  const host = headerStore.get("host");
  const protocol = host?.includes("localhost") ? "http" : "https";
  if (host) return `${protocol}://${host}`;

  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

function fieldErrorsFromZod(error: {
  flatten: () => { fieldErrors: Record<string, string[] | undefined> };
}) {
  const flattened = error.flatten().fieldErrors;
  const result: Record<string, string[]> = {};

  Object.entries(flattened).forEach(([key, value]) => {
    if (value && value.length > 0) {
      result[key] = value;
    }
  });

  return result;
}

async function getAuthClient() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return null;
  }

  return createSupabaseServerClient();
}

async function setRememberPreference(rememberMe: boolean) {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  cookieStore.set(REMEMBER_COOKIE, rememberMe ? "1" : "0", {
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    maxAge: rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 12,
  });
}

export async function loginAction(input: unknown): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    return authFailure(
      "Please fix the highlighted fields.",
      fieldErrorsFromZod(parsed.error),
    );
  }

  const supabase = await getAuthClient();
  if (!supabase) {
    return authFailure(MISSING_SUPABASE_CONFIG);
  }

  const { email, password, rememberMe } = parsed.data;

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return authFailure(mapSupabaseAuthError(error.message));
  }

  if (!data.user) {
    return authFailure("Unable to sign in. Please try again.");
  }

  await setRememberPreference(rememberMe);
  await ensureProfileForUser(data.user.id);

  return authSuccess("Welcome back.", routes.dashboard);
}

export async function registerAction(
  input: unknown,
): Promise<AuthActionResult> {
  const parsed = registerSchema.safeParse(input);

  if (!parsed.success) {
    return authFailure(
      "Please fix the highlighted fields.",
      fieldErrorsFromZod(parsed.error),
    );
  }

  const supabase = await getAuthClient();
  if (!supabase) {
    return authFailure(MISSING_SUPABASE_CONFIG);
  }

  const { fullName, email, password } = parsed.data;
  const origin = await getOrigin();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}${routes.auth.callback}?next=${routes.dashboard}`,
      data: {
        full_name: fullName,
        provider: "email",
      },
    },
  });

  if (error) {
    return authFailure(mapSupabaseAuthError(error.message));
  }

  if (data.user) {
    await ensureProfileForUser(data.user.id);
  }

  if (data.session) {
    return authSuccess("Account created successfully.", routes.dashboard);
  }

  return authSuccess(
    "Check your email to verify your account before signing in.",
    `${routes.auth.verifyEmail}?email=${encodeURIComponent(email)}`,
  );
}

export async function forgotPasswordAction(
  input: unknown,
): Promise<AuthActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);

  if (!parsed.success) {
    return authFailure(
      "Please fix the highlighted fields.",
      fieldErrorsFromZod(parsed.error),
    );
  }

  const supabase = await getAuthClient();
  if (!supabase) {
    return authFailure(MISSING_SUPABASE_CONFIG);
  }

  const origin = await getOrigin();

  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: `${origin}${routes.auth.resetPassword}`,
    },
  );

  if (error) {
    return authFailure(mapSupabaseAuthError(error.message));
  }

  return authSuccess(
    "If an account exists for that email, a reset link has been sent.",
  );
}

export async function resetPasswordAction(
  input: unknown,
): Promise<AuthActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);

  if (!parsed.success) {
    return authFailure(
      "Please fix the highlighted fields.",
      fieldErrorsFromZod(parsed.error),
    );
  }

  const supabase = await getAuthClient();
  if (!supabase) {
    return authFailure(MISSING_SUPABASE_CONFIG);
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return authFailure(mapSupabaseAuthError(error.message));
  }

  return authSuccess("Your password has been updated.", routes.auth.login);
}

export async function logoutAction() {
  const { clearDemoSessionCookie } =
    await import("@/features/auth/demo/session");
  const { isDemoAuthEnabled } = await import("@/features/auth/demo/constants");

  await clearDemoSessionCookie();

  const supabase = await getAuthClient();
  if (supabase) {
    await supabase.auth.signOut();
  }

  if (isDemoAuthEnabled()) {
    redirect(`${routes.auth.login}?demo_logout=1`);
  }

  redirect(routes.auth.login);
}

export async function signInWithGoogleAction(): Promise<AuthActionResult> {
  const supabase = await getAuthClient();
  if (!supabase) {
    return authFailure(MISSING_SUPABASE_CONFIG);
  }

  const origin = await getOrigin();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}${routes.auth.callback}?next=${routes.dashboard}`,
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
    },
  });

  if (error) {
    return authFailure(mapSupabaseAuthError(error.message));
  }

  if (!data.url) {
    return authFailure("Unable to start Google sign-in.");
  }

  redirect(data.url);
}

export async function resendVerificationAction(
  email: string,
): Promise<AuthActionResult> {
  const parsed = forgotPasswordSchema.safeParse({ email });

  if (!parsed.success) {
    return authFailure("Enter a valid email address.");
  }

  const supabase = await getAuthClient();
  if (!supabase) {
    return authFailure(MISSING_SUPABASE_CONFIG);
  }

  const origin = await getOrigin();

  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data.email,
    options: {
      emailRedirectTo: `${origin}${routes.auth.callback}?next=${routes.dashboard}`,
    },
  });

  if (error) {
    return authFailure(mapSupabaseAuthError(error.message));
  }

  return authSuccess("Verification email sent.");
}
