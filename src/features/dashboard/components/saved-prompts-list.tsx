"use client";

import Link from "next/link";

import { routes } from "@/config/routes";
import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";
import { SectionHeader } from "@/features/dashboard/components/section/section-header";
import { ScoreBadge } from "@/features/dashboard/components/section/score-badge";
import type { SavedPrompt } from "@/features/dashboard/lib/types";

type SavedPromptsListProps = {
  items: SavedPrompt[];
  className?: string;
};

export function SavedPromptsList({ items, className }: SavedPromptsListProps) {
  return (
    <DashboardPanel className={className}>
      <SectionHeader
        title="Recent saved prompts"
        description="Ready to copy into LinkedIn."
        actionLabel="Open library"
        actionHref={routes.prompts}
      />
      <ul className="space-y-2.5">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={routes.prompts}
              className="block rounded-[1rem] border border-[#0a1a2f]/8 bg-[#fbfcfe] p-3.5 transition-all hover:border-[#0A66C2]/20 hover:bg-white"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#0a1a2f]">
                    {item.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#5a6b81]">
                    {item.excerpt}
                  </p>
                </div>
                <ScoreBadge value={item.score} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#0a1a2f]/8 bg-white px-2 py-0.5 text-[10px] font-medium text-[#5a6b81]"
                  >
                    {tag}
                  </span>
                ))}
                <span className="ml-auto text-[11px] text-[#8a97a8]">
                  {item.updatedAt}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </DashboardPanel>
  );
}
