import "server-only";

import { headers } from "next/headers";
import { ZodError } from "zod";

import { AI_LIMITS } from "@/features/ai/config/provider-config";
import { requireAiUserSession } from "@/features/ai/server/require-session";
import { isAiServiceError } from "@/features/ai/utils/errors";
import { enforceRateLimit } from "@/features/ai/utils/rate-limit";
import { apiFailure } from "@/services/api/responses";

export async function guardAiRoute() {
  const session = await requireAiUserSession();
  if (!session.ok) {
    return apiFailure("UNAUTHORIZED", session.message, {
      status: session.status,
    });
  }

  const headerStore = await headers();
  const ip =
    headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerStore.get("x-real-ip") ||
    "local";

  const limit = enforceRateLimit(`ai:${ip}`, AI_LIMITS.maxRequestsPerMinute);

  if (!limit.ok) {
    return apiFailure(
      "RATE_LIMIT",
      `Too many AI requests. Retry in ${limit.retryAfterSec}s.`,
      { status: 429 },
    );
  }

  return null;
}

export function toAiHttpError(error: unknown) {
  if (error instanceof ZodError) {
    return apiFailure(
      "VALIDATION_ERROR",
      error.issues[0]?.message ?? "Invalid request.",
      { status: 400 },
    );
  }

  if (isAiServiceError(error)) {
    const status =
      error.code === "INVALID_KEY"
        ? 503
        : error.code === "RATE_LIMIT"
          ? 429
          : error.code === "TIMEOUT"
            ? 504
            : error.code === "PROVIDER_UNAVAILABLE"
              ? 503
              : 502;

    return apiFailure(error.code, error.message, { status });
  }

  return apiFailure("UNKNOWN", "AI request failed.", { status: 500 });
}
