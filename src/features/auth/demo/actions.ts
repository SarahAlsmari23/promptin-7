"use server";

import { routes } from "@/config/routes";
import {
  authFailure,
  authSuccess,
  type AuthActionResult,
} from "@/features/auth/lib/errors";
import { isDemoAuthEnabled } from "@/features/auth/demo/constants";
import {
  clearDemoSessionCookie,
  setDemoSessionCookie,
} from "@/features/auth/demo/session";

export async function startDemoSessionAction(): Promise<AuthActionResult> {
  if (!isDemoAuthEnabled()) {
    return authFailure(
      "Demo authentication is only available in local development.",
    );
  }

  await setDemoSessionCookie();

  return authSuccess(
    "Welcome to the PromptIn demo workspace.",
    routes.dashboard,
  );
}

export async function clearDemoSessionAction(): Promise<void> {
  await clearDemoSessionCookie();
}
