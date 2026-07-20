"use client";

import { Search } from "lucide-react";

import { cn } from "@/lib/cn";
import { AiConsensusCard } from "@/features/workspace/components/ai-consensus-card";
import { GeneratePromptButton } from "@/features/workspace/components/generate-prompt-button";
import { PromptScoreCard } from "@/features/workspace/components/prompt-score-card";
import { RecruiterScoreCard } from "@/features/workspace/components/recruiter-score-card";
import { SuccessBanner } from "@/features/workspace/components/success-banner";
import { WizardFieldControl } from "@/features/workspace/components/wizard-field";
import { WorkspaceSidebar } from "@/features/workspace/components/workspace-sidebar";
import type {
  AiModelScore,
  PromptScoreResult,
  RecruiterScoreResult,
  SidebarItem,
  WizardField,
} from "@/features/workspace/lib/constants";

export type PromptWizardViewState = {
  highlightedFieldId?: string | null;
  openFieldId?: string | null;
  generateHighlighted?: boolean;
  generating?: boolean;
  scoreActive?: boolean;
  recruiterVisible?: boolean;
  revealedModels?: Partial<Record<AiModelScore["id"], boolean>>;
  successVisible?: boolean;
  copyHighlighted?: boolean;
};

type PromptWizardWorkspaceProps = {
  navItems: SidebarItem[];
  activeNavId?: string;
  fields: WizardField[];
  promptScore: PromptScoreResult;
  recruiterScore: RecruiterScoreResult;
  aiScores: AiModelScore[];
  view: PromptWizardViewState;
  onFieldClick?: (fieldId: string) => void;
  onGenerate?: () => void;
  onCopy?: () => void;
  onNavigate?: (id: string) => void;
  showSidebar?: boolean;
  className?: string;
};

export function PromptWizardWorkspace({
  navItems,
  activeNavId = "studio",
  fields,
  promptScore,
  recruiterScore,
  aiScores,
  view,
  onFieldClick,
  onGenerate,
  onCopy,
  onNavigate,
  showSidebar = true,
  className,
}: PromptWizardWorkspaceProps) {
  return (
    <div className={cn("flex min-h-0", className)}>
      {showSidebar ? (
        <WorkspaceSidebar
          items={navItems}
          activeId={activeNavId}
          onNavigate={onNavigate}
          compact
          className="hidden sm:flex"
        />
      ) : null}

      <div className="min-w-0 flex-1 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold tracking-tight text-[#0a1a2f]">
                Prompt Studio
              </h3>
              <span className="rounded-full bg-[#0A66C2]/10 px-2 py-0.5 text-[10px] font-semibold text-[#0A66C2]">
                Live
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#8a97a8]">
              Craft a recruiter-ready graduation post
            </p>
          </div>
          <div className="hidden items-center gap-2 rounded-lg border border-[#0a1a2f]/8 bg-white px-2.5 py-1.5 text-[11px] text-[#8a97a8] shadow-[0_1px_2px_rgba(10,26,47,0.04)] transition-colors hover:border-[#0A66C2]/25 sm:flex">
            <Search className="size-3.5" />
            Search
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {fields.map((field) => (
            <WizardFieldControl
              key={field.id}
              label={field.label}
              value={field.value}
              placeholder={field.placeholder}
              highlighted={view.highlightedFieldId === field.id}
              open={view.openFieldId === field.id}
              onClick={() => onFieldClick?.(field.id)}
              demoTarget={
                field.id === "promptType" ||
                field.id === "experience" ||
                field.id === "goal"
                  ? field.id
                  : undefined
              }
            />
          ))}
        </div>
        <GeneratePromptButton
          className="mt-4"
          loading={view.generating}
          highlighted={view.generateHighlighted}
          onClick={onGenerate}
          demoTarget="generate"
        />
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-[1.35fr_0.85fr]">
          <PromptScoreCard
            result={promptScore}
            active={Boolean(view.scoreActive)}
          />
          <RecruiterScoreCard
            result={recruiterScore}
            visible={Boolean(view.recruiterVisible)}
          />
        </div>
        <AiConsensusCard
          className="mt-2.5"
          scores={aiScores}
          revealed={view.revealedModels ?? {}}
        />
        <SuccessBanner
          visible={Boolean(view.successVisible)}
          copyHighlighted={Boolean(view.copyHighlighted)}
          onCopy={onCopy}
          copyDemoTarget="copy"
        />{" "}
      </div>
    </div>
  );
}
