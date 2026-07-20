import {
  baseTemplate,
  customizationSection,
  optional,
  q,
  section,
} from "@/features/prompt-studio/config/helpers";
import type { TemplateConfig } from "@/features/prompt-studio/types";

function outreachTemplate(
  id: string,
  title: string,
  description: string,
): TemplateConfig {
  return baseTemplate({
    id,
    categoryId: "networking",
    title,
    description,
    estimatedMinutes: 3,
    promptMetadata: { goal: id, platform: "linkedin" },
    sections: [
      section("recipient", "Recipient", [
        q({
          id: "recipient-role",
          type: "short_text",
          label: "Who are you writing to?",
          placeholder: "Name, role, or company",
        }),
        q({
          id: "why-them",
          type: "long_text",
          label: "Why this person?",
          placeholder: "Be specific — shared interest, their work, a mutual…",
          maxLength: 280,
        }),
      ]),
      section("ask", "Your ask", [
        q({
          id: "intent",
          type: "radio",
          label: "Primary intent",
          options: [
            { value: "intro", label: "Introduction" },
            { value: "advice", label: "Advice" },
            { value: "referral", label: "Referral" },
            { value: "follow-up", label: "Follow-up" },
          ],
        }),
        q({
          id: "message-goal",
          type: "long_text",
          label: "What do you want them to do?",
          maxLength: 240,
        }),
        optional({
          id: "context",
          type: "short_text",
          label: "Relevant context or link",
        }),
      ]),
      customizationSection([
        q({
          id: "length",
          type: "select",
          label: "Message length",
          options: [
            { value: "short", label: "Short (under 80 words)" },
            { value: "medium", label: "Medium" },
            { value: "detailed", label: "Detailed" },
          ],
        }),
      ]),
    ],
  });
}

export const networkingTemplates: TemplateConfig[] = [
  outreachTemplate(
    "recruiter-message",
    "Recruiter Message",
    "Message a recruiter with clarity and respect for their time.",
  ),
  outreachTemplate(
    "connection-request",
    "Connection Request",
    "Write a connection note that earns an accept.",
  ),
  outreachTemplate(
    "referral",
    "Referral",
    "Ask for a referral without making it awkward.",
  ),
  outreachTemplate(
    "follow-up",
    "Follow-up",
    "Follow up after an interview, event, or intro.",
  ),
];
