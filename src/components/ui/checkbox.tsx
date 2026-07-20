import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

export function Checkbox({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      type="checkbox"
      className={cn(
        "size-4 rounded border-[#0a1a2f]/20 text-[#0A66C2] accent-[#0A66C2] outline-none focus-visible:ring-2 focus-visible:ring-[#0A66C2]/25",
        className,
      )}
      {...props}
    />
  );
}
