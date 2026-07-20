"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { QuestionCard } from "@/features/prompt-studio/components/question-card";
import { QuestionRenderer } from "@/features/prompt-studio/components/question-renderer";
import { validateSection } from "@/features/prompt-studio/lib/validation";
import type {
  AnswerMap,
  AnswerValue,
  InterviewSection,
  TemplateConfig,
} from "@/features/prompt-studio/types";

type InterviewEngineProps = {
  template: TemplateConfig;
  sectionIndex: number;
  answers: AnswerMap;
  onAnswer: (questionId: string, value: AnswerValue) => void;
  onNext: () => void;
  onPrev: () => void;
};

export function InterviewEngine({
  template,
  sectionIndex,
  answers,
  onAnswer,
  onNext,
  onPrev,
}: InterviewEngineProps) {
  const reduceMotion = useReducedMotion();
  const section = template.sections[sectionIndex] as InterviewSection;
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setErrors({});
  }, [sectionIndex]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sectionIndex, answers]);

  const optionalIds = useMemo(
    () =>
      section.questions
        .filter((question) => !question.required)
        .map((q) => q.id),
    [section],
  );

  const handleNext = () => {
    const nextErrors = validateSection(section, answers);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onNext();
  };

  const skipOptional = () => {
    optionalIds.forEach((id) => {
      if (answers[id] == null) onAnswer(id, "");
    });
    const nextErrors = validateSection(section, {
      ...answers,
      ...Object.fromEntries(optionalIds.map((id) => [id, answers[id] ?? ""])),
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onNext();
  };

  const isLast = sectionIndex >= template.sections.length - 1;

  return (
    <div>
      <AnimatePresence mode="wait">
        <motion.div
          key={section.id}
          initial={reduceMotion ? false : { opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, x: -12 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mb-4">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[#0A66C2] uppercase">
              Section {sectionIndex + 1}
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#0a1a2f]">
              {section.title}
            </h2>
            {section.description ? (
              <p className="mt-1.5 text-sm text-[#5a6b81]">
                {section.description}
              </p>
            ) : null}
          </div>

          <div className="space-y-3">
            {section.questions.map((question, index) => (
              <QuestionCard key={question.id} index={index}>
                <QuestionRenderer
                  question={question}
                  value={answers[question.id]}
                  error={errors[question.id]}
                  onChange={(value) => {
                    onAnswer(question.id, value);
                    if (errors[question.id]) {
                      setErrors((current) => {
                        const next = { ...current };
                        delete next[question.id];
                        return next;
                      });
                    }
                  }}
                />
              </QuestionCard>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="ghost"
          onClick={onPrev}
          className="justify-start rounded-xl text-[#5a6b81]"
        >
          <ArrowLeft className="size-4" />
          Previous
        </Button>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {optionalIds.length > 0 ? (
            <Button
              type="button"
              variant="outline"
              onClick={skipOptional}
              className="rounded-xl"
            >
              Skip optional
            </Button>
          ) : null}
          <Button
            type="button"
            onClick={handleNext}
            className="rounded-xl bg-gradient-to-b from-[#1f7fd6] to-[#0A66C2] text-white shadow-[0_14px_28px_-16px_rgba(10,102,194,0.9)]"
          >
            {isLast ? "Review answers" : "Next"}
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
      <p className="mt-3 text-[11px] text-[#8a97a8]">
        Tip: press Ctrl/⌘ + Enter to continue.
      </p>
    </div>
  );
}
