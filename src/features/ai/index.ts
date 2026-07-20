/**
 * Client-safe AI exports (types + schemas only).
 * Never import adapters/SDKs from the browser — use /api/ai/* routes.
 */

export type {
  AiProvider,
  AiProviderId,
  AiServiceOptions,
  AnalyzePromptInput,
  ConsensusAnalyzeResult,
  GeneratePromptInput,
  ImprovePromptInput,
  ModelConfig,
  NormalizedAnalyzeResult,
  NormalizedGenerateResult,
  NormalizedImproveResult,
  NormalizedScoreResult,
  ProviderHealth,
  ProviderHealthStatus,
  ScorePromptInput,
} from "@/features/ai/types";

export type {
  DualAnalyzeResponse,
  ProviderFailure,
  ProviderFullAnalysis,
  HealthApiResponse,
} from "@/features/ai/types/analysis";

export {
  generatePromptInputSchema,
  analyzePromptInputSchema,
  improvePromptInputSchema,
  scorePromptInputSchema,
  modelConfigSchema,
} from "@/features/ai/schemas/ai-schemas";

export { AiServiceError, isAiServiceError } from "@/features/ai/utils/errors";
