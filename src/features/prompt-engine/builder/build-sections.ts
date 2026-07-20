import { resolveObjective } from "@/features/prompt-engine/templates/objectives";
import { resolveRole } from "@/features/prompt-engine/templates/roles";
import type {
  BuildPromptInput,
  PromptSection,
} from "@/features/prompt-engine/types";

function pick(
  answers: Record<string, string>,
  keys: string[],
  fallback?: string,
): string | undefined {
  for (const key of keys) {
    const value = answers[key]?.trim();
    if (value) return value;
  }
  return fallback;
}

export function buildPromptSections(input: BuildPromptInput): PromptSection[] {
  const { normalizedAnswers: answers, promptMetadata, contextBlocks } = input;

  const role: PromptSection = {
    id: "role",
    title: "ROLE",
    content: resolveRole(input.categoryId, input.templateTitle),
  };

  const objective: PromptSection = {
    id: "objective",
    title: "OBJECTIVE",
    content: resolveObjective({
      templateTitle: input.templateTitle,
      templateDescription: input.templateDescription,
      goal: promptMetadata?.goal,
      platform: promptMetadata?.platform,
    }),
  };

  const backgroundLines = [
    pick(answers, ["role", "target-role", "headline-focus", "degree"]),
    pick(answers, ["company", "university", "recipient-role"]),
    pick(answers, ["niche", "seniority"]),
  ].filter(Boolean);

  const background: PromptSection = {
    id: "background",
    title: "BACKGROUND",
    content:
      backgroundLines.length > 0
        ? backgroundLines.map((line) => `- ${line}`).join("\n")
        : `- Template: ${input.templateTitle}\n- Category: ${input.categoryId}`,
  };

  const contextContent =
    contextBlocks.length > 0
      ? contextBlocks
          .map((block) => {
            const lines = block.lines
              .map((line) => `- ${line.label}: ${line.value}`)
              .join("\n");
            return `${block.sectionTitle}\n${lines}`;
          })
          .join("\n\n")
      : "- No additional context provided.";

  const context: PromptSection = {
    id: "context",
    title: "CONTEXT",
    content: contextContent,
  };

  const tone =
    pick(answers, ["tone", "style"], promptMetadata?.toneDefault) ??
    "Professional";
  const audience =
    pick(answers, ["audience"], promptMetadata?.audienceDefault) ??
    "General LinkedIn audience";
  const language = pick(answers, ["language"]) ?? "English";

  const style: PromptSection = {
    id: "style",
    title: "STYLE",
    content: [
      `- Tone: ${tone}`,
      `- Audience: ${audience}`,
      `- Language: ${language}`,
      "- Voice: Natural, confident, and human — never generic or spammy",
    ].join("\n"),
  };

  const platform = promptMetadata?.platform ?? "LinkedIn";
  const output: PromptSection = {
    id: "output",
    title: "OUTPUT FORMAT",
    content: [
      `- Deliver ${platform}-ready copy`,
      "- Use short paragraphs optimized for scanning",
      "- Include a clear call to action when relevant",
      "- Do not wrap the response in markdown code fences",
    ].join("\n"),
  };

  const constraints: PromptSection = {
    id: "constraints",
    title: "CONSTRAINTS",
    content: [
      "- Keep a professional tone",
      "- Prefer concrete proof over vague adjectives",
      "- Avoid fluff, hype, and unsupported claims",
      "- Keep length appropriate for the channel",
      pick(answers, ["extra-notes", "must-include"])
        ? `- Extra notes: ${pick(answers, ["extra-notes", "must-include"])}`
        : "- No unnecessary emojis unless the user requested them",
    ]
      .filter(Boolean)
      .join("\n"),
  };

  return [role, objective, background, context, style, output, constraints];
}
