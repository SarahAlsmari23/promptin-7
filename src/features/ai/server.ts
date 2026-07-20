import "server-only";

export {
  generatePrompt,
  analyzePrompt,
  improvePrompt,
  scorePrompt,
  healthCheck,
  getAiService,
  createAiService,
  AiService,
} from "@/features/ai/services/ai-service";

export { runDualAnalyze } from "@/features/ai/services/dual-analyze";
export { calculateConsensus } from "@/features/ai/services/consensus-service";
export { getProviderRegistry } from "@/features/ai/providers/registry";
export { GroqAdapter } from "@/features/ai/adapters/groq-adapter";
export { GeminiAdapter } from "@/features/ai/adapters/gemini-adapter";
/** Dormant — not registered in the live product. */
export { OpenAIAdapter } from "@/features/ai/adapters/openai-adapter";
export {
  getGroqApiKey,
  getGeminiApiKey,
  isAiMockEnabled,
  isGroqConfigured,
  isGeminiConfigured,
} from "@/features/ai/config/provider-config";
