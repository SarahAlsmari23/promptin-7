export type AuthActionResult =
  | { success: true; message?: string; redirectTo?: string }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

export function authSuccess(
  message?: string,
  redirectTo?: string,
): AuthActionResult {
  return { success: true, message, redirectTo };
}

export function authFailure(
  error: string,
  fieldErrors?: Record<string, string[]>,
): AuthActionResult {
  return { success: false, error, fieldErrors };
}

export function mapSupabaseAuthError(message: string): string {
  const normalized = message.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "Invalid email or password.";
  }

  if (normalized.includes("email not confirmed")) {
    return "Please verify your email before signing in.";
  }

  if (normalized.includes("user already registered")) {
    return "An account with this email already exists.";
  }

  if (normalized.includes("password")) {
    return "Password does not meet the security requirements.";
  }

  if (normalized.includes("rate limit")) {
    return "Too many attempts. Please wait a moment and try again.";
  }

  return message || "Something went wrong. Please try again.";
}
