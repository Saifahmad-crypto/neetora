-- ============================================================================
-- NEETORA Security Hardening & Student Integration Migration (v1)
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/lnkxqrklxnqqndkaydhk/sql/new
-- Non-destructive: preserves all existing rows and tables.
-- ============================================================================

-- 1. PROTECT ANSWER KEYS (public.exam_questions)
-- Students can NO LONGER directly SELECT correct_option or explanation.
drop policy if exists "Students read questions of published exams" on public.exam_questions;
drop policy if exists "Admins manage exam_questions" on public.exam_questions;

create policy "Admins manage exam_questions"
  on public.exam_questions for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Safe student-facing RPC: omits correct_option and explanation.
create or replace function public.get_student_exam_questions(p_exam_id uuid)
returns table (
  id uuid,
  exam_id uuid,
  subject text,
  question_text text,
  image_url text,
  options jsonb,
  marks integer,
  negative_marks integer,
  order_index integer
)
language sql
security definer
set search_path = public
as $$
  select
    q.id,
    q.exam_id,
    q.subject,
    q.question_text,
    q.image_url,
    q.options,
    q.marks,
    q.negative_marks,
    q.order_index
  from public.exam_questions q
  join public.exams e on e.id = q.exam_id
  where q.exam_id = p_exam_id
    and (e.status = 'published' or public.is_admin())
  order by q.order_index asc;
$$;

revoke all on function public.get_student_exam_questions(uuid) from public;
grant execute on function public.get_student_exam_questions(uuid) to authenticated;

-- 2. SERVER-SIDE EXAM GRADING RPC (public.submit_exam_attempt)
-- Validates ownership, blocks duplicate/forged score submissions, grades server-side,
-- and NEVER returns raw_score to students.
create or replace function public.submit_exam_attempt(
  p_attempt_id uuid,
  p_answers jsonb,
  p_time_remaining_seconds integer
)
returns table (
  id uuid,
  exam_id uuid,
  status text,
  submitted_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_attempt public.exam_attempts%rowtype;
  v_q record;
  v_selected_text text;
  v_selected integer;
  v_score integer := 0;
  v_now timestamptz := now();
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select * into v_attempt
  from public.exam_attempts
  where public.exam_attempts.id = p_attempt_id
  for update;

  if not found then
    raise exception 'Exam attempt not found';
  end if;

  if v_attempt.user_id <> auth.uid() then
    raise exception 'Forbidden: attempt does not belong to current user';
  end if;

  if v_attempt.status <> 'in_progress' then
    raise exception 'Attempt already submitted';
  end if;

  -- Server-side marking against real exam_questions
  for v_q in
    select q.id, q.correct_option, q.marks, q.negative_marks
    from public.exam_questions q
    where q.exam_id = v_attempt.exam_id
  loop
    v_selected_text := coalesce(p_answers, '{}'::jsonb) ->> (v_q.id::text);
    if v_selected_text is null or v_selected_text = '' then
      continue;
    end if;
    begin
      v_selected := v_selected_text::integer;
    exception when others then
      continue;
    end;
    if v_selected = v_q.correct_option then
      v_score := v_score + v_q.marks;
    else
      v_score := v_score - v_q.negative_marks;
    end if;
  end loop;

  update public.exam_attempts
  set
    answers = coalesce(p_answers, '{}'::jsonb),
    time_remaining_seconds = greatest(0, coalesce(p_time_remaining_seconds, 0)),
    submitted_at = v_now,
    auto_saved_at = v_now,
    status = 'submitted',
    raw_score = v_score
  where public.exam_attempts.id = p_attempt_id;

  return query
    select a.id, a.exam_id, a.status, a.submitted_at
    from public.exam_attempts a
    where a.id = p_attempt_id;
end;
$$;

revoke all on function public.submit_exam_attempt(uuid, jsonb, integer) from public;
grant execute on function public.submit_exam_attempt(uuid, jsonb, integer) to authenticated;

-- Prevent students from directly forging raw_score, verified_score, admin_notes, or status
create or replace function public.guard_exam_attempt_updates()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_user <> 'postgres' and not public.is_admin() then
    if new.raw_score is distinct from old.raw_score
       or new.verified_score is distinct from old.verified_score
       or new.admin_notes is distinct from old.admin_notes
       or new.status not in ('in_progress') then
      raise exception 'Forbidden: scores and release status are managed server-side';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_exam_attempt_updates on public.exam_attempts;
create trigger trg_guard_exam_attempt_updates
  before update on public.exam_attempts
  for each row
  execute function public.guard_exam_attempt_updates();

-- 3. PROTECT UNRELEASED RESULTS (Safe Student Attempts RPC)
-- Masks raw_score (always null for students) and hides verified_score / admin_notes
-- until status = 'released'.
create or replace function public.get_my_exam_attempts()
returns table (
  id uuid,
  exam_id uuid,
  user_id uuid,
  answers jsonb,
  started_at timestamptz,
  submitted_at timestamptz,
  auto_saved_at timestamptz,
  time_remaining_seconds integer,
  status text,
  raw_score integer,
  verified_score integer,
  admin_notes text,
  tab_switches integer,
  fullscreen_exits integer
)
language sql
security definer
set search_path = public
as $$
  select
    a.id,
    a.exam_id,
    a.user_id,
    a.answers,
    a.started_at,
    a.submitted_at,
    a.auto_saved_at,
    a.time_remaining_seconds,
    a.status,
    null::integer as raw_score,
    case when a.status = 'released' then a.verified_score else null end as verified_score,
    case when a.status = 'released' then a.admin_notes else null end as admin_notes,
    a.tab_switches,
    a.fullscreen_exits
  from public.exam_attempts a
  where a.user_id = auth.uid()
  order by a.started_at desc;
$$;

revoke all on function public.get_my_exam_attempts() from public;
grant execute on function public.get_my_exam_attempts() to authenticated;

-- 4. ADMIN SELECT POLICIES FOR STUDENT 360°
drop policy if exists "Admins read practice_attempts" on public.practice_attempts;
create policy "Admins read practice_attempts"
  on public.practice_attempts for select to authenticated
  using (public.is_admin());

drop policy if exists "Admins read study_tasks" on public.study_tasks;
create policy "Admins read study_tasks"
  on public.study_tasks for select to authenticated
  using (public.is_admin());

drop policy if exists "Admins read backlog_items" on public.backlog_items;
create policy "Admins read backlog_items"
  on public.backlog_items for select to authenticated
  using (public.is_admin());

drop policy if exists "Admins read revision_items" on public.revision_items;
create policy "Admins read revision_items"
  on public.revision_items for select to authenticated
  using (public.is_admin());

-- 5. STUDENT-LINKED ACADEMIC TARGETS (public.academic_targets)
alter table public.academic_targets
  add column if not exists student_id uuid references auth.users(id) on delete cascade;

drop policy if exists "Students read assigned or global academic targets" on public.academic_targets;
create policy "Students read assigned or global academic targets"
  on public.academic_targets for select to authenticated
  using (student_id is null or student_id = auth.uid() or public.is_admin());

-- 6. SAFE READ ACCESS FOR AI TUTOR SETTINGS (server & client availability check)
drop policy if exists "Anyone can read AI tutor settings" on public.ai_tutor_settings;
create policy "Anyone can read AI tutor settings"
  on public.ai_tutor_settings for select
  using (true);

-- 7. SAFE PUBLISHED STUDY MATERIALS (respect scheduled release_date)
drop policy if exists "Anyone can read published study materials" on public.study_materials;
create policy "Anyone can read published study materials"
  on public.study_materials for select
  using (
    (status = 'published' and release_date <= current_date)
    or public.is_admin()
  );
