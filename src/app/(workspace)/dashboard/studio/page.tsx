import type { Metadata } from "next";

import { PromptStudioApp } from "@/features/prompt-studio/components/prompt-studio-app";

export const metadata: Metadata = {
  title: "Prompt Studio",
  description: "Guided interview for recruiter-ready LinkedIn prompts.",
};

export default function PromptStudioPage() {
  return <PromptStudioApp />;
}
