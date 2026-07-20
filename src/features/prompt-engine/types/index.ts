export type PromptSectionId =
  | "role"
  | "objective"
  | "background"
  | "context"
  | "style"
  | "output"
  | "constraints";

export type PromptSection = {
  id: PromptSectionId;
  title: string;
  content: string;
};

export type PromptQualityCheckStatus = "pass" | "warn" | "fail";

export type PromptQualityCheck = {
  id: string;
  label: string;
  status: PromptQualityCheckStatus;
  message: string;
};

export type PromptValidationIssue = {
  code: string;
  message: string;
  severity: "error" | "warning";
  fieldId?: string;
};

export type PromptValidationResult = {
  ok: boolean;
  issues: PromptValidationIssue[];
};

export type TokenEstimate = {
  tokens: number;
  estimatedCostUsd: number;
  estimatedSeconds: number;
  characters: number;
  words: number;
  readingMinutes: number;
};

export type BuiltPrompt = {
  templateId: string;
  templateTitle: string;
  categoryId: string;
  sections: PromptSection[];
  text: string;
  /** Natural-language, single-block merge of `sections` with no visible
   * headers — the copy-ready prompt shown to users by default. */
  compiledText: string;
  metrics: TokenEstimate;
  qualityChecks: PromptQualityCheck[];
  validation: PromptValidationResult;
  builtAt: string;
};

export type BuildPromptInput = {
  templateId: string;
  templateTitle: string;
  categoryId: string;
  templateDescription?: string;
  promptMetadata?: {
    goal?: string;
    toneDefault?: string;
    audienceDefault?: string;
    platform?: string;
  };
  /** Flat map of question id → display-ready string value */
  normalizedAnswers: Record<string, string>;
  /** Original required question ids that are missing */
  missingRequired?: Array<{ id: string; label: string }>;
  /** Section-grouped context lines for CONTEXT block */
  contextBlocks: Array<{
    sectionTitle: string;
    lines: Array<{ label: string; value: string }>;
  }>;
};
