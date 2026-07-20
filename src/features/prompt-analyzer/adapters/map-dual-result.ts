import type {
  DualAnalyzeResponse,
  ProviderFullAnalysis,
} from "@/features/ai/types/analysis";
import type {
  ConsensusResult,
  ImprovedPromptResult,
  MetricScore,
  ModelEvaluation,
  PromptAnalysisResult,
  RctcfCategoryScore,
  RecruiterView,
} from "@/features/prompt-analyzer/types";
import { statusFromScore } from "@/features/prompt-analyzer/utils/hash";

function mapRctcf(items: ProviderFullAnalysis["rctcf"]): RctcfCategoryScore[] {
  return items.map((item) => ({
    key: item.key,
    label: item.label,
    score: item.score,
    max: 20 as const,
    status: statusFromScore(item.score, 20),
    explanation: item.explanation,
    missing: item.missing,
    suggestion: item.suggestion,
  }));
}

function mapModel(
  analysis: ProviderFullAnalysis | null,
  provider: "groq" | "gemini",
  label: string,
  errorMessage?: string | null,
): ModelEvaluation {
  if (!analysis) {
    return {
      provider,
      label,
      score: 0,
      status: "unavailable",
      rctcf: [],
      strengths: [],
      weaknesses: errorMessage ? [errorMessage] : ["Provider unavailable"],
      suggestions: [],
      recommendedImprovements: [],
      errorMessage: errorMessage ?? "Provider unavailable",
    };
  }

  return {
    provider,
    label,
    score: analysis.overallScore,
    status: analysis.meta.simulated ? "simulated" : "ready",
    rctcf: mapRctcf(analysis.rctcf),
    strengths: analysis.strengths,
    weaknesses: analysis.weaknesses,
    suggestions: analysis.suggestions,
    recommendedImprovements: analysis.recommendedImprovements,
  };
}

function mapMetrics(metrics: DualAnalyzeResponse["metrics"]): MetricScore[] {
  if (!metrics) return [];
  return metrics.map((item) => ({
    id: item.id,
    label: item.label,
    score: item.score,
    max: 100,
    status: item.status,
    explanation: item.explanation,
  }));
}

function mapRecruiter(
  recruiter: DualAnalyzeResponse["recruiter"],
): RecruiterView {
  if (!recruiter) {
    return { score: 0, metrics: [], practicalSuggestions: [] };
  }
  return {
    score: recruiter.score,
    metrics: recruiter.metrics,
    practicalSuggestions: recruiter.practicalSuggestions,
  };
}

function mapConsensus(
  consensus: DualAnalyzeResponse["consensus"],
): ConsensusResult | null {
  if (!consensus) return null;
  return {
    groqScore: consensus.groqScore,
    geminiScore: consensus.geminiScore,
    consensusScore: consensus.consensusScore,
    agreementLevel: consensus.agreementLevel,
    sharedStrengths: consensus.sharedStrengths,
    sharedWeaknesses: consensus.sharedWeaknesses,
    conflictingRecommendations: consensus.conflictingRecommendations,
    finalRecommendation: consensus.finalRecommendation,
  };
}

function mapImproved(dual: DualAnalyzeResponse): ImprovedPromptResult | null {
  if (!dual.improved) return null;
  const scoreBefore = dual.overallScore ?? dual.improved.scoreBefore;
  const scoreAfter = dual.improved.scoreAfterEstimate;
  const rctcfBefore = dual.rctcf
    ? Math.round(
        dual.rctcf.reduce((sum, item) => sum + (item.score / 20) * 100, 0) /
          dual.rctcf.length,
      )
    : scoreBefore;
  const recruiterBefore = dual.recruiter?.score ?? scoreBefore;

  return {
    original: dual.improved.original,
    improved: dual.improved.improved,
    scoreBefore,
    scoreAfter,
    highlightedNotes: dual.improved.appliedImprovements,
    comparison: {
      original: dual.improved.original,
      improved: dual.improved.improved,
      scoreBefore,
      scoreAfter,
      rctcfBefore,
      rctcfAfter: Math.min(98, rctcfBefore + 4),
      recruiterBefore,
      recruiterAfter: Math.min(98, recruiterBefore + 3),
      lines: dual.improved.changeSummary.map((text, index) => ({
        id: `c-${index}`,
        kind: index % 4 === 3 ? ("modified" as const) : ("added" as const),
        text,
      })),
    },
  };
}

export function mapDualAnalyzeToUi(
  dual: DualAnalyzeResponse,
): PromptAnalysisResult {
  const primary = dual.gemini ?? dual.groq;
  const consensus = mapConsensus(dual.consensus);
  const improved = mapImproved(dual);

  return {
    promptHash: dual.analyzedAt,
    overallScore: dual.overallScore ?? primary?.overallScore ?? 0,
    rctcfTotal: primary?.rctcfTotal ?? 0,
    rctcf: primary ? mapRctcf(primary.rctcf) : [],
    metrics: mapMetrics(dual.metrics),
    groq: mapModel(dual.groq, "groq", "Groq", dual.groqError?.message),
    gemini: mapModel(
      dual.gemini,
      "gemini",
      "Gemini",
      dual.geminiError?.message,
    ),
    consensus,
    recruiter: mapRecruiter(dual.recruiter),
    suggestions: dual.suggestions,
    improved,
    analyzedAt: dual.analyzedAt,
    providerErrors: {
      groq: dual.groqError?.message ?? null,
      gemini: dual.geminiError?.message ?? null,
    },
    rawDual: dual,
  };
}
