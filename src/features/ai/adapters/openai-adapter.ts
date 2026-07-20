import "server-only";

import type { ZodType } from "zod";

import {
  getOpenAiApiKey,
  isAiMockEnabled,
} from "@/features/ai/config/provider-config";
import {
  ANALYZE_SYSTEM_PROMPT,
  ANALYZE_USER_PROMPT,
  GENERATE_SYSTEM_PROMPT,
  GENERATE_USER_PROMPT,
  IMPROVE_SYSTEM_PROMPT,
  IMPROVE_USER_PROMPT,
  JSON_REPAIR_SUFFIX,
  SCORE_SYSTEM_PROMPT,
  SCORE_USER_PROMPT,
} from "@/features/ai/prompts/operations";
import { BaseMockProviderAdapter } from "@/features/ai/providers/base-provider";
import {
  createOpenAIClient,
  openAiModelName,
} from "@/features/ai/server/clients";
import {
  providerAnalyzeOutputSchema,
  providerGenerateOutputSchema,
  providerImproveOutputSchema,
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
  mapScoreOutput,
} from "@/features/ai/utils/map-structured";
import { resolveModelConfig } from "@/features/ai/config/model-defaults";

class OpenAIMockAdapter extends BaseMockProviderAdapter {
  constructor() {
    super({
      id: "openai",
      label: "OpenAI",
      enabled: true,
    });
  }
}

/**
 * Real OpenAI adapter (server-only).
 * Falls back to mock adapter only when AI_MOCK=true.
 */
export class OpenAIAdapter {
  readonly id = "openai" as const;
  readonly label = "OpenAI";
  private readonly mock = new OpenAIMockAdapter();

  get enabled() {
    return Boolean(getOpenAiApiKey()) || isAiMockEnabled();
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
        "openai",
        "generate",
        Date.now() - started,
        config.model ?? openAiModelName(),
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
        "openai",
        "analyze",
        Date.now() - started,
        config.model ?? openAiModelName(),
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
        "openai",
        "improve",
        Date.now() - started,
        config.model ?? openAiModelName(),
        false,
      ),
    );
  }

  async reviewImprovedPrompt(
    input: ReviewImproveInput,
  ): Promise<NormalizedImproveReviewResult> {
    return this.mock.reviewImprovedPrompt(input);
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
        "openai",
        "score",
        Date.now() - started,
        config.model ?? openAiModelName(),
        false,
      ),
    );
  }

  async healthCheck(): Promise<ProviderHealth> {
    if (isAiMockEnabled()) {
      return {
        providerId: "openai",
        label: this.label,
        status: "mock",
        message: "AI_MOCK enabled — OpenAI mock adapter active.",
        checkedAt: new Date().toISOString(),
        latencyMs: 1,
      };
    }

    const started = Date.now();
    if (!getOpenAiApiKey()) {
      return {
        providerId: "openai",
        label: this.label,
        status: "unavailable",
        message: "OPENAI_API_KEY is not configured.",
        checkedAt: new Date().toISOString(),
        latencyMs: Date.now() - started,
      };
    }

    try {
      const client = createOpenAIClient();
      await client.models.list();
      return {
        providerId: "openai",
        label: this.label,
        status: "connected",
        message: `Connected · model ${openAiModelName()}`,
        checkedAt: new Date().toISOString(),
        latencyMs: Date.now() - started,
      };
    } catch (error) {
      const mapped = mapProviderSdkError("openai", error);
      return {
        providerId: "openai",
        label: this.label,
        status: mapped.code === "RATE_LIMIT" ? "rate_limited" : "unavailable",
        message: mapped.message,
        checkedAt: new Date().toISOString(),
        latencyMs: Date.now() - started,
      };
    }
  }

  private assertConfigured() {
    if (!getOpenAiApiKey()) {
      throw invalidKeyError("openai");
    }
  }

  private async completeJson<T>(
    system: string,
    user: string,
    schema: ZodType<T>,
    config: ReturnType<typeof resolveModelConfig>,
  ): Promise<T> {
    const client = createOpenAIClient();
    const model = config.model ?? openAiModelName();

    const run = async (extraUser?: string) => {
      const completion = await client.chat.completions.create({
        model,
        temperature: config.temperature ?? 0.3,
        max_tokens: config.maxTokens ?? 2200,
        top_p: config.topP,
        frequency_penalty: config.frequencyPenalty,
        presence_penalty: config.presencePenalty,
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
      return parseAndValidateJson(text, schema, "openai");
    };

    try {
      return await run();
    } catch (error) {
      try {
        return await run(JSON_REPAIR_SUFFIX);
      } catch (retryError) {
        throw mapProviderSdkError("openai", retryError ?? error);
      }
    }
  }
}
