"use client";

import {
  CheckboxField,
  DateField,
  FileUploadField,
  LongTextField,
  MultiSelectField,
  RadioField,
  SelectField,
  ShortTextField,
  TagsField,
} from "@/features/prompt-studio/components/question-fields";
import type {
  AnswerValue,
  InterviewQuestion,
} from "@/features/prompt-studio/types";

type QuestionRendererProps = {
  question: InterviewQuestion;
  value: AnswerValue | undefined;
  error?: string | null;
  onChange: (value: AnswerValue) => void;
};

export function QuestionRenderer({
  question,
  value,
  error,
  onChange,
}: QuestionRendererProps) {
  const props = { question, value, error, onChange };

  switch (question.type) {
    case "short_text":
      return <ShortTextField {...props} />;
    case "long_text":
      return <LongTextField {...props} />;
    case "select":
      return <SelectField {...props} />;
    case "multi_select":
      return <MultiSelectField {...props} />;
    case "tags":
      return <TagsField {...props} />;
    case "radio":
      return <RadioField {...props} />;
    case "checkbox":
      return <CheckboxField {...props} />;
    case "date":
      return <DateField {...props} />;
    case "file_upload":
      return <FileUploadField {...props} />;
    default:
      return null;
  }
}
