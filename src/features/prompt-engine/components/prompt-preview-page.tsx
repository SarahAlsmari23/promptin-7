"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Pencil,
  ScanSearch,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useAnalyzerHandoffStore } from "@/features/prompt-analyzer";
import { buildPrompt } from "@/features/prompt-engine";
import { estimateTokens } from "@/features/prompt-engine/utils/tokens";
import type { BuiltPrompt } from "@/features/prompt-engine/types";
import { usePromptStudioStore } from "@/features/prompt-studio/lib/store";
import { getTemplateById } from "@/features/prompt-studio/config/templates";
import { useSavedPromptsEvents } from "@/features/prompt-versions/lib/saved-prompts-events";
import { saveVersionToSupabase } from "@/features/prompt-versions/storage/saved-prompts-supabase";
import { cn } from "@/lib/cn";

function MetricCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-[#0a1a2f]/8 bg-white px-3.5 py-3">
      <p className="text-[11px] font-medium text-[#8a97a8]">{label}</p>
      <p className="mt-1 text-lg font-semibold tracking-tight text-[#0a1a2f]">
        {value}
      </p>
      {hint ? (
        <p className="mt-0.5 text-[11px] text-[#8a97a8]">{hint}</p>
      ) : null}
    </div>
  );
}

function QualityChecks({ prompt }: { prompt: BuiltPrompt }) {
  return (
    <div className="space-y-2">
      {prompt.qualityChecks.map((check) => (
        <div
          key={check.id}
          className="flex items-start gap-3 rounded-xl border border-[#0a1a2f]/8 bg-[#f8fafc] px-3 py-2.5"
        >
          <span
            className={cn(
              "mt-0.5 size-2 shrink-0 rounded-full",
              check.status === "pass" && "bg-emerald-500",
              check.status === "warn" && "bg-amber-500",
              check.status === "fail" && "bg-rose-500",
            )}
          />
          <div>
            <p className="text-sm font-semibold text-[#0a1a2f]">
              {check.label}
            </p>
            <p className="text-xs text-[#5a6b81]">{check.message}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function PromptPreviewPage() {
  const router = useRouter();
  const { templateId, answers, setStep, jumpToSection } =
    usePromptStudioStore();
  const setHandoffPrompt = useAnalyzerHandoffStore(
    (state) => state.setHandoffPrompt,
  );
  const notifySavedPrompts = useSavedPromptsEvents(
    (state) => state.notifySaved,
  );
  const [copied, setCopied] = useState(false);

  const template = templateId ? getTemplateById(templateId) : undefined;

  const prompt = useMemo(() => {
    if (!template) return null;
    return buildPrompt({ template, answers });
  }, [template, answers]);

  if (!template || !prompt) {
    return (
      <div className="mx-auto max-w-2xl rounded-[1.25rem] border border-[#0a1a2f]/8 bg-white p-8 text-center">
        <h1 className="text-xl font-semibold text-[#0a1a2f]">
          No draft to preview
        </h1>
        <p className="mt-2 text-sm text-[#5a6b81]">
          Complete a Prompt Studio interview first, then generate a structured
          prompt.
        </p>
        <Link
          href={routes.studio}
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#0A66C2]"
        >
          <ArrowLeft className="size-4" />
          Open Prompt Studio
        </Link>
      </div>
    );
  }

  /** Stats for the compiled (user-facing) prompt — kept separate from
   * `prompt.metrics`, which stays tied to the internal structured text so
   * quality checks / validation are unaffected by display formatting. */
  const displayMetrics = estimateTokens(prompt.compiledText);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt.compiledText);
      setCopied(true);
      toast.success("Prompt copied");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Could not copy prompt");
    }
  };

  const onDownload = () => {
    const blob = new Blob([prompt.compiledText], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `promptin-${template.id}-prompt.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded as TXT");
  };

  const onEdit = () => {
    setStep("review");
    toast.message("Back to review", {
      description: "Edit any section, then return to preview.",
    });
    window.location.href = routes.studio;
  };

  const onAnalyze = () => {
    if (!prompt) return;
    setHandoffPrompt(prompt.compiledText, "preview");
    toast.success("Opening Prompt Analyzer");
    router.push(routes.analyzer);
  };

  const onSaveVersion = async () => {
    if (!prompt || !template) return;
    try {
      await saveVersionToSupabase({
        title: template.title,
        category: template.categoryId ?? "Studio",
        content: prompt.compiledText,
      });
      toast.success("Saved to Version History", {
        description: "Available in My Prompts.",
      });
      notifySavedPrompts();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save version.",
      );
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl pb-28">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            setStep("review");
            window.location.href = routes.studio;
          }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5a6b81] transition-colors hover:text-[#0A66C2]"
        >
          <ArrowLeft className="size-4" />
          Back to review
        </button>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] text-amber-700 uppercase">
          <Sparkles className="size-3" />
          Ready for AI · Next phase
        </span>
      </div>

      <div className="mb-6">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-[#0A66C2] uppercase">
          Prompt Engine
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#0a1a2f] sm:text-3xl">
          Prompt preview
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#5a6b81]">
          Structured prompt for{" "}
          <span className="font-semibold text-[#0a1a2f]">{template.title}</span>
          . No model has been called — this is preparation only.
        </p>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Characters"
          value={String(displayMetrics.characters)}
        />
        <MetricCard
          label="Estimated tokens"
          value={String(displayMetrics.tokens)}
          hint="Mock · ~4 chars/token"
        />
        <MetricCard
          label="Estimated cost"
          value={`$${displayMetrics.estimatedCostUsd.toFixed(4)}`}
          hint="Placeholder pricing"
        />
        <MetricCard
          label="Est. generation"
          value={`~${displayMetrics.estimatedSeconds}s`}
          hint={`${displayMetrics.readingMinutes} min read`}
        />
      </div>

      {!prompt.validation.ok || prompt.validation.issues.length > 0 ? (
        <div className="mb-5 rounded-[1.15rem] border border-[#0a1a2f]/8 bg-white p-4">
          <h2 className="text-sm font-semibold text-[#0a1a2f]">Validation</h2>
          <ul className="mt-3 space-y-2">
            {prompt.validation.issues.map((issue) => (
              <li
                key={`${issue.code}-${issue.fieldId ?? issue.message}`}
                className={cn(
                  "rounded-xl px-3 py-2 text-xs",
                  issue.severity === "error"
                    ? "bg-rose-50 text-rose-700"
                    : "bg-amber-50 text-amber-800",
                )}
              >
                {issue.message}
                {issue.fieldId ? (
                  <button
                    type="button"
                    className="ml-2 font-semibold underline"
                    onClick={() => {
                      const section = template.sections.find((item) =>
                        item.questions.some((q) => q.id === issue.fieldId),
                      );
                      if (section) {
                        jumpToSection(section.id);
                        window.location.href = routes.studio;
                      }
                    }}
                  >
                    Edit
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="overflow-hidden rounded-[1.25rem] border border-[#0a1a2f]/8 bg-[#0b1220] shadow-[0_24px_60px_-40px_rgba(10,26,47,0.65)]">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <p className="text-xs font-semibold tracking-[0.12em] text-white/70 uppercase">
              Final prompt
            </p>
            <p className="text-[11px] text-white/45">
              {displayMetrics.words} words
            </p>
          </div>
          <pre className="max-h-[34rem] overflow-auto p-5 font-mono text-[12.5px] leading-6 whitespace-pre-wrap text-[#e8eef7]">
            {prompt.compiledText}
          </pre>
        </div>

        <div className="space-y-4">
          <div className="rounded-[1.25rem] border border-[#0a1a2f]/8 bg-white p-4">
            <h2 className="text-sm font-semibold text-[#0a1a2f]">
              Quality checks
            </h2>
            <p className="mt-1 text-xs text-[#8a97a8]">
              Placeholder heuristics until live scoring arrives.
            </p>
            <div className="mt-3">
              <QualityChecks prompt={prompt} />
            </div>
          </div>

          <div className="rounded-[1.25rem] border border-[#0A66C2]/15 bg-gradient-to-br from-[#f7fbff] to-white p-4">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[#0A66C2] uppercase">
              Next
            </p>
            <p className="mt-2 text-sm text-[#5a6b81]">
              Send this prompt to the Prompt Analyzer for RCTCF scoring and
              Gemini + Groq consensus.
            </p>
            <Button
              type="button"
              className="mt-3 w-full rounded-xl bg-gradient-to-b from-[#1f7fd6] to-[#0A66C2] text-white"
              onClick={onAnalyze}
            >
              <ScanSearch className="size-4" />
              Analyze Prompt
            </Button>
            <Button
              type="button"
              variant="outline"
              className="mt-2 w-full rounded-xl"
              onClick={() => void onSaveVersion()}
            >
              Save to version history
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="mt-1 w-full rounded-xl"
              onClick={() => router.push(routes.prompts)}
            >
              Open My Prompts
            </Button>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#0a1a2f]/8 bg-white/90 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#8a97a8]">
            Prompt Engine · no AI call performed
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              onClick={onEdit}
            >
              <Pencil className="size-4" />
              Edit
            </Button>
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              onClick={() => void onSaveVersion()}
            >
              Save version
            </Button>
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              onClick={onDownload}
            >
              <Download className="size-4" />
              Download TXT
            </Button>
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              onClick={onCopy}
            >
              {copied ? (
                <Check className="size-4" />
              ) : (
                <Copy className="size-4" />
              )}
              {copied ? "Copied" : "Copy prompt"}
            </Button>
            <Button
              type="button"
              className="rounded-xl bg-gradient-to-b from-[#1f7fd6] to-[#0A66C2] text-white"
              onClick={onAnalyze}
            >
              <ScanSearch className="size-4" />
              Analyze Prompt
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
