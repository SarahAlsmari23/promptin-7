"use client";

import { ArrowRight, Clock3 } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { getTemplatesByCategory } from "@/features/prompt-studio/config/templates";
import type { CategoryId } from "@/features/prompt-studio/types";
import { cn } from "@/lib/cn";

type TemplatePickerProps = {
  categoryId: CategoryId;
  onSelect: (templateId: string) => void;
};

export function TemplatePicker({ categoryId, onSelect }: TemplatePickerProps) {
  const reduceMotion = useReducedMotion();
  const templates = getTemplatesByCategory(categoryId);

  return (
    <div className="grid gap-3">
      {templates.map((template, index) => (
        <motion.button
          key={template.id}
          type="button"
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.03, duration: 0.28 }}
          whileHover={reduceMotion ? undefined : { y: -1 }}
          onClick={() => onSelect(template.id)}
          className={cn(
            "group flex items-start justify-between gap-4 rounded-[1.2rem] border border-[#0a1a2f]/8 bg-white p-4 text-left transition-all sm:p-5",
            "hover:border-[#0A66C2]/25 hover:shadow-[0_16px_32px_-28px_rgba(10,102,194,0.5)]",
          )}
        >
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-[#0a1a2f] group-hover:text-[#0A66C2]">
              {template.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5a6b81]">
              {template.description}
            </p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#8a97a8]">
              <Clock3 className="size-3.5" />~{template.estimatedMinutes} min ·{" "}
              {template.sections.length} sections
            </p>
          </div>
          <span className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#0A66C2]/[0.06] text-[#0A66C2] transition-colors group-hover:bg-[#0A66C2] group-hover:text-white">
            <ArrowRight className="size-4" />
          </span>
        </motion.button>
      ))}
    </div>
  );
}
