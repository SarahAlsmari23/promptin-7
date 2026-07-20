export type QuestionType =
  | "short_text"
  | "long_text"
  | "select"
  | "multi_select"
  | "tags"
  | "radio"
  | "checkbox"
  | "date"
  | "file_upload";

export type QuestionOption = {
  value: string;
  label: string;
  description?: string;
};

export type InterviewQuestion = {
  id: string;
  type: QuestionType;
  label: string;
  description?: string;
  placeholder?: string;
  required?: boolean;
  options?: QuestionOption[];
  maxLength?: number;
  maxTags?: number;
  accept?: string;
};

export type InterviewSection = {
  id: string;
  title: string;
  description?: string;
  questions: InterviewQuestion[];
};

export type CategoryId =
  "linkedin-posts" | "linkedin-profile" | "networking" | "career";

export type StudioCategory = {
  id: CategoryId;
  title: string;
  description: string;
  estimatedMinutes: number;
};

export type TemplateConfig = {
  id: string;
  categoryId: CategoryId;
  title: string;
  description: string;
  estimatedMinutes: number;
  sections: InterviewSection[];
  promptMetadata?: {
    goal?: string;
    toneDefault?: string;
    audienceDefault?: string;
    platform?: string;
  };
};

export type AnswerValue =
  string | string[] | boolean | null | { name: string; size?: number };

export type AnswerMap = Record<string, AnswerValue>;

export type StudioStep = "category" | "template" | "interview" | "review";
