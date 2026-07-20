import "server-only";

/**
 * Consensus method (documented):
 * consensus_score = round((gemini_score + groq_score) / 2)
 * Equal weight. No third-model call.
 *
 * Agreement:
 * - High: absolute score gap ≤ 3
 * - Medium: gap ≤ 7
 * - Low: gap > 7
 */

import type { ProviderFullAnalysis } from "@/features/ai/types/analysis";
import { average } from "@/features/ai/utils/hash";

export type ConsensusPayload = {
  geminiScore: number;
  groqScore: number;
  consensusScore: number;
  agreementLevel: "High" | "Medium" | "Low";
  sharedStrengths: string[];
  sharedWeaknesses: string[];
  conflictingRecommendations: string[];
  finalRecommendation: string;
  method: "equal_weight_average";
};

export function calculateConsensus(
  gemini: ProviderFullAnalysis,
  groq: ProviderFullAnalysis,
): ConsensusPayload {
  const geminiScore = gemini.overallScore;
  const groqScore = groq.overallScore;
  const consensusScore = average([geminiScore, groqScore]);
  const gap = Math.abs(geminiScore - groqScore);
  const agreementLevel = gap <= 3 ? "High" : gap <= 7 ? "Medium" : "Low";

  const sharedStrengths = intersect(gemini.strengths, groq.strengths);
  const sharedWeaknesses = intersect(gemini.weaknesses, groq.weaknesses);

  return {
    geminiScore,
    groqScore,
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
    conflictingRecommendations: [
      `Gemini prioritizes: ${gemini.suggestions[0] ?? "keyword / CTA clarity"}`,
      `Groq prioritizes: ${groq.suggestions[0] ?? "structure clarity"}`,
    ],
    finalRecommendation:
      "Keep the structure, add one proof point, sharpen the CTA, then regenerate.",
    method: "equal_weight_average",
  };
}

function intersect(a: string[], b: string[]) {
  const normalizedB = b.map((item) => item.toLowerCase());
  return a.filter((item) =>
    normalizedB.some(
      (other) =>
        other.includes(item.toLowerCase()) ||
        item.toLowerCase().includes(other),
    ),
  );
}
