"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  Download,
  GitCompareArrows,
  Loader2,
  ScanSearch,
  Sparkles,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { ZodError } from "zod";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  requestImprovedPrompt,
  retryProviderAnalysis,
  runPromptAnalysis,
} from "@/features/prompt-analyzer/engine/analyze";
import { useAnalyzerHandoffStore } from "@/features/prompt-analyzer/lib/handoff-store";
import { versionInputFromAnalysis } from "@/features/prompt-analyzer/lib/version-helpers";
import { OpenInModelButton } from "@/features/prompt-analyzer/components/open-in-model-button";
import {
  ProgressMeter,
  ScoreRing,
  StatusPill,
} from "@/features/prompt-analyzer/components/score-primitives";
import type {
  ImprovementSuggestion,
  ModelEvaluation,
  PromptAnalysisResult,
  SuggestionPriority,
} from "@/features/prompt-analyzer/types";
import type { DualAnalyzeResponse } from "@/features/ai/types/analysis";
import {
  BeforeAfterCompare,
  OptimizeControls,
  VersionHistoryPanel,
  loadOptimizePrefs,
  saveOptimizePrefs,
  sanitizeFilename,
  usePromptVersions,
  type OptimizePrefs,
  type PromptVersion,
} from "@/features/prompt-versions";
import { getPromptVersionsRepository } from "@/features/prompt-versions/storage/repository";
import { cn } from "@/lib/cn";

type PromptSource = "manual" | "studio" | "preview" | "library";

type AnalyzerTab =
  "overview" | "models" | "consensus" | "recruiter" | "improve" | "compare";

const TABS: Array<{ id: AnalyzerTab; label: string }> = [
  { id: "overview", label: "RCTCF" },
  { id: "models", label: "Models" },
  { id: "consensus", label: "Consensus" },
  { id: "recruiter", label: "Recruiter" },
  { id: "improve", label: "Improve" },
  { id: "compare", label: "Compare" },
];

const PRIORITY_ORDER: SuggestionPriority[] = [
  "critical",
  "recommended",
  "optional",
];

const PRIORITY_LABEL: Record<SuggestionPriority, string> = {
  critical: "Critical",
  recommended: "Recommended",
  optional: "Optional",
};

export function PromptAnalyzerPage() {
  const handoffPrompt = useAnalyzerHandoffStore((state) => state.prompt);
  const handoffSource = useAnalyzerHandoffStore((state) => state.source);
  const setHandoffPrompt = useAnalyzerHandoffStore(
    (state) => state.setHandoffPrompt,
  );
  const [prompt, setPrompt] = useState("");
  const [source, setSource] = useState<PromptSource>("manual");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PromptAnalysisResult | null>(null);
  const [tab, setTab] = useState<AnalyzerTab>("overview");
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState<"original" | "improved" | null>(null);
  const [usingImproved, setUsingImproved] = useState(false);
  const [retryingProvider, setRetryingProvider] = useState<
    "groq" | "gemini" | null
  >(null);
  const [optimizing, setOptimizing] = useState(false);
  const [optimizePrefs, setOptimizePrefs] = useState<OptimizePrefs>(() =>
    loadOptimizePrefs(),
  );
  const [selectedSuggestionIds, setSelectedSuggestionIds] = useState<
    Set<string>
  >(new Set());
  const [editedImproved, setEditedImproved] = useState("");
  const [improvedDirty, setImprovedDirty] = useState(false);
  const [activePromptId, setActivePromptId] = useState<string | null>(null);
  const [activeVersionId, setActiveVersionId] = useState<string | null>(null);
  const [beforeResult, setBeforeResult] = useState<PromptAnalysisResult | null>(
    null,
  );
  const [afterResult, setAfterResult] = useState<PromptAnalysisResult | null>(
    null,
  );
  const [baselinePrompt, setBaselinePrompt] = useState("");
  const [optimizeMeta, setOptimizeMeta] = useState<{
    appliedImprovements: string[];
    changeSummary: string[];
    reviewUnavailable: boolean;
  } | null>(null);

  const {
    versions,
    loading: versionsLoading,
    refresh: refreshVersions,
    createVersion,
    updateVersion,
    deleteVersion,
    restoreVersion,
    toggleFavorite,
  } = usePromptVersions(activePromptId);

  useEffect(() => {
    const applyHandoff = () => {
      const state = useAnalyzerHandoffStore.getState();
      if (!state.prompt) return;
      setPrompt(state.prompt);
      setSource(state.source ?? "preview");
    };

    if (useAnalyzerHandoffStore.persist.hasHydrated()) {
      applyHandoff();
    }

    return useAnalyzerHandoffStore.persist.onFinishHydration(applyHandoff);
  }, []);

  useEffect(() => {
    saveOptimizePrefs(optimizePrefs);
  }, [optimizePrefs]);

  useEffect(() => {
    if (!improvedDirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [improvedDirty]);

  const charCount = prompt.trim().length;

  const onAnalyze = async () => {
    setError(null);
    setLoading(true);
    setResult(null);
    setAfterResult(null);
    setOptimizeMeta(null);
    setAppliedIds(new Set());
    setUsingImproved(false);
    setImprovedDirty(false);
    setTab("overview");

    try {
      const analysis = await runPromptAnalysis({
        prompt,
        source,
      });
      setResult(analysis);
      setBeforeResult(analysis);
      setBaselinePrompt(prompt.trim());
      if (analysis.improved) {
        setEditedImproved(analysis.improved.improved);
      }
      setHandoffPrompt(prompt.trim(), source);
      const groqReady =
        analysis.groq.status === "ready" ||
        analysis.groq.status === "simulated";
      const geminiReady =
        analysis.gemini.status === "ready" ||
        analysis.gemini.status === "simulated";
      toast.success("Analysis complete", {
        description:
          groqReady && geminiReady
            ? "Gemini + Groq scored this prompt."
            : "Partial results returned — retry the failed provider if needed.",
      });
    } catch (err) {
      const message =
        err instanceof ZodError
          ? (err.issues[0]?.message ?? "Invalid prompt.")
          : err instanceof Error
            ? err.message
            : "Could not analyze this prompt.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const onRetryProvider = async (provider: "groq" | "gemini") => {
    if (!result?.rawDual) return;
    setRetryingProvider(provider);
    setError(null);
    try {
      const analysis = await retryProviderAnalysis({
        prompt,
        retryProvider: provider,
        prior: result.rawDual as DualAnalyzeResponse,
      });
      setResult(analysis);
      toast.success(provider === "groq" ? "Groq retried" : "Gemini retried");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Retry failed.";
      toast.error(message);
    } finally {
      setRetryingProvider(null);
    }
  };

  const onLoadHandoff = () => {
    if (!handoffPrompt) {
      toast.message("No studio prompt saved", {
        description: "Generate a prompt in Prompt Studio first.",
      });
      return;
    }
    setPrompt(handoffPrompt);
    setSource(handoffSource ?? "preview");
    toast.success("Loaded prompt from Studio / Preview");
  };

  const onApplySuggestion = (id: string) => {
    setAppliedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    setSelectedSuggestionIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    setOptimizePrefs((prefs) => ({ ...prefs, suggestionMode: "selected" }));
    toast.success("Suggestion selected for optimization");
  };

  const onCopy = async (text: string, which: "original" | "improved") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      toast.success("Copied");
      window.setTimeout(() => setCopied(null), 1400);
    } catch {
      toast.error("Could not copy");
    }
  };

  const onDownload = (text: string, name: string) => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = name;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded as TXT");
  };

  const onUseImproved = () => {
    const text = editedImproved || result?.improved?.improved;
    if (!text) return;
    setPrompt(text);
    setUsingImproved(true);
    setHandoffPrompt(text, "manual");
    toast.success("Using improved version", {
      description: "Prompt field updated. Re-run analysis anytime.",
    });
  };

  const resolveSelectedSuggestions = () => {
    if (!result) return [] as string[];
    if (optimizePrefs.suggestionMode === "critical") {
      return result.suggestions
        .filter((item) => item.priority === "critical")
        .map((item) => item.explanation);
    }
    if (optimizePrefs.suggestionMode === "selected") {
      return result.suggestions
        .filter((item) => selectedSuggestionIds.has(item.id))
        .map((item) => item.explanation);
    }
    return result.suggestions.map((item) => item.explanation);
  };

  const onOptimize = async () => {
    if (!result) return;
    setOptimizing(true);
    try {
      const selected = resolveSelectedSuggestions();
      const improved = await requestImprovedPrompt({
        original_prompt: prompt.trim(),
        selectedSuggestions: selected,
        suggestionMode: optimizePrefs.suggestionMode,
        language: optimizePrefs.language,
        tone: optimizePrefs.tone,
        desiredLength: optimizePrefs.desiredLength,
        includeEmojis: optimizePrefs.includeEmojis,
        includePlaceholders: optimizePrefs.includePlaceholders,
        geminiAnalysis: {
          overallScore: result.gemini.score,
          summary: result.gemini.suggestions[0],
          suggestions: result.gemini.suggestions,
          strengths: result.gemini.strengths,
          weaknesses: result.gemini.weaknesses,
        },
        groqAnalysis: {
          overallScore: result.groq.score,
          summary: result.groq.suggestions[0],
          suggestions: result.groq.suggestions,
          strengths: result.groq.strengths,
          weaknesses: result.groq.weaknesses,
        },
        consensus: result.consensus
          ? {
              consensusScore: result.consensus.consensusScore,
              agreementLevel: result.consensus.agreementLevel,
              finalRecommendation: result.consensus.finalRecommendation,
              sharedWeaknesses: result.consensus.sharedWeaknesses,
            }
          : undefined,
      });

      setEditedImproved(improved.improved);
      setImprovedDirty(true);
      setOptimizeMeta({
        appliedImprovements: improved.appliedImprovements,
        changeSummary: improved.changeSummary,
        reviewUnavailable: improved.reviewUnavailable,
      });
      setResult((prev) =>
        prev
          ? {
              ...prev,
              improved: {
                original: improved.original,
                improved: improved.improved,
                scoreBefore: improved.scoreBefore,
                scoreAfter: improved.scoreAfterEstimate,
                highlightedNotes: improved.appliedImprovements,
                comparison: {
                  original: improved.original,
                  improved: improved.improved,
                  scoreBefore: improved.scoreBefore,
                  scoreAfter: improved.scoreAfterEstimate,
                  rctcfBefore: prev.rctcfTotal,
                  rctcfAfter: Math.min(98, prev.rctcfTotal + 4),
                  recruiterBefore: prev.recruiter.score,
                  recruiterAfter: Math.min(98, prev.recruiter.score + 3),
                  lines: improved.changeSummary.map((text, index) => ({
                    id: `opt-${index}`,
                    kind: "modified" as const,
                    text,
                  })),
                },
              },
            }
          : prev,
      );
      setTab("improve");
      if (improved.reviewUnavailable) {
        toast.message("Optimized with partial review", {
          description: "Improved prompt kept — reviewer unavailable.",
        });
      } else {
        toast.success("Prompt optimized", {
          description: `Expected lift +${improved.expectedScoreImprovement}`,
        });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Optimization failed.");
    } finally {
      setOptimizing(false);
    }
  };

  const onReanalyzeImproved = async () => {
    const text = editedImproved.trim();
    if (text.length < 40) {
      toast.error("Improved prompt is too short to analyze.");
      return;
    }
    setLoading(true);
    try {
      const analysis = await runPromptAnalysis({
        prompt: text,
        source: "manual",
      });
      setAfterResult(analysis);
      setTab("compare");
      toast.success("Improved version analyzed");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not re-analyze.");
    } finally {
      setLoading(false);
    }
  };

  const onSaveOriginalVersion = async () => {
    if (!result) return;
    try {
      const created = await createVersion(
        versionInputFromAnalysis({
          promptId: activePromptId ?? undefined,
          content: prompt.trim(),
          source: "original",
          result,
          title: "Original analysis",
          changeSummary: ["Saved original analyzed prompt"],
        }),
      );
      setActivePromptId(created.prompt_id);
      setActiveVersionId(created.id);
      await refreshVersions();
      toast.success(`Saved version ${created.version_number}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed.");
    }
  };

  const onSaveOptimizedVersion = async () => {
    if (!result || !editedImproved.trim()) return;
    try {
      const created = await createVersion(
        versionInputFromAnalysis({
          promptId: activePromptId ?? undefined,
          parentVersionId: activeVersionId,
          content: editedImproved.trim(),
          source: improvedDirty ? "manual_edit" : "ai_optimized",
          result: afterResult ?? result,
          title: improvedDirty ? "Manual edit" : "AI optimized",
          changeSummary:
            optimizeMeta?.changeSummary ??
            result.improved?.highlightedNotes ??
            [],
          appliedSuggestions:
            optimizeMeta?.appliedImprovements ?? resolveSelectedSuggestions(),
        }),
      );
      setActivePromptId(created.prompt_id);
      setActiveVersionId(created.id);
      setImprovedDirty(false);
      await refreshVersions();
      toast.success(`Saved version ${created.version_number}`, {
        description: "Re-analyze anytime from Version History.",
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed.");
    }
  };

  const openVersion = (version: PromptVersion) => {
    setPrompt(version.content);
    setActivePromptId(version.prompt_id);
    setActiveVersionId(version.id);
    setHandoffPrompt(version.content, "manual");
    toast.message(`Opened v${version.version_number}`);
  };

  const groupedSuggestions = useMemo(() => {
    if (!result) return null;
    return PRIORITY_ORDER.map((priority) => ({
      priority,
      items: result.suggestions.filter((item) => item.priority === priority),
    })).filter((group) => group.items.length > 0);
  }, [result]);

  return (
    <div className="mx-auto w-full max-w-6xl pb-36">
      <header className="mb-6">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-[#0A66C2] uppercase">
          Prompt Analyzer
        </p>
        <div className="mt-1.5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#0a1a2f] sm:text-3xl">
              Score · compare · improve
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0A66C2]/15 bg-[#0A66C2]/[0.06] px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] text-[#0A66C2] uppercase">
            <Sparkles className="size-3" />
            Live Gemini + Groq
          </span>
        </div>
      </header>

      <section className="mb-6 rounded-[1.25rem] border border-[#0a1a2f]/8 bg-white p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <Label
              htmlFor="analyzer-prompt"
              className="text-sm font-semibold text-[#0a1a2f]"
            >
              Prompt preview
            </Label>
            <p className="mt-0.5 text-xs text-[#8a97a8]">
              Paste manually or load the prompt from Prompt Studio / Preview.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            className="rounded-xl"
            onClick={onLoadHandoff}
          >
            Load from Studio
          </Button>
        </div>

        <textarea
          id="analyzer-prompt"
          value={prompt}
          onChange={(event) => {
            setPrompt(event.target.value);
            setSource("manual");
            setUsingImproved(false);
          }}
          rows={12}
          placeholder="Paste a LinkedIn-focused prompt here…"
          className="w-full resize-y rounded-2xl border border-[#0a1a2f]/10 bg-[#f8fafc] px-4 py-3 font-mono text-[12.5px] leading-6 text-[#0a1a2f] transition outline-none focus:border-[#0A66C2]/40 focus:bg-white focus:ring-2 focus:ring-[#0A66C2]/15"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-[#8a97a8]">
            {charCount} characters
            {source && source !== "manual" ? (
              <span className="ml-2 rounded-full bg-[#0A66C2]/8 px-2 py-0.5 text-[10px] font-semibold text-[#0A66C2] uppercase">
                from {source}
              </span>
            ) : null}
            {usingImproved ? (
              <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 uppercase">
                improved version
              </span>
            ) : null}
          </p>
          <Button
            type="button"
            className="rounded-xl bg-gradient-to-b from-[#1f7fd6] to-[#0A66C2] text-white"
            disabled={loading || charCount < 40}
            onClick={onAnalyze}
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ScanSearch className="size-4" />
            )}
            {loading ? "Analyzing…" : "Analyze Prompt"}
          </Button>
        </div>

        {error ? (
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
            {error}
          </p>
        ) : null}
      </section>

      {loading ? <AnalyzerSkeleton /> : null}

      {result && !loading ? (
        <>
          <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              title="Overall Prompt Score"
              value={result.overallScore}
              hint={`Hash ${result.promptHash}`}
            />
            <SummaryCard
              title="RCTCF Total"
              value={result.rctcfTotal}
              hint="Role · Context · Task · Constraints · Format"
            />
            <SummaryCard
              title="Consensus"
              value={result.consensus?.consensusScore ?? null}
              hint={
                result.consensus
                  ? `Agreement: ${result.consensus.agreementLevel}`
                  : "Needs both providers"
              }
            />
            <SummaryCard
              title="Recruiter Score"
              value={result.recruiter.score || null}
              hint="Hiring-manager lens"
            />
          </div>

          {(result.providerErrors?.groq || result.providerErrors?.gemini) && (
            <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <p className="font-semibold">Provider status</p>
              {result.providerErrors.groq ? (
                <p className="mt-1">Groq: {result.providerErrors.groq}</p>
              ) : null}
              {result.providerErrors.gemini ? (
                <p className="mt-1">Gemini: {result.providerErrors.gemini}</p>
              ) : null}
              <p className="mt-1 text-xs text-amber-800">
                Successful provider results are kept. Consensus waits until both
                succeed.
              </p>
            </div>
          )}

          <nav className="mb-5 flex gap-1 overflow-x-auto rounded-2xl border border-[#0a1a2f]/8 bg-white p-1">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "shrink-0 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                  tab === item.id
                    ? "bg-[#0A66C2] text-white shadow-sm"
                    : "text-[#5a6b81] hover:bg-[#f4f7fb] hover:text-[#0a1a2f]",
                )}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {tab === "overview" ? (
            <div className="space-y-5">
              <section className="rounded-[1.25rem] border border-[#0a1a2f]/8 bg-white p-4 sm:p-5">
                <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold text-[#0a1a2f]">
                      RCTCF analysis
                    </h2>
                    <p className="mt-1 text-sm text-[#5a6b81]">
                      Five-part framework scored out of 20 each.
                    </p>
                  </div>
                  <ScoreRing score={result.rctcfTotal} label="RCTCF" />
                </div>
                <div className="grid gap-3 lg:grid-cols-2">
                  {result.rctcf.map((item) => (
                    <ExpandableCard
                      key={item.key}
                      title={item.label}
                      score={`${item.score}/${item.max}`}
                      status={item.status}
                    >
                      <p className="text-sm text-[#5a6b81]">
                        {item.explanation}
                      </p>
                      {item.missing.length > 0 ? (
                        <div className="mt-3">
                          <p className="text-[11px] font-semibold tracking-wide text-[#8a97a8] uppercase">
                            Missing
                          </p>
                          <ul className="mt-1 space-y-1">
                            {item.missing.map((line) => (
                              <li key={line} className="text-sm text-[#0a1a2f]">
                                · {line}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                      <p className="mt-3 rounded-xl bg-[#f4f7fb] px-3 py-2 text-sm text-[#0a1a2f]">
                        <span className="font-semibold">Suggestion: </span>
                        {item.suggestion}
                      </p>
                    </ExpandableCard>
                  ))}
                </div>
              </section>

              <section className="rounded-[1.25rem] border border-[#0a1a2f]/8 bg-white p-4 sm:p-5">
                <h2 className="text-lg font-semibold text-[#0a1a2f]">
                  Prompt score breakdown
                </h2>
                <p className="mt-1 text-sm text-[#5a6b81]">
                  Clarity through recruiter impact.
                </p>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {result.metrics.map((metric) => (
                    <div
                      key={metric.id}
                      className="rounded-2xl border border-[#0a1a2f]/8 bg-[#f8fafc] p-4"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#0a1a2f]">
                          {metric.label}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#0A66C2]">
                            {metric.score}
                          </span>
                          <StatusPill status={metric.status} />
                        </div>
                      </div>
                      <ProgressMeter score={metric.score} />
                      <p className="mt-2 text-xs text-[#5a6b81]">
                        {metric.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          ) : null}

          {tab === "models" ? (
            <div className="grid gap-5 lg:grid-cols-2">
              <ModelCard
                evaluation={result.groq}
                accent="groq"
                retrying={retryingProvider === "groq"}
                onRetry={
                  result.groq.status === "unavailable" ||
                  result.groq.status === "error"
                    ? () => onRetryProvider("groq")
                    : undefined
                }
                prompt={baselinePrompt}
              />
              <ModelCard
                evaluation={result.gemini}
                accent="gemini"
                retrying={retryingProvider === "gemini"}
                onRetry={
                  result.gemini.status === "unavailable" ||
                  result.gemini.status === "error"
                    ? () => onRetryProvider("gemini")
                    : undefined
                }
                prompt={baselinePrompt}
              />
            </div>
          ) : null}

          {tab === "consensus" ? (
            <section className="rounded-[1.25rem] border border-[#0a1a2f]/8 bg-white p-4 sm:p-5">
              <h2 className="text-lg font-semibold text-[#0a1a2f]">
                AI consensus
              </h2>
              <p className="mt-1 text-sm text-[#5a6b81]">
                Equal-weight average of Gemini and Groq overall scores. No third
                model is called.
              </p>

              {result.consensus ? (
                <>
                  <div className="mt-5 flex flex-wrap items-center justify-around gap-6">
                    <ScoreRing
                      score={result.consensus.geminiScore}
                      label="Gemini"
                    />
                    <ScoreRing
                      score={result.consensus.groqScore}
                      label="Groq"
                    />
                    <ScoreRing
                      score={result.consensus.consensusScore}
                      label="Consensus"
                      size={112}
                    />
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    <InfoTile
                      label="Gemini Score"
                      value={String(result.consensus.geminiScore)}
                      highlight
                    />
                    <InfoTile
                      label="Groq Score"
                      value={String(result.consensus.groqScore)}
                      highlight
                    />
                    <InfoTile
                      label="Agreement"
                      value={result.consensus.agreementLevel}
                    />
                  </div>

                  <div className="mt-5 grid gap-4 lg:grid-cols-2">
                    <ListBlock
                      title="Shared strengths"
                      items={result.consensus.sharedStrengths}
                      tone="good"
                    />
                    <ListBlock
                      title="Shared weaknesses"
                      items={result.consensus.sharedWeaknesses}
                      tone="warn"
                    />
                    <ListBlock
                      title="Conflicting recommendations"
                      items={result.consensus.conflictingRecommendations}
                      tone="neutral"
                    />
                    <div className="rounded-2xl border border-[#0A66C2]/15 bg-gradient-to-br from-[#f7fbff] to-white p-4">
                      <p className="text-[11px] font-semibold tracking-[0.12em] text-[#0A66C2] uppercase">
                        Final recommendation
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[#0a1a2f]">
                        {result.consensus.finalRecommendation}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="mt-5 rounded-2xl border border-dashed border-[#0a1a2f]/12 bg-[#f8fafc] px-4 py-8 text-center">
                  <p className="text-sm font-semibold text-[#0a1a2f]">
                    Consensus unavailable
                  </p>
                  <p className="mt-1 text-sm text-[#5a6b81]">
                    Both Gemini and Groq must succeed before a consensus score
                    is calculated. Retry the failed provider from the Models
                    tab.
                  </p>
                </div>
              )}
            </section>
          ) : null}

          {tab === "recruiter" ? (
            <section className="rounded-[1.25rem] border border-[#0a1a2f]/8 bg-white p-4 sm:p-5">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-[#0a1a2f]">
                    Recruiter view
                  </h2>
                  <p className="mt-1 text-sm text-[#5a6b81]">
                    How a hiring manager might experience the generated output.
                  </p>
                </div>
                <ScoreRing score={result.recruiter.score} label="Recruiter" />
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {result.recruiter.metrics.map((metric) => (
                  <div
                    key={metric.id}
                    className="rounded-2xl border border-[#0a1a2f]/8 bg-[#f8fafc] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-[#5a6b81]">
                        {metric.label}
                      </p>
                      <span className="text-sm font-semibold text-[#0A66C2]">
                        {metric.score}
                      </span>
                    </div>
                    <div className="mt-2">
                      <ProgressMeter score={metric.score} />
                    </div>
                    <p className="mt-2 text-[11px] text-[#8a97a8]">
                      {metric.explanation}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <p className="text-[11px] font-semibold tracking-wide text-[#8a97a8] uppercase">
                  Practical suggestions
                </p>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                  {result.recruiter.practicalSuggestions.map((item) => (
                    <li
                      key={item}
                      className="rounded-xl border border-[#0a1a2f]/8 bg-white px-3 py-2.5 text-sm text-[#0a1a2f]"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ) : null}

          {tab === "improve" ? (
            <div className="space-y-5">
              <OptimizeControls
                prefs={optimizePrefs}
                onPrefsChange={setOptimizePrefs}
                suggestions={result.suggestions}
                selectedIds={selectedSuggestionIds}
                onToggleSuggestion={(id) =>
                  setSelectedSuggestionIds((prev) => {
                    const next = new Set(prev);
                    if (next.has(id)) next.delete(id);
                    else next.add(id);
                    return next;
                  })
                }
                onOptimize={() => void onOptimize()}
                optimizing={optimizing}
                disabled={loading}
              />

              <section className="rounded-[1.25rem] border border-[#0a1a2f]/8 bg-white p-4 sm:p-5">
                <h2 className="text-lg font-semibold text-[#0a1a2f]">
                  Improvement suggestions
                </h2>
                <p className="mt-1 text-sm text-[#5a6b81]">
                  Grouped by priority from provider feedback.
                </p>

                <div className="mt-4 space-y-5">
                  {groupedSuggestions?.map((group) => (
                    <div key={group.priority}>
                      <p className="mb-2 text-[11px] font-semibold tracking-[0.12em] text-[#8a97a8] uppercase">
                        {PRIORITY_LABEL[group.priority]}
                      </p>
                      <div className="space-y-3">
                        {group.items.map((item) => (
                          <SuggestionRow
                            key={item.id}
                            item={item}
                            applied={
                              appliedIds.has(item.id) ||
                              selectedSuggestionIds.has(item.id)
                            }
                            onApply={() => onApplySuggestion(item.id)}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-[1.25rem] border border-[#0a1a2f]/8 bg-white p-4 sm:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[#0a1a2f]">
                      Improved prompt
                    </h2>
                    <p className="mt-1 text-sm text-[#5a6b81]">
                      {result.improved
                        ? `Score ${result.improved.scoreBefore} → ${result.improved.scoreAfter}`
                        : "Run Optimize Prompt to generate an improved version"}
                      {optimizeMeta?.reviewUnavailable
                        ? " · Review unavailable"
                        : ""}
                      {improvedDirty ? " · Unsaved edits" : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-xl"
                      onClick={() => void onSaveOriginalVersion()}
                    >
                      Save original
                    </Button>
                    {editedImproved || result.improved ? (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          className="rounded-xl"
                          onClick={() =>
                            onCopy(
                              editedImproved || result.improved!.improved,
                              "improved",
                            )
                          }
                        >
                          {copied === "improved" ? (
                            <Check className="size-4" />
                          ) : (
                            <Copy className="size-4" />
                          )}
                          Copy
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          className="rounded-xl"
                          onClick={() =>
                            onDownload(
                              editedImproved || result.improved!.improved,
                              `${sanitizeFilename("promptin-improved")}.txt`,
                            )
                          }
                        >
                          <Download className="size-4" />
                          Download TXT
                        </Button>
                        <Button
                          type="button"
                          className="rounded-xl bg-gradient-to-b from-[#1f7fd6] to-[#0A66C2] text-white"
                          onClick={onUseImproved}
                        >
                          <Wand2 className="size-4" />
                          Use Improved Version
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          className="rounded-xl"
                          onClick={() => void onReanalyzeImproved()}
                        >
                          <ScanSearch className="size-4" />
                          Analyze improved
                        </Button>
                        <Button
                          type="button"
                          className="rounded-xl"
                          onClick={() => void onSaveOptimizedVersion()}
                        >
                          Save as version
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          className="rounded-xl"
                          onClick={() => setTab("compare")}
                        >
                          <GitCompareArrows className="size-4" />
                          Compare
                        </Button>
                      </>
                    ) : null}
                  </div>
                </div>

                {editedImproved || result.improved ? (
                  <>
                    <div className="mb-3 flex flex-wrap gap-2">
                      {(
                        optimizeMeta?.appliedImprovements ??
                        result.improved?.highlightedNotes ??
                        []
                      ).map((note) => (
                        <span
                          key={note}
                          className="rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700"
                        >
                          {note}
                        </span>
                      ))}
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">
                      <PromptPane
                        title="Original prompt"
                        text={result.improved?.original ?? prompt}
                        onCopy={() =>
                          onCopy(
                            result.improved?.original ?? prompt,
                            "original",
                          )
                        }
                        copied={copied === "original"}
                      />
                      <div className="overflow-hidden rounded-2xl border border-[#0A66C2]/25 bg-[#0b1220]">
                        <div className="flex items-center justify-between border-b border-white/10 px-3 py-2.5">
                          <p className="text-[11px] font-semibold tracking-[0.1em] text-white/70 uppercase">
                            Improved prompt (editable)
                          </p>
                        </div>
                        <textarea
                          value={editedImproved}
                          onChange={(event) => {
                            setEditedImproved(event.target.value);
                            setImprovedDirty(true);
                          }}
                          rows={14}
                          className="max-h-80 w-full resize-y bg-transparent p-4 font-mono text-[12px] leading-6 text-[#d7e3f4] outline-none"
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="rounded-xl bg-[#f8fafc] px-3 py-4 text-sm text-[#5a6b81]">
                    Use Optimize Prompt to create an improved version from
                    Gemini + Groq feedback. Missing facts become placeholders.
                  </p>
                )}
              </section>
            </div>
          ) : null}

          {tab === "compare" ? (
            <div className="space-y-5">
              {beforeResult && afterResult ? (
                <BeforeAfterCompare
                  before={beforeResult}
                  after={afterResult}
                  originalText={baselinePrompt || prompt}
                  improvedText={editedImproved}
                />
              ) : result.improved ? (
                <VersionCompare
                  result={result}
                  onCopy={onCopy}
                  copied={copied}
                />
              ) : (
                <div className="rounded-[1.25rem] border border-dashed border-[#0a1a2f]/12 bg-white px-4 py-10 text-center text-sm text-[#5a6b81]">
                  Optimize and analyze the improved prompt to unlock full
                  before/after scores.
                </div>
              )}

              <VersionHistoryPanel
                versions={versions}
                loading={versionsLoading}
                selectedId={activeVersionId}
                onOpen={openVersion}
                onCompare={(version) => {
                  openVersion(version);
                  setTab("compare");
                }}
                onRestore={async (version) => {
                  const restored = await restoreVersion(version.id);
                  setActivePromptId(restored.prompt_id);
                  setActiveVersionId(restored.id);
                  setPrompt(restored.content);
                  toast.success(`Restored as v${restored.version_number}`);
                }}
                onRename={async (version) => {
                  const next = window.prompt("Rename version", version.title);
                  if (!next?.trim()) return;
                  await updateVersion(version.id, { title: next.trim() });
                  toast.success("Version renamed");
                }}
                onDuplicate={async (version) => {
                  const duplicated =
                    await getPromptVersionsRepository().createVersion({
                      promptId: version.prompt_id,
                      title: `${version.title} (copy)`,
                      content: version.content,
                      source: "manual_edit",
                      parentVersionId: version.id,
                      category: version.category,
                      promptScore: version.prompt_score,
                      geminiScore: version.gemini_score,
                      groqScore: version.groq_score,
                      consensusScore: version.consensus_score,
                      recruiterScore: version.recruiter_score,
                      rctcfBreakdown: version.rctcf_breakdown,
                      changeSummary: [
                        `Duplicated from v${version.version_number}`,
                      ],
                      appliedSuggestions: version.applied_suggestions,
                    });
                  setActivePromptId(duplicated.prompt_id);
                  await refreshVersions();
                  toast.success(`Duplicated as v${duplicated.version_number}`);
                }}
                onCopy={async (version) => {
                  await navigator.clipboard.writeText(version.content);
                  toast.success("Version copied");
                }}
                onReanalyze={(version) => {
                  setPrompt(version.content);
                  setActivePromptId(version.prompt_id);
                  setActiveVersionId(version.id);
                  setLoading(true);
                  void runPromptAnalysis({
                    prompt: version.content,
                    source: "manual",
                  })
                    .then((analysis) => {
                      setResult(analysis);
                      setBeforeResult(analysis);
                      setBaselinePrompt(version.content);
                      setAfterResult(null);
                      setTab("overview");
                      toast.success("Version re-analyzed");
                    })
                    .catch((err) => {
                      toast.error(
                        err instanceof Error
                          ? err.message
                          : "Re-analyze failed.",
                      );
                    })
                    .finally(() => setLoading(false));
                }}
                onFavorite={async (version) => {
                  await toggleFavorite(version.id);
                }}
                onDelete={async (version) => {
                  await deleteVersion(version.id);
                  if (activeVersionId === version.id) {
                    setActiveVersionId(null);
                  }
                }}
              />
            </div>
          ) : null}
        </>
      ) : null}

      {!result && !loading ? (
        <div className="rounded-[1.25rem] border border-dashed border-[#0a1a2f]/12 bg-white/70 px-6 py-14 text-center">
          <ScanSearch className="mx-auto size-8 text-[#0A66C2]/70" />
          <h2 className="mt-3 text-lg font-semibold text-[#0a1a2f]">
            Ready to analyze
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5a6b81]">
            Paste a prompt or load one from Prompt Studio, then run analysis to
            see RCTCF, model cards, consensus, and an improved version.
          </p>
        </div>
      ) : null}

      {result && !loading ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#0a1a2f]/8 bg-white/90 px-4 py-3 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[#8a97a8]">
              Overall {result.overallScore} · Consensus{" "}
              {result.consensus?.consensusScore ?? "—"} · Recruiter{" "}
              {result.recruiter.score || "—"}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-xl"
                onClick={() => setTab("improve")}
              >
                View improvements
              </Button>
              <Button
                type="button"
                variant="outline"
                className="rounded-xl"
                onClick={() => setTab("compare")}
              >
                Version history
              </Button>
              <Button
                type="button"
                className="rounded-xl bg-gradient-to-b from-[#1f7fd6] to-[#0A66C2] text-white"
                onClick={() => void onOptimize()}
                disabled={optimizing || loading}
              >
                {optimizing ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Sparkles className="size-4" />
                )}
                Optimize
              </Button>
              <Button
                type="button"
                className="rounded-xl bg-gradient-to-b from-[#1f7fd6] to-[#0A66C2] text-white"
                onClick={onAnalyze}
                disabled={loading}
              >
                <ScanSearch className="size-4" />
                Re-analyze
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function SummaryCard({
  title,
  value,
  hint,
}: {
  title: string;
  value: number | null;
  hint: string;
}) {
  return (
    <div className="rounded-[1.15rem] border border-[#0a1a2f]/8 bg-white px-4 py-3.5">
      <p className="text-[11px] font-medium text-[#8a97a8]">{title}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-[#0a1a2f]">
        {value ?? "—"}
      </p>
      <p className="mt-0.5 text-[11px] text-[#8a97a8]">{hint}</p>
    </div>
  );
}

function ExpandableCard({
  title,
  score,
  status,
  children,
}: {
  title: string;
  score: string;
  status: PromptAnalysisResult["rctcf"][number]["status"];
  children: ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="rounded-2xl border border-[#0a1a2f]/8 bg-[#f8fafc]">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-[#0a1a2f]">{title}</p>
          <StatusPill status={status} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-[#0A66C2]">{score}</span>
          <ChevronDown
            className={cn(
              "size-4 text-[#8a97a8] transition-transform",
              open && "rotate-180",
            )}
          />
        </div>
      </button>
      {open ? (
        <div className="border-t border-[#0a1a2f]/6 px-4 py-3">{children}</div>
      ) : null}
    </div>
  );
}

function ModelCard({
  evaluation,
  accent,
  onRetry,
  retrying,
  prompt,
}: {
  evaluation: ModelEvaluation;
  accent: "groq" | "gemini";
  onRetry?: () => void;
  retrying?: boolean;
  prompt: string;
}) {
  const statusLabel =
    evaluation.status === "simulated"
      ? "Simulated"
      : evaluation.status === "ready"
        ? "Ready"
        : evaluation.status === "unavailable"
          ? "Unavailable"
          : "Error";

  return (
    <article className="rounded-[1.25rem] border border-[#0a1a2f]/8 bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p
            className={cn(
              "text-[11px] font-semibold tracking-[0.12em] uppercase",
              accent === "groq" ? "text-[#0A66C2]" : "text-emerald-700",
            )}
          >
            {evaluation.label} evaluation
          </p>
          <h3 className="mt-1 flex items-center gap-1.5 text-lg font-semibold text-[#0a1a2f]">
            {evaluation.label} score
            <OpenInModelButton modelKey={accent} prompt={prompt} />
          </h3>
          <p className="mt-1 text-xs text-[#8a97a8]">
            Model status:{" "}
            <span className="font-semibold text-[#0a1a2f]">{statusLabel}</span>
          </p>
          {evaluation.errorMessage ? (
            <p className="mt-2 text-xs text-amber-700">
              {evaluation.errorMessage}
            </p>
          ) : null}
          {onRetry ? (
            <Button
              type="button"
              variant="outline"
              className="mt-3 rounded-xl"
              disabled={retrying}
              onClick={onRetry}
            >
              {retrying ? <Loader2 className="size-4 animate-spin" /> : null}
              Retry {evaluation.label}
            </Button>
          ) : null}
        </div>
        <ScoreRing score={evaluation.score} size={88} />
      </div>

      <div className="mt-4 space-y-2">
        <p className="text-[11px] font-semibold tracking-wide text-[#8a97a8] uppercase">
          RCTCF breakdown
        </p>
        {evaluation.rctcf.map((item) => (
          <div key={item.key} className="flex items-center gap-3">
            <span className="w-24 shrink-0 text-xs font-medium text-[#5a6b81]">
              {item.label}
            </span>
            <div className="flex-1">
              <ProgressMeter score={item.score} max={20} />
            </div>
            <span className="w-10 text-right text-xs font-semibold text-[#0a1a2f]">
              {item.score}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <ListBlock title="Strengths" items={evaluation.strengths} tone="good" />
        <ListBlock
          title="Weaknesses"
          items={evaluation.weaknesses}
          tone="warn"
        />
      </div>

      <div className="mt-3 grid gap-3">
        <ListBlock
          title="Suggestions"
          items={evaluation.suggestions}
          tone="neutral"
        />
        <ListBlock
          title="Recommended improvements"
          items={evaluation.recommendedImprovements}
          tone="neutral"
        />
      </div>
    </article>
  );
}

function ListBlock({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone: "good" | "warn" | "neutral";
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-3.5",
        tone === "good" && "border-emerald-100 bg-emerald-50/50",
        tone === "warn" && "border-amber-100 bg-amber-50/50",
        tone === "neutral" && "border-[#0a1a2f]/8 bg-[#f8fafc]",
      )}
    >
      <p className="text-[11px] font-semibold tracking-wide text-[#8a97a8] uppercase">
        {title}
      </p>
      <ul className="mt-2 space-y-1.5">
        {items.map((item) => (
          <li key={item} className="text-sm leading-snug text-[#0a1a2f]">
            · {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function InfoTile({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#0a1a2f]/8 bg-[#f8fafc] px-4 py-3",
        highlight && "golden-highlight-border",
      )}
    >
      <p className="text-[11px] text-[#8a97a8]">{label}</p>
      <p className="mt-1 text-xl font-semibold text-[#0a1a2f]">{value}</p>
    </div>
  );
}

function SuggestionRow({
  item,
  applied,
  onApply,
}: {
  item: ImprovementSuggestion;
  applied: boolean;
  onApply: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#0a1a2f]/8 bg-[#f8fafc] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-[#0a1a2f]">{item.title}</p>
          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#5a6b81] uppercase">
            {item.rctcfElement}
          </span>
          <span className="text-[11px] font-semibold text-emerald-700">
            +{item.expectedLift} pts
          </span>
        </div>
        <p className="mt-1 text-sm text-[#5a6b81]">{item.explanation}</p>
      </div>
      <Button
        type="button"
        variant="outline"
        className="shrink-0 rounded-xl"
        disabled={applied}
        onClick={onApply}
      >
        {applied ? (
          <>
            <Check className="size-4" />
            Applied
          </>
        ) : (
          "Apply Suggestion"
        )}
      </Button>
    </div>
  );
}

function PromptPane({
  title,
  text,
  highlight,
  onCopy,
  copied,
}: {
  title: string;
  text: string;
  highlight?: boolean;
  onCopy: () => void;
  copied: boolean;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border",
        highlight
          ? "border-[#0A66C2]/25 bg-[#0b1220]"
          : "border-[#0a1a2f]/8 bg-[#0b1220]",
      )}
    >
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-2.5">
        <p className="text-[11px] font-semibold tracking-[0.1em] text-white/70 uppercase">
          {title}
        </p>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-white/60 hover:text-white"
        >
          {copied ? (
            <Check className="size-3.5" />
          ) : (
            <Copy className="size-3.5" />
          )}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="max-h-80 overflow-auto p-4 font-mono text-[12px] leading-6 whitespace-pre-wrap text-[#d7e3f4]">
        {text}
      </pre>
    </div>
  );
}

function VersionCompare({
  result,
  onCopy,
  copied,
}: {
  result: PromptAnalysisResult;
  onCopy: (text: string, which: "original" | "improved") => void;
  copied: "original" | "improved" | null;
}) {
  if (!result.improved) return null;
  const { comparison } = result.improved;
  return (
    <section className="rounded-[1.25rem] border border-[#0a1a2f]/8 bg-white p-4 sm:p-5">
      <h2 className="text-lg font-semibold text-[#0a1a2f]">
        Version comparison
      </h2>
      <p className="mt-1 text-sm text-[#5a6b81]">
        Side-by-side original vs improved comparison.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <InfoTile
          label="Score difference"
          value={`+${comparison.scoreAfter - comparison.scoreBefore}`}
        />
        <InfoTile
          label="RCTCF difference"
          value={`+${comparison.rctcfAfter - comparison.rctcfBefore}`}
        />
        <InfoTile
          label="Recruiter difference"
          value={`+${comparison.recruiterAfter - comparison.recruiterBefore}`}
        />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <PromptPane
          title="Original"
          text={comparison.original}
          onCopy={() => onCopy(comparison.original, "original")}
          copied={copied === "original"}
        />
        <PromptPane
          title="Improved"
          text={comparison.improved}
          highlight
          onCopy={() => onCopy(comparison.improved, "improved")}
          copied={copied === "improved"}
        />
      </div>

      <div className="mt-5">
        <p className="text-[11px] font-semibold tracking-wide text-[#8a97a8] uppercase">
          Change summary
        </p>
        <ul className="mt-2 space-y-2">
          {comparison.lines.map((line) => (
            <li
              key={line.id}
              className={cn(
                "rounded-xl border px-3 py-2 text-sm",
                line.kind === "added" &&
                  "border-emerald-100 bg-emerald-50 text-emerald-800",
                line.kind === "removed" &&
                  "border-rose-100 bg-rose-50 text-rose-800",
                line.kind === "modified" &&
                  "border-amber-100 bg-amber-50 text-amber-900",
                line.kind === "unchanged" &&
                  "border-[#0a1a2f]/8 bg-[#f8fafc] text-[#5a6b81]",
              )}
            >
              <span className="mr-2 text-[10px] font-semibold tracking-wide uppercase">
                {line.kind}
              </span>
              {line.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function AnalyzerSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Analyzing prompt">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-24 animate-pulse rounded-[1.15rem] bg-[#e8eef6]"
          />
        ))}
      </div>
      <div className="h-12 animate-pulse rounded-2xl bg-[#e8eef6]" />
      <div className="grid gap-3 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-40 animate-pulse rounded-2xl bg-[#e8eef6]"
          />
        ))}
      </div>
      <p className="text-center text-sm text-[#5a6b81]">
        Running RCTCF · Groq · Gemini consensus…
      </p>
    </div>
  );
}
