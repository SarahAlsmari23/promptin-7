import "server-only";

import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";

import { routes } from "@/config/routes";
import { getDemoSessionIdentity } from "@/features/auth/demo/session";
import { createSupabaseServerClient } from "@/services/supabase/server";
import type { Profile } from "@/types/database";

async function getSupabaseSessionUser(): Promise<User | null> {
  try {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      return null;
    }

    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return null;
    }

    return user;
  } catch {
    return null;
  }
}

export async function getSessionUser() {
  const supabaseUser = await getSupabaseSessionUser();
  if (supabaseUser) {
    return supabaseUser;
  }

  const demo = await getDemoSessionIdentity();
  return demo?.user ?? null;
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const demo = await getDemoSessionIdentity();
  if (demo) {
    return demo.profile;
  }

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const user = await getSupabaseSessionUser();

  if (!user) {
    return null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data;
}

export async function requireUser(redirectTo = routes.auth.login) {
  const user = await getSessionUser();

  if (!user) {
    redirect(redirectTo);
  }

  return user;
}

export async function getWorkspaceIdentity() {
  const demo = await getDemoSessionIdentity();
  if (demo) {
    return {
      user: demo.user,
      profile: demo.profile,
      isDemo: true,
    };
  }

  const user = await requireUser(routes.auth.login);
  const profile = await ensureProfileForUser(user.id);

  return {
    user,
    profile,
    isDemo: false,
  };
}

export async function ensureProfileForUser(userId: string) {
  const demo = await getDemoSessionIdentity();
  if (demo && demo.user.id === userId) {
    return demo.profile;
  }

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.id !== userId) {
    return null;
  }

  const avatarUrl =
    (user.user_metadata?.avatar_url as string | undefined) ??
    (user.user_metadata?.picture as string | undefined) ??
    null;

  const existing = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (existing.data) {
    // A profile created before the OAuth provider had a photo on file (or
    // with a since-changed one) would otherwise keep a stale/null
    // avatar_url forever — resync it whenever the provider has a current
    // value that differs from what's stored.
    if (avatarUrl && existing.data.avatar_url !== avatarUrl) {
      const { data: updated } = await supabase
        .from("profiles")
        .update({ avatar_url: avatarUrl })
        .eq("id", userId)
        .select("*")
        .single();
      return updated ?? existing.data;
    }
    return existing.data;
  }

  const provider =
    (user.app_metadata?.provider as string | undefined) ??
    (user.user_metadata?.provider as string | undefined) ??
    "email";

  const fullName =
    (user.user_metadata?.full_name as string | undefined) ??
    (user.user_metadata?.name as string | undefined) ??
    user.email?.split("@")[0] ??
    "PromptIn User";

  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: user.id,
        email: user.email ?? "",
        full_name: fullName,
        avatar_url: avatarUrl,
        provider,
        preferences: {},
        subscription: "free",
      },
      { onConflict: "id" },
    )
    .select("*")
    .single();

  if (error) {
    return null;
  }

  return data;
}
