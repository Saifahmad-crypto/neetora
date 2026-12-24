import { useState } from 'react'
import { Award, Clock, Layers, ShieldAlert } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { showToast } from '../ui/Toast'
import { OmrAndAnalyticsWidget } from './OmrAndAnalyticsWidget'
import { SubjectAccuracyAndRankWidget } from './SubjectAccuracyAndRankWidget'
import { MockExamHelpersWidget } from './MockExamHelpersWidget'

type Category = 'General' | 'OBC' | 'EWS' | 'SC' | 'ST'

const CUTOFFS: Record<Category, { gov: number; aiims: number }> = {
  General: { gov: 615, aiims: 685 },
  OBC: { gov: 605, aiims: 675 },
  EWS: { gov: 608, aiims: 678 },
  SC: { gov: 495, aiims: 610 },
  ST: { gov: 465, aiims: 585 },
}

export function ExamStrategyTools() {
  const navigate = useNavigate()
  const [section, setSection] = useState<'strategy' | 'omr' | 'analytics'>('strategy')
  const [subjectOrder, setSubjectOrder] = useState<'BCP' | 'PCB'>('BCP')
  const [sectionLimit, setSectionLimit] = useState<45 | 60>(45)
  const [category, setCategory] = useState<Category>('General')
  const [score, setScore] = useState(610)

  const target = CUTOFFS[category]
  const status =
    score >= target.aiims
      ? 'AIIMS / Top Govt Seat Range'
      : score >= target.gov
        ? 'State Govt MBBS Seat Range'
        : `Need +${target.gov - score} marks for Govt MBBS`

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'strategy', label: 'Strategy & Cutoffs' },
            { id: 'omr', label: 'OMR & Log Table' },
            { id: 'analytics', label: 'Score & Rank' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSection(t.id)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              section === t.id
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {section === 'strategy' && (
        <>
          {/* Subject Order, Section Timer & Marathon Mode */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold">
            Subject Order, Section Timer &amp; 180-Q Marathon
          </h3>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 text-xs">
          <div>
            <p className="mb-1.5 font-semibold text-slate-600 dark:text-slate-300">
              Attempt Order
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setSubjectOrder('BCP')
                  showToast('Order set: Bio â†’ Chem â†’ Phy')
                }}
                className={`rounded-xl px-3 py-1.5 font-semibold ${
                  subjectOrder === 'BCP'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                Bio â†’ Chem â†’ Phy
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubjectOrder('PCB')
                  showToast('Order set: Phy â†’ Chem â†’ Bio')
                }}
                className={`rounded-xl px-3 py-1.5 font-semibold ${
                  subjectOrder === 'PCB'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                Phy â†’ Chem â†’ Bio
              </button>
            </div>
          </div>

          <div>
            <p className="mb-1.5 font-semibold text-slate-600 dark:text-slate-300">
              Section Timer Alert
            </p>
            <div className="flex gap-2">
              {([45, 60] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setSectionLimit(m)
                    showToast(`Section alert set to ${m} min`)
                  }}
                  className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 font-semibold ${
                    sectionLimit === m
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  <span>{m} min</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/mock-tests')}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <ShieldAlert className="h-3.5 w-3.5" />
          <span>Launch 180-Q Marathon Mode (3h 20m)</span>
        </button>
      </div>

      {/* Category Cutoff Predictor */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-amber-500" />
          <h3 className="text-sm font-bold">Cutoff Predictor by Category</h3>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 text-xs">
          <label className="block">
            <span className="text-slate-500">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-[#19221E]"
            >
              {(['General', 'OBC', 'EWS', 'SC', 'ST'] as Category[]).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-slate-500">Expected Score (out of 720)</span>
            <input
              type="number"
              min={0}
              max={720}
              value={score}
              onChange={(e) => setScore(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-[#19221E]"
            />
          </label>
        </div>
        <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
          {status}
        </p>
      </div>
        </>
      )}

      {section === 'omr' && <OmrAndAnalyticsWidget />}
      {section === 'analytics' && (
        <>
          <SubjectAccuracyAndRankWidget />
          <MockExamHelpersWidget />
        </>
      )}
    </div>
  )
}
