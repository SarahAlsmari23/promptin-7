import type {
  AnalyticsInsight,
  CategoryStats,
  RctcfDimensionStats,
} from "@/features/analytics/types";
import { formatPct, round0 } from "@/features/analytics/utils/stats";
import type { PromptVersion } from "@/features/prompt-versions/types";

export function generateInsights(input: {
  versions: PromptVersion[];
  rctcf: RctcfDimensionStats[];
  categories: CategoryStats[];
  weeklyImprovementPct: number | null;
  averageImprovementPct: number | null;
  optimizations: number;
  totalPrompts: number;
}): AnalyticsInsight[] {
  const insights: AnalyticsInsight[] = [];
  const { versions, rctcf, categories } = input;

  if (!versions.length) {
    return [
      {
        id: "empty-start",
        title: "Start your coaching loop",
        body: "Analyze or optimize a prompt to unlock personalized AI writing insights.",
        severity: "tip",
        category: "getting-started",
      },
    ];
  }

  const weakest = [...rctcf].sort((a, b) => a.average - b.average)[0];
  if (weakest && weakest.samples > 0 && weakest.average < 14) {
    insights.push({
      id: `weak-${weakest.key}`,
      title: `You consistently under-specify ${weakest.label}`,
      body: `Your average ${weakest.label} score is ${round0(weakest.average)}/20. Add clearer ${weakest.label.toLowerCase()} instructions before generating.`,
      severity: "warning",
      category: "rctcf",
    });
  }

  const strongestCat = [...categories]
    .filter((c) => c.count > 0 && c.averageScore != null)
    .sort((a, b) => (b.averageScore ?? 0) - (a.averageScore ?? 0))[0];
  const weakestCat = [...categories]
    .filter((c) => c.count > 0 && c.averageScore != null)
    .sort((a, b) => (a.averageScore ?? 0) - (b.averageScore ?? 0))[0];
  if (
    strongestCat &&
    weakestCat &&
    strongestCat.id !== weakestCat.id &&
    (strongestCat.averageScore ?? 0) - (weakestCat.averageScore ?? 0) >= 8
  ) {
    insights.push({
      id: "category-gap",
      title: `${strongestCat.label} outperform ${weakestCat.label}`,
      body: `${strongestCat.label} average ${round0(strongestCat.averageScore)} vs ${round0(weakestCat.averageScore)} for ${weakestCat.label}. Reuse patterns from your stronger category.`,
      severity: "info",
      category: "category",
    });
  }

  if (input.weeklyImprovementPct != null) {
    insights.push({
      id: "weekly-recruiter-or-score",
      title:
        input.weeklyImprovementPct >= 0
          ? `Prompt quality is up ${formatPct(input.weeklyImprovementPct)} this week`
          : `Prompt quality dipped ${formatPct(input.weeklyImprovementPct)} this week`,
      body:
        input.weeklyImprovementPct >= 0
          ? "Keep compounding: optimize once, then lock the winning version."
          : "Review your last three prompts and restore the strongest RCTCF structure.",
      severity: input.weeklyImprovementPct >= 0 ? "success" : "warning",
      category: "trend",
    });
  }

  const withMetrics = versions.filter((v) =>
    /\d+%|\d+\+|increased|reduced|users|customers|revenue/i.test(v.content),
  ).length;
  const metricRate = withMetrics / versions.length;
  if (metricRate < 0.35) {
    insights.push({
      id: "add-metrics",
      title: "Adding measurable achievements increases your Prompt Score",
      body: "Fewer than 35% of your prompts include concrete metrics. Add one proof point per draft.",
      severity: "tip",
      category: "quality",
    });
  } else {
    insights.push({
      id: "metrics-strong",
      title: "Your prompts often include measurable proof",
      body: "That credibility signal is a recruiter-friendly habit — keep it as a default.",
      severity: "success",
      category: "quality",
    });
  }

  if (input.optimizations > input.totalPrompts && input.totalPrompts > 0) {
    insights.push({
      id: "optimize-before-save",
      title: "You frequently optimize prompts before settling",
      body: "You run more optimizations than unique prompts. Save a baseline version first so improvement deltas stay clear.",
      severity: "info",
      category: "workflow",
    });
  }

  const englishish = versions.filter((v) =>
    /\b(the|and|with|your|write|create|generate)\b/i.test(v.content),
  ).length;
  if (englishish / versions.length > 0.7) {
    insights.push({
      id: "language-en",
      title: "Most of your prompts are written in English",
      body: "Stay consistent for recruiter keywords, or deliberately add bilingual variants when targeting Arabic-speaking audiences.",
      severity: "info",
      category: "language",
    });
  }

  const formatDim = rctcf.find((d) => d.key === "format");
  if (formatDim && formatDim.average < 12 && formatDim.samples > 0) {
    insights.push({
      id: "format-missing",
      title: "You rarely include output formatting",
      body: "Specify structure (headline + body + CTA, bullets, character limits) to raise Format scores quickly.",
      severity: "warning",
      category: "rctcf",
    });
  }

  if (input.averageImprovementPct != null && input.averageImprovementPct > 5) {
    insights.push({
      id: "improvement-avg",
      title: `Average optimization lift is ${formatPct(input.averageImprovementPct)}`,
      body: "Your AI optimize loop is compounding. Favor the highest-consensus revision as your final.",
      severity: "success",
      category: "optimization",
    });
  }

  return insights.slice(0, 8);
}
