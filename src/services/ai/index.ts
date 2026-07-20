/**
 * Low-level SDK factories (server-only).
 * Application features must call /api/ai or @/features/ai/server — never SDKs from the UI.
 */
export {
  createGeminiClient,
  createGroqClient,
  createOpenAIClient,
  geminiModelName,
  groqModelName,
  openAiModelName,
} from "@/features/ai/server/clients";

export {
  AiService,
  analyzePrompt,
  createAiService,
  generatePrompt,
  getAiService,
  healthCheck,
  improvePrompt,
  runDualAnalyze,
  scorePrompt,
} from "@/features/ai/server";
