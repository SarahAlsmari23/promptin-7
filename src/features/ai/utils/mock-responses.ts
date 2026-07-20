import type {
  AiProviderId,
  GeneratePromptInput,
  ImprovePromptInput,
  ModelConfig,
  NormalizedAnalyzeResult,
  NormalizedGenerateResult,
  NormalizedImproveResult,
  NormalizedRctcfItem,
  NormalizedScoreResult,
  ProviderHealth,
} from "@/features/ai/types";
import {
  average,
  clamp,
  createRequestId,
  hashPrompt,
  resolveModelConfig,
  scoreFromHash,
} from "@/features/ai/utils/hash";

const RCTCF_META: Array<{
  key: NormalizedRctcfItem["key"];
  label: string;
}> = [
  { key: "role", label: "Role" },
  { key: "context", label: "Context" },
  { key: "task", label: "Task" },
  { key: "constraints", label: "Constraints" },
  { key: "format", label: "Format" },
];

function buildRctcf(
  hash: string,
  providerId: AiProviderId,
): NormalizedRctcfItem[] {
  return RCTCF_META.map((item) => {
    const score = scoreFromHash(hash, `${providerId}-${item.key}`, 13, 20);
    return {
      key: item.key,
      label: item.label,
      score,
      max: 20 as const,
      explanation:
        score >= 18
          ? `${item.label} is tightly specified.`
          : score >= 15
            ? `${item.label} is solid with room to sharpen.`
            : `${item.label} is under-specified.`,
      missing:
        score < 16
          ? [
              item.key === "format"
                ? "Explicit output structure"
                : `Stronger ${item.label.toLowerCase()} detail`,
            ]
          : [],
      suggestion: `Strengthen ${item.label.toLowerCase()} with one concrete instruction.`,
    };
  });
}

export function createMockGenerateResult(
  providerId: AiProviderId,
  input: GeneratePromptInput,
  latencyMs: number,
): NormalizedGenerateResult {
  const config = resolveModelConfig(input.config);
  const hash = hashPrompt(input.prompt);
  const content = [
    input.prompt.trim(),
    "",
    `[${providerId.toUpperCase()} MOCK OUTPUT]`,
    "Draft a LinkedIn-ready response that leads with proof, keeps a professional tone,",
    "and ends with a clear call to action.",
  ].join("\n");

  return {
    content,
    meta: {
      requestId: createRequestId(providerId, "generate"),
      providerId,
      operation: "generate",
      latencyMs,
      simulated: true,
      model: config.model ?? defaultModelName(providerId),
    },
    usage: {
      promptTokens: scoreFromHash(hash, "pt", 80, 220),
      completionTokens: scoreFromHash(hash, "ct", 120, 360),
      totalTokens: 0,
    },
  };
}

export function createMockAnalyzeResult(
  providerId: AiProviderId,
  prompt: string,
  latencyMs: number,
  config?: ModelConfig,
): NormalizedAnalyzeResult {
  const resolved = resolveModelConfig(config);
  const hash = hashPrompt(prompt);
  const rctcf = buildRctcf(hash, providerId);
  const rctcfTotal = average(
    rctcf.map((item) => Math.round((item.score / 20) * 100)),
  );
  const bias = providerId === "groq" ? 3 : providerId === "gemini" ? 1 : 0;
  const overallScore = clamp(
    rctcfTotal + bias + scoreFromHash(hash, `${providerId}-overall`, 0, 2),
    78,
    97,
  );

  return {
    overallScore,
    rctcfTotal,
    rctcf,
    strengths:
      providerId === "groq"
        ? [
            "Clear role framing",
            "Strong professional tone guidance",
            "Actionable format instructions",
          ]
        : [
            "Good context density",
            "Balanced constraints",
            "Recruiter-friendly language cues",
          ],
    weaknesses:
      providerId === "groq"
        ? ["Could demand more measurable achievements"]
        : ["Call-to-action could be more explicit"],
    suggestions:
      providerId === "groq"
        ? ["Add one metric-backed achievement in CONTEXT."]
        : ["Include 2–3 role keywords in STYLE."],
    recommendedImprovements:
      providerId === "groq"
        ? ["Replace adjectives with shipped outcomes."]
        : ["Force a recruiter-friendly closing line."],
    summary: `Deterministic ${providerId} analysis for PromptIn (mock).`,
    meta: {
      requestId: createRequestId(providerId, "analyze"),
      providerId,
      operation: "analyze",
      latencyMs,
      simulated: true,
      model: resolved.model ?? defaultModelName(providerId),
    },
  };
}

export function createMockImproveResult(
  providerId: AiProviderId,
  input: ImprovePromptInput,
  latencyMs: number,
): NormalizedImproveResult {
  const hash = hashPrompt(input.prompt);
  const scoreBefore = scoreFromHash(hash, `${providerId}-before`, 78, 92);
  const scoreAfter = clamp(
    scoreBefore + scoreFromHash(hash, `${providerId}-lift`, 3, 7),
    80,
    98,
  );
  const improved = [
    input.prompt.trim(),
    "",
    "ADDITIONAL DIRECTION (AI layer mock)",
    "- Open with one measurable achievement.",
    "- Include role-specific keywords naturally.",
    "- End with a clear, low-friction call to action.",
    ...(input.focusAreas?.map((area) => `- Focus: ${area}`) ?? []),
  ].join("\n");

  return {
    original: input.prompt.trim(),
    improved,
    scoreBefore,
    scoreAfter,
    changes: ["Proof-first opening", "Keyword reinforcement", "Clearer CTA"],
    changeSummary: [
      "Strengthened Role and Context",
      "Added Task clarity",
      "Inserted placeholders for missing facts",
    ],
    expectedScoreImprovement: Math.max(0, scoreAfter - scoreBefore),
    meta: {
      requestId: createRequestId(providerId, "improve"),
      providerId,
      operation: "improve",
      latencyMs,
      simulated: true,
      model:
        resolveModelConfig(input.config).model ?? defaultModelName(providerId),
    },
  };
}

export function createMockImproveReviewResult(
  providerId: AiProviderId,
  originalPrompt: string,
  latencyMs: number,
) {
  const hash = hashPrompt(originalPrompt);
  return {
    approved: true,
    missingRctcf: [] as string[],
    notes: [
      "Mock review: RCTCF improvements look applied.",
      "Placeholders used instead of invented facts.",
    ],
    expectedScoreImprovement: scoreFromHash(
      hash,
      `${providerId}-review-lift`,
      3,
      8,
    ),
    meta: {
      requestId: createRequestId(providerId, "review"),
      providerId,
      operation: "review" as const,
      latencyMs,
      simulated: true,
      model: defaultModelName(providerId),
    },
  };
}

export function createMockScoreResult(
  providerId: AiProviderId,
  prompt: string,
  latencyMs: number,
  config?: ModelConfig,
): NormalizedScoreResult {
  const hash = hashPrompt(prompt);
  const metrics = [
    ["clarity", "Clarity"],
    ["specificity", "Specificity"],
    ["completeness", "Completeness"],
    ["professionalism", "Professionalism"],
    ["actionability", "Actionability"],
  ].map(([id, label]) => ({
    id,
    label,
    score: scoreFromHash(hash, `${providerId}-${id}`, 74, 97),
    explanation: `${label} scored via deterministic mock provider.`,
  }));

  return {
    overallScore: average(metrics.map((item) => item.score)),
    metrics,
    meta: {
      requestId: createRequestId(providerId, "score"),
      providerId,
      operation: "score",
      latencyMs,
      simulated: true,
      model: resolveModelConfig(config).model ?? defaultModelName(providerId),
    },
  };
}

export function createMockHealth(
  providerId: AiProviderId,
  label: string,
  enabled: boolean,
  latencyMs: number,
): ProviderHealth {
  return {
    providerId,
    label,
    status: enabled ? "mock" : "offline",
    message: enabled
      ? "Mock adapter ready. Real API wiring lands in the next phase."
      : "Provider stub is registered but offline.",
    checkedAt: `mock-${providerId}-${hashPrompt(providerId)}`,
    latencyMs,
  };
}

function defaultModelName(providerId: AiProviderId) {
  const models: Record<AiProviderId, string> = {
    gemini: "gemini-3.1-flash-lite-mock",
    groq: "llama-3.1-8b-instant-mock",
    openai: "gpt-4o-mini-mock",
    claude: "claude-sonnet-mock",
    grok: "grok-mock",
    deepseek: "deepseek-chat-mock",
    local: "local-llm-mock",
  };
  return models[providerId];
}

// Fix usage totalTokens after create
export function finalizeGenerateUsage(
  result: NormalizedGenerateResult,
): NormalizedGenerateResult {
  if (!result.usage) return result;
  return {
    ...result,
    usage: {
      ...result.usage,
      totalTokens: result.usage.promptTokens + result.usage.completionTokens,
    },
  };
}
