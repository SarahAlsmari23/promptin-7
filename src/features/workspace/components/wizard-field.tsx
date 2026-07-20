"use client";

import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/cn";

type WizardFieldControlProps = {
  label: string;
  value: string;
  placeholder?: string;
  highlighted?: boolean;
  open?: boolean;
  onClick?: () => void;
  className?: string;
  demoTarget?: string;
};

export function WizardFieldControl({
  label,
  value,
  placeholder = "Select",
  highlighted = false,
  open = false,
  onClick,
  className,
  demoTarget,
}: WizardFieldControlProps) {
  return (
    <div className={cn("min-w-0", className)} data-demo-target={demoTarget}>
      <p className="mb-1 text-[10px] font-medium tracking-wide text-[#8a97a8] uppercase">
        {label}
      </p>
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "flex w-full items-center justify-between rounded-xl border bg-white px-3 py-2 text-left text-[12px] font-medium shadow-[0_1px_2px_rgba(10,26,47,0.04)] transition-all duration-200",
          highlighted
            ? "border-[#0A66C2] ring-2 ring-[#0A66C2]/20"
            : "border-[#0a1a2f]/8 hover:border-[#0A66C2]/35",
          open && "border-[#0A66C2]",
        )}
      >
        <span
          className={cn(
            "truncate",
            value ? "text-[#0a1a2f]" : "text-[#8a97a8]",
          )}
        >
          {value || placeholder}
        </span>
        <ChevronDown
          className={cn(
            "size-3.5 shrink-0 text-[#8a97a8] transition-transform duration-200",
            open && "rotate-180 text-[#0A66C2]",
          )}
        />
      </button>
    </div>
  );
}
