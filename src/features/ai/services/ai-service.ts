import "server-only";

import { AI_LIMITS } from "@/features/ai/config/provider-config";
import { getProviderRegistry } from "@/features/ai/providers/registry";
import {
  analyzePromptInputSchema,
  generatePromptInputSchema,
  improvePromptInputSchema,
  reviewImproveInputSchema,
  scorePromptInputSchema,
} from "@/features/ai/schemas/ai-schemas";
import type {
  AiProviderId,
  AiServiceOptions,
  AnalyzePromptInput,
  ConsensusAnalyzeResult,
  GeneratePromptInput,
  ImprovePromptInput,
  NormalizedAnalyzeResult,
  NormalizedGenerateResult,
  NormalizedImproveResult,
  NormalizedImproveReviewResult,
  NormalizedScoreResult,
  ProviderHealth,
  ReviewImproveInput,
  ScorePromptInput,
} from "@/features/ai/types";
import { AiServiceError, isAiServiceError } from "@/features/ai/utils/errors";
import { normalizeConsensus } from "@/features/ai/utils/normalize";

type ResolvedAiServiceOptions = {
  defaultProvider: AiProviderId;
  fallbackProvider: AiProviderId | null;
  timeoutMs: number;
  retryCount: number;
};

const DEFAULT_OPTIONS: ResolvedAiServiceOptions = {
  defaultProvider: "gemini",
  fallbackProvider: null,
  timeoutMs: AI_LIMITS.requestTimeoutMs,
  retryCount: 0,
};

/**
 * Single application-facing AI interface.
 * Features call this service — never provider SDKs.
 */
export class AiService {
  private readonly options: ResolvedAiServiceOptions;

  constructor(options: AiServiceOptions = {}) {
    this.options = {
      ...DEFAULT_OPTIONS,
      ...options,
      fallbackProvider:
        options.fallbackProvider === undefined
          ? DEFAULT_OPTIONS.fallbackProvider
          : options.fallbackProvider,
    };
  }

  async generatePrompt(
    input: GeneratePromptInput,
    providerId: AiProviderId = this.options.defaultProvider,
  ): Promise<NormalizedGenerateResult> {
    const parsed = generatePromptInputSchema.parse(input);
    return this.execute(providerId, (provider) =>
      provider.generatePrompt(parsed),
    );
  }

  async analyzePrompt(
    input: AnalyzePromptInput,
    providerId: AiProviderId = this.options.defaultProvider,
  ): Promise<NormalizedAnalyzeResult> {
    const parsed = analyzePromptInputSchema.parse(input);
    return this.execute(providerId, (provider) =>
      provider.analyzePrompt(parsed),
    );
  }

  async improvePrompt(
    input: ImprovePromptInput,
    providerId: AiProviderId = this.options.defaultProvider,
  ): Promise<NormalizedImproveResult> {
    const parsed = improvePromptInputSchema.parse(input);
    return this.execute(providerId, (provider) =>
      provider.improvePrompt(parsed),
    );
  }

  async reviewImprovedPrompt(
    input: ReviewImproveInput,
    providerId: AiProviderId = this.options.defaultProvider,
  ): Promise<NormalizedImproveReviewResult> {
    const parsed = reviewImproveInputSchema.parse(input);
    return this.execute(providerId, (provider) =>
      provider.reviewImprovedPrompt(parsed),
    );
  }

  async scorePrompt(
    input: ScorePromptInput,
    providerId: AiProviderId = this.options.defaultProvider,
  ): Promise<NormalizedScoreResult> {
    const parsed = scorePromptInputSchema.parse(input);
    return this.execute(providerId, (provider) => provider.scorePrompt(parsed));
  }

  async healthCheck(providerId?: AiProviderId): Promise<ProviderHealth[]> {
    const registry = getProviderRegistry();
    const providers = providerId ? [registry.get(providerId)] : registry.list();

    return Promise.all(providers.map((provider) => provider.healthCheck()));
  }

  /** Run analysis on both Gemini + Groq (or any enabled pair). */
  async analyzeWithConsensus(
    input: AnalyzePromptInput,
    providerIds: AiProviderId[] = ["gemini", "groq"],
  ): Promise<ConsensusAnalyzeResult> {
    const parsed = analyzePromptInputSchema.parse(input);
    const results = await Promise.all(
      providerIds.map((id) =>
        this.execute(id, (provider) => provider.analyzePrompt(parsed)),
      ),
    );
    return normalizeConsensus(results);
  }

  /** Compare providers side-by-side without merging. */
  async compareProviders(
    input: AnalyzePromptInput,
    providerIds: AiProviderId[] = ["gemini", "groq"],
  ): Promise<NormalizedAnalyzeResult[]> {
    const parsed = analyzePromptInputSchema.parse(input);
    return Promise.all(
      providerIds.map((id) =>
        this.execute(id, (provider) => provider.analyzePrompt(parsed)),
      ),
    );
  }

  /**
   * Execute with optional fallback. Retries/streaming land in a later phase.
   */
  private async execute<T>(
    providerId: AiProviderId,
    operation: (
      provider: ReturnType<ReturnType<typeof getProviderRegistry>["get"]>,
    ) => Promise<T>,
  ): Promise<T> {
    const registry = getProviderRegistry();
    const attempts = [providerId];

    if (
      this.options.fallbackProvider &&
      this.options.fallbackProvider !== providerId
    ) {
      attempts.push(this.options.fallbackProvider);
    }

    let lastError: unknown;

    for (const attemptId of attempts) {
      try {
        const provider = registry.get(attemptId);
        return await withTimeout(
          operation(provider),
          this.options.timeoutMs,
          attemptId,
        );
      } catch (error) {
        lastError = error;
        if (
          !isRetryable(error) ||
          attemptId === attempts[attempts.length - 1]
        ) {
          throw error;
        }
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new AiServiceError("AI request failed.", {
          code: "UNKNOWN",
          providerId,
          retryable: false,
          cause: lastError,
        });
  }
}

function isRetryable(error: unknown) {
  return isAiServiceError(error) ? error.retryable : false;
}

function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  providerId: AiProviderId,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(
        new AiServiceError("Provider request timed out.", {
          code: "TIMEOUT",
          providerId,
          retryable: true,
        }),
      );
    }, timeoutMs);

    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((error: unknown) => {
        clearTimeout(timer);
        reject(error);
      });
  });
}

let singletonService: AiService | null = null;

export function getAiService() {
  if (!singletonService) {
    singletonService = new AiService();
  }
  return singletonService;
}

export function createAiService(options?: AiServiceOptions) {
  return new AiService(options);
}

/** Convenience facades matching the common interface. */
export async function generatePrompt(
  input: GeneratePromptInput,
  providerId?: AiProviderId,
) {
  return getAiService().generatePrompt(input, providerId);
}

export async function analyzePrompt(
  input: AnalyzePromptInput,
  providerId?: AiProviderId,
) {
  return getAiService().analyzePrompt(input, providerId);
}

export async function improvePrompt(
  input: ImprovePromptInput,
  providerId?: AiProviderId,
) {
  return getAiService().improvePrompt(input, providerId);
}

export async function scorePrompt(
  input: ScorePromptInput,
  providerId?: AiProviderId,
) {
  return getAiService().scorePrompt(input, providerId);
}

export async function healthCheck(providerId?: AiProviderId) {
  return getAiService().healthCheck(providerId);
}
