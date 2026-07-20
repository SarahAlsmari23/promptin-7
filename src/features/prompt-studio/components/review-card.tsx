"use client";

import { Pencil } from "lucide-react";

import { formatAnswerForReview } from "@/features/prompt-studio/lib/validation";
import type {
  AnswerMap,
  InterviewSection,
} from "@/features/prompt-studio/types";

type ReviewCardProps = {
  section: InterviewSection;
  answers: AnswerMap;
  onEdit: (sectionId: string) => void;
};

export function ReviewCard({ section, answers, onEdit }: ReviewCardProps) {
  return (
    <section className="rounded-[1.25rem] border border-[#0a1a2f]/8 bg-white p-5 shadow-[0_14px_30px_-28px_rgba(10,26,47,0.35)]">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-[#0a1a2f]">
            {section.title}
          </h3>
          {section.description ? (
            <p className="mt-1 text-xs text-[#8a97a8]">{section.description}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => onEdit(section.id)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#0a1a2f]/8 px-2.5 py-1.5 text-xs font-semibold text-[#0A66C2] transition-colors hover:border-[#0A66C2]/25"
        >
          <Pencil className="size-3.5" />
          Edit
        </button>
      </div>

      <dl className="space-y-3">
        {section.questions.map((question) => (
          <div
            key={question.id}
            className="rounded-xl border border-[#0a1a2f]/[0.05] bg-[#f8fafc] px-3.5 py-3"
          >
            <dt className="text-[11px] font-medium text-[#8a97a8]">
              {question.label}
            </dt>
            <dd className="mt-1 text-sm font-medium text-[#0a1a2f]">
              {formatAnswerForReview(question, answers[question.id])}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
