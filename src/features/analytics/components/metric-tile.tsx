import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export function MetricTile({
  label,
  value,
  hint,
  positive,
  className,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  positive?: boolean | null;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[#0a1a2f]/8 bg-[#f8fafc] px-3.5 py-3",
        className,
      )}
    >
      <p className="text-[11px] font-medium text-[#8a97a8]">{label}</p>
      <p className="mt-1 text-xl font-semibold tracking-tight text-[#0a1a2f]">
        {value}
      </p>
      {hint ? (
        <p
          className={cn(
            "mt-1 text-[11px] font-medium",
            positive === false
              ? "text-rose-600"
              : positive
                ? "text-emerald-600"
                : "text-[#8a97a8]",
          )}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}
