import type { LucideIcon } from "lucide-react";
import {
  FileText,
  LayoutDashboard,
  Layers,
  ScanSearch,
  WandSparkles,
} from "lucide-react";

export type SidebarBadge = {
  label: string;
  tone?: "count" | "new";
};

export type SidebarItem = {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: SidebarBadge;
};

export type WizardField = {
  id: string;
  label: string;
  value: string;
  placeholder?: string;
};

export type ScoreBreakdownItem = {
  label: string;
  value: number;
};

export type PromptScoreResult = {
  score: number;
  breakdown: ScoreBreakdownItem[];
};

export type AiModelScore = {
  id: "gpt" | "gemini" | "consensus";
  label: string;
  score: number;
  accent: string;
};

export type RecruiterScoreResult = {
  label: string;
  rating: number;
};

export const WORKSPACE_NAV: SidebarItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "studio", label: "Prompt Studio", icon: WandSparkles },
  { id: "analyzer", label: "Prompt Analyzer", icon: ScanSearch },
  {
    id: "library",
    label: "Prompt Library",
    icon: Layers,
    badge: { label: "24", tone: "count" },
  },
  { id: "prompts", label: "My Prompts", icon: FileText },
];

export const DEMO_WIZARD_FIELDS: WizardField[] = [
  {
    id: "promptType",
    label: "Prompt Type",
    value: "",
    placeholder: "Select a type",
  },
  { id: "university", label: "University", value: "University of Hail" },
  { id: "major", label: "Major", value: "Artificial Intelligence" },
  { id: "audience", label: "Audience", value: "Recruiters" },
  { id: "language", label: "Language", value: "English" },
  { id: "tone", label: "Tone", value: "Professional" },
  {
    id: "experience",
    label: "Experience Level",
    value: "",
    placeholder: "Select level",
  },
  {
    id: "goal",
    label: "Goal",
    value: "",
    placeholder: "What should this achieve?",
  },
];

export const DEMO_FIELD_SEQUENCE: Array<{
  id: string;
  value: string;
}> = [
  { id: "promptType", value: "Graduation Post" },
  { id: "experience", value: "Entry Level" },
  { id: "goal", value: "Land interviews" },
];

export const DEMO_PROMPT_SCORE: PromptScoreResult = {
  score: 94,
  breakdown: [
    { label: "Clarity", value: 96 },
    { label: "Professionalism", value: 91 },
    { label: "Grammar", value: 98 },
    { label: "Recruiter Impact", value: 93 },
  ],
};

export const DEMO_RECRUITER_SCORE: RecruiterScoreResult = {
  label: "Excellent",
  rating: 5,
};

export const DEMO_AI_SCORES: AiModelScore[] = [
  { id: "gpt", label: "GPT", score: 94, accent: "#10a37f" },
  { id: "gemini", label: "Gemini", score: 92, accent: "#4285f4" },
  { id: "consensus", label: "Consensus", score: 93, accent: "#0A66C2" },
];
