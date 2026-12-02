import { getSupabaseClient } from '../lib/supabase'
import type {
  StudentOnboardingInput,
  StudentProfile,
} from '../types/database'

export async function fetchStudentProfile(
  userId: string,
): Promise<StudentProfile | null> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('student_profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (error) {
    throw new Error(error.message)
  }

  return data as StudentProfile | null
}

export async function upsertStudentProfile(
  userId: string,
  input: StudentOnboardingInput,
): Promise<StudentProfile> {
  const supabase = getSupabaseClient()
  const payload = {
    id: userId,
    full_name: input.full_name.trim(),
    neet_attempt_year: input.neet_attempt_year,
    preparation_mode: input.preparation_mode,
    preferred_language: input.preferred_language,
    daily_study_hours: input.daily_study_hours,
    onboarding_completed: true,
  }

  const { data, error } = await supabase
    .from('student_profiles')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as StudentProfile
}
