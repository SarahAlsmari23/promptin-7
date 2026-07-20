"use client";

import { Award, Lightbulb, Target, TrendingUp } from "lucide-react";

import { routes } from "@/config/routes";
import { useAnalytics } from "@/features/analytics/hooks/use-analytics";
import { formatPct, formatScore } from "@/features/analytics/utils/stats";
import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";
import { SectionHeader } from "@/features/dashboard/components/section/section-header";

export function DashboardAnalyticsSummary() {
  const { data, loading } = useAnalytics("7d");

  if (loading && !data) {
    return (
      <DashboardPanel className="h-full animate-pulse">
        <div className="h-32 rounded-xl bg-[#0a1a2f]/[0.04]" />
      </DashboardPanel>
    );
  }

  if (!data) return null;

  return (
    <DashboardPanel className="h-full">
      <SectionHeader
        title="Quick Analytics"
        description="Weekly coaching pulse from your prompt history"
        actionLabel="Open analytics"
        actionHref={routes.analytics}
      />

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[#0a1a2f]/8 bg-[#f8fafc] p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#8a97a8]">
            <TrendingUp className="size-3.5 text-[#0A66C2]" />
            Weekly improvement
          </p>
          <p className="mt-1 text-xl font-semibold text-[#0a1a2f]">
            {formatPct(data.weeklyImprovementPct)}
          </p>
          <p className="mt-1 text-[11px] text-[#5a6b81]">
            Prompt score {formatScore(data.overview.overallPromptScore)}
          </p>
        </div>

        <div className="rounded-xl border border-[#0a1a2f]/8 bg-[#f8fafc] p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#8a97a8]">
            <Lightbulb className="size-3.5 text-[#0A66C2]" />
            Latest insight
          </p>
          <p className="mt-1 text-sm font-semibold text-[#0a1a2f]">
            {data.latestInsight?.title ?? "Analyze a prompt to unlock insights"}
          </p>
          <p className="mt-1 line-clamp-2 text-[11px] text-[#5a6b81]">
            {data.latestInsight?.body ??
              "Your AI writing coach learns from your saved prompts."}
          </p>
        </div>

        <div className="rounded-xl border border-[#0a1a2f]/8 bg-[#f8fafc] p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#8a97a8]">
            <Award className="size-3.5 text-[#0A66C2]" />
            Top achievement
          </p>
          <p className="mt-1 text-sm font-semibold text-[#0a1a2f]">
            {data.topAchievement?.title ?? "—"}
          </p>
          <p className="mt-1 text-[11px] text-[#5a6b81]">
            {data.topAchievement
              ? `${data.topAchievement.progress}/${data.topAchievement.target}`
              : "Keep creating"}
          </p>
        </div>

        <div className="rounded-xl border border-[#0a1a2f]/8 bg-[#f8fafc] p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#8a97a8]">
            <Target className="size-3.5 text-[#0A66C2]" />
            Progress toward goal
          </p>
          <p className="mt-1 text-sm font-semibold text-[#0a1a2f]">
            {data.activeGoal?.label ?? "Set a goal in Analytics"}
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full bg-[#0A66C2]"
              style={{ width: `${data.activeGoal?.progressPct ?? 0}%` }}
            />
          </div>
          <p className="mt-1 text-[11px] text-[#5a6b81]">
            {data.activeGoal
              ? `${Math.round(data.activeGoal.current)} / ${data.activeGoal.target}`
              : "—"}
          </p>
        </div>
      </div>
    </DashboardPanel>
  );
}
