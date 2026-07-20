"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type AnalyzerHandoffState = {
  prompt: string;
  source: "manual" | "studio" | "preview" | "library" | null;
  setHandoffPrompt: (
    prompt: string,
    source?: "manual" | "studio" | "preview" | "library",
  ) => void;
  clearHandoff: () => void;
};

export const useAnalyzerHandoffStore = create<AnalyzerHandoffState>()(
  persist(
    (set) => ({
      prompt: "",
      source: null,
      setHandoffPrompt: (prompt, source = "preview") => set({ prompt, source }),
      clearHandoff: () => set({ prompt: "", source: null }),
    }),
    {
      name: "promptin-analyzer-handoff",
      partialize: (state) => ({
        prompt: state.prompt,
        source: state.source,
      }),
    },
  ),
);
