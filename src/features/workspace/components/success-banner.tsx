"use client";

import { Check, Copy } from "lucide-react";
import { motion } from "framer-motion";

import { cn } from "@/lib/cn";

type SuccessBannerProps = {
  visible?: boolean;
  copyHighlighted?: boolean;
  message?: string;
  onCopy?: () => void;
  className?: string;
  copyDemoTarget?: string;
};

export function SuccessBanner({
  visible = false,
  copyHighlighted = false,
  message = "Prompt saved to library",
  onCopy,
  className,
  copyDemoTarget,
}: SuccessBannerProps) {
  return (
    <motion.div
      initial={false}
      animate={{
        opacity: visible ? 1 : 0,
        y: visible ? 0 : 8,
        height: visible ? "auto" : 0,
        marginTop: visible ? 12 : 0,
      }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={cn("overflow-hidden", className)}
    >
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#28c840]/25 bg-[#28c840]/10 px-3 py-2.5 shadow-[0_10px_28px_-18px_rgba(40,200,64,0.55)]">
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-full bg-[#28c840] text-white shadow-[0_6px_14px_-6px_rgba(40,200,64,0.9)]">
            <Check className="size-3.5" />
          </span>
          <span className="text-[12px] font-medium text-[#1a7f37]">
            {message}
          </span>
        </div>
        <button
          type="button"
          onClick={onCopy}
          data-demo-target={copyDemoTarget}
          className={cn(
            "flex items-center gap-1.5 rounded-lg border border-[#0a1a2f]/10 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#0a1a2f] shadow-[0_1px_2px_rgba(10,26,47,0.06)] transition-all duration-200",
            copyHighlighted &&
              "scale-[1.03] border-[#0A66C2]/40 text-[#0A66C2] shadow-[0_8px_20px_-10px_rgba(10,102,194,0.7)] ring-2 ring-[#0A66C2]/20",
          )}
        >
          <Copy className="size-3.5" />
          Copy Prompt
        </button>
      </div>
    </motion.div>
  );
}
