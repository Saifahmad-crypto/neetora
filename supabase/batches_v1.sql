-- ============================================================================
-- NEETORA Batch / Study Group Management (v1)
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/lnkxqrklxnqqndkaydhk/sql/new
-- Non-destructive: preserves all existing rows and tables.
-- ============================================================================

create table if not exists public.study_batches (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) >= 2),
  description text not null default '',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.study_batch_members (
  batch_id uuid not null references public.study_batches(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (batch_id, user_id)
);

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.study_batches to authenticated;
grant select, insert, delete on public.study_batch_members to authenticated;

alter table public.study_batches enable row level security;
alter table public.study_batch_members enable row level security;

drop policy if exists "Admins manage study batches" on public.study_batches;
create policy "Admins manage study batches"
  on public.study_batches for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Students read own batch info" on public.study_batches;
create policy "Students read own batch info"
  on public.study_batches for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.study_batch_members m
      where m.batch_id = public.study_batches.id and m.user_id = auth.uid()
    )
  );

drop policy if exists "Admins manage batch members" on public.study_batch_members;
create policy "Admins manage batch members"
  on public.study_batch_members for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Students read own batch membership" on public.study_batch_members;
create policy "Students read own batch membership"
  on public.study_batch_members for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
