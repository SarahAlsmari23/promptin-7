export type ModelLinkConfig = {
  name: string;
  url: string;
};

export const MODEL_LINKS = {
  groq: {
    name: "Groq",
    url: "https://chat.groq.com/",
  },
  gemini: {
    name: "Gemini",
    url: "https://gemini.google.com/",
  },
} as const satisfies Record<string, ModelLinkConfig>;

export type ModelLinkKey = keyof typeof MODEL_LINKS;
