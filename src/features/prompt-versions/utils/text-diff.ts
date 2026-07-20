export type DiffKind = "equal" | "added" | "removed" | "modified";

export type DiffSegment = {
  id: string;
  kind: DiffKind;
  text: string;
  label: "Unchanged" | "Added" | "Removed" | "Modified";
};

function tokenize(text: string): string[] {
  return text.split(/(\s+)/).filter((part) => part.length > 0);
}

/**
 * Accessible word-level diff. Labels are included so color is not the only cue.
 */
export function buildAccessibleDiff(
  original: string,
  improved: string,
): DiffSegment[] {
  const a = tokenize(original);
  const b = tokenize(improved);
  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    Array.from({ length: m + 1 }, () => 0),
  );

  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      dp[i][j] =
        a[i] === b[j]
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const segments: DiffSegment[] = [];
  let i = 0;
  let j = 0;
  let seq = 0;

  const push = (kind: DiffKind, text: string) => {
    if (!text) return;
    const last = segments[segments.length - 1];
    if (last && last.kind === kind) {
      last.text += text;
      return;
    }
    segments.push({
      id: `diff-${seq++}`,
      kind,
      text,
      label:
        kind === "equal"
          ? "Unchanged"
          : kind === "added"
            ? "Added"
            : kind === "removed"
              ? "Removed"
              : "Modified",
    });
  };

  while (i < n && j < m) {
    if (a[i] === b[j]) {
      push("equal", a[i]);
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      push("removed", a[i]);
      i += 1;
    } else {
      push("added", b[j]);
      j += 1;
    }
  }

  while (i < n) {
    push("removed", a[i]);
    i += 1;
  }
  while (j < m) {
    push("added", b[j]);
    j += 1;
  }

  // Collapse adjacent removed+added pairs into modified for readability.
  const collapsed: DiffSegment[] = [];
  for (let index = 0; index < segments.length; index += 1) {
    const current = segments[index];
    const next = segments[index + 1];
    if (current.kind === "removed" && next?.kind === "added") {
      collapsed.push({
        id: `diff-mod-${index}`,
        kind: "modified",
        text: `${current.text} → ${next.text}`,
        label: "Modified",
      });
      index += 1;
      continue;
    }
    collapsed.push(current);
  }

  return collapsed;
}

export function scoreDelta(
  before: number | null | undefined,
  after: number | null | undefined,
) {
  if (typeof before !== "number" || typeof after !== "number") return null;
  return after - before;
}
