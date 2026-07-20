import {
  baseTemplate,
  customizationSection,
  optional,
  q,
  section,
} from "@/features/prompt-studio/config/helpers";
import type { TemplateConfig } from "@/features/prompt-studio/types";

function postTemplate(
  id: string,
  title: string,
  description: string,
  focusLabel: string,
): TemplateConfig {
  return baseTemplate({
    id,
    categoryId: "linkedin-posts",
    title,
    description,
    estimatedMinutes: 4,
    promptMetadata: {
      goal: id,
      platform: "linkedin",
      toneDefault: "professional",
    },
    sections: [
      section("context", "Context", [
        q({
          id: "headline-focus",
          type: "short_text",
          label: focusLabel,
          placeholder: "One clear sentence",
        }),
        q({
          id: "what-happened",
          type: "long_text",
          label: "What happened?",
          placeholder: "Describe the milestone in plain language…",
          maxLength: 360,
        }),
        optional({
          id: "when",
          type: "date",
          label: "When did this happen?",
        }),
      ]),
      section("proof", "Proof & impact", [
        q({
          id: "impact",
          type: "long_text",
          label: "What was the impact?",
          placeholder: "Metrics, outcomes, or shipped results…",
          maxLength: 320,
        }),
        optional({
          id: "skills",
          type: "tags",
          label: "Skills to highlight",
          maxTags: 6,
        }),
        optional({
          id: "media",
          type: "file_upload",
          label: "Optional screenshot or certificate",
          description: "UI only — no upload in this phase.",
        }),
      ]),
      customizationSection([
        q({
          id: "cta",
          type: "select",
          label: "Call to action",
          options: [
            { value: "connect", label: "Invite connections" },
            { value: "advice", label: "Ask for advice" },
            { value: "share", label: "Share the win" },
            { value: "opportunity", label: "Open to opportunities" },
          ],
        }),
      ]),
    ],
  });
}

export const linkedInPostTemplates: TemplateConfig[] = [
  postTemplate(
    "achievement",
    "Achievement",
    "Share a win with evidence and a confident close.",
    "What did you achieve?",
  ),
  postTemplate(
    "internship",
    "Internship",
    "Turn an internship into a recruiter-ready story.",
    "Internship role & company",
  ),
  postTemplate(
    "promotion",
    "Promotion",
    "Announce a promotion without sounding boastful.",
    "New role / title",
  ),
  postTemplate(
    "certification",
    "Certification",
    "Highlight a certification and why it matters now.",
    "Certification name",
  ),
  postTemplate(
    "projects",
    "Projects",
    "Showcase a project with problem, approach, and outcome.",
    "Project name",
  ),
  postTemplate(
    "portfolio",
    "Portfolio",
    "Promote your portfolio with a sharp narrative hook.",
    "Portfolio focus",
  ),
  postTemplate(
    "open-to-work",
    "Open To Work",
    "Signal availability with clarity, not desperation.",
    "Target role",
  ),
];
