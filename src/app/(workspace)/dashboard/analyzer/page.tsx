import type { Metadata } from "next";

import { PromptAnalyzerPage } from "@/features/prompt-analyzer/components/prompt-analyzer-page";

export const metadata: Metadata = {
  title: "Prompt Analyzer",
  description:
    "Score LinkedIn prompts with RCTCF, multi-model consensus, and recruiter view.",
};

export default function AnalyzerPage() {
  return <PromptAnalyzerPage />;
}
