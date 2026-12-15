import type { JSONContent } from "@tiptap/core";
import type { PostCategory, PostStatus } from "@/lib/constants";

export type PostRow = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: JSONContent;
  content_text: string;
  cover_image_url: string | null;
  category: PostCategory;
  status: PostStatus;
  published_at: string | null;
  author_id: string | null;
  author_name: string | null;
  reading_time_minutes: number;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
};

/** O que uma listagem de publicações precisa mostrar — sem o corpo do texto. */
export type PostListItem = Pick<
  PostRow,
  | "id"
  | "title"
  | "slug"
  | "excerpt"
  | "cover_image_url"
  | "category"
  | "published_at"
  | "created_at"
  | "reading_time_minutes"
  | "author_name"
>;

export type FanLineupRow = {
  id: string;
  fixture_id: number;
  formation: string;
  players: { slot: string; playerId: number }[];
  captain: number | null;
  voter_hash: string;
  ip_hash: string;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      posts: {
        Row: PostRow;
        Insert: Partial<PostRow> & {
          title: string;
          slug: string;
          category: PostCategory;
        };
        Update: Partial<PostRow>;
        Relationships: [];
      };
      fan_lineups: {
        Row: FanLineupRow;
        Insert: Omit<FanLineupRow, "id" | "created_at" | "updated_at">;
        Update: Partial<FanLineupRow>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      submit_fan_lineup: {
        Args: {
          p_fixture_id: number;
          p_formation: string;
          p_players: { slot: string; playerId: number }[];
          p_captain: number | null;
          p_voter_hash: string;
          p_ip_hash: string;
        };
        Returns: string;
      };
      fan_lineup_votes: {
        Args: { p_fixture_id: number };
        Returns: { formation: string; players: { slot: string; playerId: number }[]; captain: number | null }[];
      };
    };
  };
};
