export type LibraryCategoryId =
  "linkedin-posts" | "linkedin-profile" | "networking" | "images";

export type LibraryDifficulty = "beginner" | "intermediate" | "advanced";

export type LibraryPlaceholder = {
  id: string;
  label: string;
  placeholder: string;
  type: "text" | "long_text";
  description?: string;
};

export type LibraryRctcf = {
  role: boolean;
  context: boolean;
  task: boolean;
  constraints: boolean;
  format: boolean;
};

export type LibraryVariant = {
  id: string;
  name: string;
  body: string;
  tone?: string;
  rctcf?: LibraryRctcf;
  rctcf_ready?: boolean;
};

export type LibraryTemplate = {
  id: string;
  slug: string;
  title: string;
  category: LibraryCategoryId;
  subcategory: string;
  description: string;
  difficulty: LibraryDifficulty;
  estimated_time: string;
  tags: string[];
  language: string;
  featured: boolean;
  popular: boolean;
  rctcf_ready: boolean;
  gemini_ready: boolean;
  groq_ready: boolean;
  recruiter_ready: boolean;
  variants: LibraryVariant[];
  required_inputs: LibraryPlaceholder[];
  optional_inputs: LibraryPlaceholder[];
  best_practices: string[];
  constraints: string[];
  output_format: string;
  rctcf: LibraryRctcf;
  source?: string;
  studio_category_id?: string | null;
  studio_template_id?: string | null;
  example_output?: string | null;
};

export type LibraryCollection = {
  id: string;
  title: string;
  description: string;
  templateIds: string[];
};

export type LibraryCategory = {
  id: LibraryCategoryId;
  label: string;
};

export type LibraryCatalog = {
  version: number;
  sourceFiles: string[];
  missingAttachments: string[];
  templates: LibraryTemplate[];
  collections: LibraryCollection[];
  recommendedForDemo: string[];
  categories: LibraryCategory[];
  importMeta: {
    templates: number;
    variants: number;
    ocrNotes: string[];
    duplicatesRemoved: number;
  };
};

export type LibraryRecentAction =
  "opened" | "copied" | "customized" | "analyzed";

export type LibraryRecentEntry = {
  templateId: string;
  variantId: string | null;
  action: LibraryRecentAction;
  at: string;
};

export type LibraryPrefs = {
  favorites: string[];
  recent: LibraryRecentEntry[];
};

export type LibraryViewTab =
  | "all"
  | "featured"
  | "recommended"
  | "popular"
  | "recent"
  | "favorites"
  | "collections";

export type LibraryFilters = {
  query: string;
  category: LibraryCategoryId | "all";
  difficulty: LibraryDifficulty | "all";
  language: string | "all";
  featured: boolean;
  favorites: boolean;
  rctcfReady: boolean;
  recruiterReady: boolean;
  geminiReady: boolean;
  groqReady: boolean;
  popular: boolean;
  collectionId: string | null;
  view: LibraryViewTab;
};
