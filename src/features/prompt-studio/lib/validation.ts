import type {
  AnswerMap,
  AnswerValue,
  InterviewQuestion,
  InterviewSection,
  TemplateConfig,
} from "@/features/prompt-studio/types";

export function isEmptyAnswer(value: AnswerValue | undefined): boolean {
  if (value == null) return true;
  if (typeof value === "string") return value.trim().length === 0;
  if (typeof value === "boolean") return false;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === "object" && "name" in value) return !value.name;
  return false;
}

export function validateQuestion(
  question: InterviewQuestion,
  answers: AnswerMap,
): string | null {
  if (!question.required) return null;
  const value = answers[question.id];
  if (isEmptyAnswer(value)) {
    return "This field is required.";
  }
  if (question.type === "short_text" || question.type === "long_text") {
    const text = String(value ?? "");
    if (question.maxLength && text.length > question.maxLength) {
      return `Keep this under ${question.maxLength} characters.`;
    }
  }
  return null;
}

export function validateSection(
  section: InterviewSection,
  answers: AnswerMap,
): Record<string, string> {
  const errors: Record<string, string> = {};
  section.questions.forEach((question) => {
    const error = validateQuestion(question, answers);
    if (error) errors[question.id] = error;
  });
  return errors;
}

export function isSectionComplete(
  section: InterviewSection,
  answers: AnswerMap,
): boolean {
  return Object.keys(validateSection(section, answers)).length === 0;
}

export function getTemplateProgress(
  template: TemplateConfig,
  answers: AnswerMap,
): { completed: number; total: number; percent: number } {
  const required = template.sections.flatMap((section) =>
    section.questions.filter((question) => question.required),
  );
  const completed = required.filter(
    (question) => !isEmptyAnswer(answers[question.id]),
  ).length;
  const total = required.length || 1;
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}

export function formatAnswerForReview(
  question: InterviewQuestion,
  value: AnswerValue | undefined,
): string {
  if (isEmptyAnswer(value)) return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object" && value && "name" in value) {
    return value.name;
  }
  if (question.options?.length) {
    const values = Array.isArray(value) ? value : [String(value)];
    return values
      .map(
        (item) =>
          question.options?.find((option) => option.value === item)?.label ??
          item,
      )
      .join(", ");
  }
  return String(value);
}
