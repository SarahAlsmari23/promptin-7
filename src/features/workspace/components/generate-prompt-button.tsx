"use client";

import { Loader2, Sparkles } from "lucide-react";

import { cn } from "@/lib/cn";

type GeneratePromptButtonProps = {
  loading?: boolean;
  highlighted?: boolean;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  demoTarget?: string;
};

export function GeneratePromptButton({
  loading = false,
  highlighted = false,
  onClick,
  className,
  disabled = false,
  demoTarget,
}: GeneratePromptButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      data-demo-target={demoTarget}
      className={cn(
        "group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-b from-[#1f7fd6] to-[#0A66C2] py-2.5 text-[13px] font-semibold text-white transition-all duration-300",
        "shadow-[0_1px_0_0_rgba(255,255,255,0.25)_inset,0_12px_28px_-12px_rgba(10,102,194,0.95)]",
        "hover:-translate-y-0.5 hover:shadow-[0_1px_0_0_rgba(255,255,255,0.3)_inset,0_18px_36px_-12px_rgba(10,102,194,1)]",
        "disabled:pointer-events-none disabled:opacity-80",
        highlighted && "ring-2 ring-[#378FE9]/50 ring-offset-2",
        loading &&
          "shadow-[0_0_0_4px_rgba(55,143,233,0.18),0_12px_28px_-12px_rgba(10,102,194,0.95)]",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
      />
      <span className="relative inline-flex items-center gap-2">
        {loading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Sparkles className="size-4" />
        )}
        {loading ? "Generating…" : "Generate Prompt"}
      </span>
    </button>
  );
}
