import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type DashboardPanelProps = {
  children: ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
};

const paddingMap = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-7",
} as const;

export function DashboardPanel({
  children,
  className,
  padding = "md",
}: DashboardPanelProps) {
  return (
    <section
      className={cn(
        "rounded-[1.25rem] border border-[#0a1a2f]/8 bg-white/90 shadow-[0_1px_0_0_rgba(255,255,255,0.85)_inset,0_22px_48px_-40px_rgba(10,26,47,0.4)] backdrop-blur-sm",
        paddingMap[padding],
        className,
      )}
    >
      {children}
    </section>
  );
}
