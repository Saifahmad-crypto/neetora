import type { NeetSubject } from '../types/database'

const BOOKMARKS_KEY = 'neetora-bookmarked-pyqs'
const ANALYTICS_KEY = 'neetora-local-attempts'
const STREAK_KEY = 'neetora-daily-streak'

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
