-- NEETORA Admin Portal Security Hardening, Audit Logs, PYQ CMS & Moderation
-- Run this in Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)

-- 0. Ensure schema & table privileges exist for authenticated users (RLS still enforces row security)
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.student_profiles to authenticated;
grant select, insert on public.admin_audit_logs to authenticated;
grant select, insert, update, delete on public.custom_pyqs to authenticated;
grant select, insert, update on public.content_reports to authenticated;
grant select, insert, update, delete on public.exams to authenticated;
grant select, insert, update, delete on public.exam_questions to authenticated;
grant select, insert, update on public.exam_attempts to authenticated;
grant select, insert on public.exam_anti_cheat_logs to authenticated;
grant select, insert, update, delete on public.study_tasks to authenticated;
grant select, insert, update, delete on public.study_sessions to authenticated;
grant select, insert, update, delete on public.practice_attempts to authenticated;
grant select, insert, update, delete on public.revision_items to authenticated;
grant select, insert, update, delete on public.notes_formulas to authenticated;
grant select, insert, update, delete on public.backlog_items to authenticated;
grant select, insert, update, delete on public.ai_chat_messages to authenticated;

-- Ensure students can read/insert/update their own profile (trigger below blocks role escalation)
drop policy if exists "Students can view own profile" on public.student_profiles;
create policy "Students can view own profile"
  on public.student_profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Students can insert own profile" on public.student_profiles;
create policy "Students can insert own profile"
  on public.student_profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Students can update own profile" on public.student_profiles;
create policy "Students can update own profile"
  on public.student_profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 1. Prevent Mass Assignment / Role Self-Escalation on student_profiles
create or replace function public.prevent_student_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Allow direct postgres / service_role / Supabase SQL Editor operations
  if auth.uid() is null and current_user in ('postgres', 'supabase_admin', 'service_role') then
    return new;
  end if;

  -- On INSERT, non-admins can only ever create 'student' rows
  if tg_op = 'INSERT' then
    if not public.is_admin() then
      new.role := 'student';
    end if;
    return new;
  end if;

  -- On UPDATE, non-admins cannot change role
  if tg_op = 'UPDATE' then
    if new.role is distinct from old.role and not public.is_admin() then
      raise exception 'Only verified admins can modify user roles'
        using errcode = '42501';
    end if;
    return new;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_prevent_student_role_escalation on public.student_profiles;
create trigger trg_prevent_student_role_escalation
  before insert or update on public.student_profiles
  for each row
  execute function public.prevent_student_role_escalation();

-- Allow admins to update student_profiles (e.g. role management)
drop policy if exists "Admins can update all profiles" on public.student_profiles;
create policy "Admins can update all profiles"
  on public.student_profiles
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 2. Admin Audit Logs (immutable append-only for admins)
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references auth.users(id) on delete cascade,
  action text not null check (char_length(trim(action)) >= 2),
  target_type text not null,
  target_id text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.admin_audit_logs enable row level security;

drop policy if exists "Admins read audit logs" on public.admin_audit_logs;
create policy "Admins read audit logs"
  on public.admin_audit_logs
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins insert own audit logs" on public.admin_audit_logs;
create policy "Admins insert own audit logs"
  on public.admin_audit_logs
  for insert
  to authenticated
  with check (public.is_admin() and auth.uid() = actor_id);

-- 3. Custom PYQ / Question Bank CMS
create table if not exists public.custom_pyqs (
  id uuid primary key default gen_random_uuid(),
  subject text not null check (subject in ('Physics', 'Chemistry', 'Biology')),
  chapter text not null check (char_length(trim(chapter)) >= 2),
  year integer not null default 2024 check (year >= 1990 and year <= 2035),
  question_text text not null check (char_length(trim(question_text)) >= 5),
  options jsonb not null,
  correct_option integer not null check (correct_option >= 0 and correct_option <= 3),
  explanation text not null default '',
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.custom_pyqs enable row level security;

drop policy if exists "Authenticated read published custom_pyqs" on public.custom_pyqs;
create policy "Authenticated read published custom_pyqs"
  on public.custom_pyqs
  for select
  to authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "Admins manage custom_pyqs" on public.custom_pyqs;
create policy "Admins manage custom_pyqs"
  on public.custom_pyqs
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 4. Student Doubt / Question / Bug Reports Moderation
create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (category in ('question_error', 'ai_doubt', 'bug', 'other')),
  subject text not null default 'General' check (subject in ('Physics', 'Chemistry', 'Biology', 'General')),
  reference_id text not null default '',
  description text not null check (char_length(trim(description)) >= 5),
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  admin_note text not null default '',
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.content_reports enable row level security;

drop policy if exists "Students read own reports" on public.content_reports;
create policy "Students read own reports"
  on public.content_reports
  for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Students create own reports" on public.content_reports;
create policy "Students create own reports"
  on public.content_reports
  for insert
  to authenticated
  with check (auth.uid() = user_id and status = 'open');

drop policy if exists "Admins update reports" on public.content_reports;
create policy "Admins update reports"
  on public.content_reports
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Helpful indexes
create index if not exists idx_admin_audit_logs_created_at on public.admin_audit_logs (created_at desc);
create index if not exists idx_custom_pyqs_subject_status on public.custom_pyqs (subject, status);
create index if not exists idx_content_reports_status_created on public.content_reports (status, created_at desc);

-- 5. Student Feedback Inbox (works for both guests and signed-in students)
create table if not exists public.site_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null default 'Guest',
  email text not null default '',
  category text not null default 'general' check (category in ('bug', 'feature', 'content', 'general')),
  rating integer not null default 5 check (rating >= 1 and rating <= 5),
  message text not null check (char_length(trim(message)) >= 5),
  page_path text not null default '/',
  status text not null default 'new' check (status in ('new', 'reviewed', 'resolved')),
  created_at timestamptz not null default now()
);

grant insert on public.site_feedback to anon, authenticated;
grant select, update on public.site_feedback to authenticated;

alter table public.site_feedback enable row level security;

drop policy if exists "Anyone can submit feedback" on public.site_feedback;
create policy "Anyone can submit feedback"
  on public.site_feedback
  for insert
  to anon, authenticated
  with check (char_length(trim(message)) >= 5 and status = 'new');

drop policy if exists "Admins manage feedback" on public.site_feedback;
create policy "Admins manage feedback"
  on public.site_feedback
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins update feedback" on public.site_feedback;
create policy "Admins update feedback"
  on public.site_feedback
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create index if not exists idx_site_feedback_created_at on public.site_feedback (created_at desc);

-- 6. Admin Read-Only Activity Telemetry across student tables
drop policy if exists "Admins read practice_attempts" on public.practice_attempts;
create policy "Admins read practice_attempts"
  on public.practice_attempts
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins read study_sessions" on public.study_sessions;
create policy "Admins read study_sessions"
  on public.study_sessions
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins read ai_chat_messages" on public.ai_chat_messages;
create policy "Admins read ai_chat_messages"
  on public.ai_chat_messages
  for select
  to authenticated
  using (public.is_admin());
