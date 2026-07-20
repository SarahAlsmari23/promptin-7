"use client";

import Link from "next/link";
import { Star } from "lucide-react";

import { routes } from "@/config/routes";
import { DashboardPanel } from "@/features/dashboard/components/section/dashboard-panel";
import { SectionHeader } from "@/features/dashboard/components/section/section-header";
import { ScoreBadge } from "@/features/dashboard/components/section/score-badge";
import type { FavoriteTemplate } from "@/features/dashboard/lib/types";

type FavoriteTemplatesProps = {
  items: FavoriteTemplate[];
  className?: string;
};

export function FavoriteTemplates({
  items,
  className,
}: FavoriteTemplatesProps) {
  return (
    <DashboardPanel className={className}>
      <SectionHeader
        title="Favorite templates"
        description="Your highest-leverage starting points."
        actionLabel="Browse"
        actionHref={routes.studio}
      />
      <ul className="grid gap-2.5 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={routes.studio}
              className="flex h-full flex-col rounded-[1rem] border border-[#0a1a2f]/8 bg-[#f8fafc] p-3.5 transition-all hover:border-[#0A66C2]/20 hover:bg-white hover:shadow-[0_14px_30px_-26px_rgba(10,102,194,0.5)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#0a1a2f]">
                    {item.name}
                  </p>
                  <p className="mt-1 text-[11px] text-[#8a97a8]">
                    {item.category} · {item.uses} uses
                  </p>
                </div>
                <Star className="size-3.5 shrink-0 fill-amber-400 text-amber-400" />
              </div>
              <div className="mt-3">
                <ScoreBadge value={item.score} label="Avg" />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </DashboardPanel>
  );
}
