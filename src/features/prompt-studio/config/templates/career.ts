import {
  baseTemplate,
  customizationSection,
  optional,
  q,
  section,
} from "@/features/prompt-studio/config/helpers";
import type { TemplateConfig } from "@/features/prompt-studio/types";

export const careerTemplates: TemplateConfig[] = [
  baseTemplate({
    id: "resume",
    categoryId: "career",
    title: "Resume",
    description: "Generate a focused resume summary or bullet rewrite brief.",
    estimatedMinutes: 6,
    sections: [
      section("target", "Target role", [
        q({
          id: "target-role",
          type: "short_text",
          label: "Role you’re applying for",
        }),
        q({
          id: "seniority",
          type: "select",
          label: "Experience level",
          options: [
            { value: "intern", label: "Intern" },
            { value: "entry", label: "Entry" },
            { value: "mid", label: "Mid" },
            { value: "senior", label: "Senior" },
          ],
        }),
      ]),
      section("experience", "Experience", [
        q({
          id: "experience-summary",
          type: "long_text",
          label: "Key experience to emphasize",
          maxLength: 500,
        }),
        q({
          id: "achievements",
          type: "long_text",
          label: "Quantified achievements",
          maxLength: 400,
        }),
        optional({
          id: "resume-file",
          type: "file_upload",
          label: "Current resume (UI only)",
          accept: ".pdf,.doc,.docx",
        }),
      ]),
      customizationSection(),
    ],
  }),
  baseTemplate({
    id: "cover-letter",
    categoryId: "career",
    title: "Cover Letter",
    description: "Draft a tailored cover letter outline for one role.",
    estimatedMinutes: 6,
    sections: [
      section("role", "Role & company", [
        q({
          id: "company",
          type: "short_text",
          label: "Company",
        }),
        q({
          id: "role",
          type: "short_text",
          label: "Role title",
        }),
        q({
          id: "why-company",
          type: "long_text",
          label: "Why this company?",
          maxLength: 280,
        }),
      ]),
      section("fit", "Your fit", [
        q({
          id: "fit-proof",
          type: "long_text",
          label: "Why you’re a fit",
          maxLength: 360,
        }),
        optional({
          id: "must-include",
          type: "checkbox",
          label: "I want a short closing that invites a conversation",
        }),
      ]),
      customizationSection(),
    ],
  }),
  baseTemplate({
    id: "interview-preparation",
    categoryId: "career",
    title: "Interview Preparation",
    description: "Build STAR stories and talking points for interviews.",
    estimatedMinutes: 7,
    sections: [
      section("setup", "Interview setup", [
        q({
          id: "company",
          type: "short_text",
          label: "Company",
        }),
        q({
          id: "role",
          type: "short_text",
          label: "Role",
        }),
        q({
          id: "interview-type",
          type: "select",
          label: "Interview type",
          options: [
            { value: "behavioral", label: "Behavioral" },
            { value: "technical", label: "Technical" },
            { value: "case", label: "Case" },
            { value: "hiring-manager", label: "Hiring manager" },
          ],
        }),
      ]),
      section("stories", "Stories", [
        q({
          id: "story-prompt",
          type: "long_text",
          label: "A situation you want to turn into a STAR story",
          maxLength: 420,
        }),
        q({
          id: "outcome",
          type: "long_text",
          label: "Outcome & what you learned",
          maxLength: 280,
        }),
        optional({
          id: "questions",
          type: "tags",
          label: "Questions you expect",
          maxTags: 6,
        }),
      ]),
      customizationSection(),
    ],
  }),
];
