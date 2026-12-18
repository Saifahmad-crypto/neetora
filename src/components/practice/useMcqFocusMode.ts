import { useEffect, useState } from 'react'
import { getSupabaseClient } from '../../lib/supabase'

export function usePersistedAnswers(storageKey: string) {
  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      return raw ? (JSON.parse(raw) as Record<string, number>) : {}
    } catch {
      return {}
    }
  })

  // Pull cloud progress on mount if logged in
  useEffect(() => {
    let active = true
    try {
      const supabase = getSupabaseClient()
      supabase.auth.getUser().then(({ data }) => {
        if (!active || !data.user) return
        const cloud = data.user.user_metadata?.[storageKey] as Record<string, number> | undefined
        if (cloud && typeof cloud === 'object') {
          setAnswers((prev) => ({ ...cloud, ...prev }))
        }
      }).catch(() => {})
    } catch {
      // ignore if supabase not configured
    }
    return () => { active = false }
  }, [storageKey])

  // Save to localStorage immediately & sync to Supabase cloud (debounced)
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(answers))
    } catch {
      // ignore storage errors
    }
    const timer = window.setTimeout(() => {
      try {
        const supabase = getSupabaseClient()
        supabase.auth.getUser().then(({ data }) => {
          if (data.user && Object.keys(answers).length > 0) {
            supabase.auth.updateUser({ data: { [storageKey]: answers } }).catch(() => {})
          }
        }).catch(() => {})
      } catch {
        // ignore
      }
    }, 800)
    return () => window.clearTimeout(timer)
  }, [storageKey, answers])

  return [answers, setAnswers] as const
}

export interface McqFocusItem {
  id: string
  options: readonly string[]
}

export function useMcqFocusMode<T extends McqFocusItem>(
  items: readonly T[],
  onSelectOption: (itemId: string, optionIndex: number) => void,
) {
  const [viewMode, setViewMode] = useState<'focus' | 'list'>('focus')
  const [cardIndex, setCardIndex] = useState(0)

  const safeIndex = items.length > 0 ? Math.min(cardIndex, items.length - 1) : 0
  const currentItem = items[safeIndex] ?? null

  useEffect(() => {
    if (viewMode !== 'focus' || !currentItem) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return
      }
      if (e.key === 'ArrowRight') {
        setCardIndex((i) => Math.min(items.length - 1, i + 1))
      } else if (e.key === 'ArrowLeft') {
        setCardIndex((i) => Math.max(0, i - 1))
      } else if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1
        if (idx < currentItem.options.length) {
          onSelectOption(currentItem.id, idx)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [viewMode, currentItem, items.length, onSelectOption])

  return {
    viewMode,
    setViewMode,
    cardIndex: safeIndex,
    setCardIndex,
    currentItem,
  }
}
