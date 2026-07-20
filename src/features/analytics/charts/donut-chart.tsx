"use client";

import { cn } from "@/lib/cn";

type DonutSlice = {
  id: string;
  label: string;
  value: number;
  color: string;
};

type DonutChartProps = {
  slices: DonutSlice[];
  className?: string;
  centerLabel?: string;
  centerValue?: string;
};

export function DonutChart({
  slices,
  className,
  centerLabel,
  centerValue,
}: DonutChartProps) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0) || 1;
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div
      className={cn("flex flex-col items-center gap-3 sm:flex-row", className)}
    >
      <div
        className="relative size-36 shrink-0"
        style={{ width: 144, height: 144 }}
      >
        <svg
          viewBox="0 0 100 100"
          width={144}
          height={144}
          className="size-full -rotate-90"
          style={{
            display: "block",
            width: 144,
            height: 144,
            maxWidth: "100%",
          }}
          role="img"
          aria-label="Donut chart"
        >
          {slices.map((slice) => {
            const length = (slice.value / total) * circumference;
            const circle = (
              <circle
                key={slice.id}
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth="12"
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={-offset}
                strokeLinecap="butt"
              />
            );
            offset += length;
            return circle;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {centerValue ? (
            <p className="text-xl font-semibold text-[#0a1a2f]">
              {centerValue}
            </p>
          ) : null}
          {centerLabel ? (
            <p className="text-[10px] text-[#8a97a8]">{centerLabel}</p>
          ) : null}
        </div>
      </div>
      <ul className="space-y-1.5 text-xs text-[#5a6b81]">
        {slices.map((slice) => (
          <li key={slice.id} className="flex items-center gap-2">
            <span
              className="size-2.5 rounded-full"
              style={{ background: slice.color }}
            />
            <span className="font-medium text-[#0a1a2f]">{slice.label}</span>
            <span>{slice.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
