export type AccentTone = 'forest' | 'lemon'

export interface FeaturePreviewItem {
  id: string
  title: string
  description: string
  tag: string
  accent: AccentTone
  iconName: 'brain' | 'target' | 'book' | 'zap'
}

export interface HowItWorksStep {
  step: string
  title: string
  description: string
  accent: AccentTone
}

export const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Subjects', href: '#subjects' },
] as const

export const FEATURES_PREVIEW: FeaturePreviewItem[] = [
  {
    id: 'adaptive-tutor',
    title: 'AI Concept Clarity',
    description:
      'Break down complex NCERT Physics, Chemistry, and Biology concepts with step-by-step explanations tailored to your pace.',
    tag: 'AI Guidance',
    accent: 'forest',
    iconName: 'brain',
  },
  {
    id: 'precision-practice',
    title: 'Targeted Practice',
    description:
      'Focus your study hours on high-yield chapters and question patterns that strengthen your weakest areas first.',
    tag: 'Smart Practice',
    accent: 'lemon',
    iconName: 'target',
  },
  {
    id: 'ncert-alignment',
    title: 'NCERT-First Structure',
    description:
      'Every topic is organized around the official NEET syllabus so you never waste time on irrelevant material.',
    tag: 'Syllabus Mapped',
    accent: 'forest',
    iconName: 'book',
  },
  {
    id: 'exam-readiness',
    title: 'Calm Exam Rhythm',
    description:
      'Build speed and accuracy through structured revision cycles designed to reduce negative marking under pressure.',
    tag: 'Exam Strategy',
    accent: 'lemon',
    iconName: 'zap',
  },
]

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    step: '01',
    title: 'Set Your Target & Baseline',
    description:
      'Create your account, choose your target NEET attempt, and map out your current comfort across Physics, Chemistry, and Biology.',
    accent: 'forest',
  },
  {
    step: '02',
    title: 'Study with Guided Precision',
    description:
      'Follow a focused daily study flow that pairs NCERT concept mastery with active recall and guided doubt resolution.',
    accent: 'lemon',
  },
  {
    step: '03',
    title: 'Refine & Perform Better',
    description:
      'Turn weak topics into reliable strengths through structured revision loops so you walk into exam day prepared.',
    accent: 'forest',
  },
]
