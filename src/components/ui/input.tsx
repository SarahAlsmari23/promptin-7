import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "flex h-11 w-full rounded-xl border border-[#0a1a2f]/10 bg-white px-3.5 text-sm text-[#0a1a2f] shadow-[0_1px_2px_rgba(10,26,47,0.04)] transition-all duration-200 outline-none placeholder:text-[#8a97a8]",
        "focus-visible:border-[#0A66C2]/40 focus-visible:ring-2 focus-visible:ring-[#0A66C2]/20",
        "disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}
