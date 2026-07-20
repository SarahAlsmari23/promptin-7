import "server-only";

import { cookies } from "next/headers";

import {
  DEMO_AUTH_COOKIE,
  isDemoAuthEnabled,
  isDemoSessionCookieValue,
} from "@/features/auth/demo/constants";
import { createSupabaseServerClient } from "@/services/supabase/server";

export async function requireAiUserSession(): Promise<
  { ok: true } | { ok: false; status: number; message: string }
> {
  const cookieStore = await cookies();

  if (
    isDemoAuthEnabled() &&
    isDemoSessionCookieValue(cookieStore.get(DEMO_AUTH_COOKIE)?.value)
  ) {
    return { ok: true };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return {
      ok: false,
      status: 401,
      message: "Sign in with the demo account to use AI features.",
    };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        ok: false,
        status: 401,
        message: "Authentication required.",
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      status: 401,
      message: "Authentication required.",
    };
  }
}
