import type { PromptAnalysisResult } from "@/features/prompt-analyzer/types";
import type {
  CreateVersionInput,
  RctcfBreakdownItem,
} from "@/features/prompt-versions/types";

export function rctcfFromAnalysis(
  result: PromptAnalysisResult,
): RctcfBreakdownItem[] {
  return result.rctcf.map((item) => ({
    key: item.key,
    label: item.label,
    score: item.score,
    max: 20 as const,
  }));
}

export function versionInputFromAnalysis(input: {
  content: string;
  source: CreateVersionInput["source"];
  result: PromptAnalysisResult;
  promptId?: string;
  parentVersionId?: string | null;
  title?: string;
  changeSummary?: string[];
  appliedSuggestions?: string[];
  category?: string;
}): CreateVersionInput {
  return {
    promptId: input.promptId,
    parentVersionId: input.parentVersionId,
    title: input.title,
    content: input.content,
    source: input.source,
    category: input.category ?? "Analyzer",
    promptScore: input.result.overallScore,
    geminiScore:
      input.result.gemini.status === "ready" ||
      input.result.gemini.status === "simulated"
        ? input.result.gemini.score
        : null,
    groqScore:
      input.result.groq.status === "ready" ||
      input.result.groq.status === "simulated"
        ? input.result.groq.score
        : null,
    consensusScore: input.result.consensus?.consensusScore ?? null,
    recruiterScore: input.result.recruiter.score || null,
    rctcfBreakdown: rctcfFromAnalysis(input.result),
    changeSummary: input.changeSummary ?? [],
    appliedSuggestions: input.appliedSuggestions ?? [],
  };
}
