"use client";

import { motion, useReducedMotion } from "framer-motion";

import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";
import { SectionHeader } from "@/features/dashboard/components/section/section-header";
import { cn } from "@/lib/cn";

type ScoreMetricCardProps = {
  title: string;
  description: string;
  score: number;
  delta: number;
  accent?: string;
  className?: string;
};

export function ScoreMetricCard({
  title,
  description,
  score,
  delta,
  accent = "#0A66C2",
  className,
}: ScoreMetricCardProps) {
  const reduceMotion = useReducedMotion();
  const circumference = 2 * Math.PI * 42;
  const offset = circumference * (1 - score / 100);

  return (
    <DashboardPanel className={className}>
      <SectionHeader title={title} description={description} />
      <div className="flex items-center gap-4">
        <div className="relative size-[104px] shrink-0">
          <svg viewBox="0 0 100 100" className="size-full -rotate-90">
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="rgba(10,26,47,0.06)"
              strokeWidth="8"
            />
            <motion.circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke={accent}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={
                reduceMotion
                  ? { strokeDashoffset: offset }
                  : { strokeDashoffset: circumference }
              }
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-semibold tracking-tight text-[#0a1a2f]">
              {score}
            </span>
            <span className="text-[10px] font-medium text-[#8a97a8]">
              / 100
            </span>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-[#0a1a2f]">
            Rolling average
          </p>
          <p
            className={cn(
              "mt-1 text-xs font-semibold",
              delta >= 0 ? "text-emerald-600" : "text-rose-600",
            )}
          >
            {delta >= 0 ? "+" : ""}
            {delta.toFixed(1)} vs last week
          </p>
          <p className="mt-2 max-w-[12rem] text-xs leading-relaxed text-[#8a97a8]">
            Based on your latest scored generations across GPT and Gemini.
          </p>
        </div>
      </div>
    </DashboardPanel>
  );
}
