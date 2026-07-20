"use client";

import { useRef } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { Command, Search } from "lucide-react";

import {
  DEMO_AI_SCORES,
  DEMO_PROMPT_SCORE,
  DEMO_RECRUITER_SCORE,
  PromptWizardWorkspace,
  WORKSPACE_NAV,
} from "@/features/workspace";
import { useProductDemo } from "@/features/marketing/hooks/use-product-demo";

function DemoCursor({
  x,
  y,
  visible,
  clicking,
}: {
  x: number;
  y: number;
  visible: boolean;
  clicking: boolean;
}) {
  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute z-20"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{
            opacity: 1,
            scale: clicking ? 0.88 : 1,
            x,
            y,
          }}
          exit={{ opacity: 0, scale: 0.85 }}
          transition={{
            x: { type: "spring", stiffness: 180, damping: 22, mass: 0.6 },
            y: { type: "spring", stiffness: 180, damping: 22, mass: 0.6 },
            scale: { duration: 0.15 },
            opacity: { duration: 0.2 },
          }}
          style={{ left: 0, top: 0 }}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            className="-translate-x-1 -translate-y-1 drop-shadow-[0_8px_16px_rgba(10,26,47,0.35)]"
          >
            <path
              d="M5.5 3.5 18.2 11.1l-5.3 1.3 1.7 6.4-3.1 1.1-1.8-6.3-4.5 4.1L5.5 3.5Z"
              fill="#0a1a2f"
              stroke="white"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
          {clicking ? (
            <span className="absolute top-1 left-1 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#0A66C2]/40 bg-[#0A66C2]/15" />
          ) : null}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function ProductPreview() {
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef, { amount: 0.35, once: false });
  const { view, cursor, fields } = useProductDemo(containerRef, {
    enabled: inView,
  });

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full"
    >
      <div className="overflow-hidden rounded-[1.6rem] border border-white/80 bg-white/95 shadow-[0_1px_0_0_rgba(255,255,255,0.85)_inset,0_50px_100px_-40px_rgba(10,26,47,0.5),0_24px_60px_-30px_rgba(10,102,194,0.4)] backdrop-blur-xl">
        <div className="flex items-center gap-4 border-b border-[#0a1a2f]/6 bg-[#fbfcfe]/95 px-4 py-3">
          <div className="flex items-center gap-1.5">
            <span className="size-3 rounded-full bg-[#ff5f57]" />
            <span className="size-3 rounded-full bg-[#febc2e]" />
            <span className="size-3 rounded-full bg-[#28c840]" />
          </div>
          <div className="mx-auto flex items-center gap-2 rounded-lg bg-white px-3 py-1 text-[11px] font-medium text-[#8a97a8] shadow-[0_1px_2px_rgba(10,26,47,0.06)]">
            <span className="size-1.5 rounded-full bg-[#28c840]" />
            app.promptin.io/dashboard
          </div>
          <div className="flex items-center gap-2 text-[#8a97a8]">
            <span className="flex size-6 items-center justify-center rounded-full bg-gradient-to-br from-[#0A66C2] to-[#378FE9] text-[10px] font-semibold text-white">
              A
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-b border-[#0a1a2f]/6 bg-white/90 px-4 py-2.5 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-[#0A66C2]/8 px-2.5 py-1 text-[11px] font-semibold text-[#0A66C2]">
              Workspace
            </span>
            <span className="hidden text-[12px] text-[#8a97a8] sm:inline">
              Prompt Studio · Live session
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1.5 rounded-lg border border-[#0a1a2f]/8 bg-[#fbfcfe] px-2.5 py-1.5 text-[11px] text-[#8a97a8] sm:flex">
              <Search className="size-3.5" />
              Search
              <span className="ml-2 inline-flex items-center gap-0.5 rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#8a97a8] shadow-sm">
                <Command className="size-2.5" />K
              </span>
            </div>
            <span className="rounded-full bg-[#28c840]/10 px-2 py-1 text-[10px] font-semibold text-[#1a7f37]">
              Synced
            </span>
          </div>
        </div>

        <PromptWizardWorkspace
          navItems={WORKSPACE_NAV}
          activeNavId="studio"
          fields={fields}
          promptScore={DEMO_PROMPT_SCORE}
          recruiterScore={DEMO_RECRUITER_SCORE}
          aiScores={DEMO_AI_SCORES}
          view={view}
        />
      </div>

      <DemoCursor {...cursor} />
    </motion.div>
  );
}
