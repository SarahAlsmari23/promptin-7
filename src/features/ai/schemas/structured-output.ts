import { z } from "zod";

const STATUS_VALUES = ["excellent", "strong", "good", "fair", "weak"] as const;

type ScoreStatus = (typeof STATUS_VALUES)[number];

function statusFromScore(score: number, max: number): ScoreStatus {
  const ratio = max > 0 ? score / max : 0;
  if (ratio >= 0.9) return "excellent";
  if (ratio >= 0.75) return "strong";
  if (ratio >= 0.6) return "good";
  if (ratio >= 0.4) return "fair";
  return "weak";
}

function coerceStatus(value: unknown, score?: number, max = 20): ScoreStatus {
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if ((STATUS_VALUES as readonly string[]).includes(normalized)) {
      return normalized as ScoreStatus;
    }
    if (normalized.includes("excellent") || normalized.includes("outstanding"))
      return "excellent";
    if (normalized.includes("strong") || normalized.includes("great"))
      return "strong";
    if (normalized.includes("good") || normalized.includes("solid"))
      return "good";
    if (normalized.includes("fair") || normalized.includes("average"))
      return "fair";
    if (normalized.includes("weak") || normalized.includes("poor"))
      return "weak";
  }
  if (typeof score === "number" && Number.isFinite(score)) {
    return statusFromScore(score, max);
  }
  return "fair";
}

/** Coerce LLM number-ish values and clamp into range. */
function scoreField(min: number, max: number) {
  return z.preprocess((value) => {
    let n: number | undefined;
    if (typeof value === "number" && Number.isFinite(value)) n = value;
    if (typeof value === "string" && value.trim() !== "") {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) n = parsed;
    }
    if (n === undefined) return value;
    return Math.min(max, Math.max(min, Math.round(n)));
  }, z.number().min(min).max(max));
}

/** Truncate overlong strings; empty → short placeholder so schema does not fail. */
function boundedString(max: number, fallback = "Not provided.") {
  return z.preprocess((value) => {
    if (typeof value !== "string") {
      return typeof value === "number" || typeof value === "boolean"
        ? String(value)
        : fallback;
    }
    const trimmed = value.trim();
    if (!trimmed) return fallback;
    return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
  }, z.string().min(1).max(max));
}

function stringList(maxItems: number, maxLen: number, minItems = 0) {
  return z.preprocess(
    (value) => {
      let items: string[] = [];
      if (Array.isArray(value)) {
        items = value
          .filter((item): item is string => typeof item === "string")
          .map((item) => {
            const trimmed = item.trim();
            return trimmed.length > maxLen ? trimmed.slice(0, maxLen) : trimmed;
          })
          .filter(Boolean)
          .slice(0, maxItems);
      } else if (typeof value === "string" && value.trim()) {
        items = [value.trim().slice(0, maxLen)];
      }
      while (items.length < minItems) {
        items.push("Add more concrete detail.");
      }
      return items;
    },
    z.array(z.string().max(maxLen)).min(minItems).max(maxItems),
  );
}

const rctcfCategorySchema = z.preprocess(
  (value) => {
    if (!value || typeof value !== "object") return value;
    const row = value as Record<string, unknown>;
    let score = 10;
    if (typeof row.score === "number" && Number.isFinite(row.score)) {
      score = Math.min(20, Math.max(0, Math.round(row.score)));
    } else if (typeof row.score === "string" && row.score.trim() !== "") {
      const parsed = Number(row.score);
      if (Number.isFinite(parsed)) {
        score = Math.min(20, Math.max(0, Math.round(parsed)));
      }
    }
    return {
      ...row,
      score,
      status: coerceStatus(row.status, score, 20),
      missing_elements: Array.isArray(row.missing_elements)
        ? row.missing_elements
        : [],
    };
  },
  z.object({
    score: scoreField(0, 20),
    status: z.enum(STATUS_VALUES),
    explanation: boundedString(600),
    missing_elements: stringList(8, 200).default([]),
    suggestion: boundedString(400, "Clarify this RCTCF element."),
  }),
);

const metricSchema = z.object({
  score: scoreField(0, 100),
  explanation: boundedString(400),
});

const recruiterMetricSchema = z.object({
  score: scoreField(0, 100),
  explanation: boundedString(400),
});

/** Structured analysis payload every provider must return as JSON. */
export const providerAnalyzeOutputSchema = z.object({
  overall_score: scoreField(0, 100),
  rctcf: z.object({
    role: rctcfCategorySchema,
    context: rctcfCategorySchema,
    task: rctcfCategorySchema,
    constraints: rctcfCategorySchema,
    format: rctcfCategorySchema,
  }),
  metrics: z.object({
    clarity: metricSchema,
    specificity: metricSchema,
    completeness: metricSchema,
    professionalism: metricSchema,
    actionability: metricSchema,
    linkedin_relevance: metricSchema,
    recruiter_impact: metricSchema,
  }),
  recruiter: z.object({
    recruiter_score: scoreField(0, 100),
    professional_tone: recruiterMetricSchema,
    credibility: recruiterMetricSchema,
    keyword_strength: recruiterMetricSchema,
    personal_branding: recruiterMetricSchema,
    call_to_action: recruiterMetricSchema,
    visibility_potential: recruiterMetricSchema,
    recruiter_friendliness: recruiterMetricSchema,
    practical_suggestions: stringList(10, 200, 1),
  }),
  strengths: stringList(8, 240, 1),
  weaknesses: stringList(8, 240, 1),
  suggestions: stringList(8, 240, 1),
  recommended_improvements: stringList(8, 240, 1),
  summary: boundedString(800),
});

export const providerImproveOutputSchema = z.object({
  original_prompt: boundedString(12_000),
  improved_prompt: boundedString(12_000),
  score_before: scoreField(0, 100),
  score_after_estimate: scoreField(0, 100),
  applied_improvements: stringList(12, 240, 1),
  change_summary: stringList(12, 240, 1),
  expected_score_improvement: scoreField(0, 40).optional(),
});

export const providerImproveReviewOutputSchema = z.object({
  approved: z.preprocess((value) => {
    if (typeof value === "string") {
      const normalized = value.trim().toLowerCase();
      if (normalized === "true" || normalized === "yes") return true;
      if (normalized === "false" || normalized === "no") return false;
    }
    return value;
  }, z.boolean()),
  missing_rctcf: stringList(8, 80).default([]),
  notes: stringList(8, 240, 1),
  expected_score_improvement: scoreField(0, 40),
});

export const providerGenerateOutputSchema = z.object({
  content: boundedString(20_000),
});

export const providerScoreOutputSchema = z.object({
  overall_score: scoreField(0, 100),
  metrics: z.object({
    clarity: metricSchema,
    specificity: metricSchema,
    completeness: metricSchema,
    professionalism: metricSchema,
    actionability: metricSchema,
    linkedin_relevance: metricSchema,
    recruiter_impact: metricSchema,
  }),
});

export type ProviderAnalyzeOutput = z.infer<typeof providerAnalyzeOutputSchema>;
export type ProviderImproveOutput = z.infer<typeof providerImproveOutputSchema>;
export type ProviderImproveReviewOutput = z.infer<
  typeof providerImproveReviewOutputSchema
>;
export type ProviderGenerateOutput = z.infer<
  typeof providerGenerateOutputSchema
>;
export type ProviderScoreOutput = z.infer<typeof providerScoreOutputSchema>;
