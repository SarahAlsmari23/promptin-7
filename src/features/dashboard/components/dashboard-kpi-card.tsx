"use client";

import {
  Bookmark,
  Gauge,
  Sparkles,
  Target,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";
import type { DashboardKpi } from "@/features/dashboard/lib/types";
import { cn } from "@/lib/cn";

const iconMap: Record<DashboardKpi["icon"], LucideIcon> = {
  score: Sparkles,
  recruiter: Target,
  generated: Gauge,
  saved: Bookmark,
};

type DashboardKpiCardProps = {
  kpi: DashboardKpi;
  className?: string;
  delay?: number;
};

export function DashboardKpiCard({
  kpi,
  className,
  delay = 0,
}: DashboardKpiCardProps) {
  const reduceMotion = useReducedMotion();
  const Icon = iconMap[kpi.icon];

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={reduceMotion ? undefined : { y: -2 }}
      className={className}
    >
      <DashboardPanel
        padding="sm"
        className="h-full transition-shadow hover:shadow-[0_18px_36px_-30px_rgba(10,102,194,0.45)]"
      >
        <div className="flex items-start justify-between gap-3 p-1">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#8a97a8]">
              {kpi.label}
            </p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#0a1a2f]">
              {kpi.value}
            </p>
            {kpi.trend ? (
              <p
                className={cn(
                  "mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold",
                  kpi.trendPositive === false
                    ? "text-rose-600"
                    : "text-emerald-600",
                )}
              >
                <TrendingUp className="size-3" />
                {kpi.trend}
              </p>
            ) : (
              <p className="mt-1.5 text-[11px] text-[#8a97a8]">All time</p>
            )}
          </div>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A66C2] to-[#378FE9] text-white shadow-[0_10px_18px_-12px_rgba(10,102,194,0.85)]">
            <Icon className="size-4" />
          </span>
        </div>
      </DashboardPanel>
    </motion.div>
  );
}

type DashboardKpiGridProps = {
  items: DashboardKpi[];
  className?: string;
};

export function DashboardKpiGrid({ items, className }: DashboardKpiGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 lg:gap-4 xl:grid-cols-4",
        className,
      )}
    >
      {items.map((kpi, index) => (
        <DashboardKpiCard key={kpi.id} kpi={kpi} delay={index * 0.04} />
      ))}
    </div>
  );
}
