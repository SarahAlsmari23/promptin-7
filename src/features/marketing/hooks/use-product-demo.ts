"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

import type { PromptWizardViewState } from "@/features/workspace/components/prompt-wizard-workspace";
import {
  DEMO_FIELD_SEQUENCE,
  DEMO_WIZARD_FIELDS,
  type WizardField,
} from "@/features/workspace/lib/constants";

export type DemoCursor = {
  x: number;
  y: number;
  visible: boolean;
  clicking: boolean;
};

type ProductDemoOptions = {
  enabled?: boolean;
};

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = window.setTimeout(() => resolve(), ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });

function createBaseFields(): WizardField[] {
  return DEMO_WIZARD_FIELDS.map((field) => ({ ...field }));
}

function createCompletedFields(): WizardField[] {
  return createBaseFields().map((field) => {
    const match = DEMO_FIELD_SEQUENCE.find((item) => item.id === field.id);
    return match ? { ...field, value: match.value } : field;
  });
}

function createIdleView(): PromptWizardViewState {
  return {
    highlightedFieldId: null,
    openFieldId: null,
    generateHighlighted: false,
    generating: false,
    scoreActive: false,
    recruiterVisible: false,
    revealedModels: {},
    successVisible: false,
    copyHighlighted: false,
  };
}

export function useProductDemo(
  containerRef: React.RefObject<HTMLElement | null>,
  { enabled = true }: ProductDemoOptions = {},
) {
  const reduceMotion = useReducedMotion();
  const [fields, setFields] = useState<WizardField[]>(createBaseFields);
  const [view, setView] = useState<PromptWizardViewState>(createIdleView);
  const [cursor, setCursor] = useState<DemoCursor>({
    x: 40,
    y: 40,
    visible: false,
    clicking: false,
  });
  const runningRef = useRef(false);

  const moveCursorTo = useCallback(
    async (target: string, signal: AbortSignal) => {
      const container = containerRef.current;
      const element = container?.querySelector(
        `[data-demo-target="${target}"]`,
      ) as HTMLElement | null;

      if (!container || !element) return;

      const containerBox = container.getBoundingClientRect();
      const targetBox = element.getBoundingClientRect();

      setCursor({
        x: targetBox.left - containerBox.left + targetBox.width * 0.65,
        y: targetBox.top - containerBox.top + targetBox.height * 0.55,
        visible: true,
        clicking: false,
      });

      await wait(reduceMotion ? 0 : 480, signal);
    },
    [containerRef, reduceMotion],
  );

  const clickCursor = useCallback(
    async (signal: AbortSignal) => {
      setCursor((current) => ({ ...current, clicking: true }));
      await wait(reduceMotion ? 0 : 150, signal);
      setCursor((current) => ({ ...current, clicking: false }));
    },
    [reduceMotion],
  );

  const fillField = useCallback(
    async (fieldId: string, value: string, signal: AbortSignal) => {
      await moveCursorTo(fieldId, signal);
      setView((current) => ({
        ...current,
        highlightedFieldId: fieldId,
        openFieldId: fieldId,
      }));
      await clickCursor(signal);
      await wait(220, signal);

      setFields((current) =>
        current.map((field) =>
          field.id === fieldId ? { ...field, value } : field,
        ),
      );
      setView((current) => ({
        ...current,
        openFieldId: null,
      }));
      await wait(320, signal);
      setView((current) => ({
        ...current,
        highlightedFieldId: null,
      }));
    },
    [clickCursor, moveCursorTo],
  );

  const runLoop = useCallback(
    async (signal: AbortSignal) => {
      if (reduceMotion || !enabled) {
        setFields(createCompletedFields());
        setView({
          ...createIdleView(),
          scoreActive: true,
          recruiterVisible: true,
          revealedModels: { gpt: true, gemini: true, consensus: true },
          successVisible: true,
          copyHighlighted: true,
        });
        setCursor((current) => ({ ...current, visible: false }));
        return;
      }

      while (!signal.aborted) {
        setFields(createBaseFields());
        setView(createIdleView());
        setCursor({ x: 48, y: 90, visible: true, clicking: false });
        await wait(650, signal);

        for (const step of DEMO_FIELD_SEQUENCE) {
          await fillField(step.id, step.value, signal);
        }

        await moveCursorTo("generate", signal);
        setView((current) => ({
          ...current,
          generateHighlighted: true,
        }));
        await clickCursor(signal);

        setView((current) => ({
          ...current,
          generateHighlighted: false,
          generating: true,
          scoreActive: false,
          recruiterVisible: false,
          revealedModels: {},
          successVisible: false,
          copyHighlighted: false,
        }));
        await wait(1100, signal);

        setView((current) => ({
          ...current,
          generating: false,
          scoreActive: true,
        }));
        await wait(1300, signal);

        setView((current) => ({
          ...current,
          recruiterVisible: true,
        }));
        await wait(420, signal);

        setView((current) => ({
          ...current,
          revealedModels: { gpt: true },
        }));
        await wait(380, signal);

        setView((current) => ({
          ...current,
          revealedModels: { gpt: true, gemini: true },
        }));
        await wait(380, signal);

        setView((current) => ({
          ...current,
          revealedModels: { gpt: true, gemini: true, consensus: true },
        }));
        await wait(420, signal);

        setView((current) => ({
          ...current,
          successVisible: true,
        }));
        await wait(380, signal);

        await moveCursorTo("copy", signal);
        setView((current) => ({
          ...current,
          copyHighlighted: true,
        }));
        await clickCursor(signal);
        await wait(2100, signal);
      }
    },
    [clickCursor, enabled, fillField, moveCursorTo, reduceMotion],
  );

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();
    runningRef.current = true;

    runLoop(controller.signal).catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
    });

    return () => {
      runningRef.current = false;
      controller.abort();
    };
  }, [enabled, runLoop]);

  return { view, cursor, fields };
}
