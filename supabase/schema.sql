-- NEETORA Student Profiles Schema & Row Level Security
-- Run this in your Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)

create table if not exists public.student_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  neet_attempt_year integer not null check (neet_attempt_year >= 2025 and neet_attempt_year <= 2032),
  preparation_mode text not null check (preparation_mode in ('self-study', 'coaching', 'both')),
  preferred_language text not null check (preferred_language in ('English', 'Hindi', 'Hinglish')),
  daily_study_hours numeric(3, 1) not null check (daily_study_hours >= 1 and daily_study_hours <= 16),
  onboarding_completed boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Keep updated_at current on row updates
create or replace function public.set_student_profiles_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_student_profiles_updated_at on public.student_profiles;
create trigger trg_student_profiles_updated_at
  before update on public.student_profiles
  for each row
  execute function public.set_student_profiles_updated_at();

-- Enable Row Level Security
alter table public.student_profiles enable row level security;

-- Users can read only their own profile
create policy "Students can view own profile"
  on public.student_profiles
  for select
  to authenticated
  using (auth.uid() = id);

-- Users can insert only their own profile
create policy "Students can insert own profile"
  on public.student_profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

-- Users can update only their own profile
create policy "Students can update own profile"
  on public.student_profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);
