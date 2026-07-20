import { evaluateAchievements } from "@/features/analytics/achievements/evaluate";
import { generateInsights } from "@/features/analytics/insights/generate-insights";
import type { AnalyticsSnapshot } from "@/features/analytics/services/load-snapshot";
import type {
  AchievementId,
  AnalyticsDashboardData,
  AnalyticsGoal,
  AnalyticsTimeRange,
  CategoryStats,
  PromptPerformanceItem,
  ProviderStats,
  RctcfDimensionStats,
  TimeSeriesPoint,
} from "@/features/analytics/types";
import {
  TRACKED_CATEGORIES,
  normalizeCategory,
} from "@/features/analytics/utils/categories";
import { averageRecruiterProxies } from "@/features/analytics/utils/recruiter-proxies";
import {
  average,
  maxOf,
  minOf,
  pctChange,
  round0,
  round1,
} from "@/features/analytics/utils/stats";
import {
  dayKey,
  dayLabel,
  enumerateDays,
  inRange,
} from "@/features/analytics/utils/time-range";
import type { PromptVersion } from "@/features/prompt-versions/types";

const RCTCF_KEYS = [
  { key: "role" as const, label: "Role" },
  { key: "context" as const, label: "Context" },
  { key: "task" as const, label: "Task" },
  { key: "constraints" as const, label: "Constraints" },
  { key: "format" as const, label: "Format" },
];

function scoreOf(version: PromptVersion) {
  return (
    version.prompt_score ??
    version.consensus_score ??
    version.gemini_score ??
    version.groq_score
  );
}

function agreement(version: PromptVersion) {
  if (version.gemini_score == null || version.groq_score == null) return null;
  return 100 - Math.abs(version.gemini_score - version.groq_score);
}

function buildHistory(
  versions: PromptVersion[],
  range: AnalyticsTimeRange,
): TimeSeriesPoint[] {
  const filtered = versions.filter((v) => inRange(v.created_at, range));
  const buckets = new Map<string, PromptVersion[]>();
  for (const version of filtered) {
    const key = dayKey(version.created_at);
    const list = buckets.get(key) ?? [];
    list.push(version);
    buckets.set(key, list);
  }

  const days =
    range === "all" ? [...buckets.keys()].sort() : enumerateDays(range);

  return days.map((date) => {
    const list = buckets.get(date) ?? [];
    return {
      date,
      label: dayLabel(date),
      promptScore: round0(average(list.map(scoreOf))),
      recruiterScore: round0(average(list.map((v) => v.recruiter_score))),
      consensusScore: round0(average(list.map((v) => v.consensus_score))),
      count: list.length,
    };
  });
}

function rctcfStats(
  versions: PromptVersion[],
  range: AnalyticsTimeRange,
): {
  dimensions: RctcfDimensionStats[];
  mostImproved: string | null;
  weakest: string | null;
} {
  const inWindow = versions.filter((v) => inRange(v.created_at, range));
  const midpoint = Date.now() - 7 * 24 * 60 * 60 * 1000;

  const dimensions = RCTCF_KEYS.map(({ key, label }) => {
    const scores = inWindow
      .flatMap((v) => v.rctcf_breakdown.filter((item) => item.key === key))
      .map((item) => item.score);
    const recent = inWindow
      .filter((v) => new Date(v.created_at).getTime() >= midpoint)
      .flatMap((v) => v.rctcf_breakdown.filter((item) => item.key === key))
      .map((item) => item.score);
    const older = inWindow
      .filter((v) => new Date(v.created_at).getTime() < midpoint)
      .flatMap((v) => v.rctcf_breakdown.filter((item) => item.key === key))
      .map((item) => item.score);
    const avg = average(scores) ?? 0;
    return {
      key,
      label,
      average: round1(avg) ?? 0,
      highest: maxOf(scores) ?? 0,
      lowest: minOf(scores) ?? 0,
      trend: round1(pctChange(average(older), average(recent))) ?? 0,
      samples: scores.length,
    };
  });

  const weakest =
    [...dimensions]
      .filter((d) => d.samples > 0)
      .sort((a, b) => a.average - b.average)[0]?.label ?? null;
  const mostImproved =
    [...dimensions]
      .filter((d) => d.samples > 0)
      .sort((a, b) => b.trend - a.trend)[0]?.label ?? null;

  return { dimensions, mostImproved, weakest };
}

function categoryStats(
  prompts: AnalyticsSnapshot["prompts"],
  versions: PromptVersion[],
  range: AnalyticsTimeRange,
): CategoryStats[] {
  const promptById = new Map(prompts.map((p) => [p.id, p]));
  const counted = new Map<
    string,
    { scores: number[]; recruiters: number[]; count: number }
  >();

  for (const cat of TRACKED_CATEGORIES) {
    counted.set(cat.id, { scores: [], recruiters: [], count: 0 });
  }

  for (const prompt of prompts) {
    const cat = normalizeCategory(prompt.category);
    if (!counted.has(cat.id)) {
      counted.set(cat.id, { scores: [], recruiters: [], count: 0 });
    }
    const bucket = counted.get(cat.id)!;
    bucket.count += 1;
    const latest = versions
      .filter((v) => v.prompt_id === prompt.id && inRange(v.created_at, range))
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )[0];
    if (!latest) continue;
    const score = scoreOf(latest);
    if (score != null) bucket.scores.push(score);
    if (latest.recruiter_score != null) {
      bucket.recruiters.push(latest.recruiter_score);
    }
  }

  // Also count versions with category field when prompt category is generic
  for (const version of versions) {
    if (!inRange(version.created_at, range)) continue;
    const prompt = promptById.get(version.prompt_id);
    const raw = version.category || prompt?.category;
    const cat = normalizeCategory(raw);
    if (!counted.has(cat.id)) continue;
  }

  return TRACKED_CATEGORIES.map((cat) => {
    const bucket = counted.get(cat.id) ?? {
      scores: [],
      recruiters: [],
      count: 0,
    };
    return {
      id: cat.id,
      label: cat.label,
      count: bucket.count,
      averageScore: round0(average(bucket.scores)),
      averageRecruiter: round0(average(bucket.recruiters)),
    };
  });
}

function performanceStats(
  prompts: AnalyticsSnapshot["prompts"],
  versions: PromptVersion[],
): AnalyticsDashboardData["performance"] {
  const byPrompt = new Map<string, PromptVersion[]>();
  for (const version of versions) {
    const list = byPrompt.get(version.prompt_id) ?? [];
    list.push(version);
    byPrompt.set(version.prompt_id, list);
  }

  const items = prompts.map((prompt) => {
    const list = (byPrompt.get(prompt.id) ?? []).sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );
    const first = list[0];
    const last = list[list.length - 1];
    const firstScore = first ? scoreOf(first) : null;
    const lastScore = last ? scoreOf(last) : null;
    const improvement =
      firstScore != null && lastScore != null ? lastScore - firstScore : null;
    return {
      prompt,
      list,
      lastScore,
      improvement,
      optimizations: list.filter((v) => v.source === "ai_optimized").length,
      edits: list.filter((v) => v.source === "manual_edit").length,
      analyzed: list.filter(
        (v) =>
          v.prompt_score != null ||
          v.gemini_score != null ||
          v.groq_score != null,
      ).length,
      recruiter: maxOf(
        list.map((v) => v.recruiter_score ?? -1).filter((n) => n >= 0),
      ),
      consensus: maxOf(
        list.map((v) => v.consensus_score ?? -1).filter((n) => n >= 0),
      ),
    };
  });

  const pick = (
    sorted: typeof items,
    value: (item: (typeof items)[number]) => number | null,
  ): PromptPerformanceItem | null => {
    const hit = sorted.find((item) => value(item) != null);
    if (!hit) return null;
    return {
      promptId: hit.prompt.id,
      title: hit.prompt.title,
      category: hit.prompt.category,
      value: value(hit) ?? 0,
    };
  };

  return {
    bestPrompt: pick(
      [...items].sort((a, b) => (b.lastScore ?? -1) - (a.lastScore ?? -1)),
      (i) => i.lastScore,
    ),
    mostImproved: pick(
      [...items].sort(
        (a, b) => (b.improvement ?? -999) - (a.improvement ?? -999),
      ),
      (i) => i.improvement,
    ),
    mostOptimized: pick(
      [...items].sort((a, b) => b.optimizations - a.optimizations),
      (i) => i.optimizations,
    ),
    mostEdited: pick(
      [...items].sort((a, b) => b.edits - a.edits),
      (i) => i.edits,
    ),
    mostAnalyzed: pick(
      [...items].sort((a, b) => b.analyzed - a.analyzed),
      (i) => i.analyzed,
    ),
    highestRecruiter: pick(
      [...items].sort((a, b) => (b.recruiter ?? -1) - (a.recruiter ?? -1)),
      (i) => i.recruiter,
    ),
    highestConsensus: pick(
      [...items].sort((a, b) => (b.consensus ?? -1) - (a.consensus ?? -1)),
      (i) => i.consensus,
    ),
  };
}

function providerStats(versions: PromptVersion[]): ProviderStats[] {
  const pairs = versions.filter(
    (v) => v.gemini_score != null || v.groq_score != null,
  );
  const withBoth = pairs.filter(
    (v) => v.gemini_score != null && v.groq_score != null,
  );
  const geminiPartial = pairs.filter(
    (v) => v.gemini_score == null && v.groq_score != null,
  ).length;
  const groqPartial = pairs.filter(
    (v) => v.groq_score == null && v.gemini_score != null,
  ).length;

  // Response time is not persisted; estimate from successive AI version gaps (clamped).
  const responseEstimates: number[] = [];
  const byPrompt = new Map<string, PromptVersion[]>();
  for (const version of versions) {
    const list = byPrompt.get(version.prompt_id) ?? [];
    list.push(version);
    byPrompt.set(version.prompt_id, list);
  }
  for (const list of byPrompt.values()) {
    const sorted = [...list].sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i]?.source !== "ai_optimized") continue;
      const delta =
        new Date(sorted[i]!.created_at).getTime() -
        new Date(sorted[i - 1]!.created_at).getTime();
      if (delta > 500 && delta < 120_000) responseEstimates.push(delta);
    }
  }

  const avgResponse = average(responseEstimates);
  const agreementAvg = average(withBoth.map(agreement));

  return [
    {
      id: "gemini",
      label: "Gemini",
      averageScore: round0(average(pairs.map((v) => v.gemini_score))),
      averageResponseMs: round0(avgResponse),
      analyses: pairs.filter((v) => v.gemini_score != null).length,
      partialFailures: geminiPartial,
      agreementAvg: round0(agreementAvg),
    },
    {
      id: "groq",
      label: "Groq",
      averageScore: round0(average(pairs.map((v) => v.groq_score))),
      averageResponseMs: round0(avgResponse),
      analyses: pairs.filter((v) => v.groq_score != null).length,
      partialFailures: groqPartial,
      agreementAvg: round0(agreementAvg),
    },
  ];
}

function goalCurrent(
  goal: AnalyticsGoal,
  overview: AnalyticsDashboardData["overview"],
  versions: PromptVersion[],
) {
  switch (goal.kind) {
    case "prompt_score":
      return overview.overallPromptScore ?? 0;
    case "recruiter_score":
      return overview.averageRecruiterScore ?? 0;
    case "prompt_count":
      return overview.totalPrompts;
    case "version_count":
      return overview.totalVersions;
    case "optimization_count":
      return versions.filter((v) => v.source === "ai_optimized").length;
    default:
      return 0;
  }
}

export function computeAnalytics(input: {
  snapshot: AnalyticsSnapshot;
  range: AnalyticsTimeRange;
  goals: AnalyticsGoal[];
  unlocked: Partial<Record<AchievementId, string>>;
}): AnalyticsDashboardData {
  const { snapshot, range } = input;
  const { prompts, versions, libraryPrefs } = snapshot;
  const ranged = versions.filter((v) => inRange(v.created_at, range));
  const empty = prompts.length === 0 && versions.length === 0;

  const optimizations = versions.filter((v) => v.source === "ai_optimized");
  const restores = versions.filter((v) => v.source === "restored").length;
  const manualEdits = versions.filter((v) => v.source === "manual_edit").length;

  const byPrompt = new Map<string, PromptVersion[]>();
  for (const version of versions) {
    const list = byPrompt.get(version.prompt_id) ?? [];
    list.push(version);
    byPrompt.set(version.prompt_id, list);
  }

  const successfulOpts = optimizations.filter((v) => {
    if (!v.parent_version_id) return (v.prompt_score ?? 0) > 0;
    const parent = versions.find((item) => item.id === v.parent_version_id);
    if (!parent) return true;
    const before = scoreOf(parent);
    const after = scoreOf(v);
    return before != null && after != null ? after >= before : true;
  }).length;

  const scoreHistory = buildHistory(versions, range);
  const rctcf = rctcfStats(versions, range);
  const categories = categoryStats(prompts, versions, range);
  const providers = providerStats(ranged.length ? ranged : versions);
  const agreements = versions
    .map(agreement)
    .filter((n): n is number => n != null);
  const diffs = versions
    .filter((v) => v.gemini_score != null && v.groq_score != null)
    .map((v) => Math.abs((v.gemini_score ?? 0) - (v.groq_score ?? 0)));

  const weekVersions = versions.filter((v) => inRange(v.created_at, "7d"));
  const prevWeekStart = Date.now() - 14 * 24 * 60 * 60 * 1000;
  const prevWeekEnd = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const prevWeek = versions.filter((v) => {
    const t = new Date(v.created_at).getTime();
    return t >= prevWeekStart && t < prevWeekEnd;
  });
  const weeklyImprovementPct = pctChange(
    average(prevWeek.map(scoreOf)),
    average(weekVersions.map(scoreOf)),
  );

  const overview = {
    overallPromptScore: round0(average(ranged.map(scoreOf))),
    averageRecruiterScore: round0(
      average(ranged.map((v) => v.recruiter_score)),
    ),
    averageConsensus: round0(average(ranged.map((v) => v.consensus_score))),
    totalPrompts: prompts.length,
    totalOptimizations: optimizations.length,
    totalVersions: versions.length,
    favoriteTemplates: libraryPrefs.favorites.length,
    libraryUsage: libraryPrefs.recent.length,
    categoriesUsed: categories.filter((c) => c.count > 0).length,
    averageImprovementPct: null as number | null,
    averageGenerationTimeMs: providers[0]?.averageResponseMs ?? null,
    successRate:
      optimizations.length > 0
        ? round0((successfulOpts / optimizations.length) * 100)
        : ranged.some((v) => scoreOf(v) != null)
          ? round0(
              (ranged.filter((v) => (scoreOf(v) ?? 0) >= 70).length /
                Math.max(ranged.length, 1)) *
                100,
            )
          : null,
  };

  const improvementPcts: number[] = [];
  for (const list of byPrompt.values()) {
    const sorted = [...list].sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );
    const first = scoreOf(sorted[0]!);
    const last = scoreOf(sorted[sorted.length - 1]!);
    if (first != null && last != null && first !== 0) {
      improvementPcts.push(((last - first) / Math.abs(first)) * 100);
    }
  }
  overview.averageImprovementPct = round1(average(improvementPcts));

  const proxyNow = averageRecruiterProxies(
    ranged.map((v) => v.content).slice(0, 40),
  );
  const proxyPrev = averageRecruiterProxies(
    prevWeek.map((v) => v.content).slice(0, 40),
  );

  const achievements = evaluateAchievements({
    prompts,
    versions,
    unlocked: input.unlocked,
  });

  const insights = generateInsights({
    versions: ranged.length ? ranged : versions,
    rctcf: rctcf.dimensions,
    categories,
    weeklyImprovementPct: round1(weeklyImprovementPct),
    averageImprovementPct: overview.averageImprovementPct,
    optimizations: optimizations.length,
    totalPrompts: prompts.length,
  });

  const goals = input.goals.map((goal) => {
    const current = goalCurrent(goal, overview, versions);
    const progressPct = Math.min(
      100,
      Math.round((current / goal.target) * 100),
    );
    return {
      ...goal,
      current,
      progressPct,
      completedAt:
        progressPct >= 100
          ? (goal.completedAt ?? new Date().toISOString())
          : null,
    };
  });

  const topAchievement =
    achievements.find((a) => a.unlocked) ??
    [...achievements].sort(
      (a, b) => b.progress / b.target - a.progress / a.target,
    )[0] ??
    null;

  return {
    range,
    generatedAt: new Date().toISOString(),
    empty,
    overview,
    scoreHistory,
    rctcf,
    recruiter: {
      average: overview.averageRecruiterScore,
      dimensions: proxyNow.map((dim, index) => ({
        key: dim.key,
        label: dim.label,
        average: round0(dim.average) ?? 0,
        trend:
          round1(pctChange(proxyPrev[index]?.average ?? null, dim.average)) ??
          0,
      })),
      history: scoreHistory,
    },
    providers,
    consensus: {
      average: overview.averageConsensus,
      agreementPct: round0(average(agreements)),
      highestAgreement: round0(maxOf(agreements)),
      lowestAgreement: round0(minOf(agreements)),
      providerDifference: round0(average(diffs)),
    },
    categories,
    performance: performanceStats(prompts, versions),
    optimization: {
      averageImprovement: overview.averageImprovementPct,
      biggestImprovement: round1(maxOf(improvementPcts)),
      successRate:
        optimizations.length > 0
          ? round0((successfulOpts / optimizations.length) * 100)
          : null,
      averageVersionsBeforeFinal: round1(
        average([...byPrompt.values()].map((list) => list.length)),
      ),
    },
    versions: {
      created: versions.length,
      averagePerPrompt:
        prompts.length > 0 ? round1(versions.length / prompts.length) : null,
      restores,
      manualEdits,
      aiOptimizations: optimizations.length,
    },
    insights,
    achievements,
    goals,
    weeklyImprovementPct: round1(weeklyImprovementPct),
    latestInsight: insights[0] ?? null,
    topAchievement,
    activeGoal: goals.find((g) => g.progressPct < 100) ?? goals[0] ?? null,
  };
}
