import { collectDuplicateValues } from "@/features/prompt-engine/utils/answers";
import type {
  BuiltPrompt,
  PromptQualityCheck,
  PromptValidationResult,
} from "@/features/prompt-engine/types";

const UNSUPPORTED_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;

export function validatePrompt(input: {
  text: string;
  missingRequired?: Array<{ id: string; label: string }>;
  normalizedAnswers?: Record<string, string>;
}): PromptValidationResult {
  const issues: PromptValidationResult["issues"] = [];

  input.missingRequired?.forEach((field) => {
    issues.push({
      code: "missing_required",
      severity: "error",
      fieldId: field.id,
      message: `Missing required answer: ${field.label}`,
    });
  });

  if (!input.text.trim()) {
    issues.push({
      code: "empty_prompt",
      severity: "error",
      message: "The prompt is empty. Complete the interview first.",
    });
  }

  if (input.text.length < 120) {
    issues.push({
      code: "prompt_too_short",
      severity: "warning",
      message: "This prompt looks short. Add more context for better results.",
    });
  }

  if (input.text.length > 6000) {
    issues.push({
      code: "prompt_too_long",
      severity: "warning",
      message: "This prompt is quite long. Consider trimming optional details.",
    });
  }

  if (UNSUPPORTED_CHARS.test(input.text)) {
    issues.push({
      code: "unsupported_characters",
      severity: "warning",
      message:
        "Some unsupported control characters were removed during formatting.",
    });
  }
  UNSUPPORTED_CHARS.lastIndex = 0;

  const duplicates = collectDuplicateValues(input.normalizedAnswers ?? {});
  if (duplicates.length > 0) {
    issues.push({
      code: "duplicate_information",
      severity: "warning",
      message: "Some answers appear duplicated. Review for redundancy.",
    });
  }

  const emptyFields = Object.entries(input.normalizedAnswers ?? {}).filter(
    ([, value]) => !value.trim(),
  );
  if (emptyFields.length > 2) {
    issues.push({
      code: "empty_optional_fields",
      severity: "warning",
      message: `${emptyFields.length} fields look empty. Fill optional details for richer output.`,
    });
  }

  return {
    ok: !issues.some((issue) => issue.severity === "error"),
    issues,
  };
}

export function buildQualityChecks(
  built: Pick<BuiltPrompt, "text" | "metrics" | "validation">,
): PromptQualityCheck[] {
  const checks: PromptQualityCheck[] = [
    {
      id: "structure",
      label: "Structured sections",
      status:
        built.text.includes("ROLE") && built.text.includes("OBJECTIVE")
          ? "pass"
          : "fail",
      message:
        built.text.includes("ROLE") && built.text.includes("OBJECTIVE")
          ? "Role and objective sections are present."
          : "Core prompt sections are incomplete.",
    },
    {
      id: "length",
      label: "Prompt length",
      status:
        built.metrics.characters >= 180 && built.metrics.characters <= 4500
          ? "pass"
          : built.metrics.characters < 180
            ? "warn"
            : "warn",
      message:
        built.metrics.characters < 180
          ? "Add more detail for stronger generation."
          : built.metrics.characters > 4500
            ? "Consider shortening for faster generation."
            : "Length is in a healthy range.",
    },
    {
      id: "validation",
      label: "Interview completeness",
      status: built.validation.ok ? "pass" : "fail",
      message: built.validation.ok
        ? "Required interview answers are present."
        : "Fix required fields before sending to AI.",
    },
    {
      id: "ai-ready",
      label: "Ready for AI",
      status: "warn",
      message: "Prompt is prepared. Model generation arrives next phase.",
    },
  ];

  return checks;
}
