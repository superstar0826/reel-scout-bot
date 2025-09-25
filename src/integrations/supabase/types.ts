export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
        }
        Relationships: []
      }
      creators: {
        Row: {
          bio: string | null
          created_at: string
          display_name: string | null
          follower_count: number | null
          id: string
          instagram_id: string
          is_verified: boolean | null
          profile_pic_url: string | null
          tier: Database["public"]["Enums"]["creator_tier"] | null
          updated_at: string
          username: string
        }
        Insert: {
          bio?: string | null
          created_at?: string
          display_name?: string | null
          follower_count?: number | null
          id?: string
          instagram_id: string
          is_verified?: boolean | null
          profile_pic_url?: string | null
          tier?: Database["public"]["Enums"]["creator_tier"] | null
          updated_at?: string
          username: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          display_name?: string | null
          follower_count?: number | null
          id?: string
          instagram_id?: string
          is_verified?: boolean | null
          profile_pic_url?: string | null
          tier?: Database["public"]["Enums"]["creator_tier"] | null
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      hashtags: {
        Row: {
          created_at: string
          id: string
          last_used_at: string | null
          tag: string
          trending_score: number | null
          usage_count: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          last_used_at?: string | null
          tag: string
          trending_score?: number | null
          usage_count?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          last_used_at?: string | null
          tag?: string
          trending_score?: number | null
          usage_count?: number | null
        }
        Relationships: []
      }
      reel_flags: {
        Row: {
          confidence_score: number | null
          created_at: string
          details: Json | null
          id: string
          reason: Database["public"]["Enums"]["flag_reason"]
          reel_id: string
        }
        Insert: {
          confidence_score?: number | null
          created_at?: string
          details?: Json | null
          id?: string
          reason: Database["public"]["Enums"]["flag_reason"]
          reel_id: string
        }
        Update: {
          confidence_score?: number | null
          created_at?: string
          details?: Json | null
          id?: string
          reason?: Database["public"]["Enums"]["flag_reason"]
          reel_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reel_flags_reel_id_fkey"
            columns: ["reel_id"]
            isOneToOne: false
            referencedRelation: "reels"
            referencedColumns: ["id"]
          },
        ]
      }
      reel_hashtags: {
        Row: {
          hashtag_id: string
          reel_id: string
        }
        Insert: {
          hashtag_id: string
          reel_id: string
        }
        Update: {
          hashtag_id?: string
          reel_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reel_hashtags_hashtag_id_fkey"
            columns: ["hashtag_id"]
            isOneToOne: false
            referencedRelation: "hashtags"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reel_hashtags_reel_id_fkey"
            columns: ["reel_id"]
            isOneToOne: false
            referencedRelation: "reels"
            referencedColumns: ["id"]
          },
        ]
      }
      reel_metrics: {
        Row: {
          comment_count: number | null
          comments_last_hour: number | null
          id: string
          like_count: number | null
          recorded_at: string
          reel_id: string
          share_count: number | null
          top_comment_likes: number | null
          view_count: number | null
        }
        Insert: {
          comment_count?: number | null
          comments_last_hour?: number | null
          id?: string
          like_count?: number | null
          recorded_at?: string
          reel_id: string
          share_count?: number | null
          top_comment_likes?: number | null
          view_count?: number | null
        }
        Update: {
          comment_count?: number | null
          comments_last_hour?: number | null
          id?: string
          like_count?: number | null
          recorded_at?: string
          reel_id?: string
          share_count?: number | null
          top_comment_likes?: number | null
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "reel_metrics_reel_id_fkey"
            columns: ["reel_id"]
            isOneToOne: false
            referencedRelation: "reels"
            referencedColumns: ["id"]
          },
        ]
      }
      reels: {
        Row: {
          caption: string | null
          comment_count: number | null
          created_at: string
          creator_id: string
          discovered_at: string
          engagement_rate: number | null
          id: string
          instagram_id: string
          like_count: number | null
          momentum_score: number | null
          posted_at: string | null
          share_count: number | null
          status: Database["public"]["Enums"]["reel_status"] | null
          thumbnail_url: string | null
          updated_at: string
          video_url: string | null
          view_count: number | null
        }
        Insert: {
          caption?: string | null
          comment_count?: number | null
          created_at?: string
          creator_id: string
          discovered_at?: string
          engagement_rate?: number | null
          id?: string
          instagram_id: string
          like_count?: number | null
          momentum_score?: number | null
          posted_at?: string | null
          share_count?: number | null
          status?: Database["public"]["Enums"]["reel_status"] | null
          thumbnail_url?: string | null
          updated_at?: string
          video_url?: string | null
          view_count?: number | null
        }
        Update: {
          caption?: string | null
          comment_count?: number | null
          created_at?: string
          creator_id?: string
          discovered_at?: string
          engagement_rate?: number | null
          id?: string
          instagram_id?: string
          like_count?: number | null
          momentum_score?: number | null
          posted_at?: string | null
          share_count?: number | null
          status?: Database["public"]["Enums"]["reel_status"] | null
          thumbnail_url?: string | null
          updated_at?: string
          video_url?: string | null
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "reels_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creators"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_momentum_score: {
        Args: { reel_id: string }
        Returns: number
      }
    }
    Enums: {
      creator_tier: "micro" | "mid" | "macro" | "mega" | "verified"
      flag_reason:
        | "high_engagement"
        | "viral_comment"
        | "momentum_spike"
        | "trending_hashtag"
      reel_status: "discovered" | "flagged" | "analyzed" | "excluded"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      creator_tier: ["micro", "mid", "macro", "mega", "verified"],
      flag_reason: [
        "high_engagement",
        "viral_comment",
        "momentum_spike",
        "trending_hashtag",
      ],
      reel_status: ["discovered", "flagged", "analyzed", "excluded"],
    },
  },
} as const
