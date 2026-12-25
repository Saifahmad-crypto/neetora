import { getSupabaseClient } from '../lib/supabase'
import type {
  Exam,
  ExamAntiCheatLog,
  ExamAttempt,
  ExamQuestion,
} from '../types/database'

export async function fetchPublishedExams(): Promise<Exam[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('exams')
    .select('*')
    .eq('status', 'published')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as Exam[]
}

export async function fetchAllExamsAdmin(): Promise<Exam[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('exams')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as Exam[]
}

export async function createExam(
  adminId: string,
  input: Omit<Exam, 'id' | 'created_by' | 'created_at'>,
): Promise<Exam> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('exams')
    .insert({ ...input, created_by: adminId })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Exam
}

export async function updateExamStatus(
  examId: string,
  status: Exam['status'],
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('exams')
    .update({ status })
    .eq('id', examId)
  if (error) throw new Error(error.message)
}

export async function updateExamMetadata(
  examId: string,
  patch: Partial<
    Pick<
      Exam,
      | 'title'
      | 'description'
      | 'duration_minutes'
      | 'total_marks'
      | 'negative_marking'
      | 'starts_at'
      | 'ends_at'
      | 'is_surprise'
      | 'target_mode'
    >
  >,
): Promise<Exam> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('exams')
    .update(patch)
    .eq('id', examId)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data as Exam
}

export async function fetchExamAssignments(examId: string): Promise<string[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('exam_assignments')
    .select('user_id')
    .eq('exam_id', examId)
  if (error) throw new Error(error.message)
  return ((data ?? []) as Array<{ user_id: string }>).map((r) => r.user_id)
}

export async function saveExamAssignments(
  examId: string,
  userIds: string[],
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error: delErr } = await supabase
    .from('exam_assignments')
    .delete()
    .eq('exam_id', examId)
  if (delErr) throw new Error(delErr.message)

  if (userIds.length === 0) return
  const { error: insErr } = await supabase
    .from('exam_assignments')
    .insert(userIds.map((uid) => ({ exam_id: examId, user_id: uid })))
  if (insErr) throw new Error(insErr.message)
}

export async function deleteExam(examId: string): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('exams').delete().eq('id', examId)
  if (error) throw new Error(error.message)
}

export type StudentExamQuestion = Omit<ExamQuestion, 'correct_option' | 'explanation'>

export async function fetchStudentExamQuestions(
  examId: string,
): Promise<StudentExamQuestion[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase.rpc('get_student_exam_questions', {
    p_exam_id: examId,
  })
  if (error) throw new Error(error.message)
  return (data ?? []) as StudentExamQuestion[]
}

export async function fetchExamQuestions(
  examId: string,
): Promise<ExamQuestion[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('exam_questions')
    .select('*')
    .eq('exam_id', examId)
    .order('order_index', { ascending: true })

  if (error) throw new Error(error.message)
  return (data ?? []) as ExamQuestion[]
}

export async function createExamQuestion(
  input: Omit<ExamQuestion, 'id'>,
): Promise<ExamQuestion> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('exam_questions')
    .insert(input)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as ExamQuestion
}

export async function deleteExamQuestion(questionId: string): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('exam_questions')
    .delete()
    .eq('id', questionId)
  if (error) throw new Error(error.message)
}

export async function updateExamQuestion(
  questionId: string,
  patch: Partial<Omit<ExamQuestion, 'id' | 'exam_id'>>,
): Promise<ExamQuestion> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('exam_questions')
    .update(patch)
    .eq('id', questionId)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as ExamQuestion
}

export async function reorderExamQuestions(
  orderedIds: string[],
): Promise<void> {
  const supabase = getSupabaseClient()
  await Promise.all(
    orderedIds.map((id, idx) =>
      supabase
        .from('exam_questions')
        .update({ order_index: idx + 1 })
        .eq('id', id),
    ),
  )
}

export async function uploadQuestionImage(file: File): Promise<string> {
  const supabase = getSupabaseClient()
  const ext = file.name.split('.').pop() || 'png'
  const path = `questions/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

  const { error } = await supabase.storage
    .from('exam-assets')
    .upload(path, file, { upsert: false })

  if (error) throw new Error(error.message)

  const { data } = supabase.storage.from('exam-assets').getPublicUrl(path)
  return data.publicUrl
}

export async function fetchMyAttempts(_userId: string): Promise<ExamAttempt[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase.rpc('get_my_exam_attempts')
  if (error) {
    // Graceful fallback before migration: explicitly omit raw_score and mask unreleased verified_score
    const { data: rows, error: fbErr } = await supabase
      .from('exam_attempts')
      .select(
        'id, exam_id, user_id, answers, started_at, submitted_at, auto_saved_at, time_remaining_seconds, status, verified_score, admin_notes, tab_switches, fullscreen_exits',
      )
      .order('started_at', { ascending: false })
    if (fbErr) throw new Error(fbErr.message)
    return ((rows ?? []) as Array<Record<string, unknown>>).map((r) => ({
      ...(r as unknown as ExamAttempt),
      raw_score: null,
      verified_score: r.status === 'released' ? (r.verified_score as number | null) : null,
      admin_notes: r.status === 'released' ? (r.admin_notes as string | null) : null,
    }))
  }
  return (data ?? []) as ExamAttempt[]
}

export async function startOrResumeAttempt(
  exam: Exam,
  userId: string,
): Promise<ExamAttempt> {
  const supabase = getSupabaseClient()
  const { data: existing, error: fetchErr } = await supabase
    .from('exam_attempts')
    .select('*')
    .eq('exam_id', exam.id)
    .eq('user_id', userId)
    .eq('status', 'in_progress')
    .maybeSingle()

  if (fetchErr) throw new Error(fetchErr.message)
  if (existing) return existing as ExamAttempt

  const { data, error } = await supabase
    .from('exam_attempts')
    .insert({
      exam_id: exam.id,
      user_id: userId,
      answers: {},
      time_remaining_seconds: exam.duration_minutes * 60,
      status: 'in_progress',
    })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as ExamAttempt
}

export async function autosaveAttempt(
  attemptId: string,
  answers: Record<string, number>,
  timeRemainingSeconds: number,
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('exam_attempts')
    .update({
      answers,
      time_remaining_seconds: Math.max(0, timeRemainingSeconds),
      auto_saved_at: new Date().toISOString(),
    })
    .eq('id', attemptId)

  if (error) throw new Error(error.message)
}

export async function submitAttempt(
  attemptId: string,
  answers: Record<string, number>,
  timeRemainingSeconds: number,
  _questions?: Array<Pick<ExamQuestion, 'id'>>,
): Promise<Pick<ExamAttempt, 'id' | 'exam_id' | 'status' | 'submitted_at'>> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase.rpc('submit_exam_attempt', {
    p_attempt_id: attemptId,
    p_answers: answers,
    p_time_remaining_seconds: Math.max(0, Math.round(timeRemainingSeconds)),
  })
  if (error) throw new Error(error.message)
  const row = Array.isArray(data) ? data[0] : data
  return row as Pick<ExamAttempt, 'id' | 'exam_id' | 'status' | 'submitted_at'>
}

export async function logAntiCheatEvent(
  attemptId: string,
  userId: string,
  eventType: ExamAntiCheatLog['event_type'],
  details?: string,
): Promise<void> {
  const supabase = getSupabaseClient()
  await supabase.from('exam_anti_cheat_logs').insert({
    attempt_id: attemptId,
    user_id: userId,
    event_type: eventType,
    details: details ?? null,
  })
}

export async function incrementAttemptViolation(
  attemptId: string,
  field: 'tab_switches' | 'fullscreen_exits',
  nextValue: number,
): Promise<void> {
  const supabase = getSupabaseClient()
  await supabase
    .from('exam_attempts')
    .update({ [field]: nextValue })
    .eq('id', attemptId)
}

export interface AdminAttemptRow extends ExamAttempt {
  student_profiles?: { full_name: string } | null
  exams?: { title: string; total_marks: number } | null
}

export async function fetchAllAttemptsAdmin(): Promise<AdminAttemptRow[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('exam_attempts')
    .select('*, exams(title, total_marks)')
    .neq('status', 'in_progress')
    .order('submitted_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as AdminAttemptRow[]
}

export async function fetchAttemptAntiCheatLogs(
  attemptId: string,
): Promise<ExamAntiCheatLog[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('exam_anti_cheat_logs')
    .select('*')
    .eq('attempt_id', attemptId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as ExamAntiCheatLog[]
}

export async function verifyAndReleaseAttempt(
  attemptId: string,
  verifiedScore: number,
  adminNotes: string,
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('exam_attempts')
    .update({
      verified_score: verifiedScore,
      admin_notes: adminNotes.trim() || null,
      status: 'released',
    })
    .eq('id', attemptId)

  if (error) throw new Error(error.message)
}
