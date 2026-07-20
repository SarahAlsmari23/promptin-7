"use client";

import { routes } from "@/config/routes";
import { RecentPromptItem } from "@/features/dashboard/components/recent-prompt-item";
import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";
import { SectionHeader } from "@/features/dashboard/components/section/section-header";
import type { PromptGeneration } from "@/features/dashboard/lib/types";

type RecentGenerationsProps = {
  items: PromptGeneration[];
  className?: string;
};

export function RecentGenerations({
  items,
  className,
}: RecentGenerationsProps) {
  return (
    <DashboardPanel className={className} padding="md">
      <SectionHeader
        title="Recent prompts"
        description="Latest outputs from Prompt Studio."
        actionLabel="View all"
        actionHref={routes.prompts}
      />
      <ul className="divide-y divide-[#0a1a2f]/[0.06]">
        {items.map((item) => (
          <RecentPromptItem key={item.id} item={item} />
        ))}
      </ul>
    </DashboardPanel>
  );
}
