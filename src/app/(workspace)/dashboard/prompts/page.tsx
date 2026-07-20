import type { Metadata } from "next";

import { MyPromptsPage } from "@/features/prompt-versions/components/my-prompts-page";

export const metadata: Metadata = {
  title: "My Prompts",
  description: "Browse and manage your saved prompts.",
};

export default function PromptsPage() {
  return <MyPromptsPage />;
}
