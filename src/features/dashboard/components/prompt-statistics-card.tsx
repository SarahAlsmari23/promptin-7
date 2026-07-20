"use client";

import { TrendingUp } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";
import { SectionHeader } from "@/features/dashboard/components/section/section-header";
import type { PromptStatistics } from "@/features/dashboard/lib/types";
import { cn } from "@/lib/cn";

type PromptStatisticsCardProps = {
  stats: PromptStatistics;
  className?: string;
};

export function PromptStatisticsCard({
  stats,
  className,
}: PromptStatisticsCardProps) {
  const reduceMotion = useReducedMotion();
  const items = [
    { label: "Generated", value: String(stats.totalGenerated) },
    { label: "Saved this week", value: String(stats.savedThisWeek) },
    { label: "Analyzed", value: String(stats.analyzed) },
    { label: "Avg. generate", value: stats.avgTimeToGenerate },
  ];

  return (
    <DashboardPanel className={className}>
      <SectionHeader
        title="Prompt statistics"
        description="Volume across your workspace."
        trailing={
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
            <TrendingUp className="size-3" />+{stats.weeklyDelta}%
          </span>
        }
      />
      <div className="grid grid-cols-2 gap-3">
        {items.map((item, index) => (
          <motion.div
            key={item.label}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.35 }}
            className={cn(
              "rounded-[1rem] border border-[#0a1a2f]/8 bg-[#f8fafc] px-3 py-3",
            )}
          >
            <p className="text-[11px] font-medium text-[#8a97a8]">
              {item.label}
            </p>
            <p className="mt-1 text-xl font-semibold tracking-tight text-[#0a1a2f]">
              {item.value}
            </p>
          </motion.div>
        ))}
      </div>
    </DashboardPanel>
  );
}
