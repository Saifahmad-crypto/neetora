import { useEffect, useState } from 'react'
import { Flame, Sprout, Trees } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getForestPlantMeta } from '../../data/forestPlants'
import {
  fetchServerForestState,
  FOREST_UPDATED_EVENT,
  getGuestForestState,
  getRequiredGoalForPlant,
  type ForestPlantEntry,
  type ForestProgressState,
} from '../../services/forestService'
import { ForestPlantSvg } from './ForestPlantSvg'

function useForestState(): ForestProgressState {
  const { user } = useAuth()
  const [state, setState] = useState<ForestProgressState>(() =>
    getGuestForestState(),
  )

  useEffect(() => {
    let active = true
    const load = () => {
      if (!user) {
        if (active) setState(getGuestForestState())
        return
      }
      fetchServerForestState()
        .then((res) => {
          if (active) setState(res)
        })
        .catch(() => {
          if (active) setState(getGuestForestState())
        })
    }

    load()
    window.addEventListener(FOREST_UPDATED_EVENT, load)
    return () => {
      active = false
      window.removeEventListener(FOREST_UPDATED_EVENT, load)
    }
  }, [user])

  return state
}

export function TodayPlantWidget() {
  const forest = useForestState()
  const current = forest.plants[forest.plants.length - 1]
  const meta = getForestPlantMeta(current?.plantKey ?? 'banyan')
  const goal = getRequiredGoalForPlant(current)
  const pct = Math.min(100, Math.round((forest.todaySolved / goal) * 100))

  return (
    <Link
      to="/study-planner"
      className="group flex items-center justify-between gap-4 rounded-[22px] border border-white/85 bg-white/90 p-5 shadow-xs transition-all hover:border-emerald-500/50 dark:border-slate-800 dark:bg-[#19221E]"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10">
          <ForestPlantSvg
            stage={current?.stage ?? 'seed'}
            wilted={current?.wilted}
            size={48}
          />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Today&apos;s Plant · {meta.name}
          </p>
          <p className="mt-0.5 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
            {forest.todaySolved} / {goal} PYQ/Mock Qs
          </p>
          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
            {current?.wilted
              ? 'Wilted — solve 2x goal (40) today to revive'
              : `Stage: ${current?.stage ?? 'seed'} · ${forest.streak}d streak`}
          </p>
        </div>
      </div>
      <div className="shrink-0 text-right">
        <span className="inline-flex rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
          {pct}%
        </span>
      </div>
    </Link>
  )
}

export function StudyForestSection() {
  const forest = useForestState()
  const [selectedPlant, setSelectedPlant] = useState<ForestPlantEntry | null>(
    null,
  )

  const current = forest.plants[forest.plants.length - 1]
  const currentMeta = getForestPlantMeta(current?.plantKey ?? 'banyan')
  const goal = getRequiredGoalForPlant(current)
  const pct = Math.min(100, Math.round((forest.todaySolved / goal) * 100))

  const selectedMeta = selectedPlant
    ? getForestPlantMeta(selectedPlant.plantKey)
    : null

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#19221E]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Trees className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Study Forest
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Solve 20 PYQ or mock questions daily to grow NCERT plants.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{forest.streak} day streak</span>
        </span>
      </div>

      {/* Today's Active Plant */}
      <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => current && setSelectedPlant(current)}
            className="flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-white shadow-xs transition-transform hover:scale-105 dark:bg-[#222D27]"
            aria-label={`Inspect ${currentMeta.name}`}
          >
            <ForestPlantSvg
              stage={current?.stage ?? 'seed'}
              wilted={current?.wilted}
              size={54}
            />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {currentMeta.name}
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold capitalize text-emerald-700 dark:text-emerald-300">
                {current?.stage ?? 'seed'}
              </span>
              {current?.wilted && (
                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                  Wilted · Solve 40 to revive
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              {currentMeta.ncertChapter}
            </p>
          </div>
        </div>

        <div className="w-full sm:w-56">
          <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
            <span className="text-slate-600 dark:text-slate-300">
              Today&apos;s Goal
            </span>
            <span className="text-emerald-700 dark:text-emerald-300">
              {forest.todaySolved} / {goal}
            </span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all ${
                current?.wilted ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="mt-2 text-right">
            <Link
              to="/ncert-practice"
              className="text-[11px] font-semibold text-teal-600 hover:underline dark:text-teal-400"
            >
              Solve PYQs now &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Forest Grid */}
      <div className="mt-5">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <Sprout className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>Your Forest ({forest.plants.length}) · Tap any plant</span>
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 lg:grid-cols-6">
          {forest.plants.map((entry) => {
            const meta = getForestPlantMeta(entry.plantKey)
            const isSelected = selectedPlant?.id === entry.id
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => setSelectedPlant(entry)}
                className={`flex cursor-pointer flex-col items-center rounded-xl border p-2.5 text-center transition-colors ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-slate-200 bg-slate-50/70 hover:border-emerald-400 dark:border-slate-800 dark:bg-[#222D27]'
                }`}
              >
                <ForestPlantSvg
                  stage={entry.stage}
                  wilted={entry.wilted}
                  size={44}
                />
                <span className="mt-1 text-[11px] font-semibold text-slate-800 dark:text-slate-100">
                  {meta.name}
                </span>
                <span className="text-[10px] capitalize text-slate-500 dark:text-slate-400">
                  {entry.wilted ? 'wilted' : entry.stage}
                </span>
              </button>
            )
          })}
        </div>

        {selectedPlant && selectedMeta && (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs dark:border-slate-700 dark:bg-[#222D27]">
            <div>
              <span className="font-bold text-slate-900 dark:text-white">
                {selectedMeta.name}
              </span>
              <span className="mx-2 text-slate-400">·</span>
              <span className="text-slate-600 dark:text-slate-300">
                {selectedMeta.ncertChapter}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPlant(null)}
              className="cursor-pointer text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:hover:text-[#F1F5F2] dark:text-slate-400"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
