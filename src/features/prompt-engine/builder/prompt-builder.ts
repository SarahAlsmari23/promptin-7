import { buildPromptSections } from "@/features/prompt-engine/builder/build-sections";
import { compilePromptSections } from "@/features/prompt-engine/formatter/compile-prompt";
import { formatPromptFromSections } from "@/features/prompt-engine/formatter/format-prompt";
import { normalizeAnswersFromTemplate } from "@/features/prompt-engine/utils/answers";
import { estimateTokens } from "@/features/prompt-engine/utils/tokens";
import {
  buildQualityChecks,
  validatePrompt,
} from "@/features/prompt-engine/validators/validate-prompt";
import type { BuiltPrompt } from "@/features/prompt-engine/types";
import type { AnswerMap, TemplateConfig } from "@/features/prompt-studio/types";

export type BuildPromptArgs = {
  template: TemplateConfig;
  answers: AnswerMap;
};

/**
 * Template-agnostic prompt builder.
 * Reads interview config + answers and returns a structured prompt ready for AI.
 */
export function buildPrompt({
  template,
  answers,
}: BuildPromptArgs): BuiltPrompt {
  const { normalizedAnswers, missingRequired, contextBlocks } =
    normalizeAnswersFromTemplate(template, answers);

  const sections = buildPromptSections({
    templateId: template.id,
    templateTitle: template.title,
    categoryId: template.categoryId,
    templateDescription: template.description,
    promptMetadata: template.promptMetadata,
    normalizedAnswers,
    missingRequired,
    contextBlocks,
  });

  const text = formatPromptFromSections(sections);
  const compiledText = compilePromptSections(sections);
  const metrics = estimateTokens(text);
  const validation = validatePrompt({
    text,
    missingRequired,
    normalizedAnswers,
  });

  const built: BuiltPrompt = {
    templateId: template.id,
    templateTitle: template.title,
    categoryId: template.categoryId,
    sections,
    text,
    compiledText,
    metrics,
    qualityChecks: [],
    validation,
    builtAt: new Date().toISOString(),
  };

  built.qualityChecks = buildQualityChecks(built);
  return built;
}
