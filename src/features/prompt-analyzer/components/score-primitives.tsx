"use client";

import { cn } from "@/lib/cn";
import type { ScoreStatus } from "@/features/prompt-analyzer/types";

const statusStyles: Record<ScoreStatus, string> = {
  excellent: "bg-emerald-50 text-emerald-700 border-emerald-100",
  strong: "bg-[#0A66C2]/8 text-[#0A66C2] border-[#0A66C2]/15",
  good: "bg-sky-50 text-sky-700 border-sky-100",
  fair: "bg-amber-50 text-amber-700 border-amber-100",
  weak: "bg-rose-50 text-rose-700 border-rose-100",
};

export function StatusPill({ status }: { status: ScoreStatus }) {
  return (
    <span
      className={cn(
        "rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase",
        statusStyles[status],
      )}
    >
      {status}
    </span>
  );
}

export function ScoreRing({
  score,
  max = 100,
  size = 96,
  label,
}: {
  score: number;
  max?: number;
  size?: number;
  label?: string;
}) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(score / max, 1);
  const offset = circumference * (1 - progress);

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          viewBox="0 0 100 100"
          width={size}
          height={size}
          className="size-full -rotate-90"
          style={{
            display: "block",
            width: size,
            height: size,
            maxWidth: "100%",
          }}
        >
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="rgba(10,26,47,0.06)"
            strokeWidth="8"
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="#0A66C2"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tracking-tight text-[#0a1a2f]">
            {score}
          </span>
          <span className="text-[10px] text-[#8a97a8]">/ {max}</span>
        </div>
      </div>
      {label ? (
        <p className="mt-2 text-xs font-medium text-[#5a6b81]">{label}</p>
      ) : null}
    </div>
  );
}

export function ProgressMeter({
  score,
  max = 100,
}: {
  score: number;
  max?: number;
}) {
  const width = `${Math.min((score / max) * 100, 100)}%`;
  return (
    <div className="h-2 overflow-hidden rounded-full bg-[#0a1a2f]/[0.06]">
      <div
        className="h-full rounded-full bg-gradient-to-r from-[#0A66C2] to-[#378FE9] transition-all duration-500"
        style={{ width }}
      />
    </div>
  );
}
