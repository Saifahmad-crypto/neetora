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
      'id, role, full_name, neet_attempt_year, preparation_mode, preferred_language, daily_study_hours, onboarding_completed, created_at, updated_at',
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
