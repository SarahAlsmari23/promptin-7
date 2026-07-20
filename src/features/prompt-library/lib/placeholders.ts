import type {
  LibraryPlaceholder,
  LibraryTemplate,
  LibraryVariant,
} from "@/features/prompt-library/types";

const PLACEHOLDER_RE = /\[([^\]]+)\]/g;

export function extractPlaceholdersFromBody(body: string): string[] {
  const names: string[] = [];
  const seen = new Set<string>();
  for (const match of body.matchAll(PLACEHOLDER_RE)) {
    const name = match[1]?.trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(name);
  }
  return names;
}

export function fillPlaceholders(
  body: string,
  values: Record<string, string>,
): string {
  return body.replace(PLACEHOLDER_RE, (full, name: string) => {
    const key = name.trim().toLowerCase();
    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const direct = values[slug]?.trim();
    if (direct) return direct;

    const byLabel = Object.entries(values).find(
      ([id]) =>
        id.toLowerCase() === key ||
        id.toLowerCase().replace(/-/g, " ") === key ||
        id.toLowerCase() === slug,
    );
    if (byLabel?.[1]?.trim()) return byLabel[1].trim();

    return full;
  });
}

export function inputsForVariant(
  template: LibraryTemplate,
  variant: LibraryVariant,
): { required: LibraryPlaceholder[]; optional: LibraryPlaceholder[] } {
  const names = extractPlaceholdersFromBody(variant.body);
  const catalog = [...template.required_inputs, ...template.optional_inputs];
  const byLabel = new Map(
    catalog.map((input) => [input.label.toLowerCase(), input]),
  );

  const required: LibraryPlaceholder[] = [];
  const optional: LibraryPlaceholder[] = [];

  for (const name of names) {
    const existing = byLabel.get(name.toLowerCase());
    const entry: LibraryPlaceholder = existing ?? {
      id: name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
      label: name,
      placeholder: `[${name}]`,
      type: /paste|describe|explain|message|post/i.test(name)
        ? "long_text"
        : "text",
      description: `Provide ${name}.`,
    };
    if (name.toLowerCase().includes("optional")) {
      optional.push(entry);
    } else {
      required.push(entry);
    }
  }

  return { required, optional };
}
