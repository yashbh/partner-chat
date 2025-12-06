// Database types for Supabase
// This will be auto-generated from Supabase schema, but here's a basic structure

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          name: string
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      partners: {
        Row: {
          id: string
          user1_id: string
          user2_id: string
          created_at: string
          status: 'pending' | 'active' | 'blocked'
        }
        Insert: {
          id?: string
          user1_id: string
          user2_id: string
          created_at?: string
          status?: 'pending' | 'active' | 'blocked'
        }
        Update: {
          id?: string
          user1_id?: string
          user2_id?: string
          created_at?: string
          status?: 'pending' | 'active' | 'blocked'
        }
      }
      messages: {
        Row: {
          id: string
          partner_id: string
          sender_id: string
          content: string
          type: 'text' | 'image' | 'file'
          media_url: string | null
          status: 'sending' | 'sent' | 'delivered' | 'read'
          created_at: string
        }
        Insert: {
          id?: string
          partner_id: string
          sender_id: string
          content: string
          type?: 'text' | 'image' | 'file'
          media_url?: string | null
          status?: 'sending' | 'sent' | 'delivered' | 'read'
          created_at?: string
        }
        Update: {
          id?: string
          partner_id?: string
          sender_id?: string
          content?: string
          type?: 'text' | 'image' | 'file'
          media_url?: string | null
          status?: 'sending' | 'sent' | 'delivered' | 'read'
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
