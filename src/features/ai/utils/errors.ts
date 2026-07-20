import type { AiErrorCode, AiProviderId } from "@/features/ai/types";

export class AiServiceError extends Error {
  readonly code: AiErrorCode;
  readonly providerId?: AiProviderId;
  readonly retryable: boolean;
  readonly cause?: unknown;

  constructor(
    message: string,
    options: {
      code: AiErrorCode;
      providerId?: AiProviderId;
      retryable?: boolean;
      cause?: unknown;
    },
  ) {
    super(message);
    this.name = "AiServiceError";
    this.code = options.code;
    this.providerId = options.providerId;
    this.retryable = options.retryable ?? false;
    this.cause = options.cause;
  }
}

export function isAiServiceError(error: unknown): error is AiServiceError {
  return error instanceof AiServiceError;
}

export function providerUnavailable(
  providerId: AiProviderId,
  message = "Provider is unavailable.",
) {
  return new AiServiceError(message, {
    code: "PROVIDER_UNAVAILABLE",
    providerId,
    retryable: true,
  });
}

export function rateLimitError(providerId: AiProviderId) {
  return new AiServiceError("Provider rate limit reached.", {
    code: "RATE_LIMIT",
    providerId,
    retryable: true,
  });
}

export function invalidKeyError(providerId: AiProviderId) {
  return new AiServiceError("Provider API key is missing or invalid.", {
    code: "INVALID_KEY",
    providerId,
    retryable: false,
  });
}

export function timeoutError(providerId: AiProviderId) {
  return new AiServiceError("Provider request timed out.", {
    code: "TIMEOUT",
    providerId,
    retryable: true,
  });
}

export function emptyResponseError(providerId: AiProviderId) {
  return new AiServiceError("Provider returned an empty response.", {
    code: "EMPTY_RESPONSE",
    providerId,
    retryable: true,
  });
}

export function networkFailureError(providerId: AiProviderId, cause?: unknown) {
  return new AiServiceError("Network failure while contacting provider.", {
    code: "NETWORK_FAILURE",
    providerId,
    retryable: true,
    cause,
  });
}

export function unsupportedOperationError(
  providerId: AiProviderId,
  operation: string,
) {
  return new AiServiceError(
    `Operation "${operation}" is not supported by this provider.`,
    {
      code: "UNSUPPORTED_OPERATION",
      providerId,
      retryable: false,
    },
  );
}
