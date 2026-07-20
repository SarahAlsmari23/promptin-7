import type {
  InterviewQuestion,
  InterviewSection,
  TemplateConfig,
} from "@/features/prompt-studio/types";

export function q(partial: InterviewQuestion): InterviewQuestion {
  return {
    required: true,
    ...partial,
  };
}

export function optional(partial: InterviewQuestion): InterviewQuestion {
  return {
    ...partial,
    required: false,
  };
}

export function section(
  id: string,
  title: string,
  questions: InterviewQuestion[],
  description?: string,
): InterviewSection {
  return { id, title, description, questions };
}

export function customizationSection(
  extras: InterviewQuestion[] = [],
): InterviewSection {
  return section(
    "customization",
    "Customization",
    [
      q({
        id: "audience",
        type: "select",
        label: "Who is this for?",
        options: [
          { value: "recruiters", label: "Recruiters" },
          { value: "peers", label: "Peers & network" },
          { value: "hiring-managers", label: "Hiring managers" },
          { value: "general", label: "General LinkedIn audience" },
        ],
      }),
      q({
        id: "tone",
        type: "radio",
        label: "Preferred tone",
        options: [
          { value: "professional", label: "Professional" },
          { value: "confident", label: "Confident" },
          { value: "warm", label: "Warm & approachable" },
          { value: "bold", label: "Bold" },
        ],
      }),
      optional({
        id: "language",
        type: "select",
        label: "Language",
        options: [
          { value: "en", label: "English" },
          { value: "ar", label: "Arabic" },
          { value: "bilingual", label: "Bilingual" },
        ],
      }),
      optional({
        id: "extra-notes",
        type: "long_text",
        label: "Anything else to include?",
        placeholder: "Keywords, links, or constraints…",
        maxLength: 400,
      }),
      ...extras,
    ],
    "Dial in audience, tone, and finishing details.",
  );
}

export function baseTemplate(
  config: Omit<TemplateConfig, "sections"> & {
    sections: InterviewSection[];
  },
): TemplateConfig {
  return config;
}
