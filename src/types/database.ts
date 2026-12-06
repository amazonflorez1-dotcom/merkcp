// Generado con: npm run db:types — no editar a mano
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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          body: string | null
          completed_at: string | null
          contact_id: string | null
          created_at: string
          created_by: string | null
          deal_id: string | null
          due_at: string | null
          id: string
          type: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          completed_at?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          deal_id?: string | null
          due_at?: string | null
          id?: string
          type: string
          workspace_id: string
        }
        Update: {
          body?: string | null
          completed_at?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          deal_id?: string | null
          due_at?: string | null
          id?: string
          type?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activities_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_spend: {
        Row: {
          campaign: string
          clicks: number
          currency: string
          date: string
          id: string
          impressions: number
          platform: string
          spend: number
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          campaign: string
          clicks?: number
          currency?: string
          date: string
          id?: string
          impressions?: number
          platform: string
          spend?: number
          workspace_id: string
        }
        Update: {
          campaign?: string
          clicks?: number
          currency?: string
          date?: string
          id?: string
          impressions?: number
          platform?: string
          spend?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_spend_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      analytics_events: {
        Row: {
          anonymous_id: string | null
          channel: string
          contact_id: string | null
          country: string | null
          currency: string | null
          device: string | null
          entity_id: string | null
          entity_type: string | null
          event_name: string
          id: number
          occurred_at: string
          properties: NonNullable<Json>
          referrer: string | null
          session_id: string | null
          url: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
          value: number | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          anonymous_id?: string | null
          channel?: string
          contact_id?: string | null
          country?: string | null
          currency?: string | null
          device?: string | null
          entity_id?: string | null
          entity_type?: string | null
          event_name: string
          id?: never
          occurred_at?: string
          properties?: NonNullable<Json>
          referrer?: string | null
          session_id?: string | null
          url?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          value?: number | null
          workspace_id: string
        }
        Update: {
          anonymous_id?: string | null
          channel?: string
          contact_id?: string | null
          country?: string | null
          currency?: string | null
          device?: string | null
          entity_id?: string | null
          entity_type?: string | null
          event_name?: string
          id?: never
          occurred_at?: string
          properties?: NonNullable<Json>
          referrer?: string | null
          session_id?: string | null
          url?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          value?: number | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "analytics_events_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analytics_events_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      contacts: {
        Row: {
          company: string | null
          created_at: string
          custom_fields: NonNullable<Json>
          email: string | null
          email_opt_in: boolean
          first_name: string | null
          id: string
          last_activity_at: string | null
          last_name: string | null
          lifecycle_stage: string
          owner_id: string | null
          phone: string | null
          source: string | null
          tags: string[]
          updated_at: string
          utm: NonNullable<Json>
          whatsapp_opt_in: boolean
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          created_at?: string
          custom_fields?: NonNullable<Json>
          email?: string | null
          email_opt_in?: boolean
          first_name?: string | null
          id?: string
          last_activity_at?: string | null
          last_name?: string | null
          lifecycle_stage?: string
          owner_id?: string | null
          phone?: string | null
          source?: string | null
          tags?: string[]
          updated_at?: string
          utm?: NonNullable<Json>
          whatsapp_opt_in?: boolean
          workspace_id: string
        }
        Update: {
          company?: string | null
          created_at?: string
          custom_fields?: NonNullable<Json>
          email?: string | null
          email_opt_in?: boolean
          first_name?: string | null
          id?: string
          last_activity_at?: string | null
          last_name?: string | null
          lifecycle_stage?: string
          owner_id?: string | null
          phone?: string | null
          source?: string | null
          tags?: string[]
          updated_at?: string
          utm?: NonNullable<Json>
          whatsapp_opt_in?: boolean
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contacts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      deals: {
        Row: {
          closed_at: string | null
          contact_id: string | null
          created_at: string
          currency: string
          expected_close_date: string | null
          id: string
          owner_id: string | null
          pipeline_id: string
          stage_id: string
          title: string
          updated_at: string
          value: number
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          contact_id?: string | null
          created_at?: string
          currency?: string
          expected_close_date?: string | null
          id?: string
          owner_id?: string | null
          pipeline_id: string
          stage_id: string
          title: string
          updated_at?: string
          value?: number
          workspace_id: string
        }
        Update: {
          closed_at?: string | null
          contact_id?: string | null
          created_at?: string
          currency?: string
          expected_close_date?: string | null
          id?: string
          owner_id?: string | null
          pipeline_id?: string
          stage_id?: string
          title?: string
          updated_at?: string
          value?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deals_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_pipeline_id_fkey"
            columns: ["pipeline_id"]
            isOneToOne: false
            referencedRelation: "pipelines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "pipeline_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      email_campaigns: {
        Row: {
          audience: NonNullable<Json>
          created_at: string
          created_by: string | null
          from_email: string | null
          from_name: string | null
          id: string
          integration_id: string | null
          name: string
          scheduled_at: string | null
          sent_at: string | null
          status: string
          subject: string
          template_id: string | null
          updated_at: string
          utm_campaign: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          audience?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          from_email?: string | null
          from_name?: string | null
          id?: string
          integration_id?: string | null
          name: string
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string
          subject: string
          template_id?: string | null
          updated_at?: string
          utm_campaign?: string | null
          workspace_id: string
        }
        Update: {
          audience?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          from_email?: string | null
          from_name?: string | null
          id?: string
          integration_id?: string | null
          name?: string
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string
          subject?: string
          template_id?: string | null
          updated_at?: string
          utm_campaign?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_campaigns_integration_id_fkey"
            columns: ["integration_id"]
            isOneToOne: false
            referencedRelation: "integrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_campaigns_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "email_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_campaigns_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      email_messages: {
        Row: {
          bounced_at: string | null
          campaign_id: string | null
          clicked_at: string | null
          contact_id: string | null
          created_at: string
          delivered_at: string | null
          id: string
          opened_at: string | null
          resend_id: string | null
          sent_at: string | null
          status: string
          to_email: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          bounced_at?: string | null
          campaign_id?: string | null
          clicked_at?: string | null
          contact_id?: string | null
          created_at?: string
          delivered_at?: string | null
          id?: string
          opened_at?: string | null
          resend_id?: string | null
          sent_at?: string | null
          status?: string
          to_email: string
          workspace_id: string
        }
        Update: {
          bounced_at?: string | null
          campaign_id?: string | null
          clicked_at?: string | null
          contact_id?: string | null
          created_at?: string
          delivered_at?: string | null
          id?: string
          opened_at?: string | null
          resend_id?: string | null
          sent_at?: string | null
          status?: string
          to_email?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_messages_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "email_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_messages_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_messages_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      email_templates: {
        Row: {
          created_at: string
          design: NonNullable<Json>
          html: string
          id: string
          name: string
          preheader: string | null
          subject: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          design?: NonNullable<Json>
          html?: string
          id?: string
          name: string
          preheader?: string | null
          subject: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          design?: NonNullable<Json>
          html?: string
          id?: string
          name?: string
          preheader?: string | null
          subject?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_templates_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      form_submissions: {
        Row: {
          contact_id: string | null
          created_at: string
          data: NonNullable<Json>
          id: string
          landing_page_id: string | null
          utm: NonNullable<Json>
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id?: string | null
          created_at?: string
          data: NonNullable<Json>
          id?: string
          landing_page_id?: string | null
          utm?: NonNullable<Json>
          workspace_id: string
        }
        Update: {
          contact_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          landing_page_id?: string | null
          utm?: NonNullable<Json>
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "form_submissions_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_submissions_landing_page_id_fkey"
            columns: ["landing_page_id"]
            isOneToOne: false
            referencedRelation: "landing_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_submissions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      integration_secrets: {
        Row: {
          ciphertext: string
          integration_id: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          ciphertext: string
          integration_id: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          ciphertext?: string
          integration_id?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "integration_secrets_integration_id_fkey"
            columns: ["integration_id"]
            isOneToOne: true
            referencedRelation: "integrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "integration_secrets_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      integrations: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          display_name: string
          id: string
          last_checked_at: string | null
          last_error: string | null
          provider: Database["public"]["Enums"]["integration_provider"]
          status: Database["public"]["Enums"]["integration_status"]
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          display_name?: string
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          provider: Database["public"]["Enums"]["integration_provider"]
          status?: Database["public"]["Enums"]["integration_status"]
          updated_at?: string
          workspace_id: string
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          display_name?: string
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          provider?: Database["public"]["Enums"]["integration_provider"]
          status?: Database["public"]["Enums"]["integration_status"]
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "integrations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      landing_pages: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          custom_domain: string | null
          id: string
          payment_integration_id: string | null
          published_at: string | null
          seo: NonNullable<Json>
          slug: string
          status: string
          title: string
          tracking: NonNullable<Json>
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          created_at?: string
          custom_domain?: string | null
          id?: string
          payment_integration_id?: string | null
          published_at?: string | null
          seo?: NonNullable<Json>
          slug: string
          status?: string
          title: string
          tracking?: NonNullable<Json>
          updated_at?: string
          workspace_id: string
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          custom_domain?: string | null
          id?: string
          payment_integration_id?: string | null
          published_at?: string | null
          seo?: NonNullable<Json>
          slug?: string
          status?: string
          title?: string
          tracking?: NonNullable<Json>
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "landing_pages_payment_integration_id_fkey"
            columns: ["payment_integration_id"]
            isOneToOne: false
            referencedRelation: "integrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "landing_pages_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_goals: {
        Row: {
          id: string
          metric: string
          period_end: string
          period_start: string
          target: number
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          metric: string
          period_end: string
          period_start: string
          target: number
          workspace_id: string
        }
        Update: {
          id?: string
          metric?: string
          period_end?: string
          period_start?: string
          target?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketing_goals_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          id: string
          name: string
          order_id: string
          product_id: string | null
          quantity: number
          unit_price: number
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
          order_id: string
          product_id?: string | null
          quantity?: number
          unit_price: number
          workspace_id: string
        }
        Update: {
          id?: string
          name?: string
          order_id?: string
          product_id?: string | null
          quantity?: number
          unit_price?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          contact_id: string | null
          created_at: string
          currency: string
          customer: NonNullable<Json>
          discount: number
          id: string
          landing_page_id: string | null
          number: number
          shipping: number
          status: string
          store_id: string | null
          subtotal: number
          total: number
          updated_at: string
          utm: NonNullable<Json>
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id?: string | null
          created_at?: string
          currency?: string
          customer?: NonNullable<Json>
          discount?: number
          id?: string
          landing_page_id?: string | null
          number?: never
          shipping?: number
          status?: string
          store_id?: string | null
          subtotal?: number
          total?: number
          updated_at?: string
          utm?: NonNullable<Json>
          workspace_id: string
        }
        Update: {
          contact_id?: string | null
          created_at?: string
          currency?: string
          customer?: NonNullable<Json>
          discount?: number
          id?: string
          landing_page_id?: string | null
          number?: never
          shipping?: number
          status?: string
          store_id?: string | null
          subtotal?: number
          total?: number
          updated_at?: string
          utm?: NonNullable<Json>
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_landing_page_id_fkey"
            columns: ["landing_page_id"]
            isOneToOne: false
            referencedRelation: "landing_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          currency: string
          id: string
          integration_id: string | null
          order_id: string | null
          provider: Database["public"]["Enums"]["integration_provider"]
          provider_payment_id: string | null
          raw: NonNullable<Json>
          status: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency: string
          id?: string
          integration_id?: string | null
          order_id?: string | null
          provider: Database["public"]["Enums"]["integration_provider"]
          provider_payment_id?: string | null
          raw?: NonNullable<Json>
          status?: string
          workspace_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          integration_id?: string | null
          order_id?: string | null
          provider?: Database["public"]["Enums"]["integration_provider"]
          provider_payment_id?: string | null
          raw?: NonNullable<Json>
          status?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_integration_id_fkey"
            columns: ["integration_id"]
            isOneToOne: false
            referencedRelation: "integrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      pipeline_stages: {
        Row: {
          id: string
          is_lost: boolean
          is_won: boolean
          name: string
          pipeline_id: string
          position: number
          win_probability: number
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_lost?: boolean
          is_won?: boolean
          name: string
          pipeline_id: string
          position?: number
          win_probability?: number
          workspace_id: string
        }
        Update: {
          id?: string
          is_lost?: boolean
          is_won?: boolean
          name?: string
          pipeline_id?: string
          position?: number
          win_probability?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_stages_pipeline_id_fkey"
            columns: ["pipeline_id"]
            isOneToOne: false
            referencedRelation: "pipelines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_stages_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      pipelines: {
        Row: {
          created_at: string
          id: string
          is_default: boolean
          name: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_default?: boolean
          name: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_default?: boolean
          name?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipelines_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      product_categories: {
        Row: {
          id: string
          name: string
          position: number
          slug: string
          store_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
          position?: number
          slug: string
          store_id: string
          workspace_id: string
        }
        Update: {
          id?: string
          name?: string
          position?: number
          slug?: string
          store_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_categories_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_categories_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category_id: string | null
          compare_at_price: number | null
          created_at: string
          description: string | null
          id: string
          images: NonNullable<Json>
          is_digital: boolean
          name: string
          price: number
          sku: string | null
          slug: string
          status: string
          stock: number | null
          store_id: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          compare_at_price?: number | null
          created_at?: string
          description?: string | null
          id?: string
          images?: NonNullable<Json>
          is_digital?: boolean
          name: string
          price?: number
          sku?: string | null
          slug: string
          status?: string
          stock?: number | null
          store_id: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          category_id?: string | null
          compare_at_price?: number | null
          created_at?: string
          description?: string | null
          id?: string
          images?: NonNullable<Json>
          is_digital?: boolean
          name?: string
          price?: number
          sku?: string | null
          slug?: string
          status?: string
          stock?: number | null
          store_id?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          is_agency_staff: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          is_agency_staff?: boolean
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          is_agency_staff?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      stores: {
        Row: {
          created_at: string
          currency: string
          custom_domain: string | null
          id: string
          name: string
          payment_integration_id: string | null
          settings: NonNullable<Json>
          slug: string
          status: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          custom_domain?: string | null
          id?: string
          name: string
          payment_integration_id?: string | null
          settings?: NonNullable<Json>
          slug: string
          status?: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          currency?: string
          custom_domain?: string | null
          id?: string
          name?: string
          payment_integration_id?: string | null
          settings?: NonNullable<Json>
          slug?: string
          status?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stores_payment_integration_id_fkey"
            columns: ["payment_integration_id"]
            isOneToOne: false
            referencedRelation: "integrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stores_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_conversations: {
        Row: {
          assigned_to: string | null
          contact_id: string | null
          created_at: string
          id: string
          integration_id: string
          last_message_at: string | null
          status: string
          unread_count: number
          wa_id: string
          window_expires_at: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          contact_id?: string | null
          created_at?: string
          id?: string
          integration_id: string
          last_message_at?: string | null
          status?: string
          unread_count?: number
          wa_id: string
          window_expires_at?: string | null
          workspace_id: string
        }
        Update: {
          assigned_to?: string | null
          contact_id?: string | null
          created_at?: string
          id?: string
          integration_id?: string
          last_message_at?: string | null
          status?: string
          unread_count?: number
          wa_id?: string
          window_expires_at?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_conversations_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_conversations_integration_id_fkey"
            columns: ["integration_id"]
            isOneToOne: false
            referencedRelation: "integrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_conversations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_messages: {
        Row: {
          content: NonNullable<Json>
          conversation_id: string
          created_at: string
          direction: string
          error: string | null
          id: string
          sent_by: string | null
          status: string
          type: string
          wa_message_id: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          conversation_id: string
          created_at?: string
          direction: string
          error?: string | null
          id?: string
          sent_by?: string | null
          status?: string
          type?: string
          wa_message_id?: string | null
          workspace_id: string
        }
        Update: {
          content?: NonNullable<Json>
          conversation_id?: string
          created_at?: string
          direction?: string
          error?: string | null
          id?: string
          sent_by?: string | null
          status?: string
          type?: string
          wa_message_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_messages_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_templates: {
        Row: {
          category: string
          components: NonNullable<Json>
          created_at: string
          id: string
          integration_id: string
          language: string
          meta_template_id: string | null
          name: string
          status: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          components?: NonNullable<Json>
          created_at?: string
          id?: string
          integration_id: string
          language?: string
          meta_template_id?: string | null
          name: string
          status?: string
          workspace_id: string
        }
        Update: {
          category?: string
          components?: NonNullable<Json>
          created_at?: string
          id?: string
          integration_id?: string
          language?: string
          meta_template_id?: string | null
          name?: string
          status?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_templates_integration_id_fkey"
            columns: ["integration_id"]
            isOneToOne: false
            referencedRelation: "integrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_templates_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_invitations: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string | null
          role: Database["public"]["Enums"]["workspace_role"]
          token: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          role?: Database["public"]["Enums"]["workspace_role"]
          token?: string
          workspace_id: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          role?: Database["public"]["Enums"]["workspace_role"]
          token?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_invitations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_members: {
        Row: {
          created_at: string
          role: Database["public"]["Enums"]["workspace_role"]
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role?: Database["public"]["Enums"]["workspace_role"]
          user_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          role?: Database["public"]["Enums"]["workspace_role"]
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_members_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          brand: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: string
          logo_url: string | null
          name: string
          plan: string
          slug: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          logo_url?: string | null
          name: string
          plan?: string
          slug: string
          status?: string
          updated_at?: string
        }
        Update: {
          brand?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          plan?: string
          slug?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      campaign_performance: {
        Row: {
          cac: number | null
          campaign: string | null
          clicks: number | null
          impressions: number | null
          lead_rate_pct: number | null
          leads: number | null
          purchases: number | null
          revenue: number | null
          roas: number | null
          spend: number | null
          workspace_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      marketing_daily_metrics: {
        Row: {
          add_to_carts: number | null
          channel: string | null
          day: string | null
          email_clicks: number | null
          email_opens: number | null
          leads: number | null
          page_views: number | null
          purchases: number | null
          revenue: number | null
          sessions: number | null
          utm_campaign: string | null
          utm_source: string | null
          whatsapp_inbound: number | null
          workspace_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "analytics_events_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      has_workspace_role: {
        Args: {
          min_role?: Database["public"]["Enums"]["workspace_role"]
          ws: string
        }
        Returns: boolean
      }
      is_agency_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      role_rank: {
        Args: { r: Database["public"]["Enums"]["workspace_role"] }
        Returns: number
      }
    }
    Enums: {
      integration_provider:
        | "whatsapp_cloud"
        | "resend"
        | "stripe"
        | "mercadopago"
        | "wompi"
        | "paypal"
        | "notion"
        | "meta_ads"
        | "google_ads"
      integration_status: "pending" | "connected" | "error" | "disabled"
      workspace_role: "owner" | "admin" | "editor" | "viewer"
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
      integration_provider: [
        "whatsapp_cloud",
        "resend",
        "stripe",
        "mercadopago",
        "wompi",
        "paypal",
        "notion",
        "meta_ads",
        "google_ads",
      ],
      integration_status: ["pending", "connected", "error", "disabled"],
      workspace_role: ["owner", "admin", "editor", "viewer"],
    },
  },
} as const
