import { BaseMockProviderAdapter } from "@/features/ai/providers/base-provider";
import type { AiProviderId } from "@/features/ai/types";

/**
 * Future-provider stubs. Registered for discovery, offline until enabled.
 */
export class FutureProviderAdapter extends BaseMockProviderAdapter {
  constructor(id: AiProviderId, label: string) {
    super({
      id,
      label,
      enabled: false,
      latencyMs: {
        generate: 20,
        analyze: 20,
        improve: 20,
        score: 20,
        health: 15,
      },
    });
  }
}

export function createClaudeAdapter() {
  return new FutureProviderAdapter("claude", "Claude");
}

export function createGrokAdapter() {
  return new FutureProviderAdapter("grok", "Grok");
}

export function createDeepSeekAdapter() {
  return new FutureProviderAdapter("deepseek", "DeepSeek");
}

export function createLocalLlmAdapter() {
  return new FutureProviderAdapter("local", "Local LLM");
}
