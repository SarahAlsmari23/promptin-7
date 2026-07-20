import { formatPrompt } from "@/features/prompt-engine/formatter/format-prompt";
import type {
  PromptSection,
  PromptSectionId,
} from "@/features/prompt-engine/types";

const NO_CONTEXT_PATTERN = /^-?\s*no additional context provided\.?$/i;
const SYNTHETIC_BACKGROUND_PATTERN = /^(template|category):/i;
/** A free-text answer at or above this length reads as a self-contained
 * sentence and doesn't need its question label attached for clarity. */
const STANDALONE_SENTENCE_MIN_LENGTH = 28;

/** Known internal-sounding fragments that appear inside otherwise natural
 * free text (role/objective), rewritten to plain language. These patterns
 * come from the fixed wording in templates/roles.ts and templates/objectives.ts
 * — stable across every category — so the rules generalize automatically to
 * future categories without per-category tuning. Extend this list as new
 * leaks show up; it never changes which information is included, only how
 * it reads. */
const INTERNAL_PHRASE_RULES: Array<{ pattern: RegExp; replace: string }> = [
  { pattern: /\.\s*Goal key:\s*([^.]+)\./gi, replace: ", with the goal of $1." },
  { pattern: /\s*prompt outcome\b/gi, replace: "" },
];

function humanizeFreeText(text: string): string {
  return INTERNAL_PHRASE_RULES.reduce(
    (acc, rule) => acc.replace(rule.pattern, rule.replace),
    text,
  );
}

function bySectionId(
  sections: PromptSection[],
  id: PromptSectionId,
): PromptSection | undefined {
  return sections.find((section) => section.id === id);
}

function stripBulletMarker(line: string): string {
  return line.replace(/^[-*]\s*/, "").trim();
}

function toLowerFirst(text: string): string {
  if (!text) return text;
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function toUpperFirst(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function endWithPeriod(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

/** Registers a value as used; returns false if it (or a near-duplicate,
 * matched on normalized text) was already stated elsewhere in the prompt. */
function claim(value: string, seenValues: Set<string>): boolean {
  const key = value.trim().toLowerCase();
  if (!key) return false;
  if (key.length >= 6 && seenValues.has(key)) return false;
  seenValues.add(key);
  return true;
}

/** Joins clauses into a natural comma/and list, lowercasing each item's lead. */
function toClauseList(items: string[]): string {
  const normalized = items.filter(Boolean).map(toLowerFirst);
  if (normalized.length === 0) return "";
  if (normalized.length === 1) return normalized[0];
  if (normalized.length === 2) return `${normalized[0]} and ${normalized[1]}`;
  return `${normalized.slice(0, -1).join(", ")}, and ${normalized[normalized.length - 1]}`;
}

function parseLabelValue(line: string): { label: string; value: string } | null {
  const match = line.match(/^([^:]{1,60}):\s*(.+)$/);
  if (!match) return null;
  const [, rawLabel, value] = match;
  return {
    label: toLowerFirst(rawLabel.trim().replace(/[?:]+$/, "")),
    value: value.trim(),
  };
}

/** role/objective read as complete natural sentences already — this fuses
 * them into one opening directive instead of two stapled-together sentences,
 * and drops the internal-sounding "Focus on creating content for: X" clause
 * (its info is already restated more naturally in the objective's own task
 * sentence). Fully generic: it only relies on the fixed wording shape that
 * templates/roles.ts and templates/objectives.ts always produce, regardless
 * of category. */
function compileOpening(
  role: PromptSection | undefined,
  objective: PromptSection | undefined,
): string {
  const personaRaw = role
    ? role.content.split(/\.\s*Focus on creating content for:/i)[0]
    : "";
  const persona = personaRaw.replace(/^you are\s+/i, "").trim();

  const objectiveClean = objective ? humanizeFreeText(objective.content) : "";
  const splitIdx = objectiveClean.indexOf(". ");
  const taskSentence = (
    splitIdx >= 0 ? objectiveClean.slice(0, splitIdx) : objectiveClean
  ).replace(/\.$/, "");
  const restOfObjective =
    splitIdx >= 0 ? objectiveClean.slice(splitIdx + 2).trim() : "";

  let opening = "";
  if (persona && taskSentence) {
    opening = endWithPeriod(`As ${persona}, ${toLowerFirst(taskSentence)}`);
  } else if (taskSentence) {
    opening = endWithPeriod(taskSentence);
  } else if (persona) {
    opening = endWithPeriod(`You are ${persona}`);
  }

  const rest = restOfObjective ? endWithPeriod(restOfObjective) : "";
  return [opening, rest].filter(Boolean).join(" ");
}

function compileBackground(
  section: PromptSection | undefined,
  seenValues: Set<string>,
): string {
  if (!section) return "";
  const rawLines = section.content
    .split("\n")
    .map(stripBulletMarker)
    .filter(Boolean);
  const isSyntheticFallback =
    rawLines.length > 0 &&
    rawLines.every((line) => SYNTHETIC_BACKGROUND_PATTERN.test(line));
  if (isSyntheticFallback) return "";

  const clauses = rawLines.filter((line) => claim(line, seenValues));
  if (clauses.length === 0) return "";
  return endWithPeriod(`Relevant details: ${toClauseList(clauses)}`);
}

/** Context answers vary per category, so this can't be hand-tuned per field
 * name. Instead it uses a generic, length-based heuristic: a long free-text
 * answer already reads as a complete sentence and is stated on its own; a
 * short answer (a selected option, a name, a single fact) keeps its question
 * label attached for clarity. Interview section titles (e.g. "Recipient",
 * "Your ask") are dropped entirely — they're wizard-internal structure, not
 * something the compiled prompt should surface. */
function compileContext(
  section: PromptSection | undefined,
  seenValues: Set<string>,
): string {
  if (!section) return "";
  const raw = section.content.trim();
  if (!raw || NO_CONTEXT_PATTERN.test(raw)) return "";

  const sentences: string[] = [];
  const shortClauses: string[] = [];

  raw
    .split(/\n\n+/)
    .flatMap((block) => block.split("\n").slice(1))
    .map(stripBulletMarker)
    .filter(Boolean)
    .forEach((line) => {
      const parsed = parseLabelValue(line);
      const value = parsed ? parsed.value : line;
      if (!claim(value, seenValues)) return;

      if (value.length >= STANDALONE_SENTENCE_MIN_LENGTH) {
        sentences.push(endWithPeriod(value));
      } else if (parsed) {
        shortClauses.push(`${parsed.label} — ${value}`);
      } else {
        sentences.push(endWithPeriod(value));
      }
    });

  const parts = [...sentences];
  if (shortClauses.length > 0) {
    parts.push(endWithPeriod(`Additional details: ${toClauseList(shortClauses)}`));
  }
  return parts.join(" ");
}

/** STYLE always has the same four fields (Tone/Audience/Language/Voice) —
 * that shape is fixed in build-sections.ts regardless of category, so it's
 * safe to hand-tune this into a proper sentence rather than a generic list. */
function compileStyle(section: PromptSection | undefined): string {
  if (!section) return "";
  const fields = new Map<string, string>();
  section.content
    .split("\n")
    .map(stripBulletMarker)
    .filter(Boolean)
    .forEach((line) => {
      const parsed = parseLabelValue(line);
      if (parsed) fields.set(parsed.label, parsed.value);
    });

  const tone = fields.get("tone");
  const audience = fields.get("audience");
  const language = fields.get("language");
  const voice = fields.get("voice");

  // Style words describe *how to write*, not facts about the request, so
  // they aren't deduped against context — "professional" appearing once as
  // a fact and once as a tone instruction serves two different roles.
  let lead = "";
  if (tone && audience) lead = `Write in a ${tone.toLowerCase()} tone for ${audience}`;
  else if (tone) lead = `Write in a ${tone.toLowerCase()} tone`;
  else if (audience) lead = `Write for ${audience}`;

  if (lead && language) lead += `, using ${language}`;
  else if (!lead && language) lead = `Use ${language}`;

  const leadSentence = lead ? endWithPeriod(lead) : "";
  const voiceSentence = voice
    ? endWithPeriod(`Keep the voice ${toLowerFirst(voice)}`)
    : "";

  return [leadSentence, voiceSentence].filter(Boolean).join(" ");
}

/** OUTPUT and CONSTRAINTS bullets are already full imperative sentences with
 * a fixed, category-agnostic shape (build-sections.ts), so they're joined
 * directly into one directive sentence without a meta lead-in label. */
function compileImperativeList(section: PromptSection | undefined): string {
  if (!section) return "";
  const clauses = section.content
    .split("\n")
    .map(stripBulletMarker)
    .filter(Boolean);
  if (clauses.length === 0) return "";
  return endWithPeriod(toUpperFirst(toClauseList(clauses)));
}

function compileConstraints(
  section: PromptSection | undefined,
  seenValues: Set<string>,
): string {
  if (!section) return "";
  const lines = section.content
    .split("\n")
    .map(stripBulletMarker)
    .filter(Boolean);

  const plain: string[] = [];
  let extraNote: string | null = null;
  lines.forEach((line) => {
    const match = line.match(/^Extra notes:\s*(.+)$/i);
    if (match) {
      extraNote = match[1].trim();
      return;
    }
    plain.push(line);
  });

  const mainSentence =
    plain.length > 0 ? endWithPeriod(toUpperFirst(toClauseList(plain))) : "";
  const noteSentence =
    extraNote && claim(extraNote, seenValues) ? endWithPeriod(extraNote) : "";

  return [mainSentence, noteSentence].filter(Boolean).join(" ");
}

/**
 * Merges the internal structured sections (role/objective/background/context/
 * style/output/constraints) into one natural-language block with no visible
 * ROLE/OBJECTIVE/... headers — the copy-ready prompt shown to users.
 *
 * This is a true compilation, not a strip-and-staple: role+objective are
 * fused into one opening directive, internal-sounding scaffolding phrases are
 * rewritten, context answers are turned into standalone sentences or short
 * labeled clauses depending on their shape, and style/output/constraints are
 * rebuilt as directive sentences (safe to hand-tune because their bullet
 * shape is fixed by build-sections.ts regardless of category). Exact-repeat
 * values that appear in more than one field are stated once.
 *
 * Purely a display transform: it never drops unique information and never
 * touches `sections`, generation, variable replacement, or validation — those
 * keep reading the original structured `text`. Works on any template because
 * it only depends on the fixed PromptSection shape, not category-specific
 * content, so future categories need no changes here.
 */
export function compilePromptSections(sections: PromptSection[]): string {
  const role = bySectionId(sections, "role");
  const objective = bySectionId(sections, "objective");
  const seenValues = new Set<string>();

  const parts = [
    compileOpening(role, objective),
    compileBackground(bySectionId(sections, "background"), seenValues),
    compileContext(bySectionId(sections, "context"), seenValues),
    compileStyle(bySectionId(sections, "style")),
    compileImperativeList(bySectionId(sections, "output")),
    compileConstraints(bySectionId(sections, "constraints"), seenValues),
  ].filter((part) => part.trim().length > 0);

  return formatPrompt(parts.join(" "));
}
