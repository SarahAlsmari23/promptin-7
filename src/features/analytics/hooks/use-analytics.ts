"use client";

import { useCallback, useEffect, useState } from "react";

import {
  DEFAULT_ANALYTICS_PREFS,
  getAnalyticsPrefsRepository,
} from "@/features/analytics/repository/analytics-prefs-repository";
import {
  getCachedAnalytics,
  invalidateAnalyticsCache,
  setCachedAnalytics,
} from "@/features/analytics/services/cache";
import { computeAnalytics } from "@/features/analytics/services/compute-analytics";
import { loadAnalyticsSnapshot } from "@/features/analytics/services/load-snapshot";
import type {
  AnalyticsDashboardData,
  AnalyticsGoal,
  AnalyticsPrefs,
  AnalyticsTimeRange,
} from "@/features/analytics/types";

export function useAnalytics(initialRange?: AnalyticsTimeRange) {
  const [prefs, setPrefs] = useState<AnalyticsPrefs>(DEFAULT_ANALYTICS_PREFS);
  const [goals, setGoals] = useState<AnalyticsGoal[]>([]);
  const [data, setData] = useState<AnalyticsDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState<AnalyticsTimeRange>(
    initialRange ?? DEFAULT_ANALYTICS_PREFS.timeRange,
  );

  const refresh = useCallback(
    async (nextRange = range) => {
      setLoading(true);
      setError(null);
      try {
        const cached = getCachedAnalytics(nextRange);
        if (cached) {
          setData(cached);
          setLoading(false);
        }

        const repo = getAnalyticsPrefsRepository();
        const state = await repo.getState();
        setPrefs(state.prefs);
        setGoals(state.goals);
        const effectiveRange = nextRange || state.prefs.timeRange;
        setRange(effectiveRange);

        const snapshot = await loadAnalyticsSnapshot();
        const computed = computeAnalytics({
          snapshot,
          range: effectiveRange,
          goals: state.goals,
          unlocked: state.unlockedAchievements,
        });

        for (const achievement of computed.achievements) {
          if (achievement.unlocked) {
            await repo.markAchievement(achievement.id);
          }
        }

        setCachedAnalytics(effectiveRange, computed);
        setData(computed);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load analytics.",
        );
        setData(null);
      } finally {
        setLoading(false);
      }
    },
    [range],
  );

  useEffect(() => {
    void refresh(initialRange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateRange = useCallback(
    async (next: AnalyticsTimeRange) => {
      invalidateAnalyticsCache();
      setRange(next);
      const nextPrefs = { ...prefs, timeRange: next };
      setPrefs(nextPrefs);
      await getAnalyticsPrefsRepository().savePrefs(nextPrefs);
      await refresh(next);
    },
    [prefs, refresh],
  );

  const updatePrefs = useCallback(
    async (patch: Partial<AnalyticsPrefs>) => {
      const next = { ...prefs, ...patch };
      setPrefs(next);
      await getAnalyticsPrefsRepository().savePrefs(next);
      if (patch.timeRange && patch.timeRange !== range) {
        await updateRange(patch.timeRange);
      }
    },
    [prefs, range, updateRange],
  );

  const upsertGoal = useCallback(
    async (goal: AnalyticsGoal) => {
      invalidateAnalyticsCache();
      await getAnalyticsPrefsRepository().upsertGoal(goal);
      await refresh(range);
    },
    [refresh, range],
  );

  const removeGoal = useCallback(
    async (id: string) => {
      invalidateAnalyticsCache();
      await getAnalyticsPrefsRepository().removeGoal(id);
      await refresh(range);
    },
    [refresh, range],
  );

  return {
    data,
    prefs,
    goals,
    range,
    loading,
    error,
    refresh,
    updateRange,
    updatePrefs,
    upsertGoal,
    removeGoal,
  };
}
