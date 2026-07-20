"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";

import { PromptCard } from "@/features/prompt-library/components/prompt-card";
import { PromptPreviewDrawer } from "@/features/prompt-library/components/prompt-preview-drawer";
import {
  LIBRARY_CATALOG,
  listLibraryTemplates,
} from "@/features/prompt-library/data/catalog";
import type { LibraryTemplate } from "@/features/prompt-library/types";
import { SectionHeading } from "@/features/marketing/components/primitives";
import {
  fadeUp,
  staggerContainer,
  viewportOnce,
} from "@/features/marketing/lib/motion";

export const SHOWCASE_SIZE = 6;

/**
 * Picks 6 prompts to showcase: featured first, then popular, then the
 * catalog's demo-recommended set, then whatever's left — so the section
 * always has 6 templates even on a catalog with few featured/popular items.
 * Reads the same catalog the real Prompt Library page reads, so future
 * catalog updates show up here automatically.
 */
function pickShowcaseTemplates(): LibraryTemplate[] {
  const all = listLibraryTemplates();
  const byId = new Map(all.map((template) => [template.id, template]));
  const picked: LibraryTemplate[] = [];
  const seen = new Set<string>();

  const addFrom = (candidates: Array<LibraryTemplate | undefined>) => {
    for (const template of candidates) {
      if (!template || picked.length >= SHOWCASE_SIZE) continue;
      if (seen.has(template.id)) continue;
      seen.add(template.id);
      picked.push(template);
    }
  };

  addFrom(all.filter((template) => template.featured));
  addFrom(all.filter((template) => template.popular));
  addFrom(LIBRARY_CATALOG.recommendedForDemo.map((id) => byId.get(id)));
  addFrom(all);

  return picked.slice(0, SHOWCASE_SIZE);
}

const SHOWCASE_TEMPLATES = pickShowcaseTemplates();

export function PromptLibraryShowcase() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected =
    SHOWCASE_TEMPLATES.find((template) => template.id === selectedId) ?? null;

  const promptSignUp = (message: string) => {
    toast.message(message, {
      description: "Create a free PromptIn account to unlock this.",
    });
  };

  return (
    <section id="prompt-library-showcase" className="relative py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading
          eyebrow="Prompt Library"
          title="Explore Our Prompt Library"
          description="Discover professionally crafted prompts before creating your account."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {SHOWCASE_TEMPLATES.map((template) => (
            <motion.div key={template.id} variants={fadeUp}>
              <PromptCard
                template={template}
                favorite={false}
                showUseButton={false}
                onOpen={() => setSelectedId(template.id)}
                onFavorite={() => promptSignUp("Sign up to save favorites")}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>

      <PromptPreviewDrawer
        template={selected}
        open={Boolean(selected)}
        favorite={false}
        onClose={() => setSelectedId(null)}
        onFavorite={() => promptSignUp("Sign up to save favorites")}
        onCopy={() => {
          /* Clipboard copy already happens inside the drawer itself. */
        }}
        onUseInStudio={() =>
          promptSignUp("Sign up to use this prompt in Prompt Studio")
        }
        onAnalyze={() =>
          promptSignUp("Sign up to analyze this prompt with Gemini + Groq")
        }
      />
    </section>
  );
}
