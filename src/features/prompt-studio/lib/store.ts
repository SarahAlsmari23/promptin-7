"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import { getTemplateById } from "@/features/prompt-studio/config/templates";
import type {
  AnswerMap,
  AnswerValue,
  CategoryId,
  StudioStep,
} from "@/features/prompt-studio/types";

type PromptStudioState = {
  step: StudioStep;
  categoryId: CategoryId | null;
  templateId: string | null;
  sectionIndex: number;
  answers: AnswerMap;
  lastSavedAt: string | null;
  setStep: (step: StudioStep) => void;
  selectCategory: (categoryId: CategoryId) => void;
  selectTemplate: (templateId: string) => void;
  setAnswer: (questionId: string, value: AnswerValue) => void;
  setSectionIndex: (index: number) => void;
  goNextSection: () => void;
  goPrevSection: () => void;
  jumpToSection: (sectionId: string) => void;
  resetStudio: () => void;
  touchSave: () => void;
  applyLibraryHandoff: (input: {
    categoryId: CategoryId;
    templateId: string;
    answers: AnswerMap;
  }) => void;
};

const initialState = {
  step: "category" as StudioStep,
  categoryId: null as CategoryId | null,
  templateId: null as string | null,
  sectionIndex: 0,
  answers: {} as AnswerMap,
  lastSavedAt: null as string | null,
};

export const usePromptStudioStore = create<PromptStudioState>()(
  persist(
    (set, get) => ({
      ...initialState,
      setStep: (step) => set({ step }),
      selectCategory: (categoryId) =>
        set({
          categoryId,
          templateId: null,
          sectionIndex: 0,
          answers: {},
          step: "template",
          lastSavedAt: new Date().toISOString(),
        }),
      selectTemplate: (templateId) =>
        set({
          templateId,
          sectionIndex: 0,
          answers: {},
          step: "interview",
          lastSavedAt: new Date().toISOString(),
        }),
      setAnswer: (questionId, value) =>
        set((state) => ({
          answers: { ...state.answers, [questionId]: value },
          lastSavedAt: new Date().toISOString(),
        })),
      setSectionIndex: (sectionIndex) => set({ sectionIndex }),
      goNextSection: () => {
        const { templateId, sectionIndex } = get();
        const template = templateId ? getTemplateById(templateId) : undefined;
        if (!template) return;
        if (sectionIndex >= template.sections.length - 1) {
          set({ step: "review", lastSavedAt: new Date().toISOString() });
          return;
        }
        set({
          sectionIndex: sectionIndex + 1,
          lastSavedAt: new Date().toISOString(),
        });
      },
      goPrevSection: () => {
        const { sectionIndex, step } = get();
        if (step === "review") {
          const templateId = get().templateId;
          const template = templateId ? getTemplateById(templateId) : undefined;
          set({
            step: "interview",
            sectionIndex: Math.max((template?.sections.length ?? 1) - 1, 0),
          });
          return;
        }
        if (sectionIndex <= 0) {
          set({ step: "template" });
          return;
        }
        set({ sectionIndex: sectionIndex - 1 });
      },
      jumpToSection: (sectionId) => {
        const templateId = get().templateId;
        const template = templateId ? getTemplateById(templateId) : undefined;
        if (!template) return;
        const index = template.sections.findIndex(
          (section) => section.id === sectionId,
        );
        if (index < 0) return;
        set({ step: "interview", sectionIndex: index });
      },
      resetStudio: () => set({ ...initialState }),
      touchSave: () => set({ lastSavedAt: new Date().toISOString() }),
      applyLibraryHandoff: ({ categoryId, templateId, answers }) =>
        set({
          categoryId,
          templateId,
          sectionIndex: 0,
          answers,
          step: "interview",
          lastSavedAt: new Date().toISOString(),
        }),
    }),
    {
      name: "promptin-prompt-studio",
      partialize: (state) => ({
        step: state.step,
        categoryId: state.categoryId,
        templateId: state.templateId,
        sectionIndex: state.sectionIndex,
        answers: state.answers,
        lastSavedAt: state.lastSavedAt,
      }),
    },
  ),
);
