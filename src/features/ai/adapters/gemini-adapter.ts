import "server-only";

import type { ZodType } from "zod";

import {
  getGeminiApiKey,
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
import {
  createGeminiClient,
  geminiModelName,
} from "@/features/ai/server/clients";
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
import { invalidKeyError } from "@/features/ai/utils/errors";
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

class GeminiMockAdapter extends BaseMockProviderAdapter {
  constructor() {
    super({
      id: "gemini",
      label: "Gemini",
      enabled: true,
    });
  }
}

/**
 * Real Gemini adapter (server-only).
 * Falls back to mock adapter only when AI_MOCK=true.
 */
export class GeminiAdapter {
  readonly id = "gemini" as const;
  readonly label = "Gemini";
  private readonly mock = new GeminiMockAdapter();

  get enabled() {
    return Boolean(getGeminiApiKey()) || isAiMockEnabled();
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
        "gemini",
        "generate",
        Date.now() - started,
        config.model ?? geminiModelName(),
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
        "gemini",
        "analyze",
        Date.now() - started,
        config.model ?? geminiModelName(),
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
        "gemini",
        "improve",
        Date.now() - started,
        config.model ?? geminiModelName(),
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
        "gemini",
        "review",
        Date.now() - started,
        config.model ?? geminiModelName(),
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
        "gemini",
        "score",
        Date.now() - started,
        config.model ?? geminiModelName(),
        false,
      ),
    );
  }

  async healthCheck(): Promise<ProviderHealth> {
    if (isAiMockEnabled()) {
      return {
        providerId: "gemini",
        label: this.label,
        status: "mock",
        message: "AI_MOCK enabled — Gemini mock adapter active.",
        checkedAt: new Date().toISOString(),
        latencyMs: 1,
      };
    }

    const started = Date.now();
    if (!getGeminiApiKey()) {
      return {
        providerId: "gemini",
        label: this.label,
        status: "invalid_key",
        message: "GOOGLE_GEMINI_API_KEY (or GEMINI_API_KEY) is not configured.",
        checkedAt: new Date().toISOString(),
        latencyMs: Date.now() - started,
      };
    }

    try {
      const client = createGeminiClient();
      const model = client.getGenerativeModel({ model: geminiModelName() });
      await model.generateContent("ping");
      return {
        providerId: "gemini",
        label: this.label,
        status: "connected",
        message: `Connected · model ${geminiModelName()}`,
        checkedAt: new Date().toISOString(),
        latencyMs: Date.now() - started,
      };
    } catch (error) {
      const mapped = mapProviderSdkError("gemini", error);
      const modelHint =
        mapped.code === "PROVIDER_UNAVAILABLE"
          ? ` (model ${geminiModelName()})`
          : "";
      return {
        providerId: "gemini",
        label: this.label,
        status:
          mapped.code === "INVALID_KEY"
            ? "invalid_key"
            : mapped.code === "RATE_LIMIT"
              ? "rate_limited"
              : "unavailable",
        message: `${mapped.message}${modelHint}`,
        checkedAt: new Date().toISOString(),
        latencyMs: Date.now() - started,
      };
    }
  }

  private assertConfigured() {
    if (!getGeminiApiKey()) {
      throw invalidKeyError("gemini");
    }
  }

  private async completeJson<T>(
    system: string,
    user: string,
    schema: ZodType<T>,
    config: ReturnType<typeof resolveModelConfig>,
  ): Promise<T> {
    const client = createGeminiClient();
    const modelName = config.model ?? geminiModelName();
    const model = client.getGenerativeModel({
      model: modelName,
      systemInstruction: system,
      generationConfig: {
        temperature: config.temperature ?? 0.3,
        maxOutputTokens: config.maxTokens ?? 2200,
        topP: config.topP,
        responseMimeType: "application/json",
      },
    });

    const run = async (extraUser?: string) => {
      const result = await model.generateContent(
        extraUser ? `${user}\n\n${extraUser}` : user,
      );
      const text = result.response.text();
      return parseAndValidateJson(text, schema, "gemini");
    };

    try {
      return await run();
    } catch (error) {
      try {
        return await run(JSON_REPAIR_SUFFIX);
      } catch (retryError) {
        throw mapProviderSdkError("gemini", retryError ?? error);
      }
    }
  }
}
