import type { NeetSubject, StudySession, StudyTask } from '../types/database'

const BOOKMARKS_KEY = 'neetora-bookmarked-pyqs'
const ANALYTICS_KEY = 'neetora-local-attempts'
const STREAK_KEY = 'neetora-daily-streak'
const XP_KEY = 'neetora-xp-state'
const MISTAKES_KEY = 'neetora-mistake-bank'
const CHAPTER_PROGRESS_KEY = 'neetora-chapter-progress'
const STUDY_TASKS_KEY = 'neetora-study-tasks'
const STUDY_SESSIONS_KEY = 'neetora-study-sessions'

export interface LocalAttemptRecord {
  id: string
  subject: NeetSubject
  chapter: string
  totalQuestions: number
  correct: number
  wrong: number
  score: number
  secondsSpent: number
  createdAt: string
}

export interface StreakState {
  streakDays: number
  lastCheckInDate: string | null
  historyDates?: string[]
  freezes?: number
  freezeUsedDate?: string | null
}

export interface XpState {
  totalXp: number
  weeklyXp: number
  weekKey: string
}

export interface LeagueInfo {
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Emerald' | 'Diamond'
  nextTierXp: number
  rankTitle: string
}

export interface MistakeItem {
  id: string
  subject: NeetSubject
  chapter: string
  year: number
  ncertRef: string
  question: string
  options: string[]
  correctIndex: number
  selectedIndex: number
  explanation: string
  addedAt: string
}

export interface ChapterProgress {
  subject: NeetSubject
  chapter: string
  attempted: number
  correct: number
  wrong: number
  totalQuestions: number
  bestScore: number
  lastPracticedAt: string
}

function getIsoWeekKey(date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`
}

export function getBookmarkedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

export function toggleBookmarkId(id: string): string[] {
  const current = getBookmarkedIds()
  const next = current.includes(id)
    ? current.filter((item) => item !== id)
    : [...current, id]
  window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next))
  return next
}

export function getLocalAttempts(): LocalAttemptRecord[] {
  try {
    const raw = window.localStorage.getItem(ANALYTICS_KEY)
    return raw ? (JSON.parse(raw) as LocalAttemptRecord[]) : []
  } catch {
    return []
  }
}

export function saveLocalAttempt(record: LocalAttemptRecord): LocalAttemptRecord[] {
  const current = getLocalAttempts()
  const next = [record, ...current].slice(0, 50)
  window.localStorage.setItem(ANALYTICS_KEY, JSON.stringify(next))
  return next
}

export function getTodayQuestionsCount(): number {
  const today = new Date().toISOString().slice(0, 10)
  return getLocalAttempts()
    .filter((item) => item.createdAt.slice(0, 10) === today)
    .reduce((sum, item) => sum + item.correct + item.wrong, 0)
}

export function getStreakState(): StreakState {
  try {
    const raw = window.localStorage.getItem(STREAK_KEY)
    if (!raw) {
      return {
        streakDays: 0,
        lastCheckInDate: null,
        historyDates: [],
        freezes: 1,
        freezeUsedDate: null,
      }
    }
    const parsed = JSON.parse(raw) as StreakState
    return {
      streakDays: parsed.streakDays ?? 0,
      lastCheckInDate: parsed.lastCheckInDate ?? null,
      historyDates: parsed.historyDates ?? [],
      freezes: parsed.freezes ?? 1,
      freezeUsedDate: parsed.freezeUsedDate ?? null,
    }
  } catch {
    return {
      streakDays: 0,
      lastCheckInDate: null,
      historyDates: [],
      freezes: 1,
      freezeUsedDate: null,
    }
  }
}

export function checkInDailyStreak(): StreakState {
  const today = new Date().toISOString().slice(0, 10)
  const current = getStreakState()
  const history = current.historyDates ?? []
  let freezes = current.freezes ?? 1
  let freezeUsedDate = current.freezeUsedDate ?? null

  if (current.lastCheckInDate === today) {
    if (getTodayQuestionsCount() >= 50 && freezes < 2) {
      freezes += 1
      const updated = { ...current, freezes }
      window.localStorage.setItem(STREAK_KEY, JSON.stringify(updated))
      return updated
    }
    return current
  }

  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = yesterday.toISOString().slice(0, 10)

  const twoDaysAgo = new Date()
  twoDaysAgo.setDate(twoDaysAgo.getDate() - 2)
  const twoDaysAgoStr = twoDaysAgo.toISOString().slice(0, 10)

  let nextDays = 1
  if (current.lastCheckInDate === yesterdayStr) {
    nextDays = current.streakDays + 1
  } else if (current.lastCheckInDate === twoDaysAgoStr && freezes > 0) {
    freezes -= 1
    freezeUsedDate = yesterdayStr
    nextDays = current.streakDays + 1
  }

  const nextHistory = Array.from(new Set([...history, today])).slice(-14)
  if (getTodayQuestionsCount() >= 50 && freezes < 2) {
    freezes += 1
  }

  const next: StreakState = {
    streakDays: nextDays,
    lastCheckInDate: today,
    historyDates: nextHistory,
    freezes,
    freezeUsedDate,
  }
  window.localStorage.setItem(STREAK_KEY, JSON.stringify(next))
  return next
}

export function getXpState(): XpState {
  const currentWeek = getIsoWeekKey()
  try {
    const raw = window.localStorage.getItem(XP_KEY)
    if (!raw) {
      return { totalXp: 0, weeklyXp: 0, weekKey: currentWeek }
    }
    const parsed = JSON.parse(raw) as XpState
    if (parsed.weekKey !== currentWeek) {
      return {
        totalXp: parsed.totalXp ?? 0,
        weeklyXp: 0,
        weekKey: currentWeek,
      }
    }
    return parsed
  } catch {
    return { totalXp: 0, weeklyXp: 0, weekKey: currentWeek }
  }
}

export function awardXp(amount: number): XpState {
  if (amount <= 0) return getXpState()
  const current = getXpState()
  const next: XpState = {
    totalXp: current.totalXp + amount,
    weeklyXp: current.weeklyXp + amount,
    weekKey: current.weekKey,
  }
  try {
    window.localStorage.setItem(XP_KEY, JSON.stringify(next))
  } catch {
    // ignore storage quota errors
  }
  return next
}

export function getRankTitle(totalXp: number): string {
  if (totalXp >= 2500) return 'AIR Contender'
  if (totalXp >= 1200) return 'NCERT Master'
  if (totalXp >= 500) return 'NEET Strategist'
  if (totalXp >= 150) return 'Concept Builder'
  return 'NCERT Starter'
}

export function getLeagueInfo(weeklyXp: number, totalXp: number): LeagueInfo {
  const rankTitle = getRankTitle(totalXp)
  if (weeklyXp >= 1500) return { tier: 'Diamond', nextTierXp: 2500, rankTitle }
  if (weeklyXp >= 800) return { tier: 'Emerald', nextTierXp: 1500, rankTitle }
  if (weeklyXp >= 400) return { tier: 'Gold', nextTierXp: 800, rankTitle }
  if (weeklyXp >= 150) return { tier: 'Silver', nextTierXp: 400, rankTitle }
  return { tier: 'Bronze', nextTierXp: 150, rankTitle }
}

export function getMistakeBank(): MistakeItem[] {
  try {
    const raw = window.localStorage.getItem(MISTAKES_KEY)
    return raw ? (JSON.parse(raw) as MistakeItem[]) : []
  } catch {
    return []
  }
}

export function addMistakes(newItems: MistakeItem[]): MistakeItem[] {
  if (newItems.length === 0) return getMistakeBank()
  const current = getMistakeBank()
  const incomingIds = new Set(newItems.map((m) => m.id))
  const merged = [
    ...newItems,
    ...current.filter((m) => !incomingIds.has(m.id)),
  ].slice(0, 200)
  try {
    window.localStorage.setItem(MISTAKES_KEY, JSON.stringify(merged))
  } catch {
    // ignore storage quota errors
  }
  return merged
}

export function removeMistake(id: string): MistakeItem[] {
  const next = getMistakeBank().filter((m) => m.id !== id)
  try {
    window.localStorage.setItem(MISTAKES_KEY, JSON.stringify(next))
  } catch {
    // ignore
  }
  return next
}

export function getChapterProgressMap(): Record<string, ChapterProgress> {
  try {
    const raw = window.localStorage.getItem(CHAPTER_PROGRESS_KEY)
    return raw ? (JSON.parse(raw) as Record<string, ChapterProgress>) : {}
  } catch {
    return {}
  }
}

export function updateChapterProgress(entry: ChapterProgress): Record<string, ChapterProgress> {
  const current = getChapterProgressMap()
  const key = `${entry.subject}:${entry.chapter}`
  const existing = current[key]
  const nextEntry: ChapterProgress = {
    ...entry,
    bestScore: existing ? Math.max(existing.bestScore, entry.bestScore) : entry.bestScore,
  }
  const next = { ...current, [key]: nextEntry }
  try {
    window.localStorage.setItem(CHAPTER_PROGRESS_KEY, JSON.stringify(next))
  } catch {
    // ignore
  }
  return next
}

export function getLastPracticedChapter(): ChapterProgress | null {
  const entries = Object.values(getChapterProgressMap())
  if (entries.length === 0) return null
  return entries.sort((a, b) =>
    b.lastPracticedAt.localeCompare(a.lastPracticedAt),
  )[0]
}

export function getLocalStudyTasks(): StudyTask[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STUDY_TASKS_KEY)
    return raw ? (JSON.parse(raw) as StudyTask[]) : []
  } catch {
    return []
  }
}

export function saveLocalStudyTask(
  input: Omit<StudyTask, 'id' | 'user_id' | 'created_at'>,
): StudyTask {
  const created: StudyTask = {
    ...input,
    id: `local-task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    user_id: 'guest',
    created_at: new Date().toISOString(),
  }
  const next = [created, ...getLocalStudyTasks()].slice(0, 100)
  try {
    window.localStorage.setItem(STUDY_TASKS_KEY, JSON.stringify(next))
  } catch {
    // ignore storage quota errors
  }
  return created
}

export function updateLocalStudyTaskStatus(
  taskId: string,
  status: StudyTask['status'],
): void {
  const next = getLocalStudyTasks().map((t) =>
    t.id === taskId ? { ...t, status } : t,
  )
  try {
    window.localStorage.setItem(STUDY_TASKS_KEY, JSON.stringify(next))
  } catch {
    // ignore
  }
}

export function deleteLocalStudyTask(taskId: string): void {
  const next = getLocalStudyTasks().filter((t) => t.id !== taskId)
  try {
    window.localStorage.setItem(STUDY_TASKS_KEY, JSON.stringify(next))
  } catch {
    // ignore
  }
}

export function getLocalStudySessions(): StudySession[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STUDY_SESSIONS_KEY)
    return raw ? (JSON.parse(raw) as StudySession[]) : []
  } catch {
    return []
  }
}

export function saveLocalStudySession(
  input: Omit<StudySession, 'id' | 'user_id' | 'created_at'>,
): StudySession {
  const created: StudySession = {
    ...input,
    id: `local-session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    user_id: 'guest',
    created_at: new Date().toISOString(),
  }
  const next = [created, ...getLocalStudySessions()].slice(0, 50)
  try {
    window.localStorage.setItem(STUDY_SESSIONS_KEY, JSON.stringify(next))
  } catch {
    // ignore storage quota errors
  }
  return created
}
