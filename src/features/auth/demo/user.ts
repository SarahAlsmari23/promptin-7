import type { User } from "@supabase/supabase-js";

import { DEMO_USER } from "@/features/auth/demo/constants";
import type { Profile } from "@/types/database";

export function createDemoSupabaseUser(): User {
  const now = new Date().toISOString();

  return {
    id: DEMO_USER.id,
    aud: "authenticated",
    role: "authenticated",
    email: DEMO_USER.email,
    email_confirmed_at: now,
    phone: "",
    confirmed_at: now,
    last_sign_in_at: now,
    app_metadata: {
      provider: DEMO_USER.provider,
      providers: [DEMO_USER.provider],
    },
    user_metadata: {
      full_name: DEMO_USER.fullName,
      name: DEMO_USER.fullName,
      role: DEMO_USER.role,
      plan: DEMO_USER.plan,
      provider: DEMO_USER.provider,
      initials: DEMO_USER.initials,
    },
    identities: [],
    created_at: now,
    updated_at: now,
    is_anonymous: false,
  };
}

export function createDemoProfile(): Profile {
  const now = new Date().toISOString();

  return {
    id: DEMO_USER.id,
    email: DEMO_USER.email,
    full_name: DEMO_USER.fullName,
    avatar_url: null,
    provider: DEMO_USER.provider,
    preferences: {
      role: DEMO_USER.role,
      plan: DEMO_USER.plan,
      demo: true,
    },
    subscription: "pro",
    created_at: now,
    updated_at: now,
  };
}
