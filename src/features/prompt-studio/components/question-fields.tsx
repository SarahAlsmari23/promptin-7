"use client";

import type { ChangeEvent, ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/cn";
import type {
  AnswerValue,
  InterviewQuestion,
} from "@/features/prompt-studio/types";

type FieldProps = {
  question: InterviewQuestion;
  value: AnswerValue | undefined;
  error?: string | null;
  onChange: (value: AnswerValue) => void;
};

function FieldShell({
  question,
  error,
  children,
}: {
  question: InterviewQuestion;
  error?: string | null;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Label htmlFor={question.id} className="text-sm text-[#0a1a2f]">
            {question.label}
            {question.required ? (
              <span className="ml-1 text-[#0A66C2]">*</span>
            ) : (
              <span className="ml-2 text-[11px] font-medium text-[#8a97a8]">
                Optional
              </span>
            )}
          </Label>
          {question.description ? (
            <p className="mt-1 text-xs text-[#8a97a8]">
              {question.description}
            </p>
          ) : null}
        </div>
      </div>
      {children}
      {error ? <p className="text-xs text-red-500">{error}</p> : null}
    </div>
  );
}

export function ShortTextField({
  question,
  value,
  error,
  onChange,
}: FieldProps) {
  return (
    <FieldShell question={question} error={error}>
      <Input
        id={question.id}
        value={typeof value === "string" ? value : ""}
        placeholder={question.placeholder}
        maxLength={question.maxLength}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-xl"
        aria-invalid={Boolean(error)}
      />
    </FieldShell>
  );
}

export function LongTextField({
  question,
  value,
  error,
  onChange,
}: FieldProps) {
  const text = typeof value === "string" ? value : "";
  return (
    <FieldShell question={question} error={error}>
      <textarea
        id={question.id}
        value={text}
        placeholder={question.placeholder}
        maxLength={question.maxLength}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        className={cn(
          "border-input bg-background w-full rounded-xl border px-3 py-2.5 text-sm outline-none",
          "focus-visible:ring-ring focus-visible:ring-2",
          error && "border-red-300",
        )}
        aria-invalid={Boolean(error)}
      />
      {question.maxLength ? (
        <p className="text-right text-[11px] text-[#8a97a8]">
          {text.length}/{question.maxLength}
        </p>
      ) : null}
    </FieldShell>
  );
}

export function SelectField({ question, value, error, onChange }: FieldProps) {
  return (
    <FieldShell question={question} error={error}>
      <select
        id={question.id}
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value)}
        className="border-input bg-background h-11 w-full rounded-xl border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#0A66C2]/30"
      >
        <option value="">Select an option</option>
        {question.options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function RadioField({ question, value, error, onChange }: FieldProps) {
  return (
    <FieldShell question={question} error={error}>
      <div className="grid gap-2 sm:grid-cols-2">
        {question.options?.map((option) => {
          const active = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={cn(
                "rounded-xl border px-3 py-3 text-left text-sm transition-all",
                active
                  ? "border-[#0A66C2]/35 bg-[#0A66C2]/[0.06] text-[#0A66C2] shadow-[0_10px_24px_-20px_rgba(10,102,194,0.8)]"
                  : "border-[#0a1a2f]/8 bg-white text-[#0a1a2f] hover:border-[#0A66C2]/20",
              )}
            >
              <span className="font-semibold">{option.label}</span>
              {option.description ? (
                <span className="mt-1 block text-xs text-[#8a97a8]">
                  {option.description}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </FieldShell>
  );
}

export function MultiSelectField({
  question,
  value,
  error,
  onChange,
}: FieldProps) {
  const selected = Array.isArray(value) ? value : [];
  return (
    <FieldShell question={question} error={error}>
      <div className="flex flex-wrap gap-2">
        {question.options?.map((option) => {
          const active = selected.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onChange(
                  active
                    ? selected.filter((item) => item !== option.value)
                    : [...selected, option.value],
                );
              }}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
                active
                  ? "border-[#0A66C2] bg-[#0A66C2] text-white"
                  : "border-[#0a1a2f]/10 bg-white text-[#5a6b81] hover:border-[#0A66C2]/25",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </FieldShell>
  );
}

export function TagsField({ question, value, error, onChange }: FieldProps) {
  const tags = Array.isArray(value) ? value : [];
  return (
    <FieldShell question={question} error={error}>
      <div className="rounded-xl border border-[#0a1a2f]/10 bg-white p-3">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onChange(tags.filter((item) => item !== tag))}
              className="rounded-full bg-[#0A66C2]/10 px-2.5 py-1 text-[11px] font-semibold text-[#0A66C2]"
            >
              {tag} ×
            </button>
          ))}
        </div>
        <Input
          id={question.id}
          placeholder={question.placeholder ?? "Type and press Enter"}
          className="h-10 rounded-xl border-0 bg-[#f8fafc] shadow-none"
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            const next = event.currentTarget.value.trim();
            if (!next) return;
            if (question.maxTags && tags.length >= question.maxTags) return;
            if (tags.includes(next)) return;
            onChange([...tags, next]);
            event.currentTarget.value = "";
          }}
        />
      </div>
    </FieldShell>
  );
}

export function CheckboxField({
  question,
  value,
  error,
  onChange,
}: FieldProps) {
  const checked = Boolean(value);
  return (
    <div className="space-y-2">
      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#0a1a2f]/8 bg-white px-3 py-3">
        <input
          id={question.id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="mt-0.5 size-4 rounded border-[#0a1a2f]/20"
        />
        <span>
          <span className="text-sm font-medium text-[#0a1a2f]">
            {question.label}
            {question.required ? (
              <span className="ml-1 text-[#0A66C2]">*</span>
            ) : null}
          </span>
          {question.description ? (
            <span className="mt-1 block text-xs text-[#8a97a8]">
              {question.description}
            </span>
          ) : null}
        </span>
      </label>
      {error ? <p className="text-xs text-red-500">{error}</p> : null}
    </div>
  );
}

export function DateField({ question, value, error, onChange }: FieldProps) {
  return (
    <FieldShell question={question} error={error}>
      <Input
        id={question.id}
        type="date"
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-xl"
      />
    </FieldShell>
  );
}

export function FileUploadField({
  question,
  value,
  error,
  onChange,
}: FieldProps) {
  const file =
    value && typeof value === "object" && "name" in value ? value : null;

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.files?.[0];
    if (!next) {
      onChange(null);
      return;
    }
    onChange({ name: next.name, size: next.size });
  };

  return (
    <FieldShell question={question} error={error}>
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#0A66C2]/25 bg-[#0A66C2]/[0.03] px-4 py-8 text-center transition-colors hover:bg-[#0A66C2]/[0.06]">
        <input
          id={question.id}
          type="file"
          accept={question.accept}
          className="hidden"
          onChange={onFile}
        />
        <span className="text-sm font-semibold text-[#0A66C2]">
          {file ? file.name : "Choose a file"}
        </span>
        <span className="mt-1 text-xs text-[#8a97a8]">
          UI only — nothing is uploaded yet
        </span>
      </label>
    </FieldShell>
  );
}
