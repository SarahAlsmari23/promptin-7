"use client";

import { Label } from "@/components/ui/label";
import { useAnalytics } from "@/features/analytics/hooks/use-analytics";
import type {
  AnalyticsTimeRange,
  ChartStyle,
} from "@/features/analytics/types";
import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";

export function AnalyticsSettingsPanel() {
  const { prefs, updatePrefs, loading } = useAnalytics();

  return (
    <DashboardPanel>
      <p className="text-[11px] font-semibold tracking-[0.12em] text-[#0A66C2] uppercase">
        Analytics preferences
      </p>
      <h2 className="mt-2 text-lg font-semibold tracking-tight text-[#0a1a2f]">
        Coaching display
      </h2>
      <p className="mt-1 text-sm text-[#5a6b81]">
        These preferences are stored on this device and never leave it.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <Label className="text-xs">Preferred time range</Label>
          <select
            className="border-input bg-background mt-1.5 h-9 w-full rounded-md border px-2 text-sm"
            disabled={loading}
            value={prefs.timeRange}
            onChange={(event) =>
              void updatePrefs({
                timeRange: event.target.value as AnalyticsTimeRange,
              })
            }
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="all">All time</option>
          </select>
        </div>
        <div>
          <Label className="text-xs">Preferred chart style</Label>
          <select
            className="border-input bg-background mt-1.5 h-9 w-full rounded-md border px-2 text-sm"
            disabled={loading}
            value={prefs.chartStyle}
            onChange={(event) =>
              void updatePrefs({
                chartStyle: event.target.value as ChartStyle,
              })
            }
          >
            <option value="smooth">Smooth</option>
            <option value="crisp">Crisp</option>
          </select>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {(
          [
            ["showInsights", "Show AI Insights"],
            ["showAchievements", "Show Achievements"],
            ["enableWeeklySummary", "Enable Weekly Summary"],
          ] as const
        ).map(([key, label]) => (
          <label
            key={key}
            className="flex items-center justify-between gap-3 rounded-xl border border-[#0a1a2f]/8 bg-[#f8fafc] px-3 py-2.5 text-sm text-[#0a1a2f]"
          >
            <span>{label}</span>
            <input
              type="checkbox"
              className="size-4 accent-[#0A66C2]"
              checked={prefs[key]}
              disabled={loading}
              onChange={(event) =>
                void updatePrefs({ [key]: event.target.checked })
              }
            />
          </label>
        ))}
      </div>
    </DashboardPanel>
  );
}
