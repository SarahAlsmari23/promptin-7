"use client";

import {
  BriefcaseBusiness,
  IdCard,
  MessageSquareShare,
  Newspaper,
  type LucideIcon,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { STUDIO_CATEGORIES } from "@/features/prompt-studio/config/categories";
import type { CategoryId } from "@/features/prompt-studio/types";
import { cn } from "@/lib/cn";

const icons: Record<CategoryId, LucideIcon> = {
  "linkedin-posts": Newspaper,
  "linkedin-profile": IdCard,
  networking: MessageSquareShare,
  career: BriefcaseBusiness,
};

type CategoryPickerProps = {
  onSelect: (categoryId: CategoryId) => void;
};

export function CategoryPicker({ onSelect }: CategoryPickerProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {STUDIO_CATEGORIES.map((category, index) => {
        const Icon = icons[category.id];
        return (
          <motion.button
            key={category.id}
            type="button"
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04, duration: 0.3 }}
            whileHover={reduceMotion ? undefined : { y: -2 }}
            onClick={() => onSelect(category.id)}
            className={cn(
              "rounded-[1.25rem] border border-[#0a1a2f]/8 bg-white p-5 text-left transition-all",
              "hover:border-[#0A66C2]/25 hover:shadow-[0_18px_36px_-28px_rgba(10,102,194,0.55)]",
            )}
          >
            <span className="flex size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A66C2] to-[#378FE9] text-white shadow-[0_12px_24px_-14px_rgba(10,102,194,0.9)]">
              <Icon className="size-4" />
            </span>
            <h2 className="mt-4 text-base font-semibold text-[#0a1a2f]">
              {category.title}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5a6b81]">
              {category.description}
            </p>
            <p className="mt-3 text-[11px] font-semibold text-[#0A66C2]">
              ~{category.estimatedMinutes} min
            </p>
          </motion.button>
        );
      })}
    </div>
  );
}
