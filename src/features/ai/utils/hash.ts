import type { AiProviderId } from "@/features/ai/types";

export {
  DEFAULT_MODEL_CONFIG,
  resolveModelConfig,
} from "@/features/ai/config/model-defaults";

/** Stable 32-bit FNV-1a hash for deterministic mock AI responses. */
export function hashPrompt(input: string): string {
  let hash = 2166136261;
  const normalized = input.trim().replace(/\s+/g, " ");

  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function scoreFromHash(
  hash: string,
  salt: string,
  min: number,
  max: number,
): number {
  const seed = `${hash}:${salt}`;
  let value = 0;
  for (let i = 0; i < seed.length; i += 1) {
    value = (value * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const span = Math.max(max - min, 1);
  return min + (value % (span + 1));
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function average(values: number[]) {
  if (values.length === 0) return 0;
  return Math.round(
    values.reduce((sum, value) => sum + value, 0) / values.length,
  );
}

export function createRequestId(providerId: AiProviderId, operation: string) {
  return `${providerId}-${operation}-${Date.now().toString(36)}`;
}

export function delay(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}
