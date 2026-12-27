export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      activities: {
        Row: {
          actor_id: string | null;
          channel: string;
          client_id: string | null;
          created_at: string;
          id: string;
          is_internal: boolean;
          lead_id: string | null;
          occurred_at: string;
          summary: string;
        };
        Insert: {
          actor_id?: string | null;
          channel?: string;
          client_id?: string | null;
          created_at?: string;
          id?: string;
          is_internal?: boolean;
          lead_id?: string | null;
          occurred_at?: string;
          summary: string;
        };
        Update: {
          actor_id?: string | null;
          channel?: string;
          client_id?: string | null;
          created_at?: string;
          id?: string;
          is_internal?: boolean;
          lead_id?: string | null;
          occurred_at?: string;
          summary?: string;
        };
        Relationships: [
          {
            foreignKeyName: "activities_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "activities_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "activities_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
        ];
      };
      admin_users: {
        Row: {
          created_at: string;
          email: string;
          login_code_sent_at: string;
          role: string;
        };
        Insert: {
          created_at?: string;
          email: string;
          login_code_sent_at?: string;
          role?: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          login_code_sent_at?: string;
          role?: string;
        };
        Relationships: [];
      };
      chat_messages: {
        Row: {
          author_id: string | null;
          author_name: string;
          body: string;
          client_id: string | null;
          created_at: string;
          from_client: boolean;
          id: string;
        };
        Insert: {
          author_id?: string | null;
          author_name?: string;
          body: string;
          client_id?: string | null;
          created_at?: string;
          from_client?: boolean;
          id?: string;
        };
        Update: {
          author_id?: string | null;
          author_name?: string;
          body?: string;
          client_id?: string | null;
          created_at?: string;
          from_client?: boolean;
          id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "chat_messages_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "chat_messages_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
        ];
      };
      chat_reads: {
        Row: {
          channel: string;
          profile_id: string;
          read_at: string;
        };
        Insert: {
          channel: string;
          profile_id?: string;
          read_at?: string;
        };
        Update: {
          channel?: string;
          profile_id?: string;
          read_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "chat_reads_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      client_contacts: {
        Row: {
          can_approve: boolean;
          client_id: string;
          created_at: string;
          email: string | null;
          full_name: string;
          id: string;
          is_primary: boolean;
          job_title: string;
          login_code_sent_at: string;
          phone: string;
          portal_access: boolean;
          profile_id: string | null;
          updated_at: string;
        };
        Insert: {
          can_approve?: boolean;
          client_id: string;
          created_at?: string;
          email?: string | null;
          full_name: string;
          id?: string;
          is_primary?: boolean;
          job_title?: string;
          login_code_sent_at?: string;
          phone?: string;
          portal_access?: boolean;
          profile_id?: string | null;
          updated_at?: string;
        };
        Update: {
          can_approve?: boolean;
          client_id?: string;
          created_at?: string;
          email?: string | null;
          full_name?: string;
          id?: string;
          is_primary?: boolean;
          job_title?: string;
          login_code_sent_at?: string;
          phone?: string;
          portal_access?: boolean;
          profile_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "client_contacts_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_contacts_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      clients: {
        Row: {
          account_manager_id: string | null;
          billing_address: string;
          churned_on: string | null;
          city: string;
          company_name: string;
          created_at: string;
          gstin: string;
          health_score: number;
          id: string;
          industry: string;
          notes: string;
          onboarded_on: string | null;
          status: string;
          updated_at: string;
          website: string;
        };
        Insert: {
          account_manager_id?: string | null;
          billing_address?: string;
          churned_on?: string | null;
          city?: string;
          company_name: string;
          created_at?: string;
          gstin?: string;
          health_score?: number;
          id?: string;
          industry?: string;
          notes?: string;
          onboarded_on?: string | null;
          status?: string;
          updated_at?: string;
          website?: string;
        };
        Update: {
          account_manager_id?: string | null;
          billing_address?: string;
          churned_on?: string | null;
          city?: string;
          company_name?: string;
          created_at?: string;
          gstin?: string;
          health_score?: number;
          id?: string;
          industry?: string;
          notes?: string;
          onboarded_on?: string | null;
          status?: string;
          updated_at?: string;
          website?: string;
        };
        Relationships: [
          {
            foreignKeyName: "clients_account_manager_id_fkey";
            columns: ["account_manager_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      consent_records: {
        Row: {
          created_at: string;
          email: string | null;
          granted: boolean;
          id: string;
          ip_address: unknown | null;
          policy_version: string;
          profile_id: string | null;
          purpose: string;
          user_agent: string;
        };
        Insert: {
          created_at?: string;
          email?: string | null;
          granted: boolean;
          id?: string;
          ip_address?: unknown | null;
          policy_version: string;
          profile_id?: string | null;
          purpose?: string;
          user_agent?: string;
        };
        Update: {
          created_at?: string;
          email?: string | null;
          granted?: boolean;
          id?: string;
          ip_address?: unknown | null;
          policy_version?: string;
          profile_id?: string | null;
          purpose?: string;
          user_agent?: string;
        };
        Relationships: [
          {
            foreignKeyName: "consent_records_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      contract_services: {
        Row: {
          contract_id: string;
          price_paise: number;
          quantity: number;
          service_id: string;
        };
        Insert: {
          contract_id: string;
          price_paise?: number;
          quantity?: number;
          service_id: string;
        };
        Update: {
          contract_id?: string;
          price_paise?: number;
          quantity?: number;
          service_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "contract_services_contract_id_fkey";
            columns: ["contract_id"];
            isOneToOne: false;
            referencedRelation: "contracts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contract_services_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "services";
            referencedColumns: ["id"];
          },
        ];
      };
      contracts: {
        Row: {
          auto_renew: boolean;
          billing_cycle: string;
          client_id: string;
          created_at: string;
          currency: string;
          document_path: string;
          end_date: string | null;
          id: string;
          monthly_value_paise: number;
          package_name: string;
          renewal_date: string | null;
          signed_at: string | null;
          start_date: string;
          status: string;
          updated_at: string;
          version: number;
        };
        Insert: {
          auto_renew?: boolean;
          billing_cycle?: string;
          client_id: string;
          created_at?: string;
          currency?: string;
          document_path?: string;
          end_date?: string | null;
          id?: string;
          monthly_value_paise?: number;
          package_name: string;
          renewal_date?: string | null;
          signed_at?: string | null;
          start_date?: string;
          status?: string;
          updated_at?: string;
          version?: number;
        };
        Update: {
          auto_renew?: boolean;
          billing_cycle?: string;
          client_id?: string;
          created_at?: string;
          currency?: string;
          document_path?: string;
          end_date?: string | null;
          id?: string;
          monthly_value_paise?: number;
          package_name?: string;
          renewal_date?: string | null;
          signed_at?: string | null;
          start_date?: string;
          status?: string;
          updated_at?: string;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "contracts_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
        ];
      };
      expenses: {
        Row: {
          amount_paise: number;
          category: string;
          client_id: string | null;
          created_at: string;
          currency: string;
          description: string;
          id: string;
          receipt_path: string;
          recorded_by: string | null;
          spent_on: string;
        };
        Insert: {
          amount_paise: number;
          category?: string;
          client_id?: string | null;
          created_at?: string;
          currency?: string;
          description?: string;
          id?: string;
          receipt_path?: string;
          recorded_by?: string | null;
          spent_on?: string;
        };
        Update: {
          amount_paise?: number;
          category?: string;
          client_id?: string | null;
          created_at?: string;
          currency?: string;
          description?: string;
          id?: string;
          receipt_path?: string;
          recorded_by?: string | null;
          spent_on?: string;
        };
        Relationships: [
          {
            foreignKeyName: "expenses_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "expenses_recorded_by_fkey";
            columns: ["recorded_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      invoice_items: {
        Row: {
          amount_paise: number | null;
          description: string;
          id: string;
          invoice_id: string;
          quantity: number;
          service_id: string | null;
          sort_order: number;
          unit_price_paise: number;
        };
        Insert: {
          amount_paise?: number | null;
          description: string;
          id?: string;
          invoice_id: string;
          quantity?: number;
          service_id?: string | null;
          sort_order?: number;
          unit_price_paise?: number;
        };
        Update: {
          amount_paise?: number | null;
          description?: string;
          id?: string;
          invoice_id?: string;
          quantity?: number;
          service_id?: string | null;
          sort_order?: number;
          unit_price_paise?: number;
        };
        Relationships: [
          {
            foreignKeyName: "invoice_items_invoice_id_fkey";
            columns: ["invoice_id"];
            isOneToOne: false;
            referencedRelation: "invoice_balances";
            referencedColumns: ["invoice_id"];
          },
          {
            foreignKeyName: "invoice_items_invoice_id_fkey";
            columns: ["invoice_id"];
            isOneToOne: false;
            referencedRelation: "invoices";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "invoice_items_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "services";
            referencedColumns: ["id"];
          },
        ];
      };
      invoices: {
        Row: {
          client_id: string;
          contract_id: string | null;
          created_at: string;
          currency: string;
          due_date: string;
          id: string;
          invoice_number: string;
          issue_date: string;
          notes: string;
          paid_at: string | null;
          status: string;
          subtotal_paise: number;
          tax_paise: number;
          total_paise: number | null;
          updated_at: string;
        };
        Insert: {
          client_id: string;
          contract_id?: string | null;
          created_at?: string;
          currency?: string;
          due_date: string;
          id?: string;
          invoice_number: string;
          issue_date?: string;
          notes?: string;
          paid_at?: string | null;
          status?: string;
          subtotal_paise?: number;
          tax_paise?: number;
          total_paise?: number | null;
          updated_at?: string;
        };
        Update: {
          client_id?: string;
          contract_id?: string | null;
          created_at?: string;
          currency?: string;
          due_date?: string;
          id?: string;
          invoice_number?: string;
          issue_date?: string;
          notes?: string;
          paid_at?: string | null;
          status?: string;
          subtotal_paise?: number;
          tax_paise?: number;
          total_paise?: number | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "invoices_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "invoices_contract_id_fkey";
            columns: ["contract_id"];
            isOneToOne: false;
            referencedRelation: "contracts";
            referencedColumns: ["id"];
          },
        ];
      };
      lead_documents: {
        Row: {
          client_visible: boolean;
          created_at: string;
          id: string;
          lead_id: string;
          path: string;
          size: number;
          title: string;
          updated_at: string;
        };
        Insert: {
          client_visible?: boolean;
          created_at?: string;
          id?: string;
          lead_id: string;
          path: string;
          size?: number;
          title: string;
          updated_at?: string;
        };
        Update: {
          client_visible?: boolean;
          created_at?: string;
          id?: string;
          lead_id?: string;
          path?: string;
          size?: number;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lead_documents_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
        ];
      };
      lead_events: {
        Row: {
          actor: string;
          created_at: string;
          detail: string;
          id: string;
          kind: string;
          lead_id: string;
        };
        Insert: {
          actor?: string;
          created_at?: string;
          detail?: string;
          id?: string;
          kind: string;
          lead_id: string;
        };
        Update: {
          actor?: string;
          created_at?: string;
          detail?: string;
          id?: string;
          kind?: string;
          lead_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lead_events_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
        ];
      };
      lead_tasks: {
        Row: {
          created_at: string;
          done: boolean;
          due_on: string | null;
          id: string;
          label: string;
          lead_id: string;
          sort_order: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          done?: boolean;
          due_on?: string | null;
          id?: string;
          label: string;
          lead_id: string;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          done?: boolean;
          due_on?: string | null;
          id?: string;
          label?: string;
          lead_id?: string;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lead_tasks_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
        ];
      };
      leads: {
        Row: {
          assigned_to: string | null;
          budget: string | null;
          company: string | null;
          converted_client_id: string | null;
          created_at: string;
          currency: string;
          email: string | null;
          estimated_value_paise: number;
          goal: string | null;
          id: string;
          last_activity_at: string;
          lead_score: number;
          lost_reason: string;
          message: string | null;
          name: string;
          next_action_at: string | null;
          next_steps: string;
          notes: string;
          phone: string | null;
          portal_token: string;
          source: string;
          status: string;
          updated_at: string;
          utm: Json;
          website: string | null;
        };
        Insert: {
          assigned_to?: string | null;
          budget?: string | null;
          company?: string | null;
          converted_client_id?: string | null;
          created_at?: string;
          currency?: string;
          email?: string | null;
          estimated_value_paise?: number;
          goal?: string | null;
          id?: string;
          last_activity_at?: string;
          lead_score?: number;
          lost_reason?: string;
          message?: string | null;
          name: string;
          next_action_at?: string | null;
          next_steps?: string;
          notes?: string;
          phone?: string | null;
          portal_token?: string;
          source?: string;
          status?: string;
          updated_at?: string;
          utm?: Json;
          website?: string | null;
        };
        Update: {
          assigned_to?: string | null;
          budget?: string | null;
          company?: string | null;
          converted_client_id?: string | null;
          created_at?: string;
          currency?: string;
          email?: string | null;
          estimated_value_paise?: number;
          goal?: string | null;
          id?: string;
          last_activity_at?: string;
          lead_score?: number;
          lost_reason?: string;
          message?: string | null;
          name?: string;
          next_action_at?: string | null;
          next_steps?: string;
          notes?: string;
          phone?: string | null;
          portal_token?: string;
          source?: string;
          status?: string;
          updated_at?: string;
          utm?: Json;
          website?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "leads_assigned_to_fkey";
            columns: ["assigned_to"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "leads_converted_client_id_fkey";
            columns: ["converted_client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
        ];
      };
      payments: {
        Row: {
          amount_paise: number;
          created_at: string;
          id: string;
          invoice_id: string;
          method: string;
          paid_at: string;
          recorded_by: string | null;
          reference: string;
        };
        Insert: {
          amount_paise: number;
          created_at?: string;
          id?: string;
          invoice_id: string;
          method?: string;
          paid_at?: string;
          recorded_by?: string | null;
          reference?: string;
        };
        Update: {
          amount_paise?: number;
          created_at?: string;
          id?: string;
          invoice_id?: string;
          method?: string;
          paid_at?: string;
          recorded_by?: string | null;
          reference?: string;
        };
        Relationships: [
          {
            foreignKeyName: "payments_invoice_id_fkey";
            columns: ["invoice_id"];
            isOneToOne: false;
            referencedRelation: "invoice_balances";
            referencedColumns: ["invoice_id"];
          },
          {
            foreignKeyName: "payments_invoice_id_fkey";
            columns: ["invoice_id"];
            isOneToOne: false;
            referencedRelation: "invoices";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_recorded_by_fkey";
            columns: ["recorded_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string;
          created_at: string;
          email: string;
          full_name: string;
          hourly_cost_paise: number;
          id: string;
          is_active: boolean;
          phone: string;
          role: string;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string;
          created_at?: string;
          email: string;
          full_name?: string;
          hourly_cost_paise?: number;
          id: string;
          is_active?: boolean;
          phone?: string;
          role?: string;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string;
          created_at?: string;
          email?: string;
          full_name?: string;
          hourly_cost_paise?: number;
          id?: string;
          is_active?: boolean;
          phone?: string;
          role?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          client_id: string;
          contract_id: string | null;
          created_at: string;
          description: string;
          due_date: string | null;
          id: string;
          lead_id: string | null;
          name: string;
          start_date: string | null;
          status: string;
          updated_at: string;
        };
        Insert: {
          client_id: string;
          contract_id?: string | null;
          created_at?: string;
          description?: string;
          due_date?: string | null;
          id?: string;
          lead_id?: string | null;
          name: string;
          start_date?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          client_id?: string;
          contract_id?: string | null;
          created_at?: string;
          description?: string;
          due_date?: string | null;
          id?: string;
          lead_id?: string | null;
          name?: string;
          start_date?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projects_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "projects_contract_id_fkey";
            columns: ["contract_id"];
            isOneToOne: false;
            referencedRelation: "contracts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "projects_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      services: {
        Row: {
          billing_type: string;
          category: string;
          created_at: string;
          default_price_paise: number;
          description: string;
          id: string;
          is_active: boolean;
          name: string;
          updated_at: string;
        };
        Insert: {
          billing_type?: string;
          category?: string;
          created_at?: string;
          default_price_paise?: number;
          description?: string;
          id?: string;
          is_active?: boolean;
          name: string;
          updated_at?: string;
        };
        Update: {
          billing_type?: string;
          category?: string;
          created_at?: string;
          default_price_paise?: number;
          description?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      site_media: {
        Row: {
          created_at: string;
          id: string;
          is_published: boolean;
          kind: string;
          poster: string;
          sort_order: number;
          src: string;
          subtitle: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_published?: boolean;
          kind: string;
          poster?: string;
          sort_order?: number;
          src?: string;
          subtitle?: string;
          title?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_published?: boolean;
          kind?: string;
          poster?: string;
          sort_order?: number;
          src?: string;
          subtitle?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      task_comments: {
        Row: {
          author_id: string | null;
          author_name: string;
          body: string;
          created_at: string;
          from_client: boolean;
          id: string;
          is_internal: boolean;
          task_id: string;
        };
        Insert: {
          author_id?: string | null;
          author_name?: string;
          body: string;
          created_at?: string;
          from_client?: boolean;
          id?: string;
          is_internal?: boolean;
          task_id: string;
        };
        Update: {
          author_id?: string | null;
          author_name?: string;
          body?: string;
          created_at?: string;
          from_client?: boolean;
          id?: string;
          is_internal?: boolean;
          task_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "task_comments_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "task_comments_task_id_fkey";
            columns: ["task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["id"];
          },
        ];
      };
      task_versions: {
        Row: {
          created_at: string;
          created_by: string | null;
          file_path: string;
          id: string;
          link: string;
          note: string;
          shared_at: string | null;
          task_id: string;
          version: number;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          file_path?: string;
          id?: string;
          link?: string;
          note?: string;
          shared_at?: string | null;
          task_id: string;
          version?: number;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          file_path?: string;
          id?: string;
          link?: string;
          note?: string;
          shared_at?: string | null;
          task_id?: string;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "task_versions_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "task_versions_task_id_fkey";
            columns: ["task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["id"];
          },
        ];
      };
      tasks: {
        Row: {
          approved_at: string | null;
          approved_by: string | null;
          assignee_id: string | null;
          client_feedback: string;
          client_id: string;
          created_at: string;
          deliverable_type: string;
          description: string;
          due_date: string | null;
          id: string;
          priority: number;
          project_id: string | null;
          published_at: string | null;
          sort_order: number;
          status: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          approved_at?: string | null;
          approved_by?: string | null;
          assignee_id?: string | null;
          client_feedback?: string;
          client_id: string;
          created_at?: string;
          deliverable_type?: string;
          description?: string;
          due_date?: string | null;
          id?: string;
          priority?: number;
          project_id?: string | null;
          published_at?: string | null;
          sort_order?: number;
          status?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          approved_at?: string | null;
          approved_by?: string | null;
          assignee_id?: string | null;
          client_feedback?: string;
          client_id?: string;
          created_at?: string;
          deliverable_type?: string;
          description?: string;
          due_date?: string | null;
          id?: string;
          priority?: number;
          project_id?: string | null;
          published_at?: string | null;
          sort_order?: number;
          status?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tasks_approved_by_fkey";
            columns: ["approved_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tasks_assignee_id_fkey";
            columns: ["assignee_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tasks_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tasks_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      time_entries: {
        Row: {
          billable: boolean;
          client_id: string;
          created_at: string;
          id: string;
          minutes: number;
          note: string;
          profile_id: string;
          task_id: string | null;
          work_date: string;
        };
        Insert: {
          billable?: boolean;
          client_id: string;
          created_at?: string;
          id?: string;
          minutes: number;
          note?: string;
          profile_id: string;
          task_id?: string | null;
          work_date?: string;
        };
        Update: {
          billable?: boolean;
          client_id?: string;
          created_at?: string;
          id?: string;
          minutes?: number;
          note?: string;
          profile_id?: string;
          task_id?: string | null;
          work_date?: string;
        };
        Relationships: [
          {
            foreignKeyName: "time_entries_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "time_entries_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "time_entries_task_id_fkey";
            columns: ["task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      invoice_balances: {
        Row: {
          balance_paise: number | null;
          client_id: string | null;
          due_date: string | null;
          invoice_id: string | null;
          invoice_number: string | null;
          paid_paise: number | null;
          status: string | null;
          total_paise: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "invoices_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
        ];
      };
      pipeline_summary: {
        Row: {
          estimated_value_paise: number | null;
          lead_count: number | null;
          status: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      chat_channels: {
        Args: Record<PropertyKey, never>;
        Returns: {
          channel: string;
          last_at: string;
          unread: number;
        }[];
      };
      claim_sign_in_code: {
        Args: { p_email: string };
        Returns: boolean;
      };
      convert_lead: {
        Args: { p_lead_id: string };
        Returns: string;
      };
      create_invoice: {
        Args: {
          p_client_id: string;
          p_contract_id?: string;
          p_due_date: string;
          p_issue_date: string;
          p_items: Json;
          p_notes?: string;
          p_tax_percent: number;
        };
        Returns: string;
      };
      mark_chat_read: {
        Args: { p_channel: string };
        Returns: undefined;
      };
      my_companies: {
        Args: Record<PropertyKey, never>;
        Returns: {
          billing_address: string;
          can_approve: boolean;
          company_name: string;
          gstin: string;
          id: string;
        }[];
      };
      review_deliverable: {
        Args: { p_approve: boolean; p_feedback?: string; p_task_id: string };
        Returns: {
          approved_at: string | null;
          approved_by: string | null;
          assignee_id: string | null;
          client_feedback: string;
          client_id: string;
          created_at: string;
          deliverable_type: string;
          description: string;
          due_date: string | null;
          id: string;
          priority: number;
          project_id: string | null;
          published_at: string | null;
          sort_order: number;
          status: string;
          title: string;
          updated_at: string;
        };
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
