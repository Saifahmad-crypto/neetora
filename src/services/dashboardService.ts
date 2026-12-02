import {
  DEFAULT_SUBJECT_PROGRESS,
  type PendingTaskItem,
  type RecentActivityItem,
  type SubjectProgressSummary,
  type UpcomingItem,
} from '../data/studentDashboardData'
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase'

export interface StudentDashboardSnapshot {
  todayHoursLogged: number
  todayQuestionsSolved: number
  subjectProgress: SubjectProgressSummary[]
  upcomingItems: UpcomingItem[]
  pendingTasks: PendingTaskItem[]
  recentActivity: RecentActivityItem[]
}

const EMPTY_SNAPSHOT: StudentDashboardSnapshot = {
  todayHoursLogged: 0,
  todayQuestionsSolved: 0,
  subjectProgress: DEFAULT_SUBJECT_PROGRESS,
  upcomingItems: [],
  pendingTasks: [],
  recentActivity: [],
}

/**
 * Loads the authenticated student's dashboard data from Supabase.
 * When a new student has no study records yet (or module tables are not yet populated),
 * returns clean zeroed/empty states instead of fake statistics.
 */
export async function fetchStudentDashboardSnapshot(
  userId?: string,
): Promise<StudentDashboardSnapshot> {
  if (!userId || !isSupabaseConfigured) {
    return EMPTY_SNAPSHOT
  }

  try {
    const supabase = getSupabaseClient()

    const [tasksRes, sessionsRes] = await Promise.all([
      supabase
        .from('study_tasks')
        .select('id, title, subject, due_label, completed')
        .eq('user_id', userId)
        .eq('completed', false)
        .order('created_at', { ascending: false })
        .limit(5),
      supabase
        .from('study_sessions')
        .select('id, title, subject, session_type, scheduled_at, minutes_logged')
        .eq('user_id', userId)
        .order('scheduled_at', { ascending: true })
        .limit(6),
    ])

    const pendingTasks: PendingTaskItem[] =
      tasksRes.error || !tasksRes.data
        ? []
        : tasksRes.data.map((row) => ({
            id: String(row.id),
            title: String(row.title ?? 'Untitled task'),
            subject: String(row.subject ?? 'General'),
            dueLabel: String(row.due_label ?? 'Upcoming'),
          }))

    const upcomingItems: UpcomingItem[] =
      sessionsRes.error || !sessionsRes.data
        ? []
        : sessionsRes.data.map((row) => ({
            id: String(row.id),
            type: row.session_type === 'test' ? 'test' : 'session',
            title: String(row.title ?? 'Study Session'),
            subject: String(row.subject ?? 'NEET'),
            scheduledAt: String(row.scheduled_at ?? ''),
          }))

    return {
      ...EMPTY_SNAPSHOT,
      pendingTasks,
      upcomingItems,
    }
  } catch {
    return EMPTY_SNAPSHOT
  }
}
