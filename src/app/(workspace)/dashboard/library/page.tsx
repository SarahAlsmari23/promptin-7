import type { Metadata } from "next";

import { PromptLibraryPage } from "@/features/prompt-library";

export const metadata: Metadata = {
  title: "Prompt Library",
  description:
    "Browse PromptIn’s official curated prompt gallery for LinkedIn posts, profile, networking, and images.",
};

export default function LibraryPage() {
  return <PromptLibraryPage />;
}
