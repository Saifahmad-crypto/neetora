export type PreparationMode = 'self-study' | 'coaching' | 'both'

export type PreferredLanguage = 'English' | 'Hindi' | 'Hinglish'

export interface StudentProfile {
  id: string
  full_name: string
  neet_attempt_year: number
  preparation_mode: PreparationMode
  preferred_language: PreferredLanguage
  daily_study_hours: number
  onboarding_completed: boolean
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
