export type TimeRangeKey = 'today' | '7d' | '30d' | 'cycle'

export type SubjectFilterKey =
  | 'all'
  | 'Biology'
  | 'Physics'
  | 'Chemistry'
  | 'NCERT Core'

export interface DashboardKpiCard {
  id: string
  title: string
  valueByRange: Record<TimeRangeKey, string>
  delta: string
  caption: string
  gradient: string
  motif: 'arcs' | 'orbital' | 'pulse' | 'dial' | 'sunburst' | 'wave'
}

export interface SubjectModuleRow {
  id: string
  subject: 'Biology' | 'Physics' | 'Chemistry'
  chapter: string
  category: 'NCERT Core' | 'Biology' | 'Physics' | 'Chemistry'
  status: 'On Track' | 'Needs Focus' | 'High Yield'
  masteryDots: number // out of 5
  questionsDone: number
  targetQuestions: number
}

export interface AttentionItem {
  id: string
  priority: 'high' | 'info'
  title: string
  description: string
  ctaLabel: string
}

export const TIME_RANGES: { key: TimeRangeKey; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: 'Last 7 days' },
  { key: '30d', label: 'Last 30 days' },
  { key: 'cycle', label: 'Full Cycle' },
]

export const SUBJECT_FILTERS: { key: SubjectFilterKey; label: string }[] = [
  { key: 'all', label: 'All subjects' },
  { key: 'Biology', label: 'Biology' },
  { key: 'Physics', label: 'Physics' },
  { key: 'Chemistry', label: 'Chemistry' },
  { key: 'NCERT Core', label: 'NCERT Core' },
]

export const KPI_CARDS: DashboardKpiCard[] = [
  {
    id: 'questions-solved',
    title: 'Questions solved',
    valueByRange: {
      today: '84',
      '7d': '612',
      '30d': '2,480',
      cycle: '5,940',
    },
    delta: '+12.4%',
    caption: 'Physics, Chemistry & Biology combined',
    gradient: 'linear-gradient(135deg, #c2b842 0%, #e5d278 100%)',
    motif: 'arcs',
  },
  {
    id: 'accuracy-rate',
    title: 'Accuracy rate',
    valueByRange: {
      today: '84.5%',
      '7d': '86.1%',
      '30d': '83.9%',
      cycle: '85.2%',
    },
    delta: '+3.8%',
    caption: 'Correct answers excluding unattempted',
    gradient: 'linear-gradient(135deg, #9aaae0 0%, #d8a2cc 100%)',
    motif: 'orbital',
  },
  {
    id: 'negative-rate',
    title: 'Negative error rate',
    valueByRange: {
      today: '6.1%',
      '7d': '5.2%',
      '30d': '5.8%',
      cycle: '5.4%',
    },
    delta: '-2.1%',
    caption: 'Silly & conceptual errors reduced',
    gradient: 'linear-gradient(135deg, #e48068 0%, #c89aa6 100%)',
    motif: 'pulse',
  },
  {
    id: 'avg-pace',
    title: 'Avg time / question',
    valueByRange: {
      today: '0:42',
      '7d': '0:39',
      '30d': '0:44',
      cycle: '0:41',
    },
    delta: '-6.0%',
    caption: 'Faster than 54s NEET benchmark',
    gradient: 'linear-gradient(135deg, #ebb37a 0%, #f5dab5 100%)',
    motif: 'dial',
  },
  {
    id: 'ncert-coverage',
    title: 'NCERT chapters done',
    valueByRange: {
      today: '2',
      '7d': '9',
      '30d': '34',
      cycle: '68',
    },
    delta: '+4.5%',
    caption: 'Line-by-line revision completed',
    gradient: 'linear-gradient(135deg, #f291b6 0%, #f9cddf 100%)',
    motif: 'sunburst',
  },
  {
    id: 'mock-index',
    title: 'Readiness index',
    valueByRange: {
      today: '8.4',
      '7d': '8.7',
      '30d': '8.5',
      cycle: '8.8',
    },
    delta: '+0.6',
    caption: 'Weighted consistency & accuracy score',
    gradient: 'linear-gradient(135deg, #83cbbd 0%, #c8ebe1 100%)',
    motif: 'wave',
  },
]

export const SUBJECT_MODULES: SubjectModuleRow[] = [
  {
    id: 'bio-genetics',
    subject: 'Biology',
    chapter: 'Molecular Basis of Inheritance',
    category: 'NCERT Core',
    status: 'High Yield',
    masteryDots: 4,
    questionsDone: 145,
    targetQuestions: 160,
  },
  {
    id: 'phy-electro',
    subject: 'Physics',
    chapter: 'Electrostatic Potential & Capacitance',
    category: 'Physics',
    status: 'Needs Focus',
    masteryDots: 2,
    questionsDone: 64,
    targetQuestions: 120,
  },
  {
    id: 'chem-aldehydes',
    subject: 'Chemistry',
    chapter: 'Aldehydes, Ketones & Carboxylic Acids',
    category: 'Chemistry',
    status: 'Needs Focus',
    masteryDots: 3,
    questionsDone: 88,
    targetQuestions: 130,
  },
  {
    id: 'bio-human',
    subject: 'Biology',
    chapter: 'Human Reproduction & Physiology',
    category: 'Biology',
    status: 'On Track',
    masteryDots: 5,
    questionsDone: 180,
    targetQuestions: 180,
  },
]

export const ATTENTION_ITEMS: AttentionItem[] = [
  {
    id: 'attn-electrostatics',
    priority: 'high',
    title: 'Electrostatics accuracy dipped',
    description:
      'Numerical mistakes in capacitor networks increased this week. A 20-question drill is queued.',
    ctaLabel: 'Start drill',
  },
  {
    id: 'attn-ncert-bio',
    priority: 'high',
    title: 'Biology NCERT diagram review due',
    description:
      'Molecular Inheritance diagrams have not been revised in 6 days. Quick recall keeps retention high.',
    ctaLabel: 'Review diagrams',
  },
  {
    id: 'attn-chem-mech',
    priority: 'info',
    title: 'Organic named reactions summary',
    description:
      '14 high-yield Aldol & Cannizzaro mechanisms are ready in your AI Tutor notebook.',
    ctaLabel: 'Open notes',
  },
  {
    id: 'attn-weekly-mock',
    priority: 'info',
    title: 'Sunday full-syllabus mock slot',
    description:
      'Your 3 hr 20 min NEET simulation window is scheduled for 02:00 PM – 05:20 PM.',
    ctaLabel: 'View schedule',
  },
]
