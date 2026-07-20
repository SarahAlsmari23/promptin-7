import {
  baseTemplate,
  customizationSection,
  optional,
  q,
  section,
} from "@/features/prompt-studio/config/helpers";
import type { TemplateConfig } from "@/features/prompt-studio/types";

export const linkedInProfileTemplates: TemplateConfig[] = [
  baseTemplate({
    id: "headline",
    categoryId: "linkedin-profile",
    title: "Headline",
    description:
      "Craft a scannable headline that sells your value in one line.",
    estimatedMinutes: 3,
    sections: [
      section("identity", "Identity", [
        q({
          id: "role",
          type: "short_text",
          label: "Current or target role",
          placeholder: "e.g. Frontend Engineer",
        }),
        q({
          id: "niche",
          type: "short_text",
          label: "Domain or specialty",
          placeholder: "e.g. AI products · Fintech",
        }),
        q({
          id: "proof",
          type: "short_text",
          label: "One proof point",
          placeholder: "e.g. Shipped dashboards used by 10k users",
        }),
      ]),
      customizationSection([
        q({
          id: "style",
          type: "radio",
          label: "Headline style",
          options: [
            { value: "role-first", label: "Role first" },
            { value: "outcome-first", label: "Outcome first" },
            { value: "mission-first", label: "Mission first" },
          ],
        }),
      ]),
    ],
  }),
  baseTemplate({
    id: "about",
    categoryId: "linkedin-profile",
    title: "About",
    description:
      "Write an About section that sounds like you — not a template.",
    estimatedMinutes: 5,
    sections: [
      section("story", "Your story", [
        q({
          id: "who",
          type: "long_text",
          label: "Who are you in one paragraph?",
          maxLength: 400,
        }),
        q({
          id: "strengths",
          type: "multi_select",
          label: "Core strengths",
          options: [
            { value: "building", label: "Building products" },
            { value: "research", label: "Research & analysis" },
            { value: "communication", label: "Communication" },
            { value: "leadership", label: "Leadership" },
            { value: "design", label: "Design sense" },
          ],
        }),
      ]),
      section("proof", "Proof", [
        q({
          id: "highlights",
          type: "long_text",
          label: "2–3 highlights",
          maxLength: 360,
        }),
        optional({
          id: "looking-for",
          type: "short_text",
          label: "What you’re looking for next",
        }),
      ]),
      customizationSection(),
    ],
  }),
  baseTemplate({
    id: "experience",
    categoryId: "linkedin-profile",
    title: "Experience",
    description: "Rewrite an experience bullet set for impact and clarity.",
    estimatedMinutes: 5,
    sections: [
      section("role", "Role details", [
        q({
          id: "company",
          type: "short_text",
          label: "Company",
        }),
        q({
          id: "title",
          type: "short_text",
          label: "Title",
        }),
        q({
          id: "dates",
          type: "short_text",
          label: "Date range",
          placeholder: "Jun 2024 – Present",
        }),
      ]),
      section("impact", "Impact", [
        q({
          id: "responsibilities",
          type: "long_text",
          label: "What you owned",
          maxLength: 400,
        }),
        q({
          id: "results",
          type: "long_text",
          label: "Results & metrics",
          maxLength: 320,
        }),
        optional({
          id: "tools",
          type: "tags",
          label: "Tools & stack",
          maxTags: 8,
        }),
      ]),
      customizationSection(),
    ],
  }),
  baseTemplate({
    id: "skills",
    categoryId: "linkedin-profile",
    title: "Skills",
    description: "Prioritize skills that match the roles you want.",
    estimatedMinutes: 3,
    sections: [
      section("skills", "Skill map", [
        q({
          id: "primary-skills",
          type: "tags",
          label: "Primary skills",
          maxTags: 8,
          required: true,
        }),
        optional({
          id: "secondary-skills",
          type: "tags",
          label: "Secondary skills",
          maxTags: 8,
        }),
        q({
          id: "target-roles",
          type: "multi_select",
          label: "Roles you’re targeting",
          options: [
            { value: "swe", label: "Software Engineer" },
            { value: "pm", label: "Product Manager" },
            { value: "design", label: "Product Designer" },
            { value: "data", label: "Data / AI" },
            { value: "marketing", label: "Marketing" },
          ],
        }),
      ]),
      customizationSection(),
    ],
  }),
];
