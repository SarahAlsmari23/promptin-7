import type { TokenEstimate } from "@/features/prompt-engine/types";

/** Rough mock estimator — ~4 chars/token. Not a real tokenizer. */
export function estimateTokens(text: string): TokenEstimate {
  const characters = text.length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const tokens = Math.max(1, Math.ceil(characters / 4));
  const readingMinutes = Math.max(1, Math.ceil(words / 200));
  const estimatedCostUsd = Number(((tokens / 1000) * 0.002).toFixed(4));
  const estimatedSeconds = Math.max(2, Math.round(tokens / 180) + 2);

  return {
    tokens,
    estimatedCostUsd,
    estimatedSeconds,
    characters,
    words,
    readingMinutes,
  };
}
