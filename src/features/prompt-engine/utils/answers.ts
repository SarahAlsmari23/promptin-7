import type {
  AnswerMap,
  AnswerValue,
  TemplateConfig,
} from "@/features/prompt-studio/types";
import {
  formatAnswerForReview,
  isEmptyAnswer,
} from "@/features/prompt-studio/lib/validation";

export function normalizeAnswerValue(value: AnswerValue | undefined): string {
  if (isEmptyAnswer(value)) return "";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value))
    return value
      .map((item) => item.trim())
      .filter(Boolean)
      .join(", ");
  if (typeof value === "object" && value && "name" in value) return value.name;
  return String(value).trim();
}

export function normalizeAnswersFromTemplate(
  template: TemplateConfig,
  answers: AnswerMap,
): {
  normalizedAnswers: Record<string, string>;
  missingRequired: Array<{ id: string; label: string }>;
  contextBlocks: Array<{
    sectionTitle: string;
    lines: Array<{ label: string; value: string }>;
  }>;
} {
  const normalizedAnswers: Record<string, string> = {};
  const missingRequired: Array<{ id: string; label: string }> = [];
  const contextBlocks: Array<{
    sectionTitle: string;
    lines: Array<{ label: string; value: string }>;
  }> = [];

  template.sections.forEach((section) => {
    const lines: Array<{ label: string; value: string }> = [];

    section.questions.forEach((question) => {
      const display = formatAnswerForReview(question, answers[question.id]);
      const normalized =
        display === "—"
          ? ""
          : normalizeAnswerValue(answers[question.id]) || display;

      if (normalized) {
        normalizedAnswers[question.id] = normalized;
        lines.push({ label: question.label, value: normalized });
      } else if (question.required) {
        missingRequired.push({ id: question.id, label: question.label });
      }
    });

    if (lines.length > 0) {
      contextBlocks.push({
        sectionTitle: section.title,
        lines,
      });
    }
  });

  return { normalizedAnswers, missingRequired, contextBlocks };
}

export function collectDuplicateValues(
  normalizedAnswers: Record<string, string>,
): string[] {
  const seen = new Map<string, number>();
  Object.values(normalizedAnswers).forEach((value) => {
    const key = value.trim().toLowerCase();
    if (!key || key.length < 4) return;
    seen.set(key, (seen.get(key) ?? 0) + 1);
  });

  return [...seen.entries()]
    .filter(([, count]) => count > 1)
    .map(([value]) => value);
}
