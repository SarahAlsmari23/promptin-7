import "server-only";

import { GeminiAdapter } from "@/features/ai/adapters/gemini-adapter";
import { GroqAdapter } from "@/features/ai/adapters/groq-adapter";
import {
  createClaudeAdapter,
  createDeepSeekAdapter,
  createGrokAdapter,
  createLocalLlmAdapter,
} from "@/features/ai/adapters/future-adapters";
import type { AiProvider, AiProviderId } from "@/features/ai/types";
import { AiServiceError } from "@/features/ai/utils/errors";

/** Live providers first. OpenAI remains available via register() for future use. */
const defaultProviders: AiProvider[] = [
  new GeminiAdapter(),
  new GroqAdapter(),
  createClaudeAdapter(),
  createGrokAdapter(),
  createDeepSeekAdapter(),
  createLocalLlmAdapter(),
];

export class ProviderRegistry {
  private readonly providers = new Map<AiProviderId, AiProvider>();

  constructor(providers: AiProvider[] = defaultProviders) {
    for (const provider of providers) {
      this.providers.set(provider.id, provider);
    }
  }

  list(): AiProvider[] {
    return Array.from(this.providers.values());
  }

  listEnabled(): AiProvider[] {
    return this.list().filter((provider) => provider.enabled);
  }

  get(providerId: AiProviderId): AiProvider {
    const provider = this.providers.get(providerId);
    if (!provider) {
      throw new AiServiceError(`Unknown AI provider: ${providerId}`, {
        code: "PROVIDER_UNAVAILABLE",
        providerId,
        retryable: false,
      });
    }
    return provider;
  }

  register(provider: AiProvider) {
    this.providers.set(provider.id, provider);
  }
}

let singletonRegistry: ProviderRegistry | null = null;

export function getProviderRegistry() {
  if (!singletonRegistry) {
    singletonRegistry = new ProviderRegistry();
  }
  return singletonRegistry;
}

/** Test helper — resets the singleton registry. */
export function resetProviderRegistry(providers?: AiProvider[]) {
  singletonRegistry = new ProviderRegistry(providers ?? defaultProviders);
  return singletonRegistry;
}
