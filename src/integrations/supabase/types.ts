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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      projects: {
        Row: {
          category: string
          columns: NonNullable<Json>
          cover_image: string | null
          created_at: string
          district: string | null
          district_en: string | null
          id: string
          name: string
          name_en: string | null
          price_valid_until: string | null
          sheet_tab: string | null
          slug: string
          sort_order: number
          status: string
          tagline: string | null
          tagline_en: string | null
          type: string | null
          type_en: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          columns?: NonNullable<Json>
          cover_image?: string | null
          created_at?: string
          district?: string | null
          district_en?: string | null
          id: string
          name: string
          name_en?: string | null
          price_valid_until?: string | null
          sheet_tab?: string | null
          slug: string
          sort_order?: number
          status?: string
          tagline?: string | null
          tagline_en?: string | null
          type?: string | null
          type_en?: string | null
          updated_at?: string
        }
        Update: {
          category?: string
          columns?: NonNullable<Json>
          cover_image?: string | null
          created_at?: string
          district?: string | null
          district_en?: string | null
          id?: string
          name?: string
          name_en?: string | null
          price_valid_until?: string | null
          sheet_tab?: string | null
          slug?: string
          sort_order?: number
          status?: string
          tagline?: string | null
          tagline_en?: string | null
          type?: string | null
          type_en?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      sync_log: {
        Row: {
          id: number
          inserted_rows: number | null
          message: string | null
          ran_at: string
          status: string
          updated_rows: number | null
        }
        ComputedFields: never
        Insert: {
          id?: number
          inserted_rows?: number | null
          message?: string | null
          ran_at?: string
          status: string
          updated_rows?: number | null
        }
        Update: {
          id?: number
          inserted_rows?: number | null
          message?: string | null
          ran_at?: string
          status?: string
          updated_rows?: number | null
        }
        Relationships: []
      }
      units: {
        Row: {
          area_m2: string | null
          built_area_m2: string | null
          created_at: string
          dimensions: string | null
          extra: NonNullable<Json>
          features: string | null
          id: string
          manual_fields: string[]
          plan_image: string | null
          plan_locked: boolean
          plan_override: string | null
          price: string | null
          project_id: string
          rooms: NonNullable<Json>
          rooms_locked: boolean
          sort_order: number
          status: string
          unit_number: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area_m2?: string | null
          built_area_m2?: string | null
          created_at?: string
          dimensions?: string | null
          extra?: NonNullable<Json>
          features?: string | null
          id?: string
          manual_fields?: string[]
          plan_image?: string | null
          plan_locked?: boolean
          plan_override?: string | null
          price?: string | null
          project_id: string
          rooms?: NonNullable<Json>
          rooms_locked?: boolean
          sort_order?: number
          status?: string
          unit_number: string
          updated_at?: string
        }
        Update: {
          area_m2?: string | null
          built_area_m2?: string | null
          created_at?: string
          dimensions?: string | null
          extra?: NonNullable<Json>
          features?: string | null
          id?: string
          manual_fields?: string[]
          plan_image?: string | null
          plan_locked?: boolean
          plan_override?: string | null
          price?: string | null
          project_id?: string
          rooms?: NonNullable<Json>
          rooms_locked?: boolean
          sort_order?: number
          status?: string
          unit_number?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "units_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "user"],
    },
  },
} as const
