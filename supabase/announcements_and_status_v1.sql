-- ============================================================================
-- NEETORA Announcements & Student Account Status (v1)
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/lnkxqrklxnqqndkaydhk/sql/new
-- Non-destructive: preserves all existing rows and tables.
-- ============================================================================

-- 1. Global / Student Announcements
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) >= 2),
  message text not null,
  type text not null default 'info' check (type in ('info', 'exam', 'urgent')),
  active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

grant usage on schema public to anon, authenticated;
grant select on public.announcements to anon, authenticated;
grant insert, update, delete on public.announcements to authenticated;

alter table public.announcements enable row level security;

drop policy if exists "Anyone can read active announcements" on public.announcements;
create policy "Anyone can read active announcements"
  on public.announcements for select
  to anon, authenticated
  using (active = true or public.is_admin());

drop policy if exists "Admins manage announcements" on public.announcements;
create policy "Admins manage announcements"
  on public.announcements for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 2. Student Account Activate / Deactivate
alter table public.student_profiles
  add column if not exists is_active boolean not null default true;
