-- ============================================================================
-- Escalation Tracker — Schema Migration 001
-- Target: Supabase (PostgreSQL 15+)
-- Purpose: Core relational schema for staff, escalation records, and audit log
-- ============================================================================
-- Run order: 001_schema.sql -> 002_rls_policies.sql -> 003_seed_import (manual)
-- ============================================================================

-- Required for gen_random_uuid()
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Table: staff
-- One row per team member. Mirrors auth.users (Supabase Auth) 1:1 via id.
-- We do NOT store passwords here — Supabase Auth owns credential hashing.
-- ----------------------------------------------------------------------------
create table if not exists public.staff (
    id              uuid primary key references auth.users(id) on delete cascade,
    full_name       varchar(100)  not null,
    email           varchar(150)  not null unique,
    role            varchar(20)   not null default 'agent'
                        check (role in ('admin', 'agent')),
    is_active       boolean       not null default true,
    created_at      timestamptz   not null default now(),
    updated_at      timestamptz   not null default now()
);

comment on table public.staff is 'Team members permitted to use the Escalation Tracker. 1:1 with auth.users.';
comment on column public.staff.role is 'admin: full access incl. delete/user management. agent: create/read/update own scope.';

-- ----------------------------------------------------------------------------
-- Table: escalations
-- Normalized from the original Escalation_Tracker_Chandan.csv columns.
-- ----------------------------------------------------------------------------
create table if not exists public.escalations (
    id                      bigint generated always as identity primary key,
    customer_name           varchar(150)  not null,
    serial_number           varchar(50)   not null,
    case_number             varchar(50)   not null unique,
    source_of_escalation    varchar(150),
    case_received_on        date          not null,
    case_resolved_on        date,
    product_model           varchar(50),
    product_description     varchar(150),
    issue_description       text,
    reason_for_escalation    varchar(100),
    resolution_provided      text,
    work_order               varchar(50),
    part_dispatched          varchar(200),
    fixed_date               date,
    action_plan              text,
    remarks                  text,

    -- Derived, not manually entered — removes the blank/incorrect values
    -- seen in the source CSV (e.g. row with no Closure Time computed).
    closure_time_days       integer generated always as (
                                 case when case_resolved_on is not null
                                      then (case_resolved_on - case_received_on)
                                      else null
                                 end
                             ) stored,

    created_by               uuid references public.staff(id),
    updated_by               uuid references public.staff(id),
    created_at               timestamptz   not null default now(),
    updated_at               timestamptz   not null default now(),

    constraint chk_resolved_after_received
        check (case_resolved_on is null or case_resolved_on >= case_received_on)
);

comment on table public.escalations is 'Primary escalation case records — one row per customer case.';
comment on column public.escalations.closure_time_days is 'Auto-computed: case_resolved_on - case_received_on. Never entered manually.';

create index if not exists idx_escalations_case_number     on public.escalations (case_number);
create index if not exists idx_escalations_received_date   on public.escalations (case_received_on desc);
create index if not exists idx_escalations_resolved_date    on public.escalations (case_resolved_on desc);
create index if not exists idx_escalations_created_by       on public.escalations (created_by);
create index if not exists idx_escalations_customer_name    on public.escalations using gin (to_tsvector('simple', customer_name));

-- ----------------------------------------------------------------------------
-- Table: audit_log
-- Field-level change history. Populated by trigger, never by the app layer,
-- so it can't be bypassed or forged by a client.
-- ----------------------------------------------------------------------------
create table if not exists public.audit_log (
    id              bigint generated always as identity primary key,
    escalation_id   bigint references public.escalations(id) on delete cascade,
    changed_by      uuid references public.staff(id),
    action          varchar(10) not null check (action in ('INSERT','UPDATE','DELETE')),
    field_changed   varchar(60),
    old_value       text,
    new_value       text,
    changed_at      timestamptz not null default now()
);

create index if not exists idx_audit_log_escalation_id on public.audit_log (escalation_id);
create index if not exists idx_audit_log_changed_at     on public.audit_log (changed_at desc);

-- ----------------------------------------------------------------------------
-- Trigger: auto-maintain updated_at
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists trg_escalations_updated_at on public.escalations;
create trigger trg_escalations_updated_at
    before update on public.escalations
    for each row
    execute function public.set_updated_at();

drop trigger if exists trg_staff_updated_at on public.staff;
create trigger trg_staff_updated_at
    before update on public.staff
    for each row
    execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Trigger: field-level audit logging on escalations
-- Compares OLD vs NEW column-by-column and writes one audit_log row per
-- changed field. This is what lets 10 concurrent staff see "who changed what".
-- ----------------------------------------------------------------------------
create or replace function public.log_escalation_changes()
returns trigger
language plpgsql
as $$
declare
    changed_by_id uuid := coalesce(auth.uid(), null);
begin
    if (tg_op = 'INSERT') then
        insert into public.audit_log (escalation_id, changed_by, action, field_changed, old_value, new_value)
        values (new.id, changed_by_id, 'INSERT', null, null, null);
        return new;
    end if;

    if (tg_op = 'UPDATE') then
        if new.customer_name is distinct from old.customer_name then
            insert into public.audit_log values (default, new.id, changed_by_id, 'UPDATE', 'customer_name', old.customer_name, new.customer_name, now());
        end if;
        if new.case_resolved_on is distinct from old.case_resolved_on then
            insert into public.audit_log values (default, new.id, changed_by_id, 'UPDATE', 'case_resolved_on', old.case_resolved_on::text, new.case_resolved_on::text, now());
        end if;
        if new.resolution_provided is distinct from old.resolution_provided then
            insert into public.audit_log values (default, new.id, changed_by_id, 'UPDATE', 'resolution_provided', old.resolution_provided, new.resolution_provided, now());
        end if;
        if new.remarks is distinct from old.remarks then
            insert into public.audit_log values (default, new.id, changed_by_id, 'UPDATE', 'remarks', old.remarks, new.remarks, now());
        end if;
        -- Extend with additional tracked fields as needed (kept short here;
        -- Module 2 introduces a generic column-diff version via hstore).
        return new;
    end if;

    if (tg_op = 'DELETE') then
        insert into public.audit_log (escalation_id, changed_by, action, field_changed, old_value, new_value)
        values (old.id, changed_by_id, 'DELETE', null, null, null);
        return old;
    end if;

    return null;
end;
$$;

drop trigger if exists trg_escalations_audit on public.escalations;
create trigger trg_escalations_audit
    after insert or update or delete on public.escalations
    for each row
    execute function public.log_escalation_changes();

-- ----------------------------------------------------------------------------
-- Realtime: add escalations to the Supabase realtime publication so every
-- connected client receives INSERT/UPDATE/DELETE events over WebSocket.
-- ----------------------------------------------------------------------------
alter publication supabase_realtime add table public.escalations;
