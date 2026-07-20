import { ACHIEVEMENT_DEFINITIONS } from "@/features/analytics/achievements/definitions";
import type {
  AchievementId,
  AchievementProgress,
} from "@/features/analytics/types";
import { normalizeCategory } from "@/features/analytics/utils/categories";
import { dayKey } from "@/features/analytics/utils/time-range";
import type {
  PromptLibraryItem,
  PromptVersion,
} from "@/features/prompt-versions/types";

export function evaluateAchievements(input: {
  prompts: PromptLibraryItem[];
  versions: PromptVersion[];
  unlocked: Partial<Record<AchievementId, string>>;
}): AchievementProgress[] {
  const optimizations = input.versions.filter(
    (v) => v.source === "ai_optimized",
  ).length;
  const bestPromptScore = Math.max(
    0,
    ...input.versions.map((v) => v.prompt_score ?? 0),
  );
  const bestRecruiter = Math.max(
    0,
    ...input.versions.map((v) => v.recruiter_score ?? 0),
  );
  const networking = input.prompts.filter(
    (p) => normalizeCategory(p.category).id === "networking",
  ).length;
  const linkedin = input.prompts.filter((p) => {
    const id = normalizeCategory(p.category).id;
    return id === "linkedin-posts" || id === "linkedin-profile";
  }).length;
  const activeDays = new Set(input.versions.map((v) => dayKey(v.created_at)))
    .size;

  const progressById: Record<AchievementId, number> = {
    "first-prompt": input.prompts.length,
    "ten-optimizations": optimizations,
    "score-100": bestPromptScore,
    "recruiter-90": bestRecruiter,
    "prompt-master": input.versions.length,
    "networking-expert": networking,
    "linkedin-pro": linkedin,
    consistency: activeDays,
  };

  return ACHIEVEMENT_DEFINITIONS.map((def) => {
    const progress = Math.min(progressById[def.id], def.target);
    const unlocked = progress >= def.target;
    return {
      id: def.id,
      title: def.title,
      description: def.description,
      unlocked,
      progress,
      target: def.target,
      unlockedAt: unlocked
        ? (input.unlocked[def.id] ?? new Date().toISOString())
        : null,
    };
  });
}
