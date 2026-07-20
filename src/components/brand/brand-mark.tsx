import Image from "next/image";

import { cn } from "@/lib/cn";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("relative inline-flex size-9 shrink-0", className)}
    >
      <Image
        src="/brand/logo-icon.png"
        alt=""
        fill
        sizes="40px"
        className="object-contain"
        priority
      />
    </span>
  );
}

export function BrandWordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "text-lg font-semibold tracking-[-0.02em] text-[#0a1a2f]",
        className,
      )}
    >
      Prompt<span className="text-[#0A66C2]">In</span>
    </span>
  );
}
