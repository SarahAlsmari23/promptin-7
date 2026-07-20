export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type SubscriptionTier = "free" | "pro" | "team";

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  provider: string;
  preferences: Json;
  subscription: SubscriptionTier;
  created_at: string;
  updated_at: string;
};

export type SavedPrompt = {
  id: string;
  user_id: string | null;
  title: string | null;
  category: string | null;
  content: string | null;
  created_at: string;
};

export type Favorite = {
  id: string;
  user_id: string;
  prompt_id: string;
  title: string;
  category: string;
  prompt_content: string;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          provider?: string;
          preferences?: Json;
          subscription?: SubscriptionTier;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          provider?: string;
          preferences?: Json;
          subscription?: SubscriptionTier;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      saved_prompts: {
        Row: SavedPrompt;
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          category?: string;
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          category?: string;
          content?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      favorites: {
        Row: Favorite;
        Insert: {
          id?: string;
          user_id: string;
          prompt_id: string;
          title: string;
          category?: string;
          prompt_content?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          prompt_id?: string;
          title?: string;
          category?: string;
          prompt_content?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
