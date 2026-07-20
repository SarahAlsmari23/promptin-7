import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type SectionHeaderProps = {
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  className?: string;
  trailing?: ReactNode;
};

export function SectionHeader({
  title,
  description,
  actionLabel,
  actionHref,
  className,
  trailing,
}: SectionHeaderProps) {
  return (
    <div
      className={cn("mb-4 flex items-start justify-between gap-3", className)}
    >
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold tracking-tight text-[#0a1a2f]">
          {title}
        </h2>
        {description ? (
          <p className="mt-0.5 text-xs leading-relaxed text-[#8a97a8]">
            {description}
          </p>
        ) : null}
      </div>
      {trailing}
      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          className="shrink-0 text-xs font-semibold text-[#0A66C2] transition-colors hover:text-[#08539e]"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
