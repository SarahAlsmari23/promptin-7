import type { AiProviderId } from "@/features/ai/types";
import {
  AiServiceError,
  invalidKeyError,
  networkFailureError,
  providerUnavailable,
  rateLimitError,
  timeoutError,
} from "@/features/ai/utils/errors";

export function mapProviderSdkError(
  providerId: AiProviderId,
  error: unknown,
): AiServiceError {
  if (error instanceof AiServiceError) {
    return error;
  }

  const message =
    error instanceof Error ? error.message.toLowerCase() : String(error);

  if (
    message.includes("api key") ||
    message.includes("incorrect api key") ||
    message.includes("invalid_api_key") ||
    message.includes("401") ||
    message.includes("unauthorized")
  ) {
    return invalidKeyError(providerId);
  }

  if (
    message.includes("rate limit") ||
    message.includes("429") ||
    message.includes("quota")
  ) {
    return rateLimitError(providerId);
  }

  if (message.includes("timeout") || message.includes("timed out")) {
    return timeoutError(providerId);
  }

  if (
    message.includes("fetch failed") ||
    message.includes("network") ||
    message.includes("econnrefused") ||
    message.includes("enotfound")
  ) {
    return networkFailureError(providerId, error);
  }

  if (message.includes("not configured") || message.includes("unavailable")) {
    return providerUnavailable(
      providerId,
      error instanceof Error ? error.message : undefined,
    );
  }

  // Retired / blocked model IDs (e.g. Gemini "no longer available to new users").
  if (
    message.includes("no longer available") ||
    message.includes("is not found") ||
    message.includes("not found") ||
    (message.includes("model") && message.includes("404")) ||
    message.includes("decommissioned")
  ) {
    const hint =
      providerId === "gemini"
        ? " Update GOOGLE_GEMINI_MODEL to a supported low-cost model (see docs/AI.md)."
        : providerId === "groq"
          ? " Update GROQ_MODEL to a supported text model (see docs/AI.md)."
          : "";
    return providerUnavailable(
      providerId,
      `Configured model is unavailable.${hint}`,
    );
  }

  return new AiServiceError(
    error instanceof Error ? error.message : "Provider request failed.",
    {
      code: "UNKNOWN",
      providerId,
      retryable: true,
      cause: error,
    },
  );
}
