/**
 * Canonical AI provider identifiers.
 * UI and feature modules should depend on these IDs, never on SDK packages.
 */
export type AiProviderId =
  "gemini" | "groq" | "openai" | "claude" | "grok" | "deepseek" | "local";

export type AiOperation =
  "generate" | "analyze" | "improve" | "review" | "score" | "health";

export type ImproveLanguage = "preserve" | "en" | "ar";
export type ImproveTone =
  "preserve" | "professional" | "confident" | "warm" | "concise";
export type ImproveLength = "preserve" | "shorter" | "longer";
export type ImproveSuggestionMode = "all" | "critical" | "selected";

export type ProviderHealthStatus =
  | "connected"
  | "unavailable"
  | "invalid_key"
  | "rate_limited"
  | "offline"
  | "mock";

export type AiErrorCode =
  | "PROVIDER_UNAVAILABLE"
  | "RATE_LIMIT"
  | "INVALID_KEY"
  | "TIMEOUT"
  | "EMPTY_RESPONSE"
  | "NETWORK_FAILURE"
  | "UNSUPPORTED_OPERATION"
  | "UNKNOWN";

export type ModelConfig = {
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
  topP?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
  model?: string;
};

export type AiRequestMeta = {
  requestId: string;
  providerId: AiProviderId;
  operation: AiOperation;
  latencyMs: number;
  simulated: boolean;
  model?: string;
};

export type GeneratePromptInput = {
  prompt: string;
  config?: ModelConfig;
  context?: Record<string, string>;
};

export type AnalyzePromptInput = {
  prompt: string;
  config?: ModelConfig;
};

export type ImprovePromptInput = {
  prompt: string;
  config?: ModelConfig;
  focusAreas?: string[];
  feedback?: string;
  selectedSuggestions?: string[];
  language?: ImproveLanguage;
  tone?: ImproveTone;
  desiredLength?: ImproveLength;
  includeEmojis?: boolean;
  includePlaceholders?: boolean;
  suggestionMode?: ImproveSuggestionMode;
  geminiAnalysisSummary?: string;
  groqAnalysisSummary?: string;
  consensusSummary?: string;
};

export type ReviewImproveInput = {
  originalPrompt: string;
  improvedPrompt: string;
  selectedSuggestions?: string[];
  config?: ModelConfig;
};

export type NormalizedImproveReviewResult = {
  approved: boolean;
  missingRctcf: string[];
  notes: string[];
  expectedScoreImprovement: number;
  meta: AiRequestMeta;
};

export type ScorePromptInput = {
  prompt: string;
  config?: ModelConfig;
};

export type NormalizedGenerateResult = {
  content: string;
  meta: AiRequestMeta;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
};

export type NormalizedRctcfItem = {
  key: "role" | "context" | "task" | "constraints" | "format";
  label: string;
  score: number;
  max: 20;
  explanation: string;
  missing: string[];
  suggestion: string;
};

export type NormalizedAnalyzeResult = {
  overallScore: number;
  rctcfTotal: number;
  rctcf: NormalizedRctcfItem[];
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  recommendedImprovements: string[];
  summary: string;
  meta: AiRequestMeta;
};

export type NormalizedImproveResult = {
  original: string;
  improved: string;
  scoreBefore: number;
  scoreAfter: number;
  changes: string[];
  changeSummary: string[];
  expectedScoreImprovement: number;
  meta: AiRequestMeta;
};

export type NormalizedScoreResult = {
  overallScore: number;
  metrics: Array<{
    id: string;
    label: string;
    score: number;
    explanation: string;
  }>;
  meta: AiRequestMeta;
};

export type ProviderHealth = {
  providerId: AiProviderId;
  label: string;
  status: ProviderHealthStatus;
  message: string;
  checkedAt: string;
  latencyMs: number;
};

/**
 * Contract every provider adapter must implement.
 * Application code talks only to this interface.
 */
export interface AiProvider {
  readonly id: AiProviderId;
  readonly label: string;
  readonly enabled: boolean;

  generatePrompt(input: GeneratePromptInput): Promise<NormalizedGenerateResult>;
  analyzePrompt(input: AnalyzePromptInput): Promise<NormalizedAnalyzeResult>;
  improvePrompt(input: ImprovePromptInput): Promise<NormalizedImproveResult>;
  reviewImprovedPrompt(
    input: ReviewImproveInput,
  ): Promise<NormalizedImproveReviewResult>;
  scorePrompt(input: ScorePromptInput): Promise<NormalizedScoreResult>;
  healthCheck(): Promise<ProviderHealth>;
}

export type ConsensusAnalyzeResult = {
  providers: NormalizedAnalyzeResult[];
  consensusScore: number;
  agreementLevel: "High" | "Medium" | "Low";
  sharedStrengths: string[];
  sharedWeaknesses: string[];
  conflictingRecommendations: string[];
  finalRecommendation: string;
};

export type AiServiceOptions = {
  defaultProvider?: AiProviderId;
  /** When set, retry the operation on this provider after a retryable failure. */
  fallbackProvider?: AiProviderId | null;
  timeoutMs?: number;
  retryCount?: number;
};
