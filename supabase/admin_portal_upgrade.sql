-- NEETORA Academic Control Center Upgrade Migration
-- Run in Supabase SQL Editor when ready to persist new admin modules in Postgres.

-- 1. Study Materials Repository
create table if not exists public.study_materials (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) >= 3),
  subject text not null check (subject in ('Physics', 'Chemistry', 'Biology')),
  chapter text not null,
  category text not null check (category in ('Notes PDF', 'Formula Sheet', 'Revision Deck', 'Practice Sheet')),
  url text,
  status text not null default 'draft' check (status in ('published', 'draft', 'scheduled')),
  release_date date not null default current_date,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.study_materials enable row level security;

create policy "Anyone can read published study materials"
  on public.study_materials for select
  using (status = 'published' or public.is_admin());

create policy "Admins manage study materials"
  on public.study_materials for all
  using (public.is_admin())
  with check (public.is_admin());

-- 2. Private Admin Notes on Students
create table if not exists public.admin_student_notes (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  author_id uuid references auth.users(id) on delete set null,
  note text not null,
  created_at timestamptz not null default now()
);

alter table public.admin_student_notes enable row level security;

create policy "Only admins access student notes"
  on public.admin_student_notes for all
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Academic Targets / Milestones
create table if not exists public.academic_targets (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  cadence text not null check (cadence in ('daily', 'weekly', 'monthly')),
  subject text not null check (subject in ('Physics', 'Chemistry', 'Biology', 'All')),
  deadline date not null,
  done boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.academic_targets enable row level security;

create policy "Admins manage academic targets"
  on public.academic_targets for all
  using (public.is_admin())
  with check (public.is_admin());

-- 4. AI Tutor Admin Settings
create table if not exists public.ai_tutor_settings (
  id integer primary key default 1 check (id = 1),
  enabled boolean not null default true,
  guest_daily_limit integer not null default 5,
  student_daily_limit integer not null default 30,
  instructions jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.ai_tutor_settings enable row level security;

create policy "Admins manage AI tutor settings"
  on public.ai_tutor_settings for all
  using (public.is_admin())
  with check (public.is_admin());

grant select, insert, update, delete on table public.admin_student_notes to authenticated;
grant select, insert, update, delete on table public.academic_targets to authenticated;
grant select, insert, update, delete on table public.ai_tutor_settings to authenticated;
