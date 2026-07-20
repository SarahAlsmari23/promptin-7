import { apiImproveBodySchema } from "@/features/ai/schemas/api-schemas";
import { runDualImprove } from "@/features/ai/services/dual-improve";
import {
  guardAiRoute,
  toAiHttpError,
} from "@/features/ai/server/route-helpers";
import { isAiServiceError } from "@/features/ai/utils/errors";
import { apiFailure, apiSuccess } from "@/services/api/responses";

export const runtime = "nodejs";
export const maxDuration = 120;

function summarizeAnalysis(
  analysis:
    | {
        overallScore?: number;
        summary?: string;
        suggestions?: string[];
        strengths?: string[];
        weaknesses?: string[];
      }
    | undefined,
) {
  if (!analysis) return undefined;
  const parts = [
    typeof analysis.overallScore === "number"
      ? `Score ${analysis.overallScore}`
      : null,
    analysis.summary,
    analysis.suggestions?.length
      ? `Suggestions: ${analysis.suggestions.slice(0, 4).join("; ")}`
      : null,
    analysis.weaknesses?.length
      ? `Weaknesses: ${analysis.weaknesses.slice(0, 3).join("; ")}`
      : null,
  ].filter(Boolean);
  return parts.join(" | ").slice(0, 1800) || undefined;
}

export async function POST(request: Request) {
  const blocked = await guardAiRoute();
  if (blocked) return blocked;

  try {
    const body = apiImproveBodySchema.parse(await request.json());
    const result = await runDualImprove({
      prompt: body.prompt,
      provider: body.provider,
      focusAreas: body.focusAreas,
      feedback: body.feedback,
      selectedSuggestions: body.selectedSuggestions,
      suggestionMode: body.suggestionMode,
      language: body.language,
      tone: body.tone,
      desiredLength: body.desiredLength,
      includeEmojis: body.includeEmojis,
      includePlaceholders: body.includePlaceholders,
      geminiAnalysisSummary: summarizeAnalysis(body.geminiAnalysis),
      groqAnalysisSummary: summarizeAnalysis(body.groqAnalysis),
      consensusSummary: body.consensus
        ? [
            typeof body.consensus.consensusScore === "number"
              ? `Consensus ${body.consensus.consensusScore}`
              : null,
            body.consensus.agreementLevel
              ? `Agreement ${body.consensus.agreementLevel}`
              : null,
            body.consensus.finalRecommendation,
            body.consensus.sharedWeaknesses?.length
              ? `Shared weaknesses: ${body.consensus.sharedWeaknesses
                  .slice(0, 3)
                  .join("; ")}`
              : null,
          ]
            .filter(Boolean)
            .join(" | ")
            .slice(0, 1800) || undefined
        : undefined,
    });

    return apiSuccess(result);
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "generatorError" in error &&
      !isAiServiceError(error)
    ) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to generate an improved prompt.";
      return apiFailure("PROVIDER_UNAVAILABLE", message, { status: 502 });
    }
    return toAiHttpError(error);
  }
}
