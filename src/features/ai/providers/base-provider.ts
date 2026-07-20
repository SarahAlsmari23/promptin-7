import type {
  AiProvider,
  AiProviderId,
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
import { providerUnavailable } from "@/features/ai/utils/errors";
import { delay } from "@/features/ai/utils/hash";
import {
  createMockAnalyzeResult,
  createMockGenerateResult,
  createMockHealth,
  createMockImproveResult,
  createMockImproveReviewResult,
  createMockScoreResult,
  finalizeGenerateUsage,
} from "@/features/ai/utils/mock-responses";

type BaseAdapterOptions = {
  id: AiProviderId;
  label: string;
  enabled?: boolean;
  latencyMs?: {
    generate?: number;
    analyze?: number;
    improve?: number;
    score?: number;
    health?: number;
  };
};

/**
 * Shared mock adapter behavior. Real HTTP/SDK calls replace the mock helpers later.
 */
export abstract class BaseMockProviderAdapter implements AiProvider {
  readonly id: AiProviderId;
  readonly label: string;
  readonly enabled: boolean;
  private readonly latencyMs: Required<
    NonNullable<BaseAdapterOptions["latencyMs"]>
  >;

  protected constructor(options: BaseAdapterOptions) {
    this.id = options.id;
    this.label = options.label;
    this.enabled = options.enabled ?? true;
    this.latencyMs = {
      generate: options.latencyMs?.generate ?? 160,
      analyze: options.latencyMs?.analyze ?? 200,
      improve: options.latencyMs?.improve ?? 180,
      score: options.latencyMs?.score ?? 140,
      health: options.latencyMs?.health ?? 40,
    };
  }

  async generatePrompt(
    input: GeneratePromptInput,
  ): Promise<NormalizedGenerateResult> {
    this.assertEnabled("generate");
    await delay(this.latencyMs.generate);
    return finalizeGenerateUsage(
      createMockGenerateResult(this.id, input, this.latencyMs.generate),
    );
  }

  async analyzePrompt(
    input: AnalyzePromptInput,
  ): Promise<NormalizedAnalyzeResult> {
    this.assertEnabled("analyze");
    await delay(this.latencyMs.analyze);
    return createMockAnalyzeResult(
      this.id,
      input.prompt,
      this.latencyMs.analyze,
      input.config,
    );
  }

  async improvePrompt(
    input: ImprovePromptInput,
  ): Promise<NormalizedImproveResult> {
    this.assertEnabled("improve");
    await delay(this.latencyMs.improve);
    return createMockImproveResult(this.id, input, this.latencyMs.improve);
  }

  async reviewImprovedPrompt(
    input: ReviewImproveInput,
  ): Promise<NormalizedImproveReviewResult> {
    this.assertEnabled("review");
    await delay(this.latencyMs.improve);
    return createMockImproveReviewResult(
      this.id,
      input.originalPrompt,
      this.latencyMs.improve,
    );
  }

  async scorePrompt(input: ScorePromptInput): Promise<NormalizedScoreResult> {
    this.assertEnabled("score");
    await delay(this.latencyMs.score);
    return createMockScoreResult(
      this.id,
      input.prompt,
      this.latencyMs.score,
      input.config,
    );
  }

  async healthCheck(): Promise<ProviderHealth> {
    await delay(this.latencyMs.health);
    return createMockHealth(
      this.id,
      this.label,
      this.enabled,
      this.latencyMs.health,
    );
  }

  protected assertEnabled(operation: string) {
    if (!this.enabled) {
      throw providerUnavailable(
        this.id,
        `${this.label} is offline for ${operation}.`,
      );
    }
  }
}
