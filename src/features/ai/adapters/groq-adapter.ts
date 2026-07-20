import "server-only";

import type { ZodType } from "zod";

import {
  getGroqApiKey,
  isAiMockEnabled,
} from "@/features/ai/config/provider-config";
import { resolveModelConfig } from "@/features/ai/config/model-defaults";
import {
  ANALYZE_SYSTEM_PROMPT,
  ANALYZE_USER_PROMPT,
  GENERATE_SYSTEM_PROMPT,
  GENERATE_USER_PROMPT,
  IMPROVE_REVIEW_SYSTEM_PROMPT,
  IMPROVE_REVIEW_USER_PROMPT,
  IMPROVE_SYSTEM_PROMPT,
  IMPROVE_USER_PROMPT,
  JSON_REPAIR_SUFFIX,
  SCORE_SYSTEM_PROMPT,
  SCORE_USER_PROMPT,
} from "@/features/ai/prompts/operations";
import { BaseMockProviderAdapter } from "@/features/ai/providers/base-provider";
import { createGroqClient, groqModelName } from "@/features/ai/server/clients";
import {
  providerAnalyzeOutputSchema,
  providerGenerateOutputSchema,
  providerImproveOutputSchema,
  providerImproveReviewOutputSchema,
  providerScoreOutputSchema,
} from "@/features/ai/schemas/structured-output";
import type {
  AnalyzePromptInput,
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
import { AiServiceError, invalidKeyError } from "@/features/ai/utils/errors";
import { parseAndValidateJson } from "@/features/ai/utils/json";
import { mapProviderSdkError } from "@/features/ai/utils/map-provider-error";
import {
  createMeta,
  mapAnalyzeOutput,
  mapGenerateOutput,
  mapImproveOutput,
  mapImproveReviewOutput,
  mapScoreOutput,
} from "@/features/ai/utils/map-structured";

class GroqMockAdapter extends BaseMockProviderAdapter {
  constructor() {
    super({
      id: "groq",
      label: "Groq",
      enabled: true,
    });
  }
}

/**
 * Real Groq adapter (server-only).
 * Uses the official groq-sdk. Mock only when AI_MOCK=true.
 */
export class GroqAdapter {
  readonly id = "groq" as const;
  readonly label = "Groq";
  private readonly mock = new GroqMockAdapter();

  get enabled() {
    return Boolean(getGroqApiKey()) || isAiMockEnabled();
  }

  async generatePrompt(
    input: GeneratePromptInput,
  ): Promise<NormalizedGenerateResult> {
    if (isAiMockEnabled()) return this.mock.generatePrompt(input);
    this.assertConfigured();
    const started = Date.now();
    const config = resolveModelConfig(input.config);
    const content = await this.completeJson(
      GENERATE_SYSTEM_PROMPT,
      GENERATE_USER_PROMPT(input.prompt),
      providerGenerateOutputSchema,
      config,
    );
    return mapGenerateOutput(
      content,
      createMeta(
        "groq",
        "generate",
        Date.now() - started,
        config.model ?? groqModelName(),
        false,
      ),
    );
  }

  async analyzePrompt(
    input: AnalyzePromptInput,
  ): Promise<NormalizedAnalyzeResult> {
    if (isAiMockEnabled()) return this.mock.analyzePrompt(input);
    this.assertConfigured();
    const started = Date.now();
    const config = resolveModelConfig(input.config);
    const output = await this.completeJson(
      ANALYZE_SYSTEM_PROMPT,
      ANALYZE_USER_PROMPT(input.prompt),
      providerAnalyzeOutputSchema,
      config,
    );
    return mapAnalyzeOutput(
      output,
      createMeta(
        "groq",
        "analyze",
        Date.now() - started,
        config.model ?? groqModelName(),
        false,
      ),
    );
  }

  async improvePrompt(
    input: ImprovePromptInput,
  ): Promise<NormalizedImproveResult> {
    if (isAiMockEnabled()) return this.mock.improvePrompt(input);
    this.assertConfigured();
    const started = Date.now();
    const config = resolveModelConfig(input.config);
    const output = await this.completeJson(
      IMPROVE_SYSTEM_PROMPT,
      IMPROVE_USER_PROMPT(input.prompt, {
        focusAreas: input.focusAreas,
        feedback: input.feedback,
        selectedSuggestions: input.selectedSuggestions,
        language: input.language,
        tone: input.tone,
        desiredLength: input.desiredLength,
        includeEmojis: input.includeEmojis,
        includePlaceholders: input.includePlaceholders,
        suggestionMode: input.suggestionMode,
        geminiAnalysisSummary: input.geminiAnalysisSummary,
        groqAnalysisSummary: input.groqAnalysisSummary,
        consensusSummary: input.consensusSummary,
      }),
      providerImproveOutputSchema,
      config,
    );
    return mapImproveOutput(
      output,
      createMeta(
        "groq",
        "improve",
        Date.now() - started,
        config.model ?? groqModelName(),
        false,
      ),
    );
  }

  async reviewImprovedPrompt(
    input: ReviewImproveInput,
  ): Promise<NormalizedImproveReviewResult> {
    if (isAiMockEnabled()) return this.mock.reviewImprovedPrompt(input);
    this.assertConfigured();
    const started = Date.now();
    const config = resolveModelConfig(input.config);
    const output = await this.completeJson(
      IMPROVE_REVIEW_SYSTEM_PROMPT,
      IMPROVE_REVIEW_USER_PROMPT(
        input.originalPrompt,
        input.improvedPrompt,
        input.selectedSuggestions,
      ),
      providerImproveReviewOutputSchema,
      config,
    );
    return mapImproveReviewOutput(
      output,
      createMeta(
        "groq",
        "review",
        Date.now() - started,
        config.model ?? groqModelName(),
        false,
      ),
    );
  }

  async scorePrompt(input: ScorePromptInput): Promise<NormalizedScoreResult> {
    if (isAiMockEnabled()) return this.mock.scorePrompt(input);
    this.assertConfigured();
    const started = Date.now();
    const config = resolveModelConfig(input.config);
    const output = await this.completeJson(
      SCORE_SYSTEM_PROMPT,
      SCORE_USER_PROMPT(input.prompt),
      providerScoreOutputSchema,
      config,
    );
    return mapScoreOutput(
      output,
      createMeta(
        "groq",
        "score",
        Date.now() - started,
        config.model ?? groqModelName(),
        false,
      ),
    );
  }

  async healthCheck(): Promise<ProviderHealth> {
    if (isAiMockEnabled()) {
      return {
        providerId: "groq",
        label: this.label,
        status: "mock",
        message: "AI_MOCK enabled — Groq mock adapter active.",
        checkedAt: new Date().toISOString(),
        latencyMs: 1,
      };
    }

    const started = Date.now();
    if (!getGroqApiKey()) {
      return {
        providerId: "groq",
        label: this.label,
        status: "invalid_key",
        message: "GROQ_API_KEY is not configured.",
        checkedAt: new Date().toISOString(),
        latencyMs: Date.now() - started,
      };
    }

    try {
      const client = createGroqClient();
      const modelId = groqModelName();
      const listed = await client.models.list();
      const available = listed.data?.some((model) => model.id === modelId);

      if (!available) {
        return {
          providerId: "groq",
          label: this.label,
          status: "unavailable",
          message: `Configured Groq model "${modelId}" is not available. Set GROQ_MODEL to a supported text model.`,
          checkedAt: new Date().toISOString(),
          latencyMs: Date.now() - started,
        };
      }

      return {
        providerId: "groq",
        label: this.label,
        status: "connected",
        message: `Connected · model ${modelId}`,
        checkedAt: new Date().toISOString(),
        latencyMs: Date.now() - started,
      };
    } catch (error) {
      const mapped = mapProviderSdkError("groq", error);
      return {
        providerId: "groq",
        label: this.label,
        status:
          mapped.code === "INVALID_KEY"
            ? "invalid_key"
            : mapped.code === "RATE_LIMIT"
              ? "rate_limited"
              : "unavailable",
        message: mapped.message,
        checkedAt: new Date().toISOString(),
        latencyMs: Date.now() - started,
      };
    }
  }

  private assertConfigured() {
    if (!getGroqApiKey()) {
      throw invalidKeyError("groq");
    }
  }

  private async completeJson<T>(
    system: string,
    user: string,
    schema: ZodType<T>,
    config: ReturnType<typeof resolveModelConfig>,
  ): Promise<T> {
    const client = createGroqClient();
    const model = config.model ?? groqModelName();

    const run = async (extraUser?: string) => {
      try {
        const completion = await client.chat.completions.create({
          model,
          temperature: config.temperature ?? 0.3,
          max_tokens: config.maxTokens ?? 2200,
          top_p: config.topP,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: system },
            {
              role: "user",
              content: extraUser ? `${user}\n\n${extraUser}` : user,
            },
          ],
        });

        const text = completion.choices[0]?.message?.content ?? "";
        return parseAndValidateJson(text, schema, "groq");
      } catch (error) {
        const message =
          error instanceof Error ? error.message.toLowerCase() : String(error);
        if (
          message.includes("model") &&
          (message.includes("does not exist") ||
            message.includes("not found") ||
            message.includes("decommissioned"))
        ) {
          throw new AiServiceError(
            `Groq model "${model}" is unavailable. Update GROQ_MODEL to a supported text model.`,
            {
              code: "PROVIDER_UNAVAILABLE",
              providerId: "groq",
              retryable: false,
              cause: error,
            },
          );
        }
        throw error;
      }
    };

    try {
      return await run();
    } catch (error) {
      if (error instanceof AiServiceError && !error.retryable) {
        throw error;
      }
      try {
        return await run(JSON_REPAIR_SUFFIX);
      } catch (retryError) {
        throw mapProviderSdkError("groq", retryError ?? error);
      }
    }
  }
}
