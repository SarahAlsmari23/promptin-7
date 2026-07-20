"use client";

import Link from "next/link";

import { ScoreBadge } from "@/features/dashboard/components/section/score-badge";
import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";
import { SectionHeader } from "@/features/dashboard/components/section/section-header";
import type { ActivityItem as ActivityItemType } from "@/features/dashboard/lib/types";
import { cn } from "@/lib/cn";

type ActivityItemProps = {
  item: ActivityItemType;
};

const toneStyles = {
  blue: "bg-[#0A66C2]",
  green: "bg-emerald-500",
  amber: "bg-amber-500",
  slate: "bg-[#8a97a8]",
} as const;

export function ActivityItem({ item }: ActivityItemProps) {
  const content = (
    <>
      <span
        className={cn(
          "mt-1.5 size-2 shrink-0 rounded-full",
          toneStyles[item.tone],
        )}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold text-[#0a1a2f]">{item.label}</p>
          <span className="shrink-0 text-[11px] text-[#8a97a8]">
            {item.time}
          </span>
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-2">
          <p className="text-xs leading-relaxed text-[#5a6b81]">
            {item.detail}
          </p>
          {typeof item.score === "number" ? (
            <ScoreBadge value={item.score} />
          ) : null}
        </div>
      </div>
    </>
  );

  if (item.href) {
    return (
      <li>
        <Link
          href={item.href}
          className="flex gap-3 rounded-xl px-1 py-1.5 transition-colors hover:bg-[#f8fafc]"
        >
          {content}
        </Link>
      </li>
    );
  }

  return <li className="flex gap-3 px-1 py-1.5">{content}</li>;
}

type RecentActivityProps = {
  items: ActivityItemType[];
  className?: string;
};

export function RecentActivity({ items, className }: RecentActivityProps) {
  return (
    <DashboardPanel className={className}>
      <SectionHeader
        title="Recent activity"
        description="Signals from your last few sessions."
      />
      <ul className="space-y-1">
        {items.map((item) => (
          <ActivityItem key={item.id} item={item} />
        ))}
      </ul>
    </DashboardPanel>
  );
}
