"use client";

import { ScoreRing } from "@/features/prompt-analyzer/components/score-primitives";
import type { PromptAnalysisResult } from "@/features/prompt-analyzer/types";
import {
  buildAccessibleDiff,
  scoreDelta,
} from "@/features/prompt-versions/utils/text-diff";
import { cn } from "@/lib/cn";

export type BeforeAfterCompareProps = {
  before: PromptAnalysisResult;
  after: PromptAnalysisResult;
  originalText: string;
  improvedText: string;
  className?: string;
};

export function BeforeAfterCompare({
  before,
  after,
  originalText,
  improvedText,
  className,
}: BeforeAfterCompareProps) {
  const segments = buildAccessibleDiff(originalText, improvedText);
  const rctcfKeys = [
    "role",
    "context",
    "task",
    "constraints",
    "format",
  ] as const;

  return (
    <div className={cn("space-y-5", className)}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <ScoreTile
          label="Score"
          before={before.overallScore}
          after={after.overallScore}
        />
        <ScoreTile
          label="Gemini"
          before={before.gemini.score}
          after={after.gemini.score}
        />
        <ScoreTile
          label="Groq"
          before={before.groq.score}
          after={after.groq.score}
        />
        <ScoreTile
          label="Consensus"
          before={before.consensus?.consensusScore ?? null}
          after={after.consensus?.consensusScore ?? null}
        />
        <ScoreTile
          label="Recruiter"
          before={before.recruiter.score}
          after={after.recruiter.score}
        />
      </div>

      <section className="border-border rounded-xl border p-4">
        <h3 className="text-sm font-semibold">RCTCF differences</h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {rctcfKeys.map((key) => {
            const beforeItem = before.rctcf.find((item) => item.key === key);
            const afterItem = after.rctcf.find((item) => item.key === key);
            const delta = scoreDelta(beforeItem?.score, afterItem?.score);
            return (
              <div
                key={key}
                className="border-border/70 bg-muted/20 rounded-lg border p-3"
              >
                <p className="text-xs font-medium tracking-wide uppercase">
                  {beforeItem?.label ?? key}
                </p>
                <p className="mt-1 text-sm">
                  {beforeItem?.score ?? "—"} → {afterItem?.score ?? "—"}
                </p>
                <p className="text-muted-foreground text-xs">
                  {typeof delta === "number"
                    ? `${delta >= 0 ? "+" : ""}${delta}`
                    : "n/a"}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <PromptBlock title="Original Prompt" text={originalText} />
        <PromptBlock title="Improved Prompt" text={improvedText} />
      </div>

      <section className="border-border rounded-xl border p-4">
        <h3 className="text-sm font-semibold">Accessible text diff</h3>
        <p className="text-muted-foreground mt-1 text-xs">
          Labels mark Added, Removed, Modified, and Unchanged segments.
        </p>
        <div className="mt-3 space-y-2 text-sm leading-relaxed">
          {segments.map((segment) => (
            <p
              key={segment.id}
              className={cn(
                "rounded-md px-2 py-1",
                segment.kind === "added" && "bg-emerald-500/10",
                segment.kind === "removed" && "bg-rose-500/10",
                segment.kind === "modified" && "bg-amber-500/10",
                segment.kind === "equal" && "bg-muted/30",
              )}
            >
              <span className="mr-2 text-[11px] font-semibold tracking-wide uppercase">
                [{segment.label}]
              </span>
              <span
                className={cn(
                  segment.kind === "removed" && "line-through opacity-80",
                )}
              >
                {segment.text}
              </span>
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}

function ScoreTile({
  label,
  before,
  after,
}: {
  label: string;
  before: number | null;
  after: number | null;
}) {
  const delta = scoreDelta(before, after);
  return (
    <div className="border-border rounded-xl border p-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-muted-foreground text-xs">{label}</p>
          <p className="mt-1 text-sm font-medium">
            {before ?? "—"} → {after ?? "—"}
          </p>
          <p className="text-muted-foreground text-xs">
            {typeof delta === "number"
              ? `${delta >= 0 ? "+" : ""}${delta}`
              : "Waiting for both scores"}
          </p>
        </div>
        {typeof after === "number" ? (
          <ScoreRing score={after} label={label} />
        ) : null}
      </div>
    </div>
  );
}

function PromptBlock({ title, text }: { title: string; text: string }) {
  return (
    <article className="border-border rounded-xl border p-4">
      <h3 className="text-sm font-semibold">{title}</h3>
      <pre className="text-muted-foreground mt-3 font-sans text-sm leading-relaxed whitespace-pre-wrap">
        {text}
      </pre>
    </article>
  );
}
