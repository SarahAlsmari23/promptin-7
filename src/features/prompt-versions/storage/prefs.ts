import { optimizePrefsSchema } from "@/features/prompt-versions/schemas/version-schemas";
import type { OptimizePrefs } from "@/features/prompt-versions/types";

const PREFS_KEY = "promptin-optimize-prefs";

export const DEFAULT_OPTIMIZE_PREFS: OptimizePrefs = {
  language: "preserve",
  tone: "preserve",
  desiredLength: "preserve",
  includeEmojis: false,
  includePlaceholders: true,
  suggestionMode: "all",
};

export function loadOptimizePrefs(): OptimizePrefs {
  if (typeof window === "undefined") return DEFAULT_OPTIMIZE_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_OPTIMIZE_PREFS;
    const parsed = optimizePrefsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : DEFAULT_OPTIMIZE_PREFS;
  } catch {
    return DEFAULT_OPTIMIZE_PREFS;
  }
}

export function saveOptimizePrefs(prefs: OptimizePrefs) {
  if (typeof window === "undefined") return;
  const parsed = optimizePrefsSchema.safeParse(prefs);
  if (!parsed.success) return;
  window.localStorage.setItem(PREFS_KEY, JSON.stringify(parsed.data));
}
