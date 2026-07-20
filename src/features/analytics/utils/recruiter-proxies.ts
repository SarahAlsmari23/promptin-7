import { average, clamp } from "@/features/analytics/utils/stats";

export type RecruiterProxyKey =
  | "professional_tone"
  | "credibility"
  | "keyword_strength"
  | "personal_branding"
  | "call_to_action"
  | "visibility_potential"
  | "recruiter_friendliness";

const DIMENSIONS: Array<{ key: RecruiterProxyKey; label: string }> = [
  { key: "professional_tone", label: "Professional Tone" },
  { key: "credibility", label: "Credibility" },
  { key: "keyword_strength", label: "Keyword Strength" },
  { key: "personal_branding", label: "Personal Branding" },
  { key: "call_to_action", label: "Call To Action" },
  { key: "visibility_potential", label: "Visibility Potential" },
  { key: "recruiter_friendliness", label: "Recruiter Friendliness" },
];

function scorePresence(content: string, patterns: RegExp[], weight = 20) {
  const hits = patterns.reduce(
    (count, pattern) => count + (pattern.test(content) ? 1 : 0),
    0,
  );
  return clamp(hits * weight, 0, 100);
}

/** Deterministic content heuristics — not model scores. */
export function recruiterProxiesFromContent(
  content: string,
): Record<RecruiterProxyKey, number> {
  const text = content.toLowerCase();
  const hasMetrics =
    /\d+%|\d+\+|increased|reduced|improved|users|customers/i.test(content);
  const hasCta =
    /reach out|connect|comment|dm me|open to|looking for|let'?s|share|visit/i.test(
      content,
    );
  const hasRoleWords =
    /recruiter|hiring|linkedin|professional|experience|skills|impact/i.test(
      text,
    );

  return {
    professional_tone: scorePresence(text, [
      /professional/,
      /authentic/,
      /concise/,
      /avoid/,
      /tone/,
    ]),
    credibility: clamp(
      (hasMetrics ? 40 : 10) +
        scorePresence(text, [/achievement/, /result/, /impact/, /project/], 15),
      0,
      100,
    ),
    keyword_strength: scorePresence(text, [
      /skill/,
      /keyword/,
      /industry/,
      /role/,
      /experience/,
      /ai|machine learning|software|design/,
    ]),
    personal_branding: scorePresence(text, [
      /story/,
      /brand/,
      /unique/,
      /value/,
      /journey/,
      /passion/,
    ]),
    call_to_action: hasCta
      ? 82
      : scorePresence(text, [/invite/, /encourage/], 25),
    visibility_potential: clamp(
      (hasRoleWords ? 35 : 10) +
        scorePresence(
          text,
          [/search/, /discover/, /visibility/, /headline/],
          20,
        ),
      0,
      100,
    ),
    recruiter_friendliness: clamp(
      (hasMetrics ? 25 : 8) +
        (hasCta ? 20 : 0) +
        scorePresence(
          text,
          [/recruiter/, /hiring manager/, /clear/, /specific/],
          18,
        ),
      0,
      100,
    ),
  };
}

export function averageRecruiterProxies(
  contents: string[],
): Array<{ key: RecruiterProxyKey; label: string; average: number }> {
  if (!contents.length) {
    return DIMENSIONS.map((d) => ({ ...d, average: 0 }));
  }
  const all = contents.map(recruiterProxiesFromContent);
  return DIMENSIONS.map((dim) => ({
    ...dim,
    average: average(all.map((row) => row[dim.key])) ?? 0,
  }));
}

export { DIMENSIONS as RECRUITER_DIMENSIONS };
