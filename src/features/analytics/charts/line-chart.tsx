"use client";

import { useId, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";

import { cn } from "@/lib/cn";

export type LineSeries = {
  id: string;
  label: string;
  color: string;
  values: Array<number | null>;
};

type LineChartProps = {
  labels: string[];
  series: LineSeries[];
  height?: number;
  smooth?: boolean;
  className?: string;
};

export function LineChart({
  labels,
  series,
  height = 220,
  smooth = true,
  className,
}: LineChartProps) {
  const reduceMotion = useReducedMotion();
  const gradId = useId();
  const [hover, setHover] = useState<number | null>(null);
  const width = 640;
  const padding = { top: 16, right: 16, bottom: 28, left: 36 };
  const innerW = width - padding.left - padding.right;
  const innerH = height - padding.top - padding.bottom;

  const max = useMemo(() => {
    const nums = series.flatMap((s) =>
      s.values.filter((v): v is number => typeof v === "number"),
    );
    return Math.max(100, ...nums, 1);
  }, [series]);

  const x = (index: number) =>
    padding.left +
    (labels.length <= 1 ? innerW / 2 : (index / (labels.length - 1)) * innerW);
  const y = (value: number) => padding.top + innerH - (value / max) * innerH;

  function pathFor(values: Array<number | null>) {
    const points = values
      .map((value, index) =>
        value == null ? null : { x: x(index), y: y(value), index },
      )
      .filter((p): p is { x: number; y: number; index: number } => p != null);
    if (!points.length) return "";
    if (!smooth || reduceMotion || points.length < 3) {
      return points
        .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
        .join(" ");
    }
    let d = `M ${points[0]!.x} ${points[0]!.y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1]!;
      const curr = points[i]!;
      const cpx = (prev.x + curr.x) / 2;
      d += ` Q ${cpx} ${prev.y} ${curr.x} ${curr.y}`;
    }
    return d;
  }

  return (
    <div
      className={cn("w-full max-w-full overflow-hidden", className)}
      style={{ maxHeight: height + 64 }}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        preserveAspectRatio="xMidYMid meet"
        className="h-auto max-h-[280px] w-full max-w-full"
        style={{
          display: "block",
          width: "100%",
          maxWidth: "100%",
          height: "auto",
          maxHeight: height,
        }}
        role="img"
        aria-label="Score history line chart"
      >
        {[0, 25, 50, 75, 100].map((tick) => (
          <g key={tick}>
            <line
              x1={padding.left}
              x2={width - padding.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke="rgba(10,26,47,0.06)"
            />
            <text
              x={padding.left - 8}
              y={y(tick) + 3}
              textAnchor="end"
              className="fill-[#8a97a8]"
              fontSize="10"
            >
              {tick}
            </text>
          </g>
        ))}

        {series.map((item) => (
          <g key={item.id}>
            <defs>
              <linearGradient
                id={`${gradId}-${item.id}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={item.color} stopOpacity="0.25" />
                <stop offset="100%" stopColor={item.color} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d={pathFor(item.values)}
              fill="none"
              stroke={item.color}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        ))}

        {labels.map((label, index) => (
          <g key={`${label}-${index}`}>
            <rect
              x={x(index) - innerW / Math.max(labels.length, 1) / 2}
              y={padding.top}
              width={Math.max(innerW / Math.max(labels.length, 1), 8)}
              height={innerH}
              fill="transparent"
              onMouseEnter={() => setHover(index)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(index)}
              onBlur={() => setHover(null)}
              tabIndex={0}
              aria-label={`${label}: ${series
                .map((s) => `${s.label} ${s.values[index] ?? "n/a"}`)
                .join(", ")}`}
            />
            {(index % Math.ceil(labels.length / 6) === 0 ||
              index === labels.length - 1) && (
              <text
                x={x(index)}
                y={height - 8}
                textAnchor="middle"
                className="fill-[#8a97a8]"
                fontSize="10"
              >
                {label}
              </text>
            )}
          </g>
        ))}

        {hover != null ? (
          <g>
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={padding.top}
              y2={padding.top + innerH}
              stroke="rgba(10,102,194,0.35)"
              strokeDasharray="4 4"
            />
            {series.map((item) => {
              const value = item.values[hover];
              if (value == null) return null;
              return (
                <circle
                  key={item.id}
                  cx={x(hover)}
                  cy={y(value)}
                  r="4"
                  fill={item.color}
                />
              );
            })}
          </g>
        ) : null}
      </svg>
      {hover != null ? (
        <div className="mt-2 rounded-lg bg-[#0a1a2f]/[0.04] px-3 py-2 text-xs text-[#5a6b81]">
          <span className="font-semibold text-[#0a1a2f]">{labels[hover]}</span>
          {series.map((item) => (
            <span key={item.id} className="ml-3">
              {item.label}: {item.values[hover] ?? "—"}
            </span>
          ))}
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-[#5a6b81]">
          {series.map((item) => (
            <span key={item.id} className="inline-flex items-center gap-1.5">
              <span
                className="size-2 rounded-full"
                style={{ background: item.color }}
              />
              {item.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
