"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Cloud } from "lucide-react";

import { routes } from "@/config/routes";
import { StudioProgress } from "@/features/prompt-studio/components/studio-progress";
import { cn } from "@/lib/cn";

type PromptStudioLayoutProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  progress?: { current: number; total: number; label?: string };
  estimatedMinutes?: number;
  lastSavedAt?: string | null;
  onBack?: () => void;
  backLabel?: string;
  className?: string;
};

export function PromptStudioLayout({
  title,
  subtitle,
  children,
  progress,
  estimatedMinutes,
  lastSavedAt,
  onBack,
  backLabel = "Back",
  className,
}: PromptStudioLayoutProps) {
  const savedLabel = lastSavedAt
    ? `Saved ${new Date(lastSavedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}`
    : "Autosave ready";

  return (
    <div className={cn("mx-auto w-full max-w-3xl", className)}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5a6b81] transition-colors hover:text-[#0A66C2]"
          >
            <ArrowLeft className="size-4" />
            {backLabel}
          </button>
        ) : (
          <Link
            href={routes.dashboard}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5a6b81] transition-colors hover:text-[#0A66C2]"
          >
            <ArrowLeft className="size-4" />
            Dashboard
          </Link>
        )}

        <div className="flex items-center gap-3 text-[11px] text-[#8a97a8]">
          {typeof estimatedMinutes === "number" ? (
            <span>~{estimatedMinutes} min</span>
          ) : null}
          <span className="inline-flex items-center gap-1">
            <Cloud className="size-3.5" />
            {savedLabel}
          </span>
        </div>
      </div>

      <div className="mb-6">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-[#0A66C2] uppercase">
          Prompt Studio
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#0a1a2f] sm:text-3xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5a6b81]">
            {subtitle}
          </p>
        ) : null}
      </div>

      {progress ? (
        <StudioProgress
          className="mb-6"
          current={progress.current}
          total={progress.total}
          label={progress.label}
        />
      ) : null}

      {children}
    </div>
  );
}
