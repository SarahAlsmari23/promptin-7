import "server-only";

/**
 * Server-only AI provider configuration.
 * Keys never ship to the browser.
 */

export function getGroqApiKey(): string | undefined {
  return process.env.GROQ_API_KEY?.trim() || undefined;
}

/** Kept for future adapters — not used in the live product flow. */
export function getOpenAiApiKey(): string | undefined {
  return process.env.OPENAI_API_KEY?.trim() || undefined;
}

/** Prefer GOOGLE_GEMINI_API_KEY; accept GEMINI_API_KEY for compatibility. */
export function getGeminiApiKey(): string | undefined {
  return (
    process.env.GOOGLE_GEMINI_API_KEY?.trim() ||
    process.env.GEMINI_API_KEY?.trim() ||
    undefined
  );
}

/** Production Groq text model (MVP-friendly). Override with GROQ_MODEL. */
export function getGroqModel(): string {
  return process.env.GROQ_MODEL?.trim() || "llama-3.1-8b-instant";
}

/**
 * Current Gemini Flash-Lite for structured JSON (low-cost).
 * Override with GOOGLE_GEMINI_MODEL.
 * Note: gemini-2.5-flash is blocked for many new API keys — prefer 3.1 Flash-Lite.
 */
export function getGeminiModel(): string {
  return process.env.GOOGLE_GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";
}

/** Explicit mock mode only — never silent fake scores when keys are missing. */
export function isAiMockEnabled(): boolean {
  return (
    process.env.AI_MOCK === "true" || process.env.NEXT_PUBLIC_AI_MOCK === "true"
  );
}

export function isGroqConfigured(): boolean {
  return Boolean(getGroqApiKey()) || isAiMockEnabled();
}

export function isGeminiConfigured(): boolean {
  return Boolean(getGeminiApiKey()) || isAiMockEnabled();
}

/** Kept for future adapters — not used in the live product flow. */
export function isOpenAiConfigured(): boolean {
  return Boolean(getOpenAiApiKey()) || isAiMockEnabled();
}

export const AI_LIMITS = {
  minPromptChars: 40,
  maxPromptChars: 12_000,
  /** Per-provider wall clock (analyze includes one JSON repair retry). */
  requestTimeoutMs: 75_000,
  maxRequestsPerMinute: 20,
} as const;

/** Live product pair — OpenAI is not part of the active flow. */
export const LIVE_AI_PROVIDERS = ["gemini", "groq"] as const;

export type LiveAiProvider = (typeof LIVE_AI_PROVIDERS)[number];

/** Provider that generates the improved prompt (default Gemini). */
export function getImproveGeneratorProvider(): LiveAiProvider {
  const value = process.env.AI_IMPROVE_GENERATOR?.trim().toLowerCase();
  return value === "groq" ? "groq" : "gemini";
}

/** Provider that reviews the improved prompt (default Groq). */
export function getImproveReviewerProvider(): LiveAiProvider {
  const value = process.env.AI_IMPROVE_REVIEWER?.trim().toLowerCase();
  return value === "gemini" ? "gemini" : "groq";
}
