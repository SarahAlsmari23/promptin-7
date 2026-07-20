import type {
  NormalizedMetric,
  NormalizedRecruiterView,
  ProviderFullAnalysis,
} from "@/features/ai/types/analysis";
import type {
  AiProviderId,
  AiRequestMeta,
  NormalizedGenerateResult,
  NormalizedImproveResult,
  NormalizedImproveReviewResult,
  NormalizedRctcfItem,
  NormalizedScoreResult,
} from "@/features/ai/types";
import type {
  ProviderAnalyzeOutput,
  ProviderGenerateOutput,
  ProviderImproveOutput,
  ProviderImproveReviewOutput,
  ProviderScoreOutput,
} from "@/features/ai/schemas/structured-output";
import { average } from "@/features/ai/utils/hash";
import type { ScoreStatus } from "@/features/ai/types/analysis";

const RCTCF_LABELS: Record<NormalizedRctcfItem["key"], string> = {
  role: "Role",
  context: "Context",
  task: "Task",
  constraints: "Constraints",
  format: "Format",
};

const METRIC_LABELS: Record<string, string> = {
  clarity: "Clarity",
  specificity: "Specificity",
  completeness: "Completeness",
  professionalism: "Professionalism",
  actionability: "Actionability",
  linkedin_relevance: "LinkedIn Relevance",
  recruiter_impact: "Recruiter Impact",
};

const RECRUITER_LABELS: Record<string, string> = {
  professional_tone: "Professional Tone",
  credibility: "Credibility",
  keyword_strength: "Keyword Strength",
  personal_branding: "Personal Branding",
  call_to_action: "Call to Action",
  visibility_potential: "Visibility Potential",
  recruiter_friendliness: "Recruiter Friendliness",
};

function asStatus(value: string): ScoreStatus {
  if (
    value === "excellent" ||
    value === "strong" ||
    value === "good" ||
    value === "fair" ||
    value === "weak"
  ) {
    return value;
  }
  return "good";
}

export function mapAnalyzeOutput(
  output: ProviderAnalyzeOutput,
  meta: AiRequestMeta,
): ProviderFullAnalysis {
  const rctcf: NormalizedRctcfItem[] = (
    Object.keys(RCTCF_LABELS) as Array<NormalizedRctcfItem["key"]>
  ).map((key) => {
    const item = output.rctcf[key];
    return {
      key,
      label: RCTCF_LABELS[key],
      score: Math.round(item.score),
      max: 20 as const,
      explanation: item.explanation,
      missing: item.missing_elements,
      suggestion: item.suggestion,
    };
  });

  const rctcfTotal = average(
    rctcf.map((item) => Math.round((item.score / 20) * 100)),
  );

  const metrics: NormalizedMetric[] = Object.entries(output.metrics).map(
    ([id, item]) => ({
      id,
      label: METRIC_LABELS[id] ?? id,
      score: Math.round(item.score),
      explanation: item.explanation,
      status: asStatus(
        item.score >= 92
          ? "excellent"
          : item.score >= 84
            ? "strong"
            : item.score >= 72
              ? "good"
              : item.score >= 58
                ? "fair"
                : "weak",
      ),
    }),
  );

  const recruiter: NormalizedRecruiterView = {
    score: Math.round(output.recruiter.recruiter_score),
    metrics: Object.entries(output.recruiter)
      .filter(
        ([key]) => key !== "recruiter_score" && key !== "practical_suggestions",
      )
      .map(([id, value]) => {
        const metric = value as { score: number; explanation: string };
        return {
          id,
          label: RECRUITER_LABELS[id] ?? id,
          score: Math.round(metric.score),
          explanation: metric.explanation,
        };
      }),
    practicalSuggestions: output.recruiter.practical_suggestions,
  };

  return {
    overallScore: Math.round(output.overall_score),
    rctcfTotal,
    rctcf,
    metrics,
    recruiter,
    strengths: output.strengths,
    weaknesses: output.weaknesses,
    suggestions: output.suggestions,
    recommendedImprovements: output.recommended_improvements,
    summary: output.summary,
    meta,
  };
}

export function mapImproveOutput(
  output: ProviderImproveOutput,
  meta: AiRequestMeta,
): NormalizedImproveResult {
  const scoreBefore = Math.round(output.score_before);
  const scoreAfter = Math.round(output.score_after_estimate);
  const expected =
    typeof output.expected_score_improvement === "number"
      ? Math.round(output.expected_score_improvement)
      : Math.max(0, scoreAfter - scoreBefore);

  return {
    original: output.original_prompt,
    improved: output.improved_prompt,
    scoreBefore,
    scoreAfter,
    changes: output.applied_improvements,
    changeSummary: output.change_summary,
    expectedScoreImprovement: expected,
    meta,
  };
}

export function mapImproveReviewOutput(
  output: ProviderImproveReviewOutput,
  meta: AiRequestMeta,
): NormalizedImproveReviewResult {
  return {
    approved: Boolean(output.approved),
    missingRctcf: output.missing_rctcf,
    notes: output.notes,
    expectedScoreImprovement: Math.round(output.expected_score_improvement),
    meta,
  };
}

export function mapGenerateOutput(
  output: ProviderGenerateOutput,
  meta: AiRequestMeta,
): NormalizedGenerateResult {
  return {
    content: output.content,
    meta,
  };
}

export function mapScoreOutput(
  output: ProviderScoreOutput,
  meta: AiRequestMeta,
): NormalizedScoreResult {
  return {
    overallScore: Math.round(output.overall_score),
    metrics: Object.entries(output.metrics).map(([id, item]) => ({
      id,
      label: METRIC_LABELS[id] ?? id,
      score: Math.round(item.score),
      explanation: item.explanation,
    })),
    meta,
  };
}

export function createMeta(
  providerId: AiProviderId,
  operation: AiRequestMeta["operation"],
  latencyMs: number,
  model: string,
  simulated: boolean,
): AiRequestMeta {
  return {
    requestId: `${providerId}-${operation}-${Date.now().toString(36)}`,
    providerId,
    operation,
    latencyMs,
    simulated,
    model,
  };
}
