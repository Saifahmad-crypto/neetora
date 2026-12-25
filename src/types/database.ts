export type UserRole = 'student' | 'admin'
export type PreparationMode = 'self-study' | 'coaching' | 'both'
export type PreferredLanguage = 'English' | 'Hindi' | 'Hinglish'
export type NeetSubject = 'Physics' | 'Chemistry' | 'Biology'

export interface StudentProfile {
  id: string
  role: UserRole
  full_name: string
  neet_attempt_year: number
  preparation_mode: PreparationMode
  preferred_language: PreferredLanguage
  daily_study_hours: number
  onboarding_completed: boolean
  is_active?: boolean
  created_at: string
  updated_at: string
}

export interface StudentOnboardingInput {
  full_name: string
  neet_attempt_year: number
  preparation_mode: PreparationMode
  preferred_language: PreferredLanguage
  daily_study_hours: number
}

export interface StudyTask {
  id: string
  user_id: string
  title: string
  subject: NeetSubject
  chapter: string
  scheduled_date: string
  duration_minutes: number
  priority: 'high' | 'medium' | 'low'
  status: 'pending' | 'in_progress' | 'completed'
  created_at: string
}

export interface StudySession {
  id: string
  user_id: string
  subject: NeetSubject
  topic: string
  duration_minutes: number
  questions_solved: number
  session_date: string
  created_at: string
}

export interface PracticeAttempt {
  id: string
  user_id: string
  subject: NeetSubject
  chapter: string
  total_questions: number
  correct_count: number
  wrong_count: number
  score: number
  created_at: string
}

export interface RevisionItem {
  id: string
  user_id: string
  subject: NeetSubject
  topic: string
  mastery_level: number
  review_count: number
  next_review_date: string
  last_reviewed_at: string | null
  created_at: string
}

export interface NoteFormula {
  id: string
  user_id: string
  subject: NeetSubject
  chapter: string
  title: string
  content: string
  formula_text: string | null
  is_bookmarked: boolean
  created_at: string
}

export interface BacklogItem {
  id: string
  user_id: string
  subject: NeetSubject
  chapter: string
  reason: string
  estimated_hours: number
  priority: 'high' | 'medium' | 'low'
  status: 'open' | 'scheduled' | 'cleared'
  created_at: string
}

export interface AiChatMessage {
  id: string
  user_id: string
  role: 'user' | 'assistant'
  subject: NeetSubject | 'General'
  content: string
  created_at: string
}

export interface Exam {
  id: string
  title: string
  description: string
  duration_minutes: number
  total_marks: number
  negative_marking: number
  status: 'draft' | 'published' | 'archived'
  starts_at?: string | null
  ends_at?: string | null
  is_surprise?: boolean
  target_mode?: 'all' | 'selected'
  created_by: string
  created_at: string
}

export interface ExamQuestion {
  id: string
  exam_id: string
  subject: NeetSubject
  question_text: string
  image_url: string | null
  options: string[]
  correct_option: number
  marks: number
  negative_marks: number
  explanation: string | null
  order_index: number
}

export interface ExamAttempt {
  id: string
  exam_id: string
  user_id: string
  answers: Record<string, number>
  started_at: string
  submitted_at: string | null
  auto_saved_at: string
  time_remaining_seconds: number
  status: 'in_progress' | 'submitted' | 'verified' | 'released'
  raw_score: number | null
  verified_score: number | null
  admin_notes: string | null
  tab_switches: number
  fullscreen_exits: number
}

export interface ExamAntiCheatLog {
  id: string
  attempt_id: string
  user_id: string
  event_type:
    | 'tab_switch'
    | 'window_blur'
    | 'fullscreen_exit'
    | 'copy_attempt'
    | 'context_menu'
  details: string | null
  created_at: string
}

export interface AdminAuditLog {
  id: string
  actor_id: string
  action: string
  target_type: string
  target_id: string
  metadata: Record<string, unknown>
  created_at: string
}

export interface CustomPyq {
  id: string
  subject: NeetSubject
  chapter: string
  year: number
  question_text: string
  options: string[]
  correct_option: number
  explanation: string
  status: 'draft' | 'published' | 'archived'
  created_by: string
  created_at: string
}

export interface ContentReport {
  id: string
  user_id: string
  category: 'question_error' | 'ai_doubt' | 'bug' | 'other'
  subject: NeetSubject | 'General'
  reference_id: string
  description: string
  status: 'open' | 'reviewing' | 'resolved' | 'dismissed'
  admin_note: string
  reviewed_by: string | null
  created_at: string
  updated_at: string
}
