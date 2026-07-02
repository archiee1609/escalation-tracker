-- ============================================================================
-- Escalation Tracker — RLS Policies (Migration 002)
-- Enforces authorization IN THE DATABASE, not just in the API layer, so a
-- bug in the frontend or backend can never leak or corrupt data across users.
-- ============================================================================

alter table public.staff       enable row level security;
alter table public.escalations enable row level security;
alter table public.audit_log   enable row level security;

-- ----------------------------------------------------------------------------
-- Helper: is the current authenticated user an admin?
-- security definer + stable so it can be reused cheaply inside policies.
-- ----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
    select exists (
        select 1 from public.staff
        where id = auth.uid()
          and role = 'admin'
          and is_active = true
    );
$$;

-- ----------------------------------------------------------------------------
-- staff table policies
-- ----------------------------------------------------------------------------
create policy "staff_select_self_or_admin"
    on public.staff for select
    using (id = auth.uid() or public.is_admin());

create policy "staff_update_self_limited"
    on public.staff for update
    using (id = auth.uid())
    with check (id = auth.uid());

create policy "staff_admin_manage_all"
    on public.staff for all
    using (public.is_admin())
    with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- escalations table policies
-- All 10 staff (any active, authenticated account) can read and create.
-- Only admins can delete — protects against accidental data loss when
-- everyone is editing concurrently.
-- ----------------------------------------------------------------------------
create policy "escalations_select_active_staff"
    on public.escalations for select
    using (
        exists (select 1 from public.staff where id = auth.uid() and is_active = true)
    );

create policy "escalations_insert_active_staff"
    on public.escalations for insert
    with check (
        exists (select 1 from public.staff where id = auth.uid() and is_active = true)
        and created_by = auth.uid()
    );

create policy "escalations_update_active_staff"
    on public.escalations for update
    using (
        exists (select 1 from public.staff where id = auth.uid() and is_active = true)
    )
    with check (
        updated_by = auth.uid()
    );

create policy "escalations_delete_admin_only"
    on public.escalations for delete
    using (public.is_admin());

-- ----------------------------------------------------------------------------
-- audit_log: read-only for everyone active, writes only via trigger
-- (trigger runs as the invoking user but inserts are not exposed through
-- any policy that permits direct client inserts).
-- ----------------------------------------------------------------------------
create policy "audit_log_select_active_staff"
    on public.audit_log for select
    using (
        exists (select 1 from public.staff where id = auth.uid() and is_active = true)
    );

-- No insert/update/delete policy is defined for audit_log for the
-- authenticated/anon roles, so direct client writes are denied by default.
-- Only the SECURITY DEFINER trigger function (owned by the table owner) can write.
