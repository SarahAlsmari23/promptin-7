import type { ModelConfig } from "@/features/ai/types";

/**
 * Default generation knobs for live Gemini + Groq calls.
 * Analyze payloads are large (RCTCF + metrics + recruiter) — keep headroom
 * so JSON is not truncated mid-object.
 */
export const DEFAULT_MODEL_CONFIG: ModelConfig = {
  temperature: 0.4,
  maxTokens: 3072,
  topP: 0.9,
  frequencyPenalty: 0.1,
  presencePenalty: 0.0,
  systemPrompt:
    "You are PromptIn, an expert LinkedIn prompt engineer for job seekers.",
};

export function resolveModelConfig(config?: ModelConfig): ModelConfig {
  return {
    ...DEFAULT_MODEL_CONFIG,
    ...config,
  };
}
