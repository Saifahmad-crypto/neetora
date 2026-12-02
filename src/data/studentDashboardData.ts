export interface SubjectProgressSummary {
  subject: 'Physics' | 'Chemistry' | 'Biology'
  chaptersCompleted: number
  totalChapters: number
  accuracyPercent: number | null
  accentGradient: string
  route: string
}

export interface UpcomingItem {
  id: string
  type: 'test' | 'session'
  title: string
  subject: string
  scheduledAt: string
}

export interface PendingTaskItem {
  id: string
  title: string
  subject: string
  dueLabel: string
}

export interface RecentActivityItem {
  id: string
  title: string
  timestamp: string
}

export interface QuickAccessModule {
  id: string
  title: string
  subtitle: string
  route: string
  gradient: string
  iconName: 'planner' | 'analytics' | 'revision' | 'ncert' | 'tutor'
}

export const QUICK_ACCESS_MODULES: QuickAccessModule[] = [
  {
    id: 'study-planner',
    title: 'Study Planner',
    subtitle: 'Organize daily chapters & goals',
    route: '/study-planner',
    gradient: 'linear-gradient(135deg, #c2b842 0%, #e5d278 100%)',
    iconName: 'planner',
  },
  {
    id: 'test-analytics',
    title: 'Test Analytics',
    subtitle: 'Track accuracy & pacing',
    route: '/test-analytics',
    gradient: 'linear-gradient(135deg, #9aaae0 0%, #d8a2cc 100%)',
    iconName: 'analytics',
  },
  {
    id: 'revision-centre',
    title: 'Revision Centre',
    subtitle: 'High-yield NCERT recall loops',
    route: '/revision-centre',
    gradient: 'linear-gradient(135deg, #ebb37a 0%, #f5dab5 100%)',
    iconName: 'revision',
  },
  {
    id: 'ncert-practice',
    title: 'NCERT Practice',
    subtitle: 'Chapter-wise MCQs & PYQs',
    route: '/ncert-practice',
    gradient: 'linear-gradient(135deg, #83cbbd 0%, #c8ebe1 100%)',
    iconName: 'ncert',
  },
  {
    id: 'ai-tutor',
    title: 'AI Tutor',
    subtitle: 'Guided concept & doubt clarity',
    route: '/ai-tutor',
    gradient: 'linear-gradient(135deg, #f291b6 0%, #f9cddf 100%)',
    iconName: 'tutor',
  },
]

export const DEFAULT_SUBJECT_PROGRESS: SubjectProgressSummary[] = [
  {
    subject: 'Physics',
    chaptersCompleted: 0,
    totalChapters: 29,
    accuracyPercent: null,
    accentGradient: 'linear-gradient(135deg, #9aaae0 0%, #d8a2cc 100%)',
    route: '/ncert-practice',
  },
  {
    subject: 'Chemistry',
    chaptersCompleted: 0,
    totalChapters: 30,
    accuracyPercent: null,
    accentGradient: 'linear-gradient(135deg, #ebb37a 0%, #f5dab5 100%)',
    route: '/ncert-practice',
  },
  {
    subject: 'Biology',
    chaptersCompleted: 0,
    totalChapters: 38,
    accuracyPercent: null,
    accentGradient: 'linear-gradient(135deg, #83cbbd 0%, #c8ebe1 100%)',
    route: '/ncert-practice',
  },
]
