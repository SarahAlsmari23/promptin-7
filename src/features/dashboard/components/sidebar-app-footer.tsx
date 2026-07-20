"use client";

import Link from "next/link";

import { cn } from "@/lib/cn";

type SidebarAppFooterProps = {
  className?: string;
};

export function SidebarAppFooter({ className }: SidebarAppFooterProps) {
  return (
    <div
      className={cn(
        "mb-3 rounded-2xl border border-[#0a1a2f]/6 bg-[#f8fafc] px-3 py-2.5",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[#0a1a2f]">PromptIn</p>
          <p className="text-[10px] text-[#8a97a8]">v1.0 Beta</p>
        </div>
        <Link
          href="mailto:feedback@promptin.app?subject=PromptIn%20feedback"
          className="text-[10px] font-semibold text-[#0A66C2] transition-colors hover:text-[#08539e]"
        >
          Send Feedback
        </Link>
      </div>
    </div>
  );
}
