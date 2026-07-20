import type {
  ConsensusAnalyzeResult,
  NormalizedAnalyzeResult,
} from "@/features/ai/types";
import { average } from "@/features/ai/utils/hash";

/**
 * Normalize multi-provider analyze results into a single consensus payload.
 * UI consumers should depend on this shape, never raw provider payloads.
 */
export function normalizeConsensus(
  providers: NormalizedAnalyzeResult[],
): ConsensusAnalyzeResult {
  if (providers.length === 0) {
    return {
      providers: [],
      consensusScore: 0,
      agreementLevel: "Low",
      sharedStrengths: [],
      sharedWeaknesses: [],
      conflictingRecommendations: [],
      finalRecommendation: "No provider results available.",
    };
  }

  const scores = providers.map((item) => item.overallScore);
  const consensusScore = average(scores);
  const gap = Math.max(...scores) - Math.min(...scores);
  const agreementLevel = gap <= 3 ? "High" : gap <= 7 ? "Medium" : "Low";

  const sharedStrengths = intersectLists(
    providers.map((item) => item.strengths),
  );
  const sharedWeaknesses = intersectLists(
    providers.map((item) => item.weaknesses),
  );

  const conflictingRecommendations =
    providers.length >= 2
      ? [
          `${providers[0]?.meta.providerId} prioritizes: ${providers[0]?.suggestions[0] ?? "structure"}`,
          `${providers[1]?.meta.providerId} prioritizes: ${providers[1]?.suggestions[0] ?? "clarity"}`,
        ]
      : [];

  return {
    providers,
    consensusScore,
    agreementLevel,
    sharedStrengths:
      sharedStrengths.length > 0
        ? sharedStrengths
        : ["Professional tone is consistent", "LinkedIn intent is clear"],
    sharedWeaknesses:
      sharedWeaknesses.length > 0
        ? sharedWeaknesses
        : ["Proof density can be higher"],
    conflictingRecommendations,
    finalRecommendation:
      "Keep the structure, add one proof point, sharpen the CTA, then regenerate.",
  };
}

function intersectLists(lists: string[][]): string[] {
  if (lists.length === 0) return [];
  return lists.reduce((acc, list) => acc.filter((item) => list.includes(item)));
}
