-- ============================================================================
-- NEETORA Exam Scheduling, Surprise Tests & Student Assignments (v1)
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/lnkxqrklxnqqndkaydhk/sql/new
-- Non-destructive: preserves all existing exams, questions, and attempts.
-- ============================================================================

alter table public.exams
  add column if not exists starts_at timestamptz,
  add column if not exists ends_at timestamptz,
  add column if not exists is_surprise boolean not null default false,
  add column if not exists target_mode text not null default 'all' check (target_mode in ('all', 'selected'));

create table if not exists public.exam_assignments (
  exam_id uuid not null references public.exams(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  assigned_at timestamptz not null default now(),
  primary key (exam_id, user_id)
);

grant usage on schema public to anon, authenticated;
grant select, insert, delete on public.exam_assignments to authenticated;

alter table public.exam_assignments enable row level security;

drop policy if exists "Students read own exam assignments" on public.exam_assignments;
create policy "Students read own exam assignments"
  on public.exam_assignments for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Admins manage exam assignments" on public.exam_assignments;
create policy "Admins manage exam assignments"
  on public.exam_assignments for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Update student SELECT policy on exams to respect target_mode = 'selected'
drop policy if exists "Anyone authenticated reads published exams" on public.exams;
create policy "Anyone authenticated reads published exams"
  on public.exams for select to authenticated
  using (
    public.is_admin()
    or (
      status = 'published'
      and (
        target_mode = 'all'
        or exists (
          select 1 from public.exam_assignments ea
          where ea.exam_id = public.exams.id and ea.user_id = auth.uid()
        )
      )
    )
  );
