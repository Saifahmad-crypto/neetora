import type { NeetSubject } from '../types/database'

export interface MistakeEntry {
  id: string
  subject: NeetSubject
  chapter: string
  question: string
  pickedOption: string
  correctOption: string
  explanation?: string
  recordedAt: string
}

const STORAGE_KEY = 'neetora_mistake_notebook_v1'
const MAX_ENTRIES = 250

export function getMistakes(): MistakeEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as MistakeEntry[]) : []
  } catch {
    return []
  }
}

export function recordMistake(entry: Omit<MistakeEntry, 'recordedAt'>): void {
  try {
    const existing = getMistakes().filter((m) => m.id !== entry.id)
    const next: MistakeEntry[] = [
      { ...entry, recordedAt: new Date().toISOString() },
      ...existing,
    ].slice(0, MAX_ENTRIES)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('neetora-mistakes-updated'))
    }
  } catch {
    // ignore storage quota errors
  }
}

export function removeMistake(id: string): void {
  try {
    const next = getMistakes().filter((m) => m.id !== id)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('neetora-mistakes-updated'))
    }
  } catch {
    // ignore
  }
}

export function clearMistakes(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('neetora-mistakes-updated'))
    }
  } catch {
    // ignore
  }
}
