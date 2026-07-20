import "server-only";

import {
  getGeminiApiKey,
  getGroqApiKey,
  isAiMockEnabled,
} from "@/features/ai/config/provider-config";
import { calculateConsensus } from "@/features/ai/services/consensus-service";
import { createAiService } from "@/features/ai/services/ai-service";
import type {
  DualAnalyzeResponse,
  ProviderFailure,
  ProviderFullAnalysis,
} from "@/features/ai/types/analysis";
import type { NormalizedAnalyzeResult } from "@/features/ai/types";
import { isAiServiceError } from "@/features/ai/utils/errors";
import { mapProviderSdkError } from "@/features/ai/utils/map-provider-error";
import { average } from "@/features/ai/utils/hash";

type DualAnalyzeInput = {
  prompt: string;
  retryProvider?: "groq" | "gemini";
  priorGroq?: ProviderFullAnalysis | null;
  priorGemini?: ProviderFullAnalysis | null;
};

function toFailure(
  providerId: "groq" | "gemini",
  error: unknown,
): ProviderFailure {
  const mapped = mapProviderSdkError(providerId, error);
  return {
    providerId,
    code: mapped.code,
    message: mapped.message,
    retryable: mapped.retryable,
  };
}

function asFull(result: NormalizedAnalyzeResult): ProviderFullAnalysis {
  const candidate = result as ProviderFullAnalysis;
  if (candidate.metrics && candidate.recruiter) {
    return candidate;
  }

  return {
    ...result,
    metrics: [
      {
        id: "clarity",
        label: "Clarity",
        score: result.overallScore,
        explanation: result.summary,
        status: "good",
      },
    ],
    recruiter: {
      score: result.overallScore,
      metrics: [],
      practicalSuggestions: result.suggestions.slice(0, 4),
    },
  };
}

function buildSuggestions(primary: ProviderFullAnalysis | null) {
  if (!primary) return [];
  return primary.suggestions.slice(0, 5).map((text, index) => ({
    id: `sug-${index}`,
    title: text.slice(0, 72),
    explanation: text,
    rctcfElement: primary.rctcf[index % primary.rctcf.length]?.key ?? "task",
    priority:
      index < 2
        ? ("critical" as const)
        : index < 4
          ? ("recommended" as const)
          : ("optional" as const),
    expectedLift: Math.max(1, 5 - index),
  }));
}

/**
 * Run Gemini + Groq in parallel with partial-success support.
 * Consensus is only produced when both providers succeed.
 */
export async function runDualAnalyze(
  input: DualAnalyzeInput,
): Promise<DualAnalyzeResponse> {
  const ai = createAiService({
    fallbackProvider: null,
  });

  let groq: ProviderFullAnalysis | null = input.priorGroq ?? null;
  let gemini: ProviderFullAnalysis | null = input.priorGemini ?? null;
  let groqError: ProviderFailure | null = null;
  let geminiError: ProviderFailure | null = null;

  const shouldRunGroq = !input.retryProvider || input.retryProvider === "groq";
  const shouldRunGemini =
    !input.retryProvider || input.retryProvider === "gemini";

  if (!isAiMockEnabled() && !getGroqApiKey() && shouldRunGroq && !groq) {
    groqError = {
      providerId: "groq",
      code: "INVALID_KEY",
      message: "GROQ_API_KEY is not configured.",
      retryable: false,
    };
  }

  if (!isAiMockEnabled() && !getGeminiApiKey() && shouldRunGemini && !gemini) {
    geminiError = {
      providerId: "gemini",
      code: "INVALID_KEY",
      message: "GOOGLE_GEMINI_API_KEY (or GEMINI_API_KEY) is not configured.",
      retryable: false,
    };
  }

  const tasks: Array<Promise<void>> = [];

  if (shouldRunGroq && !groqError) {
    tasks.push(
      (async () => {
        try {
          const result = await ai.analyzePrompt(
            { prompt: input.prompt },
            "groq",
          );
          groq = asFull(result);
          groqError = null;
        } catch (error) {
          groqError = toFailure("groq", error);
          if (!input.priorGroq) groq = null;
        }
      })(),
    );
  }

  if (shouldRunGemini && !geminiError) {
    tasks.push(
      (async () => {
        try {
          const result = await ai.analyzePrompt(
            { prompt: input.prompt },
            "gemini",
          );
          gemini = asFull(result);
          geminiError = null;
        } catch (error) {
          geminiError = toFailure("gemini", error);
          if (!input.priorGemini) gemini = null;
        }
      })(),
    );
  }

  await Promise.all(tasks);

  const consensus = gemini && groq ? calculateConsensus(gemini, groq) : null;

  const primary = gemini ?? groq;
  let improved: DualAnalyzeResponse["improved"] = null;

  if (primary) {
    try {
      const improveProvider = gemini ? "gemini" : "groq";
      const improvedResult = await ai.improvePrompt(
        {
          prompt: input.prompt,
          focusAreas: primary.suggestions.slice(0, 3),
        },
        improveProvider,
      );
      improved = {
        original: improvedResult.original,
        improved: improvedResult.improved,
        scoreBefore: improvedResult.scoreBefore,
        scoreAfterEstimate: improvedResult.scoreAfter,
        appliedImprovements: improvedResult.changes,
        changeSummary:
          improvedResult.changeSummary.length > 0
            ? improvedResult.changeSummary
            : improvedResult.changes,
      };
    } catch (error) {
      if (isAiServiceError(error)) {
        // leave improved null
      }
    }
  }

  const overallScore = consensus
    ? consensus.consensusScore
    : primary
      ? primary.overallScore
      : null;

  return {
    gemini,
    groq,
    geminiError,
    groqError,
    consensus,
    improved,
    overallScore,
    rctcf: primary?.rctcf ?? null,
    metrics: primary?.metrics ?? null,
    recruiter: primary?.recruiter ?? null,
    suggestions: buildSuggestions(primary),
    analyzedAt: new Date().toISOString(),
  };
}

export function summarizeDualHealthScore(result: DualAnalyzeResponse) {
  const scores = [
    result.gemini?.overallScore,
    result.groq?.overallScore,
  ].filter((value): value is number => typeof value === "number");
  return scores.length ? average(scores) : null;
}
