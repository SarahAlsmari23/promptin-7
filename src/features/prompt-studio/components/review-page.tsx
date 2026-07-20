"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useAnalyzerHandoffStore } from "@/features/prompt-analyzer";
import { buildPrompt } from "@/features/prompt-engine";
import { ReviewCard } from "@/features/prompt-studio/components/review-card";
import type { AnswerMap, TemplateConfig } from "@/features/prompt-studio/types";

type ReviewPageProps = {
  template: TemplateConfig;
  answers: AnswerMap;
  onEditSection: (sectionId: string) => void;
  onBack: () => void;
};

export function ReviewPage({
  template,
  answers,
  onEditSection,
  onBack,
}: ReviewPageProps) {
  const router = useRouter();
  const setHandoffPrompt = useAnalyzerHandoffStore(
    (state) => state.setHandoffPrompt,
  );

  const onGeneratePrompt = () => {
    const built = buildPrompt({ template, answers });

    if (!built.validation.ok) {
      toast.error("Complete required answers before previewing the prompt.");
      return;
    }

    setHandoffPrompt(built.compiledText, "studio");
    toast.success("Prompt built — opening preview");
    router.push(routes.studioPreview);
  };

  return (
    <div>
      <div className="mb-5 rounded-[1.25rem] border border-[#0A66C2]/15 bg-gradient-to-br from-[#f7fbff] to-white p-5">
        <p className="text-[11px] font-semibold tracking-[0.12em] text-[#0A66C2] uppercase">
          Review
        </p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#0a1a2f]">
          {template.title} summary
        </h2>
        <p className="mt-1.5 text-sm text-[#5a6b81]">
          Confirm your answers, then build a structured prompt. AI generation
          stays in the next phase.
        </p>
      </div>

      <div className="space-y-4">
        {template.sections.map((section) => (
          <ReviewCard
            key={section.id}
            section={section}
            answers={answers}
            onEdit={onEditSection}
          />
        ))}
      </div>

      <div className="mt-6 rounded-[1.25rem] border border-[#0a1a2f]/8 bg-white p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] text-amber-700 uppercase">
              <Sparkles className="size-3" />
              AI Integration Coming Next Phase
            </div>
            <p className="mt-2 text-sm text-[#5a6b81]">
              Generate builds a structured prompt only — no model call yet.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={onBack}
              className="rounded-xl"
            >
              Back to interview
            </Button>
            <Button
              type="button"
              onClick={onGeneratePrompt}
              className="rounded-xl bg-gradient-to-b from-[#1f7fd6] to-[#0A66C2] text-white shadow-[0_14px_28px_-16px_rgba(10,102,194,0.9)]"
            >
              Generate Prompt
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
