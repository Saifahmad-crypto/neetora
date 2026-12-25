import { getSupabaseClient } from '../lib/supabase'
import type {
  AdminAuditLog,
  ContentReport,
  CustomPyq,
  NeetSubject,
  StudentProfile,
  UserRole,
} from '../types/database'

export interface AdminPlatformStats {
  totalUsers: number
  adminCount: number
  studentCount: number
  totalExams: number
  publishedExams: number
  totalAttempts: number
  pendingVerification: number
  openReports: number
  customPyqCount: number
}

export async function logAdminAction(
  actorId: string,
  action: string,
  targetType: string,
  targetId = '',
  metadata: Record<string, unknown> = {},
): Promise<void> {
  const supabase = getSupabaseClient()
  // Best-effort audit logging; never spreads arbitrary client payloads
  await supabase.from('admin_audit_logs').insert({
    actor_id: actorId,
    action: action.trim().slice(0, 120),
    target_type: targetType.trim().slice(0, 60),
    target_id: targetId.trim().slice(0, 120),
    metadata,
  })
}

export async function fetchAuditLogsAdmin(
  limit = 40,
): Promise<AdminAuditLog[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('admin_audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw new Error(error.message)
  return (data ?? []) as AdminAuditLog[]
}

export async function fetchAllUsersAdmin(): Promise<StudentProfile[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('student_profiles')
    .select(
      'id, role, full_name, neet_attempt_year, preparation_mode, preferred_language, daily_study_hours, onboarding_completed, is_active, created_at, updated_at',
    )
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as StudentProfile[]
}

export async function updateUserRoleAdmin(
  actorId: string,
  targetUserId: string,
  nextRole: UserRole,
): Promise<void> {
  if (actorId === targetUserId && nextRole !== 'admin') {
    throw new Error('You cannot demote your own active admin account.')
  }
  if (nextRole !== 'student' && nextRole !== 'admin') {
    throw new Error('Invalid role value.')
  }

  const supabase = getSupabaseClient()
  // Strict allow-list update: only role field
  const { error } = await supabase
    .from('student_profiles')
    .update({ role: nextRole })
    .eq('id', targetUserId)

  if (error) throw new Error(error.message)

  await logAdminAction(actorId, 'user.role.updated', 'student_profile', targetUserId, {
    next_role: nextRole,
  })
}

export async function fetchCustomPyqsAdmin(): Promise<CustomPyq[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('custom_pyqs')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as CustomPyq[]
}

export interface CreateCustomPyqInput {
  subject: NeetSubject
  chapter: string
  year: number
  question_text: string
  options: [string, string, string, string]
  correct_option: number
  explanation: string
  status: 'draft' | 'published'
}

export async function createCustomPyqAdmin(
  actorId: string,
  input: CreateCustomPyqInput,
): Promise<CustomPyq> {
  const supabase = getSupabaseClient()
  // Strict allow-list payload (no mass assignment)
  const payload = {
    subject: input.subject,
    chapter: input.chapter.trim(),
    year: Math.min(2035, Math.max(1990, Math.round(input.year))),
    question_text: input.question_text.trim(),
    options: input.options.map((o) => o.trim()),
    correct_option: Math.min(3, Math.max(0, Math.round(input.correct_option))),
    explanation: input.explanation.trim(),
    status: input.status === 'draft' ? 'draft' : 'published',
    created_by: actorId,
  }

  const { data, error } = await supabase
    .from('custom_pyqs')
    .insert(payload)
    .select()
    .single()

  if (error) throw new Error(error.message)
  const created = data as CustomPyq

  await logAdminAction(actorId, 'pyq.created', 'custom_pyq', created.id, {
    subject: created.subject,
    chapter: created.chapter,
    year: created.year,
  })

  return created
}

export async function updateCustomPyqStatusAdmin(
  actorId: string,
  pyqId: string,
  status: CustomPyq['status'],
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('custom_pyqs')
    .update({ status })
    .eq('id', pyqId)

  if (error) throw new Error(error.message)
  await logAdminAction(actorId, 'pyq.status.updated', 'custom_pyq', pyqId, {
    status,
  })
}

export async function deleteCustomPyqAdmin(
  actorId: string,
  pyqId: string,
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('custom_pyqs').delete().eq('id', pyqId)
  if (error) throw new Error(error.message)
  await logAdminAction(actorId, 'pyq.deleted', 'custom_pyq', pyqId)
}

export async function fetchContentReportsAdmin(): Promise<ContentReport[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('content_reports')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as ContentReport[]
}

export async function resolveContentReportAdmin(
  actorId: string,
  reportId: string,
  status: ContentReport['status'],
  adminNote: string,
): Promise<void> {
  const supabase = getSupabaseClient()
  // Strict allow-list update
  const { error } = await supabase
    .from('content_reports')
    .update({
      status,
      admin_note: adminNote.trim().slice(0, 1000),
      reviewed_by: actorId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', reportId)

  if (error) throw new Error(error.message)
  await logAdminAction(actorId, 'report.updated', 'content_report', reportId, {
    status,
  })
}

export async function fetchPublishedCustomPyqs(
  subject: NeetSubject,
  chapter?: string,
): Promise<CustomPyq[]> {
  const supabase = getSupabaseClient()
  let query = supabase
    .from('custom_pyqs')
    .select('*')
    .eq('status', 'published')
    .eq('subject', subject)
  if (chapter && chapter !== 'All') {
    query = query.eq('chapter', chapter)
  }
  const { data, error } = await query.order('created_at', { ascending: false })
  if (error) return []
  return (data ?? []) as CustomPyq[]
}

export async function submitContentReport(input: {
  userId: string
  category: ContentReport['category']
  subject: NeetSubject | 'General'
  referenceId: string
  description: string
}): Promise<void> {
  const supabase = getSupabaseClient()
  // Strict allow-list payload; status forced to 'open'
  const { error } = await supabase.from('content_reports').insert({
    user_id: input.userId,
    category: input.category,
    subject: input.subject,
    reference_id: input.referenceId.trim().slice(0, 120),
    description: input.description.trim().slice(0, 1000),
    status: 'open',
  })
  if (error) throw new Error(error.message)
}

export interface SiteFeedbackItem {
  id: string
  user_id: string | null
  name: string
  email: string
  category: 'bug' | 'feature' | 'content' | 'general'
  rating: number
  message: string
  page_path: string
  status: 'new' | 'reviewed' | 'resolved'
  created_at: string
}

export interface AdminActivityEvent {
  id: string
  type: 'signup' | 'practice' | 'ai_doubt' | 'exam_attempt'
  actorId: string
  title: string
  detail: string
  timestamp: string
}

export interface AdminActivityFeed {
  events: AdminActivityEvent[]
  feedback: SiteFeedbackItem[]
  counts: {
    practice: number
    aiDoubts: number
    exams: number
    feedbackNew: number
  }
}

export async function fetchAdminActivityFeed(): Promise<AdminActivityFeed> {
  const supabase = getSupabaseClient()
  const [profilesRes, practiceRes, aiRes, examsRes, feedbackRes] = await Promise.all([
    supabase
      .from('student_profiles')
      .select('id, full_name, role, created_at')
      .order('created_at', { ascending: false })
      .limit(20),
    supabase
      .from('practice_attempts')
      .select('id, user_id, subject, chapter, is_correct, created_at')
      .order('created_at', { ascending: false })
      .limit(25),
    supabase
      .from('ai_chat_messages')
      .select('id, user_id, subject, content, created_at')
      .eq('role', 'user')
      .order('created_at', { ascending: false })
      .limit(20),
    supabase
      .from('exam_attempts')
      .select('id, user_id, status, raw_score, tab_switches, fullscreen_exits, started_at')
      .order('started_at', { ascending: false })
      .limit(20),
    supabase
      .from('site_feedback')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(30),
  ])

  const events: AdminActivityEvent[] = []

  for (const p of (profilesRes.data ?? []) as Array<{
    id: string
    full_name: string | null
    role: string
    created_at: string
  }>) {
    events.push({
      id: `signup-${p.id}`,
      type: 'signup',
      actorId: p.id,
      title: `${p.full_name || 'Student'} joined (${p.role})`,
      detail: `User ${p.id.slice(0, 8)}`,
      timestamp: p.created_at,
    })
  }

  for (const pa of (practiceRes.data ?? []) as Array<{
    id: string
    user_id: string
    subject: string
    chapter: string
    is_correct: boolean
    created_at: string
  }>) {
    events.push({
      id: `practice-${pa.id}`,
      type: 'practice',
      actorId: pa.user_id,
      title: `Solved ${pa.subject} PYQ (${pa.is_correct ? 'Correct' : 'Wrong'})`,
      detail: `${pa.chapter} · User ${pa.user_id.slice(0, 8)}`,
      timestamp: pa.created_at,
    })
  }

  for (const ai of (aiRes.data ?? []) as Array<{
    id: string
    user_id: string
    subject: string
    content: string
    created_at: string
  }>) {
    events.push({
      id: `ai-${ai.id}`,
      type: 'ai_doubt',
      actorId: ai.user_id,
      title: `Asked AI Tutor (${ai.subject})`,
      detail: `${ai.content.slice(0, 90)}${ai.content.length > 90 ? '...' : ''}`,
      timestamp: ai.created_at,
    })
  }

  for (const ex of (examsRes.data ?? []) as Array<{
    id: string
    user_id: string
    status: string
    raw_score: number | null
    tab_switches: number
    fullscreen_exits: number
    started_at: string
  }>) {
    events.push({
      id: `exam-${ex.id}`,
      type: 'exam_attempt',
      actorId: ex.user_id,
      title: `Mock Exam (${ex.status}) · Score ${ex.raw_score ?? 0}`,
      detail: `Tab switches: ${ex.tab_switches}, FS exits: ${ex.fullscreen_exits} · User ${ex.user_id.slice(0, 8)}`,
      timestamp: ex.started_at,
    })
  }

  events.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  )

  const feedback = (feedbackRes.data ?? []) as SiteFeedbackItem[]
  return {
    events: events.slice(0, 50),
    feedback,
    counts: {
      practice: practiceRes.data?.length ?? 0,
      aiDoubts: aiRes.data?.length ?? 0,
      exams: examsRes.data?.length ?? 0,
      feedbackNew: feedback.filter((f) => f.status === 'new').length,
    },
  }
}

export async function updateFeedbackStatus(
  id: string,
  status: SiteFeedbackItem['status'],
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('site_feedback')
    .update({ status })
    .eq('id', id)
  if (error) throw new Error(error.message)
}

/* -------------------------------------------------------------------------- */
/* Study Materials (public.study_materials)                                   */
/* -------------------------------------------------------------------------- */

export type StudyMaterialCategory =
  | 'Notes PDF'
  | 'Formula Sheet'
  | 'Revision Deck'
  | 'Practice Sheet'

export type StudyMaterialStatus = 'published' | 'draft' | 'scheduled'

export interface StudyMaterialRow {
  id: string
  title: string
  subject: NeetSubject
  chapter: string
  category: StudyMaterialCategory
  url: string | null
  status: StudyMaterialStatus
  release_date: string
  created_by: string | null
  created_at: string
}

export async function fetchStudyMaterialsAdmin(): Promise<StudyMaterialRow[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('study_materials')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as StudyMaterialRow[]
}

export async function createStudyMaterialAdmin(
  actorId: string | null,
  input: {
    title: string
    subject: NeetSubject
    chapter: string
    category: StudyMaterialCategory
    url: string | null
    status: StudyMaterialStatus
    release_date: string
  },
): Promise<StudyMaterialRow> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('study_materials')
    .insert({
      title: input.title.trim(),
      subject: input.subject,
      chapter: input.chapter.trim(),
      category: input.category,
      url: input.url?.trim() || null,
      status: input.status,
      release_date: input.release_date,
      created_by: actorId,
    })
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  if (actorId) {
    await logAdminAction(actorId, 'material.created', 'study_material', data.id, {
      subject: input.subject,
      status: input.status,
    })
  }
  return data as StudyMaterialRow
}

export async function updateStudyMaterialStatusAdmin(
  actorId: string | null,
  id: string,
  status: StudyMaterialStatus,
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('study_materials')
    .update({ status })
    .eq('id', id)
  if (error) throw new Error(error.message)
  if (actorId) {
    await logAdminAction(actorId, 'material.status.updated', 'study_material', id, { status })
  }
}

export async function deleteStudyMaterialAdmin(
  actorId: string | null,
  id: string,
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('study_materials').delete().eq('id', id)
  if (error) throw new Error(error.message)
  if (actorId) {
    await logAdminAction(actorId, 'material.deleted', 'study_material', id)
  }
}

/* -------------------------------------------------------------------------- */
/* Academic Targets (public.academic_targets)                                 */
/* -------------------------------------------------------------------------- */

export type AcademicTargetCadence = 'daily' | 'weekly' | 'monthly'

export interface AcademicTargetRow {
  id: string
  title: string
  cadence: AcademicTargetCadence
  subject: NeetSubject | 'All'
  deadline: string
  done: boolean
  student_id?: string | null
  created_by: string | null
  created_at: string
}

export async function fetchAcademicTargetsAdmin(): Promise<AcademicTargetRow[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('academic_targets')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as AcademicTargetRow[]
}

export async function createAcademicTargetAdmin(
  actorId: string | null,
  input: {
    title: string
    cadence: AcademicTargetCadence
    subject: NeetSubject | 'All'
    deadline: string
    student_id?: string | null
  },
): Promise<AcademicTargetRow> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('academic_targets')
    .insert({
      title: input.title.trim(),
      cadence: input.cadence,
      subject: input.subject,
      deadline: input.deadline,
      done: false,
      student_id: input.student_id ?? null,
      created_by: actorId,
    })
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return data as AcademicTargetRow
}

export async function toggleAcademicTargetAdmin(
  id: string,
  done: boolean,
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('academic_targets')
    .update({ done })
    .eq('id', id)
  if (error) throw new Error(error.message)
}

export async function deleteAcademicTargetAdmin(id: string): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('academic_targets').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

/* -------------------------------------------------------------------------- */
/* AI Tutor Settings (public.ai_tutor_settings)                               */
/* -------------------------------------------------------------------------- */

export interface AiTutorSettingsRow {
  id: number
  enabled: boolean
  guest_daily_limit: number
  student_daily_limit: number
  instructions: Record<NeetSubject | 'General', string>
  updated_at: string
}

export async function fetchAiTutorSettingsAdmin(): Promise<AiTutorSettingsRow | null> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('ai_tutor_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return (data as AiTutorSettingsRow | null) ?? null
}

export async function saveAiTutorSettingsAdmin(
  actorId: string | null,
  input: {
    enabled: boolean
    guest_daily_limit: number
    student_daily_limit: number
    instructions: Record<NeetSubject | 'General', string>
  },
): Promise<AiTutorSettingsRow> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('ai_tutor_settings')
    .upsert({
      id: 1,
      enabled: input.enabled,
      guest_daily_limit: input.guest_daily_limit,
      student_daily_limit: input.student_daily_limit,
      instructions: input.instructions,
      updated_at: new Date().toISOString(),
    })
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  if (actorId) {
    await logAdminAction(actorId, 'ai_tutor.settings.updated', 'ai_tutor_settings', '1', {
      enabled: input.enabled,
      guest_daily_limit: input.guest_daily_limit,
      student_daily_limit: input.student_daily_limit,
    })
  }
  return data as AiTutorSettingsRow
}

/* -------------------------------------------------------------------------- */
/* Private Admin Student Notes (public.admin_student_notes)                   */
/* -------------------------------------------------------------------------- */

export interface AdminStudentNoteRow {
  id: string
  student_id: string
  author_id: string | null
  note: string
  created_at: string
}

export async function fetchStudentNotesAdmin(
  studentId: string,
): Promise<AdminStudentNoteRow[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('admin_student_notes')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as AdminStudentNoteRow[]
}

export async function createStudentNoteAdmin(
  authorId: string,
  studentId: string,
  note: string,
): Promise<AdminStudentNoteRow> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('admin_student_notes')
    .insert({
      student_id: studentId,
      author_id: authorId,
      note: note.trim(),
    })
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  await logAdminAction(authorId, 'student.note.added', 'student_profile', studentId)
  return data as AdminStudentNoteRow
}

export async function deleteStudentNoteAdmin(id: string): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('admin_student_notes').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

/* -------------------------------------------------------------------------- */
/* Student 360° Extended Data (RLS-safe best-effort queries)                  */
/* -------------------------------------------------------------------------- */

export interface Student360ExtraData {
  practiceAttempts: Array<{
    id: string
    subject: NeetSubject
    chapter: string
    total_questions: number
    correct_count: number
    wrong_count: number
    score: number
    created_at: string
  }>
  studyTasks: Array<{
    id: string
    title: string
    subject: NeetSubject
    chapter: string
    scheduled_date: string
    status: 'pending' | 'in_progress' | 'completed'
  }>
  backlogItems: Array<{
    id: string
    subject: NeetSubject
    chapter: string
    priority: 'high' | 'medium' | 'low'
    status: 'open' | 'scheduled' | 'cleared'
  }>
  revisionItems: Array<{
    id: string
    subject: NeetSubject
    topic: string
    mastery_level: number
    review_count: number
    last_reviewed_at: string | null
  }>
}

export async function fetchStudent360ExtraAdmin(
  studentId: string,
): Promise<Student360ExtraData> {
  const supabase = getSupabaseClient()
  const [practiceRes, tasksRes, backlogRes, revRes] = await Promise.all([
    supabase
      .from('practice_attempts')
      .select('id, subject, chapter, total_questions, correct_count, wrong_count, score, created_at')
      .eq('user_id', studentId)
      .order('created_at', { ascending: false })
      .limit(100),
    supabase
      .from('study_tasks')
      .select('id, title, subject, chapter, scheduled_date, status')
      .eq('user_id', studentId)
      .order('scheduled_date', { ascending: false })
      .limit(50),
    supabase
      .from('backlog_items')
      .select('id, subject, chapter, priority, status')
      .eq('user_id', studentId)
      .limit(50),
    supabase
      .from('revision_items')
      .select('id, subject, topic, mastery_level, review_count, last_reviewed_at')
      .eq('user_id', studentId)
      .limit(50),
  ])

  return {
    practiceAttempts: (practiceRes.data ?? []) as Student360ExtraData['practiceAttempts'],
    studyTasks: (tasksRes.data ?? []) as Student360ExtraData['studyTasks'],
    backlogItems: (backlogRes.data ?? []) as Student360ExtraData['backlogItems'],
    revisionItems: (revRes.data ?? []) as Student360ExtraData['revisionItems'],
  }
}

/* -------------------------------------------------------------------------- */
/* Student Intelligence Center (aggregate real admin-only analytics)          */
/* -------------------------------------------------------------------------- */

export interface IntelligenceData {
  practiceAttempts: Array<{
    user_id: string
    subject: NeetSubject
    chapter: string
    total_questions: number
    correct_count: number
    created_at: string
  }>
  backlogItems: Array<{
    user_id: string
    subject: NeetSubject
    chapter: string
    status: 'open' | 'scheduled' | 'cleared'
  }>
  studySessions: Array<{
    user_id: string
    subject: NeetSubject
    duration_minutes: number
    session_date: string
    created_at: string
  }>
}

export async function fetchIntelligenceDataAdmin(): Promise<IntelligenceData> {
  const supabase = getSupabaseClient()
  const [practiceRes, backlogRes, sessionsRes] = await Promise.all([
    supabase
      .from('practice_attempts')
      .select('user_id, subject, chapter, total_questions, correct_count, created_at')
      .order('created_at', { ascending: false })
      .limit(500),
    supabase
      .from('backlog_items')
      .select('user_id, subject, chapter, status')
      .limit(500),
    supabase
      .from('study_sessions')
      .select('user_id, subject, duration_minutes, session_date, created_at')
      .order('created_at', { ascending: false })
      .limit(500),
  ])

  return {
    practiceAttempts: (practiceRes.data ?? []) as IntelligenceData['practiceAttempts'],
    backlogItems: (backlogRes.data ?? []) as IntelligenceData['backlogItems'],
    studySessions: (sessionsRes.data ?? []) as IntelligenceData['studySessions'],
  }
}

/* -------------------------------------------------------------------------- */
/* Announcements (public.announcements)                                       */
/* -------------------------------------------------------------------------- */

export type AnnouncementType = 'info' | 'exam' | 'urgent'

export interface AnnouncementRow {
  id: string
  title: string
  message: string
  type: AnnouncementType
  active: boolean
  created_by: string | null
  created_at: string
}

export async function fetchAnnouncements(includeInactive = false): Promise<AnnouncementRow[]> {
  const supabase = getSupabaseClient()
  let q = supabase
    .from('announcements')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(20)
  if (!includeInactive) q = q.eq('active', true)
  const { data, error } = await q
  if (error) throw new Error(error.message)
  return (data ?? []) as AnnouncementRow[]
}

export async function createAnnouncementAdmin(
  actorId: string | null,
  input: { title: string; message: string; type: AnnouncementType },
): Promise<AnnouncementRow> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('announcements')
    .insert({
      title: input.title.trim(),
      message: input.message.trim(),
      type: input.type,
      active: true,
      created_by: actorId,
    })
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  if (actorId) {
    await logAdminAction(actorId, 'announcement.created', 'announcement', data.id, {
      type: input.type,
    })
  }
  return data as AnnouncementRow
}

export async function toggleAnnouncementAdmin(
  id: string,
  active: boolean,
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('announcements')
    .update({ active })
    .eq('id', id)
  if (error) throw new Error(error.message)
}

export async function deleteAnnouncementAdmin(id: string): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('announcements').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

/* -------------------------------------------------------------------------- */
/* Student Account Activate / Deactivate                                      */
/* -------------------------------------------------------------------------- */

export async function updateStudentActiveStatusAdmin(
  actorId: string,
  targetUserId: string,
  isActive: boolean,
): Promise<void> {
  if (actorId === targetUserId && !isActive) {
    throw new Error('You cannot deactivate your own active admin account.')
  }
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('student_profiles')
    .update({ is_active: isActive })
    .eq('id', targetUserId)
  if (error) throw new Error(error.message)
  await logAdminAction(
    actorId,
    isActive ? 'user.reactivated' : 'user.suspended',
    'student_profile',
    targetUserId,
  )
}

/* -------------------------------------------------------------------------- */
/* Study Batches (public.study_batches & study_batch_members)                 */
/* -------------------------------------------------------------------------- */

export interface StudyBatchRow {
  id: string
  name: string
  description: string
  created_by: string | null
  created_at: string
  member_ids: string[]
}

export async function fetchBatchesAdmin(): Promise<StudyBatchRow[]> {
  const supabase = getSupabaseClient()
  const [batchesRes, membersRes] = await Promise.all([
    supabase.from('study_batches').select('*').order('created_at', { ascending: false }),
    supabase.from('study_batch_members').select('batch_id, user_id'),
  ])
  if (batchesRes.error) throw new Error(batchesRes.error.message)
  const memberMap = new Map<string, string[]>()
  for (const m of (membersRes.data ?? []) as Array<{ batch_id: string; user_id: string }>) {
    const arr = memberMap.get(m.batch_id) ?? []
    arr.push(m.user_id)
    memberMap.set(m.batch_id, arr)
  }
  return ((batchesRes.data ?? []) as Array<Omit<StudyBatchRow, 'member_ids'>>).map((b) => ({
    ...b,
    member_ids: memberMap.get(b.id) ?? [],
  }))
}

export async function createBatchAdmin(
  actorId: string | null,
  input: { name: string; description: string },
): Promise<StudyBatchRow> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('study_batches')
    .insert({
      name: input.name.trim(),
      description: input.description.trim(),
      created_by: actorId,
    })
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return { ...(data as Omit<StudyBatchRow, 'member_ids'>), member_ids: [] }
}

export async function saveBatchMembersAdmin(
  batchId: string,
  userIds: string[],
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error: delErr } = await supabase
    .from('study_batch_members')
    .delete()
    .eq('batch_id', batchId)
  if (delErr) throw new Error(delErr.message)
  if (userIds.length === 0) return
  const { error: insErr } = await supabase
    .from('study_batch_members')
    .insert(userIds.map((uid) => ({ batch_id: batchId, user_id: uid })))
  if (insErr) throw new Error(insErr.message)
}

export async function deleteBatchAdmin(batchId: string): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('study_batches').delete().eq('id', batchId)
  if (error) throw new Error(error.message)
}
