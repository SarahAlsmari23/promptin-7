import "server-only";

import {
  getImproveGeneratorProvider,
  getImproveReviewerProvider,
  getGeminiApiKey,
  getGroqApiKey,
  isAiMockEnabled,
  type LiveAiProvider,
} from "@/features/ai/config/provider-config";
import { createAiService } from "@/features/ai/services/ai-service";
import type {
  DualImproveResponse,
  ProviderFailure,
} from "@/features/ai/types/analysis";
import type {
  ImproveLanguage,
  ImproveLength,
  ImprovePromptInput,
  ImproveSuggestionMode,
  ImproveTone,
} from "@/features/ai/types";
import { mapProviderSdkError } from "@/features/ai/utils/map-provider-error";

export type DualImproveInput = {
  prompt: string;
  focusAreas?: string[];
  feedback?: string;
  selectedSuggestions?: string[];
  suggestionMode?: ImproveSuggestionMode;
  language?: ImproveLanguage;
  tone?: ImproveTone;
  desiredLength?: ImproveLength;
  includeEmojis?: boolean;
  includePlaceholders?: boolean;
  geminiAnalysisSummary?: string;
  groqAnalysisSummary?: string;
  consensusSummary?: string;
  /** Force a single generator when set (skips dual-role defaults). */
  provider?: LiveAiProvider;
};

function toFailure(
  providerId: LiveAiProvider,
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

function otherProvider(provider: LiveAiProvider): LiveAiProvider {
  return provider === "gemini" ? "groq" : "gemini";
}

function isProviderReady(provider: LiveAiProvider): boolean {
  if (isAiMockEnabled()) return true;
  return provider === "gemini"
    ? Boolean(getGeminiApiKey())
    : Boolean(getGroqApiKey());
}

/**
 * Gemini generates (configurable) → Groq reviews (configurable).
 * Partial failure: keep improved text if review fails.
 */
export async function runDualImprove(
  input: DualImproveInput,
): Promise<DualImproveResponse> {
  const ai = createAiService({ fallbackProvider: null });
  const preferredGenerator = input.provider ?? getImproveGeneratorProvider();
  const preferredReviewer = getImproveReviewerProvider();

  const improveInput: ImprovePromptInput = {
    prompt: input.prompt,
    focusAreas: input.focusAreas,
    feedback: input.feedback,
    selectedSuggestions: input.selectedSuggestions,
    suggestionMode: input.suggestionMode,
    language: input.language,
    tone: input.tone,
    desiredLength: input.desiredLength,
    includeEmojis: input.includeEmojis,
    includePlaceholders: input.includePlaceholders ?? true,
    geminiAnalysisSummary: input.geminiAnalysisSummary,
    groqAnalysisSummary: input.groqAnalysisSummary,
    consensusSummary: input.consensusSummary,
  };

  let generatorProvider = preferredGenerator;
  let generatorError: ProviderFailure | null = null;
  let improved = null as Awaited<ReturnType<typeof ai.improvePrompt>> | null;

  const generators: LiveAiProvider[] = [preferredGenerator];
  const fallback = otherProvider(preferredGenerator);
  if (!generators.includes(fallback)) generators.push(fallback);

  for (const candidate of generators) {
    if (!isProviderReady(candidate)) {
      generatorError = {
        providerId: candidate,
        code: "INVALID_KEY",
        message:
          candidate === "gemini"
            ? "GOOGLE_GEMINI_API_KEY is not configured."
            : "GROQ_API_KEY is not configured.",
        retryable: false,
      };
      continue;
    }

    try {
      improved = await ai.improvePrompt(improveInput, candidate);
      generatorProvider = candidate;
      generatorError = null;
      break;
    } catch (error) {
      generatorError = toFailure(candidate, error);
      improved = null;
    }
  }

  if (!improved) {
    throw Object.assign(
      new Error(
        generatorError?.message ?? "Unable to generate an improved prompt.",
      ),
      { code: generatorError?.code ?? "PROVIDER_UNAVAILABLE", generatorError },
    );
  }

  let reviewProvider = preferredReviewer;
  if (reviewProvider === generatorProvider) {
    reviewProvider = otherProvider(generatorProvider);
  }

  let review = null as DualImproveResponse["review"];
  let reviewError: ProviderFailure | null = null;
  let reviewUnavailable = false;

  if (!isProviderReady(reviewProvider)) {
    reviewUnavailable = true;
    reviewError = {
      providerId: reviewProvider,
      code: "INVALID_KEY",
      message:
        reviewProvider === "gemini"
          ? "GOOGLE_GEMINI_API_KEY is not configured."
          : "GROQ_API_KEY is not configured.",
      retryable: false,
    };
  } else {
    try {
      review = await ai.reviewImprovedPrompt(
        {
          originalPrompt: improved.original,
          improvedPrompt: improved.improved,
          selectedSuggestions: input.selectedSuggestions ?? input.focusAreas,
        },
        reviewProvider,
      );
    } catch (error) {
      reviewUnavailable = true;
      reviewError = toFailure(reviewProvider, error);
      review = null;
    }
  }

  const expectedScoreImprovement =
    review?.expectedScoreImprovement ??
    improved.expectedScoreImprovement ??
    Math.max(0, improved.scoreAfter - improved.scoreBefore);

  return {
    original: improved.original,
    improved: improved.improved,
    scoreBefore: improved.scoreBefore,
    scoreAfterEstimate: improved.scoreAfter,
    expectedScoreImprovement,
    appliedImprovements: improved.changes,
    changeSummary:
      improved.changeSummary.length > 0
        ? improved.changeSummary
        : improved.changes,
    generatorProvider,
    reviewProvider,
    review,
    reviewUnavailable,
    generatorError,
    reviewError,
  };
}
