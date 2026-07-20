import type { PromptSection } from "@/features/prompt-engine/types";

/** Normalize whitespace and keep section structure intact. */
export function formatPrompt(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/g, "").replace(/[ \t]{2,}/g, " "))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function formatPromptFromSections(sections: PromptSection[]): string {
  const body = sections
    .filter((section) => section.content.trim().length > 0)
    .map((section) => `${section.title}\n\n${section.content.trim()}`)
    .join("\n\n");

  return formatPrompt(body);
}
