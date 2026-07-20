import {
  baseTemplate,
  customizationSection,
  optional,
  q,
  section,
} from "@/features/prompt-studio/config/helpers";

export const graduationTemplate = baseTemplate({
  id: "graduation",
  categoryId: "linkedin-posts",
  title: "Graduation",
  description:
    "Announce your graduation with proof, gratitude, and a clear next step.",
  estimatedMinutes: 4,
  promptMetadata: {
    goal: "graduation-announcement",
    toneDefault: "confident",
    audienceDefault: "recruiters",
    platform: "linkedin",
  },
  sections: [
    section(
      "education",
      "Education",
      [
        q({
          id: "university",
          type: "short_text",
          label: "University or institution",
          placeholder: "e.g. King Saud University",
        }),
        q({
          id: "degree",
          type: "short_text",
          label: "Degree / major",
          placeholder: "e.g. BSc Computer Science",
        }),
        q({
          id: "graduation-date",
          type: "date",
          label: "Graduation date",
        }),
        optional({
          id: "honors",
          type: "tags",
          label: "Honors or distinctions",
          placeholder: "Add a tag and press Enter",
          maxTags: 5,
        }),
      ],
      "Anchor the announcement in your academic journey.",
    ),
    section(
      "projects",
      "Projects",
      [
        q({
          id: "flagship-project",
          type: "short_text",
          label: "One project you’re proud of",
          placeholder: "e.g. Fintech dashboard used by 200 students",
        }),
        q({
          id: "project-impact",
          type: "long_text",
          label: "What changed because of it?",
          placeholder: "Outcome, metric, or shipped result…",
          maxLength: 320,
        }),
        optional({
          id: "tech-stack",
          type: "multi_select",
          label: "Skills demonstrated",
          options: [
            { value: "frontend", label: "Frontend" },
            { value: "backend", label: "Backend" },
            { value: "ai", label: "AI / ML" },
            { value: "design", label: "Product design" },
            { value: "data", label: "Data" },
            { value: "leadership", label: "Leadership" },
          ],
        }),
      ],
      "Lead with proof recruiters can scan in seconds.",
    ),
    section(
      "achievements",
      "Achievements",
      [
        q({
          id: "top-wins",
          type: "long_text",
          label: "Top 1–2 achievements",
          placeholder: "Internships, awards, open-source, competitions…",
          maxLength: 360,
        }),
        optional({
          id: "proof-link",
          type: "short_text",
          label: "Portfolio or project link",
          placeholder: "https://…",
        }),
        optional({
          id: "attachment",
          type: "file_upload",
          label: "Optional media",
          description: "UI only for now — files are not uploaded.",
          accept: "image/*,.pdf",
        }),
      ],
      "Add credibility without sounding like a resume dump.",
    ),
    customizationSection([
      q({
        id: "next-step",
        type: "radio",
        label: "What should readers do next?",
        options: [
          { value: "connect", label: "Connect with me" },
          { value: "hire", label: "Reach out about roles" },
          { value: "celebrate", label: "Just celebrate with me" },
          { value: "portfolio", label: "Check my portfolio" },
        ],
      }),
    ]),
  ],
});
