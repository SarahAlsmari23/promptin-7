import { NextResponse, type NextRequest } from "next/server";

import { routes } from "@/config/routes";
import { ensureProfileForUser } from "@/features/auth/lib/session";
import { createSupabaseServerClient } from "@/services/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? routes.dashboard;
  const safeNext = next.startsWith("/") ? next : routes.dashboard;

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      await ensureProfileForUser(data.user.id);
      return NextResponse.redirect(`${origin}${safeNext}`);
    }
  }

  const loginUrl = new URL(routes.auth.login, origin);
  loginUrl.searchParams.set("error", "auth_callback_failed");
  return NextResponse.redirect(loginUrl);
}
