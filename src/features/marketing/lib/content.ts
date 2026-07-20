import {
  BarChart3,
  BriefcaseBusiness,
  Copy,
  GitBranch,
  GraduationCap,
  Layers,
  LayoutTemplate,
  ListChecks,
  ScanSearch,
  Sparkles,
  Users,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";

export type NavLink = {
  label: string;
  href: string;
};

export const navLinks: NavLink[] = [
  { label: "Features", href: "#features" },
  { label: "Templates", href: "#templates" },
  { label: "Pricing", href: "#pricing" },
  { label: "About", href: "#about" },
];

export type Step = {
  index: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

export const steps: Step[] = [
  {
    index: "01",
    title: "Choose Template",
    description: "Pick a LinkedIn goal — a post, profile, or outreach message.",
    icon: LayoutTemplate,
  },
  {
    index: "02",
    title: "Answer Questions",
    description: "Guided prompts capture your role, context, and tone.",
    icon: ListChecks,
  },
  {
    index: "03",
    title: "Generate Prompt",
    description: "PromptIn crafts a clean, structured, ready-to-run prompt.",
    icon: Sparkles,
  },
  {
    index: "04",
    title: "Analyze with GPT & Gemini",
    description: "Cross-model review scores clarity, tone, and impact.",
    icon: ScanSearch,
  },
  {
    index: "05",
    title: "Copy or Save",
    description: "Ship it instantly or store it in your prompt library.",
    icon: Copy,
  },
];

export type Audience = {
  label: string;
  icon: LucideIcon;
};

export const audiences: Audience[] = [
  { label: "Students", icon: GraduationCap },
  { label: "Graduates", icon: Layers },
  { label: "Professionals", icon: BriefcaseBusiness },
  { label: "Recruiters", icon: Users },
];

export type Stat = {
  value: string;
  label: string;
};

export const stats: Stat[] = [
  { value: "20+", label: "Prompt Templates" },
  { value: "100+", label: "Generated Prompts" },
  { value: "2", label: "AI Models" },
  { value: "94%", label: "Average Prompt Score" },
];

export const logos: string[] = [
  "Northgate University",
  "Meridian College",
  "TalentForge",
  "HireLoop",
  "CareerNest",
  "Summit Labs",
  "BlueOrbit",
];

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  initials: string;
  accent: string;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      "PromptIn turned my messy ideas into a LinkedIn post that actually landed interviews. It feels like a career coach and a prompt engineer in one.",
    name: "Alex Rivera",
    role: "New Graduate · Computer Science",
    initials: "AR",
    accent: "from-[#0A66C2] to-[#378FE9]",
  },
  {
    quote:
      "The recruiter view is genuinely clever. I finally understood what my profile was missing — and fixed it in an afternoon.",
    name: "Priya Natarajan",
    role: "Product Designer",
    initials: "PN",
    accent: "from-[#378FE9] to-[#7cc0ff]",
  },
  {
    quote:
      "As a career center, we needed something students could actually use. PromptIn is polished, focused, and effective.",
    name: "Daniel Okafor",
    role: "University Career Advisor",
    initials: "DO",
    accent: "from-[#0a4f97] to-[#0A66C2]",
  },
];

export const featureMeta = {
  wizard: {
    title: "Prompt Studio",
    description:
      "A guided, step-by-step builder that shapes raw ideas into structured, high-signal prompts — no prompt engineering degree required.",
    icon: WandSparkles,
  },
  analyzer: {
    title: "AI Analyzer",
    description: "Instant clarity, tone, and intent feedback before you post.",
    icon: ScanSearch,
  },
  score: {
    title: "Prompt Score",
    description: "One honest number that tells you how strong your prompt is.",
    icon: BarChart3,
  },
  recruiter: {
    title: "Recruiter View",
    description: "See your prompt the way a hiring manager would.",
    icon: BriefcaseBusiness,
  },
  history: {
    title: "Version History",
    description: "Every iteration saved, diffable, and reversible.",
    icon: GitBranch,
  },
  library: {
    title: "Prompt Library",
    description: "Organize proven prompts by goal, persona, and workflow.",
    icon: Layers,
  },
} as const;
