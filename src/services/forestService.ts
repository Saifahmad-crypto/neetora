import { FOREST_PLANTS, type ForestPlantKey } from '../data/forestPlants'
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase'

export type PlantStage = 'seed' | 'sprout' | 'plant' | 'tree'

export interface ForestPlantEntry {
  id: string
  plantKey: ForestPlantKey
  stage: PlantStage
  wilted: boolean
  revivedOnce: boolean
  startedAt: string
  completedAt?: string
}

export interface ForestProgressState {
  streak: number
  lastGoalDate: string | null
  todaySolved: number
  todayDate: string
  plants: ForestPlantEntry[]
}

export const DAILY_FOREST_GOAL = 20
const GUEST_FOREST_KEY = 'neetora_forest_guest_v1'
const FOREST_MERGED_KEY = 'neetora_forest_merged_user_v1'
export const FOREST_UPDATED_EVENT = 'neetora-forest-updated'

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

function yesterdayIso(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toISOString().slice(0, 10)
}

function createSeedEntry(plantIndex: number): ForestPlantEntry {
  const meta = FOREST_PLANTS[plantIndex % FOREST_PLANTS.length]
  return {
    id: `p-${Date.now()}-${plantIndex}`,
    plantKey: meta.key,
    stage: 'seed',
    wilted: false,
    revivedOnce: false,
    startedAt: new Date().toISOString(),
  }
}

function defaultForestState(): ForestProgressState {
  return {
    streak: 0,
    lastGoalDate: null,
    todaySolved: 0,
    todayDate: todayIso(),
    plants: [createSeedEntry(0)],
  }
}

function rolloverGuestState(state: ForestProgressState): ForestProgressState {
  const today = todayIso()
  if (state.todayDate >= today) {
    return state.plants.length > 0 ? state : { ...state, plants: [createSeedEntry(0)] }
  }

  const plants =
    state.plants.length > 0 ? [...state.plants] : [createSeedEntry(0)]
  const lastIdx = plants.length - 1
  const current = { ...plants[lastIdx] }
  let nextStreak = state.streak

  const yest = yesterdayIso()
  if (state.lastGoalDate && state.lastGoalDate < yest) {
    nextStreak = 0
    if (current.stage !== 'tree' && !current.wilted) {
      current.wilted = true
      plants[lastIdx] = current
    }
  }

  if (current.stage === 'tree') {
    plants.push(createSeedEntry(plants.length))
  }

  return {
    streak: nextStreak,
    lastGoalDate: state.lastGoalDate,
    todaySolved: 0,
    todayDate: today,
    plants,
  }
}

export function getGuestForestState(): ForestProgressState {
  if (typeof window === 'undefined') return defaultForestState()
  try {
    const raw = window.localStorage.getItem(GUEST_FOREST_KEY)
    if (!raw) return defaultForestState()
    const parsed = JSON.parse(raw) as ForestProgressState
    const rolled = rolloverGuestState(parsed)
    if (rolled !== parsed) {
      window.localStorage.setItem(GUEST_FOREST_KEY, JSON.stringify(rolled))
    }
    return rolled
  } catch {
    return defaultForestState()
  }
}

function saveGuestForestState(state: ForestProgressState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(GUEST_FOREST_KEY, JSON.stringify(state))
    window.dispatchEvent(new Event(FOREST_UPDATED_EVENT))
  } catch {
    // ignore storage quota errors
  }
}

export function getRequiredGoalForPlant(plant: ForestPlantEntry | undefined): number {
  if (!plant) return DAILY_FOREST_GOAL
  return plant.wilted && !plant.revivedOnce
    ? DAILY_FOREST_GOAL * 2
    : DAILY_FOREST_GOAL
}

export function recordGuestForestSolves(count = 1): ForestProgressState {
  const state = rolloverGuestState(getGuestForestState())
  const today = todayIso()
  const plants = [...state.plants]
  const lastIdx = plants.length - 1
  const current = { ...plants[lastIdx] }

  const nextTodaySolved = state.todaySolved + Math.max(0, count)
  const requiredGoal = getRequiredGoalForPlant(current)
  let nextStreak = state.streak
  let nextLastGoalDate = state.lastGoalDate

  if (nextTodaySolved >= requiredGoal && state.lastGoalDate !== today) {
    nextStreak = state.lastGoalDate === yesterdayIso() ? state.streak + 1 : 1
    nextLastGoalDate = today

    if (current.wilted && !current.revivedOnce) {
      current.wilted = false
      current.revivedOnce = true
    }

    if (current.stage === 'seed') current.stage = 'sprout'
    else if (current.stage === 'sprout') current.stage = 'plant'
    else if (current.stage === 'plant') {
      current.stage = 'tree'
      current.completedAt = new Date().toISOString()
    }

    plants[lastIdx] = current
  }

  const updated: ForestProgressState = {
    streak: nextStreak,
    lastGoalDate: nextLastGoalDate,
    todaySolved: nextTodaySolved,
    todayDate: today,
    plants,
  }
  saveGuestForestState(updated)
  return updated
}

function mapServerRow(row: {
  streak?: number
  last_goal_date?: string | null
  today_solved?: number
  today_date?: string
  plants?: ForestPlantEntry[]
}): ForestProgressState {
  const base: ForestProgressState = {
    streak: row.streak ?? 0,
    lastGoalDate: row.last_goal_date ?? null,
    todaySolved: row.today_solved ?? 0,
    todayDate: row.today_date ?? todayIso(),
    plants:
      Array.isArray(row.plants) && row.plants.length > 0
        ? row.plants
        : [createSeedEntry(0)],
  }
  return rolloverGuestState(base)
}

export async function fetchServerForestState(): Promise<ForestProgressState> {
  if (!isSupabaseConfigured) return getGuestForestState()
  const supabase = getSupabaseClient()
  const { data, error } = await supabase.rpc('get_my_forest')
  if (error || !data) {
    throw new Error(error?.message || 'Could not load Forest progress.')
  }
  return mapServerRow(data)
}

export async function mergeGuestForestOnLogin(
  userId: string,
): Promise<ForestProgressState | null> {
  if (typeof window === 'undefined' || !isSupabaseConfigured) return null
  try {
    const alreadyMerged = window.localStorage.getItem(FOREST_MERGED_KEY)
    const rawGuest = window.localStorage.getItem(GUEST_FOREST_KEY)
    if (!rawGuest || alreadyMerged === userId) return null

    const guest = rolloverGuestState(JSON.parse(rawGuest) as ForestProgressState)
    const supabase = getSupabaseClient()
    const { data, error } = await supabase.rpc('merge_guest_forest', {
      p_guest_streak: guest.streak,
      p_guest_last_goal_date: guest.lastGoalDate,
      p_guest_today_solved: guest.todaySolved,
      p_guest_plants: guest.plants,
    })
    if (error) return null

    window.localStorage.removeItem(GUEST_FOREST_KEY)
    window.localStorage.setItem(FOREST_MERGED_KEY, userId)
    window.dispatchEvent(new Event(FOREST_UPDATED_EVENT))
    return data ? mapServerRow(data) : null
  } catch {
    return null
  }
}

export function notifyForestUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(FOREST_UPDATED_EVENT))
  }
}
