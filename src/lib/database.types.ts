/*
  Generated from the live database. Do not edit by hand.

  It was edited by hand, repeatedly, and that is what this note is about. A column added
  by a migration got patched in here to make the compiler agree — which works, right up
  until the patch and the database disagree about something nobody thought to patch. When
  it was finally checked against the real schema it was missing eight whole tables,
  `money_budget_amounts` and `money_budget_boosts` among them, and four foreign keys.

  To bring it back in step, regenerate rather than patch:

      npm run types:gen

  A column added by a migration reaches this file that way, in the same change.
*/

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
      clients: {
        Row: {
          business_type: string | null
          company_no: string | null
          contact: string | null
          contact_channel: string | null
          created_at: string
          email: string | null
          entity: string | null
          id: string
          legal_address: string | null
          name: string
          notes: string | null
          phone: string | null
          region: string | null
          represented_by: string | null
          tax_id: string | null
          tier: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_type?: string | null
          company_no?: string | null
          contact?: string | null
          contact_channel?: string | null
          created_at?: string
          email?: string | null
          entity?: string | null
          id?: string
          legal_address?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          region?: string | null
          represented_by?: string | null
          tax_id?: string | null
          tier?: string | null
          user_id?: string
        }
        Update: {
          business_type?: string | null
          company_no?: string | null
          contact?: string | null
          contact_channel?: string | null
          created_at?: string
          email?: string | null
          entity?: string | null
          id?: string
          legal_address?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          region?: string | null
          represented_by?: string | null
          tax_id?: string | null
          tier?: string | null
          user_id?: string
        }
        Relationships: []
      }
      contract_templates: {
        Row: {
          body: string
          created_at: string
          entity: string | null
          id: string
          name: string
          region: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          entity?: string | null
          id?: string
          name: string
          region?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          body?: string
          created_at?: string
          entity?: string | null
          id?: string
          name?: string
          region?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      contracts: {
        Row: {
          body: string
          client_id: string | null
          created_at: string
          id: string
          number: string
          quote_id: string | null
          signed_at: string | null
          status: string
          template_id: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          client_id?: string | null
          created_at?: string
          id?: string
          number: string
          quote_id?: string | null
          signed_at?: string | null
          status?: string
          template_id?: string | null
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          body?: string
          client_id?: string | null
          created_at?: string
          id?: string
          number?: string
          quote_id?: string | null
          signed_at?: string | null
          status?: string
          template_id?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contracts_client_fkey"
            columns: ["client_id", "user_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "contracts_quote_fkey"
            columns: ["quote_id", "user_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "contracts_template_fkey"
            columns: ["template_id", "user_id"]
            isOneToOne: false
            referencedRelation: "contract_templates"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      ext_usage: {
        Row: {
          day: string
          reads: number
          user_id: string
          writes: number
        }
        ComputedFields: never
        Insert: {
          day?: string
          reads?: number
          user_id: string
          writes?: number
        }
        Update: {
          day?: string
          reads?: number
          user_id?: string
          writes?: number
        }
        Relationships: []
      }
      invoices: {
        Row: {
          amount: number
          client_id: string | null
          created_at: string
          currency: string
          due_date: string | null
          id: string
          issued_at: string | null
          items: NonNullable<Json>
          number: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          client_id?: string | null
          created_at?: string
          currency?: string
          due_date?: string | null
          id?: string
          issued_at?: string | null
          items?: NonNullable<Json>
          number?: string | null
          status?: string
          user_id?: string
        }
        Update: {
          amount?: number
          client_id?: string | null
          created_at?: string
          currency?: string
          due_date?: string | null
          id?: string
          issued_at?: string | null
          items?: NonNullable<Json>
          number?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          channel: string | null
          client_id: string | null
          company: string | null
          contact: string | null
          created_at: string
          id: string
          last_contact_at: string | null
          name: string
          next_followup: string | null
          notes: string | null
          service: string | null
          status: string
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          channel?: string | null
          client_id?: string | null
          company?: string | null
          contact?: string | null
          created_at?: string
          id?: string
          last_contact_at?: string | null
          name: string
          next_followup?: string | null
          notes?: string | null
          service?: string | null
          status?: string
          user_id?: string
          value?: number
        }
        Update: {
          channel?: string | null
          client_id?: string | null
          company?: string | null
          contact?: string | null
          created_at?: string
          id?: string
          last_contact_at?: string | null
          name?: string
          next_followup?: string | null
          notes?: string | null
          service?: string | null
          status?: string
          user_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "leads_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      money_accounts: {
        Row: {
          archived: boolean
          color: string | null
          created_at: string
          currency: string
          id: string
          is_default: boolean
          kind: string
          name: string
          opening_balance: number
          overview_rank: number | null
          sort: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          color?: string | null
          created_at?: string
          currency?: string
          id?: string
          is_default?: boolean
          kind?: string
          name: string
          opening_balance?: number
          overview_rank?: number | null
          sort?: number
          user_id?: string
        }
        Update: {
          archived?: boolean
          color?: string | null
          created_at?: string
          currency?: string
          id?: string
          is_default?: boolean
          kind?: string
          name?: string
          opening_balance?: number
          overview_rank?: number | null
          sort?: number
          user_id?: string
        }
        Relationships: []
      }
      money_budget_accounts: {
        Row: {
          account_id: string
          budget_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          budget_id: string
        }
        Update: {
          account_id?: string
          budget_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "money_budget_accounts_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "money_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "money_budget_accounts_budget_id_fkey"
            columns: ["budget_id"]
            isOneToOne: false
            referencedRelation: "money_budget_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      money_budget_amounts: {
        Row: {
          amount_rsd: number
          budget_id: string
          created_at: string
          id: string
          starts_on: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_rsd: number
          budget_id: string
          created_at?: string
          id?: string
          starts_on: string
          user_id: string
        }
        Update: {
          amount_rsd?: number
          budget_id?: string
          created_at?: string
          id?: string
          starts_on?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "money_budget_amounts_budget_id_fkey"
            columns: ["budget_id"]
            isOneToOne: false
            referencedRelation: "money_budget_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      money_budget_boosts: {
        Row: {
          amount_rsd: number
          created_at: string
          id: string
          source_budget_id: string
          target_budget_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_rsd: number
          created_at?: string
          id?: string
          source_budget_id: string
          target_budget_id: string
          user_id: string
        }
        Update: {
          amount_rsd?: number
          created_at?: string
          id?: string
          source_budget_id?: string
          target_budget_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "money_budget_boosts_source_budget_id_fkey"
            columns: ["source_budget_id"]
            isOneToOne: false
            referencedRelation: "money_budget_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "money_budget_boosts_target_budget_id_fkey"
            columns: ["target_budget_id"]
            isOneToOne: false
            referencedRelation: "money_budget_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      money_budget_categories: {
        Row: {
          budget_id: string
          category_id: string
        }
        ComputedFields: never
        Insert: {
          budget_id: string
          category_id: string
        }
        Update: {
          budget_id?: string
          category_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "money_budget_categories_budget_id_fkey"
            columns: ["budget_id"]
            isOneToOne: false
            referencedRelation: "money_budget_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "money_budget_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "money_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      money_budget_plans: {
        Row: {
          amount_rsd: number
          archived: boolean
          color: string | null
          created_at: string
          ends_on: string | null
          id: string
          kind: string
          membership: string
          name: string
          period: string
          period_count: number
          sort: number
          starts_on: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_rsd?: number
          archived?: boolean
          color?: string | null
          created_at?: string
          ends_on?: string | null
          id?: string
          kind?: string
          membership?: string
          name: string
          period?: string
          period_count?: number
          sort?: number
          starts_on?: string
          user_id?: string
        }
        Update: {
          amount_rsd?: number
          archived?: boolean
          color?: string | null
          created_at?: string
          ends_on?: string | null
          id?: string
          kind?: string
          membership?: string
          name?: string
          period?: string
          period_count?: number
          sort?: number
          starts_on?: string
          user_id?: string
        }
        Relationships: []
      }
      money_budgets: {
        Row: {
          amount_rsd: number
          category_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_rsd?: number
          category_id: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Update: {
          amount_rsd?: number
          category_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "money_budgets_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "money_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      money_categories: {
        Row: {
          archived: boolean
          color: string | null
          created_at: string
          icon: string | null
          id: string
          kind: string
          name: string
          sort: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          color?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          kind?: string
          name: string
          sort?: number
          user_id?: string
        }
        Update: {
          archived?: boolean
          color?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          kind?: string
          name?: string
          sort?: number
          user_id?: string
        }
        Relationships: []
      }
      money_goals: {
        Row: {
          archived: boolean
          color: string | null
          completed_at: string | null
          created_at: string
          currency: string
          direction: string
          id: string
          loan_id: string | null
          name: string
          rate: number
          sort: number
          target_amount: number | null
          target_date: string | null
          target_rsd: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          color?: string | null
          completed_at?: string | null
          created_at?: string
          currency?: string
          direction?: string
          id?: string
          loan_id?: string | null
          name: string
          rate?: number
          sort?: number
          target_amount?: number | null
          target_date?: string | null
          target_rsd?: number
          user_id?: string
        }
        Update: {
          archived?: boolean
          color?: string | null
          completed_at?: string | null
          created_at?: string
          currency?: string
          direction?: string
          id?: string
          loan_id?: string | null
          name?: string
          rate?: number
          sort?: number
          target_amount?: number | null
          target_date?: string | null
          target_rsd?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "money_goals_loan_id_fkey"
            columns: ["loan_id"]
            isOneToOne: false
            referencedRelation: "money_loans"
            referencedColumns: ["id"]
          },
        ]
      }
      money_items: {
        Row: {
          category_id: string | null
          created_at: string
          currency: string
          id: string
          keeps_days: number | null
          kind: string
          last_used_on: string | null
          name: string
          price: number | null
          user_id: string
          uses: number
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          currency?: string
          id?: string
          keeps_days?: number | null
          kind?: string
          last_used_on?: string | null
          name: string
          price?: number | null
          user_id?: string
          uses?: number
        }
        Update: {
          category_id?: string | null
          created_at?: string
          currency?: string
          id?: string
          keeps_days?: number | null
          kind?: string
          last_used_on?: string | null
          name?: string
          price?: number | null
          user_id?: string
          uses?: number
        }
        Relationships: [
          {
            foreignKeyName: "money_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "money_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      money_loans: {
        Row: {
          created_at: string
          currency: string
          direction: string
          id: string
          name: string
          note: string | null
          opened_on: string
          rate: number
          settled_on: string | null
          total_amount: number | null
          total_rsd: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          direction?: string
          id?: string
          name: string
          note?: string | null
          opened_on?: string
          rate?: number
          settled_on?: string | null
          total_amount?: number | null
          total_rsd?: number
          user_id?: string
        }
        Update: {
          created_at?: string
          currency?: string
          direction?: string
          id?: string
          name?: string
          note?: string | null
          opened_on?: string
          rate?: number
          settled_on?: string | null
          total_amount?: number | null
          total_rsd?: number
          user_id?: string
        }
        Relationships: []
      }
      money_planned: {
        Row: {
          account_id: string | null
          amount: number
          category_id: string | null
          created_at: string
          currency: string
          due_on: string
          id: string
          kind: string
          name: string
          note: string | null
          settled_at: string | null
          transaction_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          amount?: number
          category_id?: string | null
          created_at?: string
          currency?: string
          due_on?: string
          id?: string
          kind?: string
          name: string
          note?: string | null
          settled_at?: string | null
          transaction_id?: string | null
          user_id?: string
        }
        Update: {
          account_id?: string | null
          amount?: number
          category_id?: string | null
          created_at?: string
          currency?: string
          due_on?: string
          id?: string
          kind?: string
          name?: string
          note?: string | null
          settled_at?: string | null
          transaction_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "money_planned_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "money_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "money_planned_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "money_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "money_planned_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "money_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      money_recurring: {
        Row: {
          account_id: string | null
          active: boolean
          amount: number
          anchor_day: number | null
          books_itself: boolean
          category_id: string | null
          created_at: string
          currency: string
          display_currency: string | null
          ends_on: string | null
          ends_when: string
          every: string
          every_count: number
          goal_id: string | null
          id: string
          installments_done: number
          installments_total: number | null
          kind: string
          loan_id: string | null
          name: string
          next_on: string
          user_id: string
          variable: boolean
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          active?: boolean
          amount?: number
          anchor_day?: number | null
          books_itself?: boolean
          category_id?: string | null
          created_at?: string
          currency?: string
          display_currency?: string | null
          ends_on?: string | null
          ends_when?: string
          every?: string
          every_count?: number
          goal_id?: string | null
          id?: string
          installments_done?: number
          installments_total?: number | null
          kind?: string
          loan_id?: string | null
          name: string
          next_on?: string
          user_id?: string
          variable?: boolean
        }
        Update: {
          account_id?: string | null
          active?: boolean
          amount?: number
          anchor_day?: number | null
          books_itself?: boolean
          category_id?: string | null
          created_at?: string
          currency?: string
          display_currency?: string | null
          ends_on?: string | null
          ends_when?: string
          every?: string
          every_count?: number
          goal_id?: string | null
          id?: string
          installments_done?: number
          installments_total?: number | null
          kind?: string
          loan_id?: string | null
          name?: string
          next_on?: string
          user_id?: string
          variable?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "money_recurring_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "money_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "money_recurring_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "money_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "money_recurring_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "money_goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "money_recurring_loan_id_fkey"
            columns: ["loan_id"]
            isOneToOne: false
            referencedRelation: "money_loans"
            referencedColumns: ["id"]
          },
        ]
      }
      money_seed_backup_accounts: {
        Row: {
          archived: boolean | null
          color: string | null
          created_at: string | null
          currency: string | null
          id: string | null
          is_default: boolean | null
          kind: string | null
          name: string | null
          opening_balance: number | null
          overview_rank: number | null
          sort: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          archived?: boolean | null
          color?: string | null
          created_at?: string | null
          currency?: string | null
          id?: string | null
          is_default?: boolean | null
          kind?: string | null
          name?: string | null
          opening_balance?: number | null
          overview_rank?: number | null
          sort?: number | null
          user_id?: string | null
        }
        Update: {
          archived?: boolean | null
          color?: string | null
          created_at?: string | null
          currency?: string | null
          id?: string | null
          is_default?: boolean | null
          kind?: string | null
          name?: string | null
          opening_balance?: number | null
          overview_rank?: number | null
          sort?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      money_seed_backup_goals: {
        Row: {
          archived: boolean | null
          color: string | null
          completed_at: string | null
          created_at: string | null
          currency: string | null
          direction: string | null
          id: string | null
          name: string | null
          rate: number | null
          sort: number | null
          target_amount: number | null
          target_date: string | null
          target_rsd: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          archived?: boolean | null
          color?: string | null
          completed_at?: string | null
          created_at?: string | null
          currency?: string | null
          direction?: string | null
          id?: string | null
          name?: string | null
          rate?: number | null
          sort?: number | null
          target_amount?: number | null
          target_date?: string | null
          target_rsd?: number | null
          user_id?: string | null
        }
        Update: {
          archived?: boolean | null
          color?: string | null
          completed_at?: string | null
          created_at?: string | null
          currency?: string | null
          direction?: string | null
          id?: string | null
          name?: string | null
          rate?: number | null
          sort?: number | null
          target_amount?: number | null
          target_date?: string | null
          target_rsd?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      money_seed_backup_loans: {
        Row: {
          created_at: string | null
          direction: string | null
          id: string | null
          name: string | null
          note: string | null
          opened_on: string | null
          settled_on: string | null
          total_rsd: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          direction?: string | null
          id?: string | null
          name?: string | null
          note?: string | null
          opened_on?: string | null
          settled_on?: string | null
          total_rsd?: number | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          direction?: string | null
          id?: string | null
          name?: string | null
          note?: string | null
          opened_on?: string | null
          settled_on?: string | null
          total_rsd?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      money_seed_backup_planned: {
        Row: {
          account_id: string | null
          amount: number | null
          category_id: string | null
          created_at: string | null
          currency: string | null
          due_on: string | null
          id: string | null
          kind: string | null
          name: string | null
          note: string | null
          settled_at: string | null
          transaction_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          amount?: number | null
          category_id?: string | null
          created_at?: string | null
          currency?: string | null
          due_on?: string | null
          id?: string | null
          kind?: string | null
          name?: string | null
          note?: string | null
          settled_at?: string | null
          transaction_id?: string | null
          user_id?: string | null
        }
        Update: {
          account_id?: string | null
          amount?: number | null
          category_id?: string | null
          created_at?: string | null
          currency?: string | null
          due_on?: string | null
          id?: string | null
          kind?: string | null
          name?: string | null
          note?: string | null
          settled_at?: string | null
          transaction_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      money_stock: {
        Row: {
          bought_on: string
          created_at: string
          expires_on: string | null
          id: string
          item_id: string
          qty: number
          transaction_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bought_on?: string
          created_at?: string
          expires_on?: string | null
          id?: string
          item_id: string
          qty: number
          transaction_id?: string | null
          user_id?: string
        }
        Update: {
          bought_on?: string
          created_at?: string
          expires_on?: string | null
          id?: string
          item_id?: string
          qty?: number
          transaction_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "money_stock_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "money_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "money_stock_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "money_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      money_stock_moves: {
        Row: {
          created_at: string
          id: string
          kind: string
          on_date: string
          qty: number
          stock_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          on_date?: string
          qty: number
          stock_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          on_date?: string
          qty?: number
          stock_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "money_stock_moves_stock_fkey"
            columns: ["stock_id", "user_id"]
            isOneToOne: false
            referencedRelation: "money_stock"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      money_transactions: {
        Row: {
          account_id: string | null
          amount: number | null
          amount_rsd: number | null
          budget_id: string | null
          category_id: string | null
          created_at: string
          currency: string
          fee_for_id: string | null
          goal_id: string | null
          id: string
          items: Json | null
          kind: string
          loan_id: string | null
          note: string | null
          occurred_at: string | null
          occurred_on: string
          rate: number
          receipt_no: string | null
          recurring_id: string | null
          refund_of_id: string | null
          title: string | null
          to_account_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          amount?: number | null
          amount_rsd?: never
          budget_id?: string | null
          category_id?: string | null
          created_at?: string
          currency?: string
          fee_for_id?: string | null
          goal_id?: string | null
          id?: string
          items?: Json | null
          kind?: string
          loan_id?: string | null
          note?: string | null
          occurred_at?: string | null
          occurred_on?: string
          rate?: number
          receipt_no?: string | null
          recurring_id?: string | null
          refund_of_id?: string | null
          title?: string | null
          to_account_id?: string | null
          user_id?: string
        }
        Update: {
          account_id?: string | null
          amount?: number | null
          amount_rsd?: never
          budget_id?: string | null
          category_id?: string | null
          created_at?: string
          currency?: string
          fee_for_id?: string | null
          goal_id?: string | null
          id?: string
          items?: Json | null
          kind?: string
          loan_id?: string | null
          note?: string | null
          occurred_at?: string | null
          occurred_on?: string
          rate?: number
          receipt_no?: string | null
          recurring_id?: string | null
          refund_of_id?: string | null
          title?: string | null
          to_account_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "money_transactions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "money_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "money_transactions_budget_id_fkey"
            columns: ["budget_id"]
            isOneToOne: false
            referencedRelation: "money_budget_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "money_transactions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "money_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "money_transactions_fee_for_id_fkey"
            columns: ["fee_for_id"]
            isOneToOne: false
            referencedRelation: "money_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "money_transactions_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "money_goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "money_transactions_loan_id_fkey"
            columns: ["loan_id"]
            isOneToOne: false
            referencedRelation: "money_loans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "money_transactions_recurring_id_fkey"
            columns: ["recurring_id"]
            isOneToOne: false
            referencedRelation: "money_recurring"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "money_transactions_refund_of_id_fkey"
            columns: ["refund_of_id"]
            isOneToOne: false
            referencedRelation: "money_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "money_transactions_to_account_id_fkey"
            columns: ["to_account_id"]
            isOneToOne: false
            referencedRelation: "money_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      money_transactions_backup_pre_2026_08: {
        Row: {
          account_id: string | null
          amount: number | null
          amount_rsd: number | null
          budget_id: string | null
          category_id: string | null
          created_at: string | null
          currency: string | null
          goal_id: string | null
          id: string | null
          items: Json | null
          kind: string | null
          loan_id: string | null
          note: string | null
          occurred_at: string | null
          occurred_on: string | null
          rate: number | null
          recurring_id: string | null
          title: string | null
          to_account_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          amount?: number | null
          amount_rsd?: number | null
          budget_id?: string | null
          category_id?: string | null
          created_at?: string | null
          currency?: string | null
          goal_id?: string | null
          id?: string | null
          items?: Json | null
          kind?: string | null
          loan_id?: string | null
          note?: string | null
          occurred_at?: string | null
          occurred_on?: string | null
          rate?: number | null
          recurring_id?: string | null
          title?: string | null
          to_account_id?: string | null
          user_id?: string | null
        }
        Update: {
          account_id?: string | null
          amount?: number | null
          amount_rsd?: number | null
          budget_id?: string | null
          category_id?: string | null
          created_at?: string | null
          currency?: string | null
          goal_id?: string | null
          id?: string | null
          items?: Json | null
          kind?: string | null
          loan_id?: string | null
          note?: string | null
          occurred_at?: string | null
          occurred_on?: string | null
          rate?: number | null
          recurring_id?: string | null
          title?: string | null
          to_account_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      outreach_templates: {
        Row: {
          body: string
          created_at: string
          id: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          title: string
          user_id?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bank_account: string | null
          business_address: string | null
          business_email: string | null
          business_name: string | null
          business_phone: string | null
          calendar_token: string | null
          created_at: string
          custom_colors: string[]
          default_currency: string
          ext_token_hash: string | null
          full_name: string | null
          handle: string | null
          hidden_modules: string[]
          id: string
          money_onboarding_hidden: boolean
          onboarding_hidden: boolean
          rate_eur: number
          rate_usd: number
          rates_updated_on: string | null
          revenue_goal: number
          spending_basis: string
          vat_id: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bank_account?: string | null
          business_address?: string | null
          business_email?: string | null
          business_name?: string | null
          business_phone?: string | null
          calendar_token?: string | null
          created_at?: string
          custom_colors?: string[]
          default_currency?: string
          ext_token_hash?: string | null
          full_name?: string | null
          handle?: string | null
          hidden_modules?: string[]
          id: string
          money_onboarding_hidden?: boolean
          onboarding_hidden?: boolean
          rate_eur?: number
          rate_usd?: number
          rates_updated_on?: string | null
          revenue_goal?: number
          spending_basis?: string
          vat_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          bank_account?: string | null
          business_address?: string | null
          business_email?: string | null
          business_name?: string | null
          business_phone?: string | null
          calendar_token?: string | null
          created_at?: string
          custom_colors?: string[]
          default_currency?: string
          ext_token_hash?: string | null
          full_name?: string | null
          handle?: string | null
          hidden_modules?: string[]
          id?: string
          money_onboarding_hidden?: boolean
          onboarding_hidden?: boolean
          rate_eur?: number
          rate_usd?: number
          rates_updated_on?: string | null
          revenue_goal?: number
          spending_basis?: string
          vat_id?: string | null
        }
        Relationships: []
      }
      projects: {
        Row: {
          client_id: string | null
          created_at: string
          currency: string
          description: string | null
          due_date: string | null
          id: string
          status: string
          title: string
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          client_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          due_date?: string | null
          id?: string
          status?: string
          title: string
          user_id?: string
          value?: number
        }
        Update: {
          client_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          due_date?: string | null
          id?: string
          status?: string
          title?: string
          user_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "projects_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      quotes: {
        Row: {
          client_id: string | null
          created_at: string
          currency: string
          id: string
          invoice_id: string | null
          items: NonNullable<Json>
          status: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          client_id?: string | null
          created_at?: string
          currency?: string
          id?: string
          invoice_id?: string | null
          items?: NonNullable<Json>
          status?: string
          title: string
          user_id?: string
        }
        Update: {
          client_id?: string | null
          created_at?: string
          currency?: string
          id?: string
          invoice_id?: string | null
          items?: NonNullable<Json>
          status?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quotes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_checks: {
        Row: {
          created_at: string
          id: string
          project_id: string | null
          results: NonNullable<Json>
          score: number
          title: string | null
          url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          project_id?: string | null
          results?: NonNullable<Json>
          score?: number
          title?: string | null
          url: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          project_id?: string | null
          results?: NonNullable<Json>
          score?: number
          title?: string | null
          url?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_checks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_usage: {
        Row: {
          checks: number
          day: string
          last_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checks?: number
          day?: string
          last_at?: string
          user_id: string
        }
        Update: {
          checks?: number
          day?: string
          last_at?: string
          user_id?: string
        }
        Relationships: []
      }
      service_items: {
        Row: {
          category: string | null
          created_at: string
          currency: string
          id: string
          label: string
          price: number
          price_eur: number | null
          price_rsd: number | null
          price_usd: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          currency?: string
          id?: string
          label: string
          price?: number
          price_eur?: number | null
          price_rsd?: number | null
          price_usd?: number | null
          user_id?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          currency?: string
          id?: string
          label?: string
          price?: number
          price_eur?: number | null
          price_rsd?: number | null
          price_usd?: number | null
          user_id?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          created_at: string
          due_at: string | null
          id: string
          priority: string
          project_id: string | null
          status: string
          title: string
          user_id: string
          workspace: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          due_at?: string | null
          id?: string
          priority?: string
          project_id?: string | null
          status?: string
          title: string
          user_id?: string
          workspace?: string
        }
        Update: {
          created_at?: string
          due_at?: string | null
          id?: string
          priority?: string
          project_id?: string | null
          status?: string
          title?: string
          user_id?: string
          workspace?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      tools: {
        Row: {
          category: string | null
          created_at: string
          id: string
          name: string
          notes: string | null
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          url?: string | null
          user_id?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          url?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calendar_feed: { Args: { p_token: string }; Returns: Json }
      claim_seo_check: { Args: Record<PropertyKey, never>; Returns: number }
      delete_user: { Args: { p_confirm: string }; Returns: undefined }
      ext_add_lead: {
        Args: {
          p_channel: string
          p_company: string
          p_contact: string
          p_name: string
          p_notes: string
          p_service: string
          p_status: string
          p_token: string
        }
        Returns: string
      }
      ext_get_lead: {
        Args: { p_contact: string; p_name: string; p_token: string }
        Returns: Json
      }
      ext_lead_exists: {
        Args: { p_contact: string; p_name: string; p_token: string }
        Returns: boolean
      }
      ext_note_read: { Args: { p_uid: string }; Returns: undefined }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const

