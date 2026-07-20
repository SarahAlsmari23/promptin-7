"use client";

import Link from "next/link";
import {
  Award,
  Download,
  Lightbulb,
  LineChart as LineChartIcon,
  RefreshCw,
  Target,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { BarChart } from "@/features/analytics/charts/bar-chart";
import { DonutChart } from "@/features/analytics/charts/donut-chart";
import { Heatmap } from "@/features/analytics/charts/heatmap";
import { LineChart } from "@/features/analytics/charts/line-chart";
import { ProgressRing } from "@/features/analytics/charts/progress-ring";
import { RadarChart } from "@/features/analytics/charts/radar-chart";
import { MetricTile } from "@/features/analytics/components/metric-tile";
import { useAnalytics } from "@/features/analytics/hooks/use-analytics";
import {
  exportAnalyticsCsv,
  exportAnalyticsMarkdown,
  exportAnalyticsPdf,
  exportAnalyticsTxt,
} from "@/features/analytics/reports/export";
import type { AnalyticsTimeRange } from "@/features/analytics/types";
import {
  formatMs,
  formatPct,
  formatScore,
} from "@/features/analytics/utils/stats";
import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";
import { MotionSection } from "@/features/dashboard/components/section/motion-section";
import { cn } from "@/lib/cn";

const RANGES: Array<{ id: AnalyticsTimeRange; label: string }> = [
  { id: "7d", label: "7 Days" },
  { id: "30d", label: "30 Days" },
  { id: "90d", label: "90 Days" },
  { id: "all", label: "All Time" },
];

const COLORS = ["#0A66C2", "#378FE9", "#10b981", "#f59e0b", "#8b5cf6"];

export function AnalyticsPage() {
  const {
    data,
    prefs,
    range,
    loading,
    error,
    refresh,
    updateRange,
    upsertGoal,
  } = useAnalytics();

  if (loading && !data) {
    return (
      <div className="mx-auto grid w-full max-w-7xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-[1.25rem] border border-[#0a1a2f]/6 bg-white"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <DashboardPanel className="mx-auto max-w-xl text-center">
        <p className="text-lg font-semibold text-[#0a1a2f]">
          Analytics unavailable
        </p>
        <p className="mt-2 text-sm text-[#5a6b81]">{error}</p>
        <Button className="mt-4 rounded-xl" onClick={() => void refresh()}>
          <RefreshCw className="mr-2 size-4" />
          Retry
        </Button>
      </DashboardPanel>
    );
  }

  if (!data) return null;

  const o = data.overview;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 lg:gap-5">
      <MotionSection>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#0A66C2] uppercase">
              Analytics & AI Insights
            </p>
            <h1 className="mt-1 flex items-center gap-2 text-2xl font-semibold tracking-tight text-[#0a1a2f]">
              <LineChartIcon className="size-6 text-[#0A66C2]" />
              Your writing coach
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-[#5a6b81]">
              Track Prompt Score, recruiter readiness, consensus, and coaching
              insights from your PromptIn history.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {RANGES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => void updateRange(item.id)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium",
                  range === item.id
                    ? "bg-[#0A66C2] text-white"
                    : "bg-[#0a1a2f]/[0.04] text-[#5a6b81]",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </MotionSection>

      {data.empty ? (
        <DashboardPanel className="text-center">
          <p className="text-lg font-semibold text-[#0a1a2f]">
            No history yet
          </p>
          <p className="mt-2 text-sm text-[#5a6b81]">
            Analyze or optimize prompts to populate analytics. Demo mode works
            without any extra setup.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button asChild className="rounded-xl">
              <Link href={routes.analyzer}>Open Analyzer</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-xl">
              <Link href={routes.library}>Browse Library</Link>
            </Button>
          </div>
        </DashboardPanel>
      ) : null}

      <MotionSection delay={0.04}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
          <MetricTile
            label="Overall Prompt Score"
            value={formatScore(o.overallPromptScore)}
          />
          <MetricTile
            label="Avg Recruiter Score"
            value={formatScore(o.averageRecruiterScore)}
          />
          <MetricTile
            label="Avg AI Consensus"
            value={formatScore(o.averageConsensus)}
          />
          <MetricTile label="Total Prompts" value={o.totalPrompts} />
          <MetricTile label="Optimizations" value={o.totalOptimizations} />
          <MetricTile label="Versions" value={o.totalVersions} />
          <MetricTile label="Favorite Templates" value={o.favoriteTemplates} />
          <MetricTile label="Library Usage" value={o.libraryUsage} />
          <MetricTile label="Categories Used" value={o.categoriesUsed} />
          <MetricTile
            label="Avg Improvement"
            value={formatPct(o.averageImprovementPct)}
            positive={(o.averageImprovementPct ?? 0) >= 0}
          />
          <MetricTile
            label="Avg Generation Time"
            value={formatMs(o.averageGenerationTimeMs)}
          />
          <MetricTile
            label="Success Rate"
            value={`${formatScore(o.successRate)}%`}
          />
        </div>
      </MotionSection>

      <div className="grid gap-4 lg:grid-cols-5">
        <MotionSection delay={0.06} className="lg:col-span-3">
          <DashboardPanel>
            <h2 className="text-sm font-semibold text-[#0a1a2f]">
              Prompt Score history
            </h2>
            <p className="mt-1 text-xs text-[#8a97a8]">
              Local stored scores over time
            </p>
            <div className="mt-4">
              <LineChart
                labels={data.scoreHistory.map((p) => p.label)}
                smooth={prefs.chartStyle !== "crisp"}
                series={[
                  {
                    id: "prompt",
                    label: "Prompt Score",
                    color: "#0A66C2",
                    values: data.scoreHistory.map((p) => p.promptScore),
                  },
                  {
                    id: "recruiter",
                    label: "Recruiter",
                    color: "#10b981",
                    values: data.scoreHistory.map((p) => p.recruiterScore),
                  },
                  {
                    id: "consensus",
                    label: "Consensus",
                    color: "#8b5cf6",
                    values: data.scoreHistory.map((p) => p.consensusScore),
                  },
                ]}
              />
            </div>
          </DashboardPanel>
        </MotionSection>

        <MotionSection delay={0.08} className="lg:col-span-2">
          <DashboardPanel className="h-full">
            <h2 className="text-sm font-semibold text-[#0a1a2f]">
              RCTCF radar
            </h2>
            <p className="mt-1 text-xs text-[#8a97a8]">
              Weakest: {data.rctcf.weakest ?? "—"} · Most improved:{" "}
              {data.rctcf.mostImproved ?? "—"}
            </p>
            <RadarChart
              className="mt-3"
              axes={data.rctcf.dimensions.map((d) => ({
                key: d.key,
                label: d.label,
                value: d.average,
                max: 20,
              }))}
            />
          </DashboardPanel>
        </MotionSection>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <MotionSection delay={0.1}>
          <DashboardPanel>
            <h2 className="text-sm font-semibold text-[#0a1a2f]">
              RCTCF analytics
            </h2>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {data.rctcf.dimensions.map((dim) => (
                <MetricTile
                  key={dim.key}
                  label={dim.label}
                  value={`${dim.average}/20`}
                  hint={`H ${dim.highest} · L ${dim.lowest} · ${formatPct(dim.trend)}`}
                  positive={dim.trend >= 0}
                />
              ))}
            </div>
          </DashboardPanel>
        </MotionSection>

        <MotionSection delay={0.12}>
          <DashboardPanel>
            <h2 className="text-sm font-semibold text-[#0a1a2f]">
              Recruiter analytics
            </h2>
            <p className="mt-1 text-xs text-[#8a97a8]">
              Avg recruiter score {formatScore(data.recruiter.average)}.
              Dimension bars use deterministic content heuristics.
            </p>
            <div className="mt-4">
              <BarChart
                items={data.recruiter.dimensions.map((d) => ({
                  id: d.key,
                  label: d.label,
                  value: d.average,
                }))}
              />
            </div>
          </DashboardPanel>
        </MotionSection>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <MotionSection delay={0.14}>
          <DashboardPanel className="h-full">
            <h2 className="text-sm font-semibold text-[#0a1a2f]">
              AI providers
            </h2>
            <div className="mt-4 space-y-3">
              {data.providers.map((provider) => (
                <div
                  key={provider.id}
                  className="rounded-xl border border-[#0a1a2f]/8 bg-[#f8fafc] p-3"
                >
                  <p className="text-sm font-semibold text-[#0a1a2f]">
                    {provider.label}
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-[#5a6b81]">
                    <span>Avg score: {formatScore(provider.averageScore)}</span>
                    <span>Analyses: {provider.analyses}</span>
                    <span>
                      Response: {formatMs(provider.averageResponseMs)}
                    </span>
                    <span>Partial fails: {provider.partialFailures}</span>
                  </div>
                </div>
              ))}
            </div>
          </DashboardPanel>
        </MotionSection>

        <MotionSection delay={0.16}>
          <DashboardPanel className="h-full">
            <h2 className="text-sm font-semibold text-[#0a1a2f]">Consensus</h2>
            <div className="mt-4 flex items-center justify-center gap-6">
              <ProgressRing
                value={data.consensus.average ?? 0}
                label="Consensus"
              />
              <div className="space-y-2 text-sm text-[#5a6b81]">
                <p>Agreement: {formatScore(data.consensus.agreementPct)}%</p>
                <p>Highest: {formatScore(data.consensus.highestAgreement)}%</p>
                <p>Lowest: {formatScore(data.consensus.lowestAgreement)}%</p>
                <p>
                  Provider Δ: {formatScore(data.consensus.providerDifference)}
                </p>
              </div>
            </div>
          </DashboardPanel>
        </MotionSection>

        <MotionSection delay={0.18}>
          <DashboardPanel className="h-full">
            <h2 className="text-sm font-semibold text-[#0a1a2f]">Categories</h2>
            <DonutChart
              className="mt-4"
              centerLabel="Used"
              centerValue={String(
                data.categories.filter((c) => c.count > 0).length,
              )}
              slices={data.categories
                .filter((c) => c.count > 0)
                .map((c, i) => ({
                  id: c.id,
                  label: c.label,
                  value: c.count,
                  color: COLORS[i % COLORS.length]!,
                }))}
            />
            <div className="mt-3 space-y-1 text-xs text-[#5a6b81]">
              <p>
                Most used:{" "}
                {[...data.categories].sort((a, b) => b.count - a.count)[0]
                  ?.label ?? "—"}
              </p>
              <p>
                Highest scoring:{" "}
                {[...data.categories]
                  .filter((c) => c.averageScore != null)
                  .sort(
                    (a, b) => (b.averageScore ?? 0) - (a.averageScore ?? 0),
                  )[0]?.label ?? "—"}
              </p>
            </div>
          </DashboardPanel>
        </MotionSection>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <MotionSection delay={0.2}>
          <DashboardPanel>
            <h2 className="text-sm font-semibold text-[#0a1a2f]">
              Prompt performance
            </h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {(
                [
                  ["Best Prompt", data.performance.bestPrompt],
                  ["Most Improved", data.performance.mostImproved],
                  ["Most Optimized", data.performance.mostOptimized],
                  ["Most Edited", data.performance.mostEdited],
                  ["Most Analyzed", data.performance.mostAnalyzed],
                  ["Highest Recruiter", data.performance.highestRecruiter],
                  ["Highest Consensus", data.performance.highestConsensus],
                ] as const
              ).map(([label, item]) => (
                <MetricTile
                  key={label}
                  label={label}
                  value={item?.title ?? "—"}
                  hint={
                    item ? `Score/value: ${Math.round(item.value)}` : undefined
                  }
                />
              ))}
            </div>
          </DashboardPanel>
        </MotionSection>

        <MotionSection delay={0.22}>
          <DashboardPanel>
            <h2 className="text-sm font-semibold text-[#0a1a2f]">
              Optimization & versions
            </h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <MetricTile
                label="Avg Improvement"
                value={formatPct(data.optimization.averageImprovement)}
              />
              <MetricTile
                label="Biggest Improvement"
                value={formatPct(data.optimization.biggestImprovement)}
              />
              <MetricTile
                label="Opt Success Rate"
                value={`${formatScore(data.optimization.successRate)}%`}
              />
              <MetricTile
                label="Avg Versions / Prompt"
                value={formatScore(data.versions.averagePerPrompt)}
              />
              <MetricTile label="Restores" value={data.versions.restores} />
              <MetricTile
                label="Manual Edits"
                value={data.versions.manualEdits}
              />
              <MetricTile
                label="AI Optimizations"
                value={data.versions.aiOptimizations}
              />
              <MetricTile
                label="Versions Before Final"
                value={formatScore(
                  data.optimization.averageVersionsBeforeFinal,
                )}
              />
            </div>
            <div className="mt-4">
              <p className="mb-2 text-xs font-medium text-[#8a97a8]">
                Activity heatmap
              </p>
              <Heatmap
                cells={data.scoreHistory.slice(-28).map((point) => ({
                  id: point.date,
                  label: point.label,
                  value: point.count,
                }))}
              />
            </div>
          </DashboardPanel>
        </MotionSection>
      </div>

      {prefs.showInsights ? (
        <MotionSection delay={0.24}>
          <DashboardPanel>
            <div className="flex items-center gap-2">
              <Lightbulb className="size-4 text-[#0A66C2]" />
              <h2 className="text-sm font-semibold text-[#0a1a2f]">
                AI Insights
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#8a97a8]">
              Deterministic coaching rules — no Gemini/Groq calls.
            </p>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {data.insights.map((insight) => (
                <div
                  key={insight.id}
                  className={cn(
                    "rounded-xl border px-3.5 py-3",
                    insight.severity === "success"
                      ? "border-emerald-200 bg-emerald-50/70"
                      : insight.severity === "warning"
                        ? "border-amber-200 bg-amber-50/70"
                        : "border-[#0a1a2f]/8 bg-[#f8fafc]",
                  )}
                >
                  <p className="text-sm font-semibold text-[#0a1a2f]">
                    {insight.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5a6b81]">
                    {insight.body}
                  </p>
                </div>
              ))}
            </div>
          </DashboardPanel>
        </MotionSection>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {prefs.showAchievements ? (
          <MotionSection delay={0.26}>
            <DashboardPanel>
              <div className="flex items-center gap-2">
                <Award className="size-4 text-[#0A66C2]" />
                <h2 className="text-sm font-semibold text-[#0a1a2f]">
                  Achievements
                </h2>
              </div>
              <div className="mt-4 space-y-3">
                {data.achievements.map((item) => (
                  <div key={item.id}>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <p className="font-medium text-[#0a1a2f]">
                        {item.unlocked ? "✓ " : ""}
                        {item.title}
                      </p>
                      <span className="text-xs text-[#8a97a8]">
                        {item.progress}/{item.target}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#0a1a2f]/[0.06]">
                      <div
                        className="h-full rounded-full bg-[#0A66C2] transition-[width] duration-500 motion-reduce:transition-none"
                        style={{
                          width: `${Math.min(100, (item.progress / item.target) * 100)}%`,
                        }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-[#8a97a8]">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </DashboardPanel>
          </MotionSection>
        ) : null}

        <MotionSection delay={0.28}>
          <DashboardPanel>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Target className="size-4 text-[#0A66C2]" />
                <h2 className="text-sm font-semibold text-[#0a1a2f]">Goals</h2>
              </div>
              <Button
                type="button"
                variant="outline"
                className="h-8 rounded-lg text-xs"
                onClick={() =>
                  void upsertGoal({
                    id: `goal-${Date.now()}`,
                    kind: "recruiter_score",
                    label: "Improve Recruiter Score to 90",
                    target: 90,
                    createdAt: new Date().toISOString(),
                    completedAt: null,
                  }).then(() => toast.success("Goal added"))
                }
              >
                Add goal
              </Button>
            </div>
            <div className="mt-4 space-y-3">
              {data.goals.map((goal) => (
                <div
                  key={goal.id}
                  className="rounded-xl border border-[#0a1a2f]/8 bg-[#f8fafc] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-[#0a1a2f]">
                      {goal.label}
                    </p>
                    <span className="text-xs font-semibold text-[#0A66C2]">
                      {goal.progressPct}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0A66C2] to-[#378FE9]"
                      style={{ width: `${goal.progressPct}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-[#8a97a8]">
                    {Math.round(goal.current)} / {goal.target}
                    {goal.completedAt ? " · Completed" : ""}
                  </p>
                </div>
              ))}
            </div>
          </DashboardPanel>
        </MotionSection>
      </div>

      <MotionSection delay={0.3}>
        <DashboardPanel>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Download className="size-4 text-[#0A66C2]" />
                <h2 className="text-sm font-semibold text-[#0a1a2f]">Export</h2>
              </div>
              <p className="mt-1 text-xs text-[#8a97a8]">
                Local data only · PDF opens print dialog
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => exportAnalyticsPdf(data)}
              >
                PDF
              </Button>
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => exportAnalyticsCsv(data)}
              >
                CSV
              </Button>
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => exportAnalyticsMarkdown(data)}
              >
                Markdown
              </Button>
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => exportAnalyticsTxt(data)}
              >
                TXT
              </Button>
            </div>
          </div>
        </DashboardPanel>
      </MotionSection>
    </div>
  );
}
