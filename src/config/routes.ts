export const routes = {
  home: "/",
  dashboard: "/dashboard",
  studio: "/dashboard/studio",
  studioPreview: "/dashboard/studio/preview",
  /** @deprecated Use routes.studio — kept for link compatibility */
  wizard: "/dashboard/studio",
  analyzer: "/dashboard/analyzer",
  library: "/dashboard/library",
  prompts: "/dashboard/prompts",
  analytics: "/dashboard/analytics",
  settings: "/dashboard/settings",
  auth: {
    login: "/login",
    register: "/register",
    forgotPassword: "/forgot-password",
    resetPassword: "/reset-password",
    verifyEmail: "/verify-email",
    callback: "/auth/callback",
    logout: "/logout",
  },
  api: {
    health: "/api/health",
    ai: {
      generate: "/api/ai/generate",
      analyze: "/api/ai/analyze",
      improve: "/api/ai/improve",
      health: "/api/ai/health",
    },
  },
} as const;

export const AUTH_ROUTES = [
  routes.auth.login,
  routes.auth.register,
  routes.auth.forgotPassword,
  routes.auth.resetPassword,
  routes.auth.verifyEmail,
] as const;

export const PROTECTED_PREFIXES = [routes.dashboard] as const;
