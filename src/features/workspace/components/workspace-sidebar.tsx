"use client";

import { cn } from "@/lib/cn";
import type { SidebarItem } from "@/features/workspace/lib/constants";
import { BrandMark } from "@/components/brand/brand-mark";

type WorkspaceSidebarProps = {
  items: SidebarItem[];
  activeId: string;
  onNavigate?: (id: string) => void;
  compact?: boolean;
  className?: string;
};

export function WorkspaceSidebar({
  items,
  activeId,
  onNavigate,
  compact = false,
  className,
}: WorkspaceSidebarProps) {
  return (
    <aside
      className={cn(
        "flex shrink-0 flex-col justify-between border-r border-[#0a1a2f]/6 bg-[#fbfcfe]/80 p-3 backdrop-blur",
        compact ? "w-[168px]" : "w-[220px]",
        className,
      )}
    >
      <div>
        <div className="flex items-center gap-2 px-2 py-1.5">
          <BrandMark className={cn(compact ? "size-7" : "size-8")} />
          <span className="text-sm font-semibold tracking-tight text-[#0a1a2f]">
            Prompt<span className="text-[#0A66C2]">In</span>
          </span>
        </div>

        <nav className="mt-4 space-y-0.5" aria-label="Workspace">
          {items.map((item) => {
            const active = item.id === activeId;
            const highlight =
              item.label === "Prompt Analyzer" ||
              item.label === "Prompt Library";
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate?.(item.id)}
                className={cn(
                  "group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[12px] font-medium transition-all duration-200",
                  active
                    ? "bg-gradient-to-b from-[#1f7fd6] to-[#0A66C2] text-white shadow-[0_8px_20px_-10px_rgba(10,102,194,0.95)]"
                    : "text-[#5a6b81] hover:bg-[#0a1a2f]/[0.04] hover:text-[#0a1a2f]",
                  highlight && "golden-highlight-border",
                )}
              >
                <item.icon
                  className={cn(
                    "size-4 shrink-0 transition-transform duration-200",
                    !active && "group-hover:scale-105",
                  )}
                />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.badge ? (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[9px] font-bold tracking-wide",
                      active
                        ? "bg-white/20 text-white"
                        : item.badge.tone === "new"
                          ? "bg-[#0A66C2]/10 text-[#0A66C2]"
                          : "bg-[#0a1a2f]/6 text-[#5a6b81]",
                    )}
                  >
                    {item.badge.label}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-[#0A66C2] to-[#378FE9] p-3 text-white shadow-[0_12px_28px_-16px_rgba(10,102,194,0.9)]">
        <p className="text-[11px] font-semibold">Upgrade to Pro</p>
        <p className="mt-0.5 text-[10px] leading-snug text-white/80">
          Unlimited prompts &amp; analysis.
        </p>
      </div>
    </aside>
  );
}
