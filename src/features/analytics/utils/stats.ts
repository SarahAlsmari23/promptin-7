export function average(
  values: Array<number | null | undefined>,
): number | null {
  const nums = values.filter(
    (v): v is number => typeof v === "number" && !Number.isNaN(v),
  );
  if (!nums.length) return null;
  return nums.reduce((sum, n) => sum + n, 0) / nums.length;
}

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function round1(n: number | null): number | null {
  if (n == null || Number.isNaN(n)) return null;
  return Math.round(n * 10) / 10;
}

export function round0(n: number | null): number | null {
  if (n == null || Number.isNaN(n)) return null;
  return Math.round(n);
}

export function pctChange(
  from: number | null,
  to: number | null,
): number | null {
  if (from == null || to == null || from === 0) return null;
  return ((to - from) / Math.abs(from)) * 100;
}

export function minOf(values: number[]): number | null {
  if (!values.length) return null;
  return Math.min(...values);
}

export function maxOf(values: number[]): number | null {
  if (!values.length) return null;
  return Math.max(...values);
}

export function formatScore(n: number | null, fallback = "—") {
  if (n == null) return fallback;
  return String(Math.round(n));
}

export function formatPct(n: number | null, fallback = "—") {
  if (n == null) return fallback;
  const sign = n > 0 ? "+" : "";
  return `${sign}${Math.round(n)}%`;
}

export function formatMs(n: number | null, fallback = "—") {
  if (n == null) return fallback;
  if (n < 1000) return `${Math.round(n)} ms`;
  return `${(n / 1000).toFixed(1)} s`;
}
