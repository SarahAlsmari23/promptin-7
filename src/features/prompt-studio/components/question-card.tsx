"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/cn";

type QuestionCardProps = {
  children: ReactNode;
  className?: string;
  index?: number;
};

export function QuestionCard({
  children,
  className,
  index = 0,
}: QuestionCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className={cn(
        "rounded-[1.15rem] border border-[#0a1a2f]/8 bg-white p-4 shadow-[0_14px_30px_-28px_rgba(10,26,47,0.35)] sm:p-5",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}
