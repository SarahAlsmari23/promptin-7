"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Eye, PencilLine, ScanSearch } from "lucide-react";
import { toast } from "sonner";

import { routes } from "@/config/routes";
import { useAnalyzerHandoffStore } from "@/features/prompt-analyzer/lib/handoff-store";
import {
  ScoreBadge,
  StatusPill,
} from "@/features/dashboard/components/section/score-badge";
import type { PromptGeneration } from "@/features/dashboard/lib/types";
import { cn } from "@/lib/cn";

type RecentPromptItemProps = {
  item: PromptGeneration;
};

function RowIconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={cn(
        "flex size-8 items-center justify-center rounded-lg border border-transparent text-[#8a97a8] transition-colors",
        "hover:border-[#0a1a2f]/8 hover:bg-white hover:text-[#0A66C2]",
      )}
    >
      {children}
    </button>
  );
}

export function RecentPromptItem({ item }: RecentPromptItemProps) {
  const router = useRouter();
  const setHandoffPrompt = useAnalyzerHandoffStore(
    (state) => state.setHandoffPrompt,
  );

  const openInAnalyzer = () => {
    if (!item.content) {
      toast.error("No prompt content saved for this generation yet.");
      return;
    }
    setHandoffPrompt(item.content, "manual");
    router.push(routes.analyzer);
  };

  const onCopy = async () => {
    if (!item.content) {
      toast.error("No prompt content saved for this generation yet.");
      return;
    }
    try {
      await navigator.clipboard.writeText(item.content);
      toast.success("Prompt copied");
    } catch {
      toast.error("Could not copy prompt");
    }
  };

  return (
    <li className="group rounded-xl px-2 py-2.5 transition-colors hover:bg-[#f8fafc]">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-semibold text-[#0a1a2f] group-hover:text-[#0A66C2]">
              {item.title}
            </p>
            <span className="rounded-full border border-[#0a1a2f]/8 bg-white px-2 py-0.5 text-[10px] font-medium text-[#5a6b81]">
              {item.category}
            </span>
            <StatusPill status={item.status} />
          </div>
          <p className="mt-1 text-xs text-[#8a97a8]">
            {item.type} · {item.createdAt}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <ScoreBadge value={item.promptScore} label="Score" className="mr-1" />
          <Link
            href={routes.prompts}
            title="Open"
            aria-label={`Open ${item.title}`}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#0a1a2f]/8 bg-white px-2.5 text-[11px] font-semibold text-[#5a6b81] transition-colors hover:border-[#0A66C2]/20 hover:text-[#0A66C2]"
          >
            <Eye className="size-3.5" />
            Open
          </Link>
          <RowIconButton label="Copy prompt" onClick={() => void onCopy()}>
            <Copy className="size-4" />
          </RowIconButton>
          <RowIconButton label="Analyze prompt" onClick={openInAnalyzer}>
            <ScanSearch className="size-4" />
          </RowIconButton>
          <RowIconButton label="Continue editing" onClick={openInAnalyzer}>
            <PencilLine className="size-4" />
          </RowIconButton>
        </div>
      </div>
    </li>
  );
}
