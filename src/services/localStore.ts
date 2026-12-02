import type { NeetSubject } from '../types/database'

const BOOKMARKS_KEY = 'neetora-bookmarked-pyqs'
const ANALYTICS_KEY = 'neetora-local-attempts'
const STREAK_KEY = 'neetora-daily-streak'
const MISTAKES_KEY = 'neetora-mistake-bank'
const CHAPTER_PROGRESS_KEY = 'neetora-chapter-progress'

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
    return raw
      ? (JSON.parse(raw) as StreakState)
      : { streakDays: 0, lastCheckInDate: null }
  } catch {
    return { streakDays: 0, lastCheckInDate: null }
  }
}

export function checkInDailyStreak(): StreakState {
  const today = new Date().toISOString().slice(0, 10)
  const current = getStreakState()
  if (current.lastCheckInDate === today) {
    return current
  }

  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = yesterday.toISOString().slice(0, 10)

  const nextDays =
    current.lastCheckInDate === yesterdayStr ? current.streakDays + 1 : 1
  const next: StreakState = { streakDays: nextDays, lastCheckInDate: today }
  window.localStorage.setItem(STREAK_KEY, JSON.stringify(next))
  return next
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
