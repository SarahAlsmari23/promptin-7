import { mapDualAnalyzeToUi } from "@/features/prompt-analyzer/adapters/map-dual-result";
import {
  fetchAiAnalyze,
  fetchAiImprove,
  type ImproveRequestInput,
} from "@/features/prompt-analyzer/lib/api-client";
import { analyzePromptSchema } from "@/features/prompt-analyzer/schemas/analyze-schema";
import type {
  AnalyzePromptInput,
  PromptAnalysisResult,
} from "@/features/prompt-analyzer/types";
import type { DualAnalyzeResponse } from "@/features/ai/types/analysis";

export async function runPromptAnalysis(
  input: AnalyzePromptInput,
): Promise<PromptAnalysisResult> {
  const parsed = analyzePromptSchema.parse(input);
  const dual = await fetchAiAnalyze({
    prompt: parsed.prompt,
    source: parsed.source,
  });
  return mapDualAnalyzeToUi(dual);
}

export async function retryProviderAnalysis(input: {
  prompt: string;
  retryProvider: "groq" | "gemini";
  prior: DualAnalyzeResponse;
}): Promise<PromptAnalysisResult> {
  const dual = await fetchAiAnalyze({
    prompt: input.prompt,
    retryProvider: input.retryProvider,
    priorGroq: input.prior.groq,
    priorGemini: input.prior.gemini,
  });
  return mapDualAnalyzeToUi(dual);
}

export async function requestImprovedPrompt(input: ImproveRequestInput) {
  return fetchAiImprove(input);
}
