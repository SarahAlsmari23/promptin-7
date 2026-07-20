"use client";

import { useState } from "react";
import {
  Copy,
  GitCompareArrows,
  Heart,
  MoreHorizontal,
  RotateCcw,
  ScanSearch,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ConfirmDeleteDialog } from "@/features/prompt-versions/components/confirm-delete-dialog";
import type { PromptVersion } from "@/features/prompt-versions/types";
import { cn } from "@/lib/cn";

export type VersionHistoryPanelProps = {
  versions: PromptVersion[];
  loading?: boolean;
  selectedId?: string | null;
  onOpen: (version: PromptVersion) => void;
  onCompare: (version: PromptVersion) => void;
  onRestore: (version: PromptVersion) => Promise<void> | void;
  onRename: (version: PromptVersion) => Promise<void> | void;
  onDuplicate: (version: PromptVersion) => Promise<void> | void;
  onCopy: (version: PromptVersion) => Promise<void> | void;
  onReanalyze: (version: PromptVersion) => void;
  onFavorite: (version: PromptVersion) => Promise<void> | void;
  onDelete: (version: PromptVersion) => Promise<void> | void;
  className?: string;
};

export function VersionHistoryPanel({
  versions,
  loading,
  selectedId,
  onOpen,
  onCompare,
  onRestore,
  onRename,
  onDuplicate,
  onCopy,
  onReanalyze,
  onFavorite,
  onDelete,
  className,
}: VersionHistoryPanelProps) {
  const [pendingDelete, setPendingDelete] = useState<PromptVersion | null>(
    null,
  );
  const [busy, setBusy] = useState(false);

  return (
    <section
      className={cn(
        "border-border bg-card/30 space-y-3 rounded-xl border p-4",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">Version History</h3>
          <p className="text-muted-foreground text-xs">
            Restore creates a new version — history is never overwritten.
          </p>
        </div>
        <span className="text-muted-foreground text-xs">
          {versions.length} version{versions.length === 1 ? "" : "s"}
        </span>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="bg-muted/40 h-16 animate-pulse rounded-lg"
            />
          ))}
        </div>
      ) : versions.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No saved versions yet. Analyze and save to start history.
        </p>
      ) : (
        <ul className="space-y-2">
          {versions.map((version) => {
            const score =
              version.consensus_score ??
              version.prompt_score ??
              version.gemini_score ??
              version.groq_score;
            return (
              <li
                key={version.id}
                className={cn(
                  "border-border rounded-lg border p-3",
                  selectedId === version.id && "border-primary/50 bg-primary/5",
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      v{version.version_number} · {version.title}
                      {version.is_favorite ? (
                        <Star className="ml-1 inline size-3.5 fill-current text-amber-500" />
                      ) : null}
                    </p>
                    <p className="text-muted-foreground mt-1 text-xs">
                      {new Date(version.created_at).toLocaleString()} ·{" "}
                      {version.source.replace("_", " ")}
                      {typeof score === "number" ? ` · Score ${score}` : ""}
                    </p>
                    {version.change_summary[0] ? (
                      <p className="text-muted-foreground mt-1 line-clamp-2 text-xs">
                        {version.change_summary[0]}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    <IconAction label="Open" onClick={() => onOpen(version)}>
                      <MoreHorizontal className="size-3.5" />
                    </IconAction>
                    <IconAction
                      label="Compare"
                      onClick={() => onCompare(version)}
                    >
                      <GitCompareArrows className="size-3.5" />
                    </IconAction>
                    <IconAction
                      label="Restore"
                      onClick={() => void onRestore(version)}
                    >
                      <RotateCcw className="size-3.5" />
                    </IconAction>
                    <IconAction
                      label="Copy"
                      onClick={() => void onCopy(version)}
                    >
                      <Copy className="size-3.5" />
                    </IconAction>
                    <IconAction
                      label="Re-analyze"
                      onClick={() => onReanalyze(version)}
                    >
                      <ScanSearch className="size-3.5" />
                    </IconAction>
                    <IconAction
                      label="Favorite"
                      onClick={() => void onFavorite(version)}
                    >
                      <Heart
                        className={cn(
                          "size-3.5",
                          version.is_favorite && "fill-current text-rose-500",
                        )}
                      />
                    </IconAction>
                    <IconAction
                      label="Rename"
                      onClick={() => void onRename(version)}
                    >
                      <span className="text-[10px] font-semibold">Aa</span>
                    </IconAction>
                    <IconAction
                      label="Duplicate"
                      onClick={() => void onDuplicate(version)}
                    >
                      <Copy className="size-3.5 opacity-70" />
                    </IconAction>
                    <IconAction
                      label="Delete"
                      onClick={() => setPendingDelete(version)}
                    >
                      <Trash2 className="size-3.5" />
                    </IconAction>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDeleteDialog
        open={Boolean(pendingDelete)}
        title="Delete this version?"
        description="This removes the selected version from your version history. Other versions stay intact."
        busy={busy}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return;
          setBusy(true);
          void Promise.resolve(onDelete(pendingDelete))
            .then(() => {
              toast.success("Version deleted");
              setPendingDelete(null);
            })
            .catch((error) => {
              toast.error(
                error instanceof Error
                  ? error.message
                  : "Could not delete version.",
              );
            })
            .finally(() => setBusy(false));
        }}
      />
    </section>
  );
}

function IconAction({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      className="size-8"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
