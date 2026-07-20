import type {
  AiProviderId,
  NormalizedAnalyzeResult,
  NormalizedGenerateResult,
  NormalizedImproveResult,
  NormalizedImproveReviewResult,
  NormalizedRctcfItem,
  NormalizedScoreResult,
  ProviderHealth,
} from "@/features/ai/types";

export type ScoreStatus = "excellent" | "strong" | "good" | "fair" | "weak";

export type NormalizedMetric = {
  id: string;
  label: string;
  score: number;
  explanation: string;
  status: ScoreStatus;
};

export type NormalizedRecruiterView = {
  score: number;
  metrics: Array<{
    id: string;
    label: string;
    score: number;
    explanation: string;
  }>;
  practicalSuggestions: string[];
};

/** Full provider analysis used by the analyze API + Analyzer UI mapping. */
export type ProviderFullAnalysis = NormalizedAnalyzeResult & {
  metrics: NormalizedMetric[];
  recruiter: NormalizedRecruiterView;
};

export type ProviderFailure = {
  providerId: AiProviderId;
  code: string;
  message: string;
  retryable: boolean;
};

/**
 * Dual-provider analyze response.
 * Consensus is null until both providers succeed.
 */
export type DualAnalyzeResponse = {
  gemini: ProviderFullAnalysis | null;
  groq: ProviderFullAnalysis | null;
  geminiError: ProviderFailure | null;
  groqError: ProviderFailure | null;
  consensus: {
    geminiScore: number;
    groqScore: number;
    consensusScore: number;
    agreementLevel: "High" | "Medium" | "Low";
    sharedStrengths: string[];
    sharedWeaknesses: string[];
    conflictingRecommendations: string[];
    finalRecommendation: string;
    /** Equal-weight average: (gemini + groq) / 2 */
    method: "equal_weight_average";
  } | null;
  improved: {
    original: string;
    improved: string;
    scoreBefore: number;
    scoreAfterEstimate: number;
    appliedImprovements: string[];
    changeSummary: string[];
  } | null;
  overallScore: number | null;
  rctcf: NormalizedRctcfItem[] | null;
  metrics: NormalizedMetric[] | null;
  recruiter: NormalizedRecruiterView | null;
  suggestions: Array<{
    id: string;
    title: string;
    explanation: string;
    rctcfElement: NormalizedRctcfItem["key"];
    priority: "critical" | "recommended" | "optional";
    expectedLift: number;
  }>;
  analyzedAt: string;
};

/** Dual-provider optimize response from POST /api/ai/improve. */
export type DualImproveResponse = {
  original: string;
  improved: string;
  scoreBefore: number;
  scoreAfterEstimate: number;
  expectedScoreImprovement: number;
  appliedImprovements: string[];
  changeSummary: string[];
  generatorProvider: AiProviderId;
  reviewProvider: AiProviderId;
  review: NormalizedImproveReviewResult | null;
  reviewUnavailable: boolean;
  generatorError: ProviderFailure | null;
  reviewError: ProviderFailure | null;
};

export type GenerateApiResponse = NormalizedGenerateResult;
export type ImproveApiResponse = DualImproveResponse | NormalizedImproveResult;
export type ScoreApiResponse = NormalizedScoreResult;
export type HealthApiResponse = {
  providers: ProviderHealth[];
  mockMode: boolean;
  groqConfigured: boolean;
  geminiConfigured: boolean;
};
