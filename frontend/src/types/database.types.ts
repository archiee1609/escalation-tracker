/**
 * Hand-authored mirror of the Postgres schema (database/001_schema.sql).
 *
 * In Module 2 this file should be regenerated automatically with:
 *   npx supabase gen types typescript --project-id <ref> > src/types/database.types.ts
 * so it can never silently drift from the real schema. It's written by hand
 * here because Module 1 ships before the Supabase project is provisioned.
 */

export type StaffRole = 'admin' | 'agent';

export interface StaffRow {
  id: string;
  full_name: string;
  email: string;
  role: StaffRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EscalationRow {
  id: number;
  customer_name: string;
  serial_number: string;
  case_number: string;
  source_of_escalation: string | null;
  case_received_on: string;
  case_resolved_on: string | null;
  product_model: string | null;
  product_description: string | null;
  issue_description: string | null;
  reason_for_escalation: string | null;
  resolution_provided: string | null;
  work_order: string | null;
  part_dispatched: string | null;
  fixed_date: string | null;
  action_plan: string | null;
  remarks: string | null;
  closure_time_days: number | null;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuditLogRow {
  id: number;
  escalation_id: number;
  changed_by: string | null;
  action: 'INSERT' | 'UPDATE' | 'DELETE';
  field_changed: string | null;
  old_value: string | null;
  new_value: string | null;
  changed_at: string;
}

/** Minimal Database shape consumed by the typed Supabase client. */
export interface Database {
  public: {
    Tables: {
      staff: {
        Row: StaffRow;
        Insert: Partial<StaffRow> & Pick<StaffRow, 'id' | 'full_name' | 'email'>;
        Update: Partial<StaffRow>;
      };
      escalations: {
        Row: EscalationRow;
        Insert: Partial<EscalationRow> &
          Pick<EscalationRow, 'customer_name' | 'serial_number' | 'case_number' | 'case_received_on'>;
        Update: Partial<EscalationRow>;
      };
      audit_log: {
        Row: AuditLogRow;
        Insert: never; // clients never insert directly — trigger-only, see RLS
        Update: never;
      };
    };
  };
}
