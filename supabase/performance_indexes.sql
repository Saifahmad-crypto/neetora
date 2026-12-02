-- NEETORA Database Performance Indexes
-- Run in Supabase SQL Editor after full_schema.sql

create index if not exists idx_study_tasks_user_date
  on public.study_tasks (user_id, scheduled_date, created_at desc);

create index if not exists idx_study_sessions_user_date
  on public.study_sessions (user_id, session_date desc, created_at desc);

create index if not exists idx_practice_attempts_user
  on public.practice_attempts (user_id, created_at desc);

create index if not exists idx_revision_items_user_review
  on public.revision_items (user_id, next_review_date asc);

create index if not exists idx_notes_formulas_user
  on public.notes_formulas (user_id, created_at desc);

create index if not exists idx_backlog_items_user_status
  on public.backlog_items (user_id, status, created_at desc);

create index if not exists idx_ai_chat_messages_user
  on public.ai_chat_messages (user_id, created_at asc);

create index if not exists idx_exam_questions_exam_order
  on public.exam_questions (exam_id, order_index asc);

create index if not exists idx_exam_attempts_user_exam
  on public.exam_attempts (user_id, exam_id, status);

create index if not exists idx_exam_anti_cheat_logs_attempt
  on public.exam_anti_cheat_logs (attempt_id, created_at desc);
