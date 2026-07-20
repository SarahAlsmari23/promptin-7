"use client";

import { Award, Bot, Layers, Target, TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { useAnalytics } from "@/features/analytics/hooks/use-analytics";
import { formatScore } from "@/features/analytics/utils/stats";
import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";
import { SectionHeader } from "@/features/dashboard/components/section/section-header";
import { cn } from "@/lib/cn";

type Insight = {
  id: string;
  icon: LucideIcon;
  label: string;
  value: string;
  detail?: string;
};

function InsightCard({ icon: Icon, label, value, detail }: Insight) {
  return (
    <div className="rounded-xl border border-[#0a1a2f]/8 bg-[#f8fafc] p-3.5">
      <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#8a97a8]">
        <Icon className="size-3.5 text-[#0A66C2]" />
        {label}
      </p>
      <p className="mt-1.5 truncate text-sm font-semibold text-[#0a1a2f]">
        {value}
      </p>
      {detail ? (
        <p className="mt-0.5 text-[11px] text-[#5a6b81]">{detail}</p>
      ) : null}
    </div>
  );
}

/** Standout record-holder stats, derived from the same analytics snapshot
 * `PerformanceOverview` uses — no new computation, just picking the
 * max/best entries already produced by `computeAnalytics`. */
export function QuickInsights() {
  const { data, loading } = useAnalytics("30d");

  if (loading && !data) {
    return (
      <DashboardPanel className="h-full animate-pulse">
        <div className="h-40 rounded-xl bg-[#0a1a2f]/[0.04]" />
      </DashboardPanel>
    );
  }

  if (!data || data.empty) return null;

  const topCategory = [...data.categories].sort(
    (a, b) => b.count - a.count,
  )[0];
  const favoriteProvider = [...data.providers].sort(
    (a, b) => b.analyses - a.analyses,
  )[0];

  const insights: Insight[] = [
    {
      id: "category",
      icon: Layers,
      label: "Most used category",
      value: topCategory && topCategory.count > 0 ? topCategory.label : "—",
      detail:
        topCategory && topCategory.count > 0
          ? `${topCategory.count} prompts`
          : undefined,
    },
    {
      id: "provider",
      icon: Bot,
      label: "Favorite AI model",
      value:
        favoriteProvider && favoriteProvider.analyses > 0
          ? favoriteProvider.label
          : "—",
      detail:
        favoriteProvider && favoriteProvider.analyses > 0
          ? `${favoriteProvider.analyses} analyses`
          : undefined,
    },
    {
      id: "best",
      icon: Award,
      label: "Highest prompt score",
      value: data.performance.bestPrompt?.title ?? "—",
      detail: data.performance.bestPrompt
        ? `${formatScore(data.performance.bestPrompt.value)} score`
        : undefined,
    },
    {
      id: "improved",
      icon: TrendingUp,
      label: "Most improved prompt",
      value: data.performance.mostImproved?.title ?? "—",
      detail: data.performance.mostImproved?.meta,
    },
    {
      id: "recruiter",
      icon: Target,
      label: "Best recruiter score",
      value: data.performance.highestRecruiter?.title ?? "—",
      detail: data.performance.highestRecruiter
        ? `${formatScore(data.performance.highestRecruiter.value)} score`
        : undefined,
    },
  ];

  return (
    <DashboardPanel className="h-full">
      <SectionHeader
        title="Quick insights"
        description="Standout numbers from your prompt history."
      />
      <div
        className={cn(
          "grid grid-cols-1 gap-2.5 sm:grid-cols-2",
          "lg:grid-cols-1 xl:grid-cols-2",
        )}
      >
        {insights.map((insight) => (
          <InsightCard key={insight.id} {...insight} />
        ))}
      </div>
    </DashboardPanel>
  );
}
