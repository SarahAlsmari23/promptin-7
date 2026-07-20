"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  FileText,
  Library,
  ScanSearch,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";
import { SectionHeader } from "@/features/dashboard/components/section/section-header";
import type {
  QuickActionId,
  QuickActionMeta,
} from "@/features/dashboard/lib/types";
import { cn } from "@/lib/cn";

const icons: Record<QuickActionId, LucideIcon> = {
  studio: WandSparkles,
  analyzer: ScanSearch,
  prompts: FileText,
  library: Library,
};

type QuickActionCardProps = {
  action: QuickActionMeta;
};

export function QuickActionCard({ action }: QuickActionCardProps) {
  const reduceMotion = useReducedMotion();
  const Icon = icons[action.id];

  return (
    <motion.div
      whileHover={reduceMotion ? undefined : { y: -3 }}
      transition={{ duration: 0.2 }}
      className="h-full"
    >
      <Link
        href={action.href}
        className={cn(
          "group flex h-full flex-col rounded-[1.1rem] border border-[#0a1a2f]/8 bg-[#f8fafc] p-4 transition-all",
          "hover:border-[#0A66C2]/25 hover:bg-white hover:shadow-[0_16px_36px_-28px_rgba(10,102,194,0.55)]",
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A66C2] to-[#378FE9] text-white shadow-[0_10px_20px_-12px_rgba(10,102,194,0.8)]">
            <Icon className="size-4" />
          </span>
          <div className="flex items-center gap-1.5">
            {action.statusLabel ? (
              <span className="rounded-full border border-[#0A66C2]/15 bg-[#0A66C2]/[0.06] px-2 py-0.5 text-[10px] font-semibold text-[#0A66C2]">
                {action.statusLabel}
              </span>
            ) : null}
            <ArrowUpRight className="size-4 text-[#8a97a8] transition-colors group-hover:text-[#0A66C2]" />
          </div>
        </div>
        <span className="mt-3 text-sm font-semibold text-[#0a1a2f]">
          {action.label}
        </span>
        <span className="mt-1 text-xs leading-relaxed text-[#8a97a8]">
          {action.description}
        </span>
        <div className="mt-auto space-y-0.5 pt-3">
          <p className="text-[11px] font-semibold text-[#0a1a2f]">
            {action.metaPrimary}
          </p>
          <p className="text-[11px] text-[#8a97a8]">{action.metaSecondary}</p>
        </div>
      </Link>
    </motion.div>
  );
}

type QuickActionsProps = {
  actions: QuickActionMeta[];
  className?: string;
};

export function QuickActions({ actions, className }: QuickActionsProps) {
  return (
    <DashboardPanel className={className}>
      <SectionHeader
        title="Quick actions"
        description="Jump into the workflows you use most."
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {actions.map((action) => (
          <QuickActionCard key={action.id} action={action} />
        ))}
      </div>
    </DashboardPanel>
  );
}
