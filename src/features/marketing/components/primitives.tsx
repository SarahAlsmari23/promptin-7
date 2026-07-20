import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";

type CtaButtonProps = ComponentProps<typeof Link> & {
  variant?: "primary" | "ghost" | "light";
};

export function CtaButton({
  variant = "primary",
  className,
  children,
  ...props
}: CtaButtonProps) {
  return (
    <Link
      className={cn(
        "group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-2xl px-6 text-sm font-semibold tracking-tight transition-all duration-300 focus-visible:ring-2 focus-visible:ring-[#378FE9] focus-visible:ring-offset-2 focus-visible:ring-offset-white focus-visible:outline-none",
        variant === "primary" &&
          "bg-gradient-to-b from-[#1f7fd6] to-[#0A66C2] text-white shadow-[0_1px_0_0_rgba(255,255,255,0.25)_inset,0_10px_26px_-10px_rgba(10,102,194,0.75)] hover:-translate-y-0.5 hover:shadow-[0_1px_0_0_rgba(255,255,255,0.3)_inset,0_18px_38px_-12px_rgba(10,102,194,0.85)]",
        variant === "ghost" &&
          "border border-[#0a1a2f]/10 bg-white/70 text-[#0a1a2f] backdrop-blur hover:-translate-y-0.5 hover:border-[#0a1a2f]/16 hover:bg-white hover:shadow-[0_12px_30px_-16px_rgba(10,26,47,0.4)]",
        variant === "light" &&
          "bg-white text-[#0A66C2] shadow-[0_10px_30px_-12px_rgba(0,0,0,0.35)] hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.45)]",
        className,
      )}
      {...props}
    >
      {variant === "primary" ? (
        <span
          aria-hidden="true"
          className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
        />
      ) : null}
      <span className="relative inline-flex items-center gap-2">
        {children}
      </span>
    </Link>
  );
}

export function Eyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-[#0A66C2]/15 bg-white/70 px-3.5 py-1.5 text-xs font-semibold tracking-[0.12em] text-[#0A66C2] uppercase shadow-[0_1px_0_0_rgba(255,255,255,0.6)_inset,0_8px_20px_-14px_rgba(10,102,194,0.6)] backdrop-blur",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex max-w-2xl flex-col gap-5",
        align === "center" ? "mx-auto items-center text-center" : "items-start",
        className,
      )}
    >
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h2 className="text-[2.1rem] leading-[1.05] font-semibold tracking-[-0.035em] text-balance text-[#0a1a2f] sm:text-5xl">
        {title}
      </h2>
      {description ? (
        <p className="text-lg leading-relaxed text-[#5a6b81]">{description}</p>
      ) : null}
    </div>
  );
}
