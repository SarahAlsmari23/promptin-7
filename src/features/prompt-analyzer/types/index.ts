export type ScoreStatus = "excellent" | "strong" | "good" | "fair" | "weak";

export type RctcfKey = "role" | "context" | "task" | "constraints" | "format";

export type RctcfCategoryScore = {
  key: RctcfKey;
  label: string;
  score: number;
  max: 20;
  status: ScoreStatus;
  explanation: string;
  missing: string[];
  suggestion: string;
};

export type MetricScore = {
  id: string;
  label: string;
  score: number;
  max: 100;
  status: ScoreStatus;
  explanation: string;
};

export type ModelProvider = "groq" | "gemini";

export type ModelEvaluation = {
  provider: ModelProvider;
  label: string;
  score: number;
  status: "ready" | "simulated" | "unavailable" | "error";
  rctcf: RctcfCategoryScore[];
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  recommendedImprovements: string[];
  errorMessage?: string;
};

export type ConsensusResult = {
  groqScore: number;
  geminiScore: number;
  consensusScore: number;
  agreementLevel: "High" | "Medium" | "Low";
  sharedStrengths: string[];
  sharedWeaknesses: string[];
  conflictingRecommendations: string[];
  finalRecommendation: string;
};

export type RecruiterMetric = {
  id: string;
  label: string;
  score: number;
  explanation: string;
};

export type RecruiterView = {
  score: number;
  metrics: RecruiterMetric[];
  practicalSuggestions: string[];
};

export type SuggestionPriority = "critical" | "recommended" | "optional";

export type ImprovementSuggestion = {
  id: string;
  title: string;
  explanation: string;
  rctcfElement: RctcfKey;
  priority: SuggestionPriority;
  expectedLift: number;
  applied?: boolean;
};

export type DiffKind = "added" | "removed" | "modified" | "unchanged";

export type DiffLine = {
  id: string;
  kind: DiffKind;
  text: string;
};

export type VersionComparison = {
  original: string;
  improved: string;
  scoreBefore: number;
  scoreAfter: number;
  rctcfBefore: number;
  rctcfAfter: number;
  recruiterBefore: number;
  recruiterAfter: number;
  lines: DiffLine[];
};

export type ImprovedPromptResult = {
  original: string;
  improved: string;
  scoreBefore: number;
  scoreAfter: number;
  highlightedNotes: string[];
  comparison: VersionComparison;
};

export type PromptAnalysisResult = {
  promptHash: string;
  overallScore: number;
  rctcfTotal: number;
  rctcf: RctcfCategoryScore[];
  metrics: MetricScore[];
  groq: ModelEvaluation;
  gemini: ModelEvaluation;
  /** Null until both providers succeed. */
  consensus: ConsensusResult | null;
  recruiter: RecruiterView;
  suggestions: ImprovementSuggestion[];
  /** Null when improvement step could not run. */
  improved: ImprovedPromptResult | null;
  analyzedAt: string;
  providerErrors?: {
    groq: string | null;
    gemini: string | null;
  };
  /** Raw dual payload retained for provider retry merges. */
  rawDual?: unknown;
};

export type AnalyzePromptInput = {
  prompt: string;
  source?: "manual" | "studio" | "preview" | "library";
};
