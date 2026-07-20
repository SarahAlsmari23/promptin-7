import type { Metadata } from "next";

import { PromptPreviewPage } from "@/features/prompt-engine/components/prompt-preview-page";

export const metadata: Metadata = {
  title: "Prompt Preview",
  description: "Structured prompt ready for AI generation.",
};

export default function StudioPreviewRoute() {
  return <PromptPreviewPage />;
}
