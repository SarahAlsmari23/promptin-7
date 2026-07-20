import { ZodError, type ZodType } from "zod";

import type { AiProviderId } from "@/features/ai/types";
import { AiServiceError } from "@/features/ai/utils/errors";

/** Extract a JSON object from model text (handles fenced blocks). */
export function extractJsonObject(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new AiServiceError("Provider returned an empty response.", {
      code: "EMPTY_RESPONSE",
      retryable: true,
    });
  }

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1]?.trim() ?? trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    throw new AiServiceError("Provider response was not valid JSON.", {
      code: "EMPTY_RESPONSE",
      retryable: true,
    });
  }

  return candidate.slice(start, end + 1);
}

export function parseAndValidateJson<T>(
  text: string,
  schema: ZodType<T>,
  providerId: AiProviderId,
): T {
  try {
    const jsonText = extractJsonObject(text);
    const parsed: unknown = JSON.parse(jsonText);
    return schema.parse(parsed);
  } catch (error) {
    if (error instanceof AiServiceError) {
      throw error;
    }
    if (error instanceof ZodError) {
      const paths = error.issues
        .slice(0, 4)
        .map((issue) => issue.path.join(".") || "root")
        .filter(Boolean);
      const hint = paths.length ? ` (${paths.join(", ")})` : "";
      throw new AiServiceError(
        `Provider returned JSON that failed validation.${hint}`,
        {
          code: "EMPTY_RESPONSE",
          providerId,
          retryable: true,
          cause: error,
        },
      );
    }
    throw new AiServiceError("Failed to parse provider JSON.", {
      code: "EMPTY_RESPONSE",
      providerId,
      retryable: true,
      cause: error,
    });
  }
}
