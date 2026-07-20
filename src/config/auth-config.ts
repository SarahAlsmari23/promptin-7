export type AuthConfigStatus = {
  supabaseUrl: boolean;
  supabaseAnonKey: boolean;
  appUrl: boolean;
  isConfigured: boolean;
  missing: string[];
};

export function getAuthConfigStatus(): AuthConfigStatus {
  const supabaseUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const supabaseAnonKey = Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const appUrl = Boolean(process.env.NEXT_PUBLIC_APP_URL);
  const missing: string[] = [];

  if (!supabaseUrl) missing.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!supabaseAnonKey) missing.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");

  return {
    supabaseUrl,
    supabaseAnonKey,
    appUrl,
    isConfigured: missing.length === 0,
    missing,
  };
}
