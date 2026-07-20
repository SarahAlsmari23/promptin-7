import type {
  AnalyticsDashboardData,
  AnalyticsTimeRange,
} from "@/features/analytics/types";

type CacheEntry = {
  key: string;
  at: number;
  data: AnalyticsDashboardData;
};

let memoryCache: CacheEntry | null = null;
const TTL_MS = 15_000;

export function getCachedAnalytics(range: AnalyticsTimeRange) {
  if (!memoryCache) return null;
  if (memoryCache.key !== range) return null;
  if (Date.now() - memoryCache.at > TTL_MS) return null;
  return memoryCache.data;
}

export function setCachedAnalytics(
  range: AnalyticsTimeRange,
  data: AnalyticsDashboardData,
) {
  memoryCache = { key: range, at: Date.now(), data };
}

export function invalidateAnalyticsCache() {
  memoryCache = null;
}
