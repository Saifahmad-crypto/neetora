-- NEETORA Complete Platform Schema & Row Level Security
-- Safe to run on top of existing student_profiles table in Supabase SQL Editor.

-- 1. Add role column to student_profiles (only owner should be set to 'admin')
alter table public.student_profiles
  add column if not exists role text not null default 'student'
  check (role in ('student', 'admin'));

-- Helper function to check admin role securely
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.student_profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Allow admins to read student_profiles for exam result verification
drop policy if exists "Admins can view all profiles" on public.student_profiles;
create policy "Admins can view all profiles"
  on public.student_profiles
  for select
  to authenticated
  using (public.is_admin());

-- 2. Smart Study Planner Tasks
create table if not exists public.study_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) >= 2),
  subject text not null check (subject in ('Physics', 'Chemistry', 'Biology')),
  chapter text not null default '',
  scheduled_date date not null default current_date,
  duration_minutes integer not null default 45 check (duration_minutes >= 5 and duration_minutes <= 600),
  priority text not null default 'medium' check (priority in ('high', 'medium', 'low')),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  created_at timestamptz not null default now()
);
alter table public.study_tasks enable row level security;
drop policy if exists "Users manage own study_tasks" on public.study_tasks;
create policy "Users manage own study_tasks"
  on public.study_tasks for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Study Sessions (Daily Goal Tracker)
create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null check (subject in ('Physics', 'Chemistry', 'Biology')),
  topic text not null,
  duration_minutes integer not null check (duration_minutes >= 1 and duration_minutes <= 720),
  questions_solved integer not null default 0 check (questions_solved >= 0),
  session_date date not null default current_date,
  created_at timestamptz not null default now()
);
alter table public.study_sessions enable row level security;
drop policy if exists "Users manage own study_sessions" on public.study_sessions;
create policy "Users manage own study_sessions"
  on public.study_sessions for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. NCERT Practice Attempts
create table if not exists public.practice_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null check (subject in ('Physics', 'Chemistry', 'Biology')),
  chapter text not null,
  total_questions integer not null check (total_questions > 0),
  correct_count integer not null default 0,
  wrong_count integer not null default 0,
  score integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.practice_attempts enable row level security;
drop policy if exists "Users manage own practice_attempts" on public.practice_attempts;
create policy "Users manage own practice_attempts"
  on public.practice_attempts for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. Revision Centre (Spaced Repetition)
create table if not exists public.revision_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null check (subject in ('Physics', 'Chemistry', 'Biology')),
  topic text not null check (char_length(trim(topic)) >= 2),
  mastery_level integer not null default 1 check (mastery_level >= 1 and mastery_level <= 5),
  review_count integer not null default 0,
  next_review_date date not null default current_date,
  last_reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.revision_items enable row level security;
drop policy if exists "Users manage own revision_items" on public.revision_items;
create policy "Users manage own revision_items"
  on public.revision_items for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 6. Notes & Formula Bank
create table if not exists public.notes_formulas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null check (subject in ('Physics', 'Chemistry', 'Biology')),
  chapter text not null default '',
  title text not null check (char_length(trim(title)) >= 2),
  content text not null,
  formula_text text,
  is_bookmarked boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.notes_formulas enable row level security;
drop policy if exists "Users manage own notes_formulas" on public.notes_formulas;
create policy "Users manage own notes_formulas"
  on public.notes_formulas for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 7. Backlog Manager
create table if not exists public.backlog_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null check (subject in ('Physics', 'Chemistry', 'Biology')),
  chapter text not null check (char_length(trim(chapter)) >= 2),
  reason text not null default '',
  estimated_hours numeric(4, 1) not null default 2 check (estimated_hours > 0 and estimated_hours <= 100),
  priority text not null default 'medium' check (priority in ('high', 'medium', 'low')),
  status text not null default 'open' check (status in ('open', 'scheduled', 'cleared')),
  created_at timestamptz not null default now()
);
alter table public.backlog_items enable row level security;
drop policy if exists "Users manage own backlog_items" on public.backlog_items;
create policy "Users manage own backlog_items"
  on public.backlog_items for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 8. AI NEET Tutor Chat History
create table if not exists public.ai_chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  subject text not null default 'General' check (subject in ('Physics', 'Chemistry', 'Biology', 'General')),
  content text not null,
  created_at timestamptz not null default now()
);
alter table public.ai_chat_messages enable row level security;
drop policy if exists "Users manage own ai_chat_messages" on public.ai_chat_messages;
create policy "Users manage own ai_chat_messages"
  on public.ai_chat_messages for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 9. Admin Exam System: Exams
create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) >= 3),
  description text not null default '',
  duration_minutes integer not null default 60 check (duration_minutes >= 5 and duration_minutes <= 240),
  total_marks integer not null default 180 check (total_marks > 0),
  negative_marking integer not null default 1 check (negative_marking >= 0),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.exams enable row level security;
drop policy if exists "Anyone authenticated reads published exams" on public.exams;
create policy "Anyone authenticated reads published exams"
  on public.exams for select to authenticated
  using (status = 'published' or public.is_admin());
drop policy if exists "Admins manage exams" on public.exams;
create policy "Admins manage exams"
  on public.exams for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 10. Admin Exam System: Questions (with optional image_url)
create table if not exists public.exam_questions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  subject text not null check (subject in ('Physics', 'Chemistry', 'Biology')),
  question_text text not null,
  image_url text,
  options jsonb not null,
  correct_option integer not null check (correct_option >= 0 and correct_option <= 3),
  marks integer not null default 4,
  negative_marks integer not null default 1,
  explanation text,
  order_index integer not null default 0
);
alter table public.exam_questions enable row level security;
drop policy if exists "Students read questions of published exams" on public.exam_questions;
create policy "Students read questions of published exams"
  on public.exam_questions for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.exams e
      where e.id = exam_id and e.status = 'published'
    )
  );
drop policy if exists "Admins manage exam_questions" on public.exam_questions;
create policy "Admins manage exam_questions"
  on public.exam_questions for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 11. Exam Attempts (Autosave + Manual Verification + Release)
create table if not exists public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  answers jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  auto_saved_at timestamptz not null default now(),
  time_remaining_seconds integer not null default 3600,
  status text not null default 'in_progress' check (status in ('in_progress', 'submitted', 'verified', 'released')),
  raw_score integer,
  verified_score integer,
  admin_notes text,
  tab_switches integer not null default 0,
  fullscreen_exits integer not null default 0
);
alter table public.exam_attempts enable row level security;
drop policy if exists "Students read own attempts" on public.exam_attempts;
create policy "Students read own attempts"
  on public.exam_attempts for select to authenticated
  using (auth.uid() = user_id or public.is_admin());
drop policy if exists "Students insert own attempts" on public.exam_attempts;
create policy "Students insert own attempts"
  on public.exam_attempts for insert to authenticated
  with check (auth.uid() = user_id);
drop policy if exists "Students update own in-progress attempts" on public.exam_attempts;
create policy "Students update own in-progress attempts"
  on public.exam_attempts for update to authenticated
  using (auth.uid() = user_id and status = 'in_progress')
  with check (auth.uid() = user_id and status in ('in_progress', 'submitted'));
drop policy if exists "Admins update all attempts" on public.exam_attempts;
create policy "Admins update all attempts"
  on public.exam_attempts for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 12. Anti-Cheating Event Logs
create table if not exists public.exam_anti_cheat_logs (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.exam_attempts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null check (event_type in ('tab_switch', 'window_blur', 'fullscreen_exit', 'copy_attempt', 'context_menu')),
  details text,
  created_at timestamptz not null default now()
);
alter table public.exam_anti_cheat_logs enable row level security;
drop policy if exists "Students insert own anti-cheat logs" on public.exam_anti_cheat_logs;
create policy "Students insert own anti-cheat logs"
  on public.exam_anti_cheat_logs for insert to authenticated
  with check (auth.uid() = user_id);
drop policy if exists "Admins and owners read anti-cheat logs" on public.exam_anti_cheat_logs;
create policy "Admins and owners read anti-cheat logs"
  on public.exam_anti_cheat_logs for select to authenticated
  using (auth.uid() = user_id or public.is_admin());

-- 13. Storage Bucket for Image-Based Questions
insert into storage.buckets (id, name, public)
values ('exam-assets', 'exam-assets', true)
on conflict (id) do nothing;

drop policy if exists "Public read exam-assets" on storage.objects;
create policy "Public read exam-assets"
  on storage.objects for select
  using (bucket_id = 'exam-assets');

drop policy if exists "Admins upload exam-assets" on storage.objects;
create policy "Admins upload exam-assets"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'exam-assets' and public.is_admin());

drop policy if exists "Admins delete exam-assets" on storage.objects;
create policy "Admins delete exam-assets"
  on storage.objects for delete to authenticated
  using (bucket_id = 'exam-assets' and public.is_admin());
