"use client";

import { useEffect, useState } from "react";

import { useLibraryStudioHandoffStore } from "@/features/prompt-library/lib/studio-handoff";
import { STUDIO_CATEGORIES } from "@/features/prompt-studio/config/categories";
import { getTemplateById } from "@/features/prompt-studio/config/templates";
import { CategoryPicker } from "@/features/prompt-studio/components/category-picker";
import { InterviewEngine } from "@/features/prompt-studio/components/interview-engine";
import { PromptStudioLayout } from "@/features/prompt-studio/components/prompt-studio-layout";
import { ReviewPage } from "@/features/prompt-studio/components/review-page";
import { TemplatePicker } from "@/features/prompt-studio/components/template-picker";
import { usePromptStudioStore } from "@/features/prompt-studio/lib/store";

export function PromptStudioApp() {
  const [hydrated, setHydrated] = useState(false);
  const {
    step,
    categoryId,
    templateId,
    sectionIndex,
    answers,
    lastSavedAt,
    selectCategory,
    selectTemplate,
    setAnswer,
    goNextSection,
    goPrevSection,
    jumpToSection,
    setStep,
    resetStudio,
    applyLibraryHandoff,
  } = usePromptStudioStore();
  const pendingLibraryHandoff = useLibraryStudioHandoffStore(
    (state) => state.pending,
  );
  const clearLibraryHandoff = useLibraryStudioHandoffStore(
    (state) => state.clearPending,
  );

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || !pendingLibraryHandoff) return;
    applyLibraryHandoff({
      categoryId: pendingLibraryHandoff.categoryId,
      templateId: pendingLibraryHandoff.studioTemplateId,
      answers: {
        ...pendingLibraryHandoff.answers,
        "library-prompt-body": pendingLibraryHandoff.promptBody,
      },
    });
    clearLibraryHandoff();
  }, [
    hydrated,
    pendingLibraryHandoff,
    applyLibraryHandoff,
    clearLibraryHandoff,
  ]);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-3xl animate-pulse space-y-4">
        <div className="h-8 w-40 rounded-lg bg-[#0a1a2f]/5" />
        <div className="h-24 rounded-[1.25rem] bg-[#0a1a2f]/5" />
        <div className="h-48 rounded-[1.25rem] bg-[#0a1a2f]/5" />
      </div>
    );
  }

  const category = STUDIO_CATEGORIES.find((item) => item.id === categoryId);
  const template = templateId ? getTemplateById(templateId) : undefined;

  if (step === "category") {
    return (
      <PromptStudioLayout
        title="What are you creating?"
        subtitle="Choose a category. Prompt Studio will guide you one section at a time."
        estimatedMinutes={4}
        lastSavedAt={lastSavedAt}
        progress={{ current: 1, total: 4, label: "Category" }}
      >
        <CategoryPicker onSelect={selectCategory} />
      </PromptStudioLayout>
    );
  }

  if (step === "template" && categoryId) {
    return (
      <PromptStudioLayout
        title={category?.title ?? "Choose a template"}
        subtitle="Pick a starting point. You can edit every answer before generate."
        estimatedMinutes={category?.estimatedMinutes}
        lastSavedAt={lastSavedAt}
        progress={{ current: 2, total: 4, label: "Template" }}
        onBack={() => {
          resetStudio();
        }}
        backLabel="All categories"
      >
        <TemplatePicker categoryId={categoryId} onSelect={selectTemplate} />
      </PromptStudioLayout>
    );
  }

  if (step === "interview" && template) {
    return (
      <PromptStudioLayout
        title={template.title}
        subtitle={template.description}
        estimatedMinutes={template.estimatedMinutes}
        lastSavedAt={lastSavedAt}
        progress={{
          current: sectionIndex + 1,
          total: template.sections.length,
          label: `${template.sections[sectionIndex]?.title ?? "Interview"}`,
        }}
        onBack={goPrevSection}
        backLabel={sectionIndex === 0 ? "Templates" : "Previous section"}
      >
        <InterviewEngine
          template={template}
          sectionIndex={sectionIndex}
          answers={answers}
          onAnswer={setAnswer}
          onNext={goNextSection}
          onPrev={goPrevSection}
        />
      </PromptStudioLayout>
    );
  }

  if (step === "review" && template) {
    return (
      <PromptStudioLayout
        title="Review & generate"
        subtitle="Confirm each section, then generate when AI is connected."
        estimatedMinutes={template.estimatedMinutes}
        lastSavedAt={lastSavedAt}
        progress={{
          current: template.sections.length,
          total: template.sections.length,
          label: "Review",
        }}
        onBack={() => setStep("interview")}
        backLabel="Back to interview"
      >
        <ReviewPage
          template={template}
          answers={answers}
          onEditSection={jumpToSection}
          onBack={() => setStep("interview")}
        />
      </PromptStudioLayout>
    );
  }

  return (
    <PromptStudioLayout
      title="Prompt Studio"
      subtitle="Start by choosing a category."
    >
      <CategoryPicker onSelect={selectCategory} />
    </PromptStudioLayout>
  );
}
