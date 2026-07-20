import type { AnalyticsTimeRange } from "@/features/analytics/types";

export function rangeStart(
  range: AnalyticsTimeRange,
  now = new Date(),
): Date | null {
  if (range === "all") return null;
  const days = range === "7d" ? 7 : range === "30d" ? 30 : 90;
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  return start;
}

export function inRange(
  iso: string,
  range: AnalyticsTimeRange,
  now = new Date(),
) {
  const start = rangeStart(range, now);
  if (!start) return true;
  const t = new Date(iso).getTime();
  return !Number.isNaN(t) && t >= start.getTime();
}

export function dayKey(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "unknown";
  return d.toISOString().slice(0, 10);
}

export function dayLabel(day: string) {
  const d = new Date(`${day}T12:00:00`);
  if (Number.isNaN(d.getTime())) return day;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function enumerateDays(
  range: AnalyticsTimeRange,
  now = new Date(),
): string[] {
  if (range === "all") return [];
  const start = rangeStart(range, now);
  if (!start) return [];
  const days: string[] = [];
  const cursor = new Date(start);
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  while (cursor <= end) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}
