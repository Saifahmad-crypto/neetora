import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase'

export interface StudyStatsPayload {
  questions_solved?: number
  drill_best?: number
  biohack_mastered?: number
}

/**
 * Best-effort sync of local study stats to Supabase student_profiles.
 * Safe to call even if optional columns are not yet present.
 */
export async function syncStudyStatsToSupabase(
  userId: string,
  stats: StudyStatsPayload,
): Promise<void> {
  if (!isSupabaseConfigured || !userId) return
  try {
    const supabase = getSupabaseClient()
    await supabase
      .from('student_profiles')
      .update(stats)
      .eq('id', userId)
  } catch {
    // non-fatal best-effort sync
  }
}
