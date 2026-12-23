import { useEffect, useState } from 'react'
import { BookMarked, MapPin, Play, Plus, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { showToast } from '../ui/Toast'

const DOUBTS_KEY = 'neetora_saved_doubts_v1'
const CENTRE_KEY = 'neetora_exam_centre_v1'

export function StudentPowerHub() {
  const navigate = useNavigate()
  const [doubts, setDoubts] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(DOUBTS_KEY)
      return raw ? JSON.parse(raw) : ['Why is RuBisCO most abundant protein?']
    } catch {
      return []
    }
  })
  const [newDoubt, setNewDoubt] = useState('')
  const [mixSubjects, setMixSubjects] = useState<string[]>(['Biology', 'Chemistry'])
  const [centre, setCentre] = useState<{ name: string; time: string }>(() => {
    try {
      const raw = localStorage.getItem(CENTRE_KEY)
      return raw ? JSON.parse(raw) : { name: '', time: '01:30 PM' }
    } catch {
      return { name: '', time: '01:30 PM' }
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(DOUBTS_KEY, JSON.stringify(doubts))
    } catch {
      // ignore
    }
  }, [doubts])

  useEffect(() => {
    try {
      localStorage.setItem(CENTRE_KEY, JSON.stringify(centre))
    } catch {
      // ignore
    }
  }, [centre])

  const toggleSub = (sub: string) =>
    setMixSubjects((prev) =>
      prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub],
    )

  return (
    <div className="space-y-4">
      {/* 1. AI Doubt History & Saved Notes */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
        <div className="flex items-center gap-2">
          <BookMarked className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold">Saved Doubts &amp; Quick Notes</h3>
        </div>
        <div className="mt-3 flex gap-2 text-xs">
          <input
            type="text"
            value={newDoubt}
            onChange={(e) => setNewDoubt(e.target.value)}
            placeholder="Save a doubt or NCERT note..."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 outline-none dark:border-slate-700 dark:bg-slate-900"
          />
          <button
            type="button"
            onClick={() => {
              if (!newDoubt.trim()) return
              setDoubts((p) => [newDoubt.trim(), ...p])
              setNewDoubt('')
              showToast('Doubt saved!')
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Save</span>
          </button>
        </div>
        <ul className="mt-3 space-y-1.5 text-xs">
          {doubts.map((d, i) => (
            <li
              key={i}
              className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-900"
            >
              <span>{d}</span>
              <button
                type="button"
                onClick={() => setDoubts((p) => p.filter((_, idx) => idx !== i))}
                className="text-slate-400 hover:text-rose-500"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* 2. Custom Chapter-Mix Mini Test */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
        <h3 className="text-sm font-bold">Custom Subject-Mix Mini Test</h3>
        <div className="mt-2.5 flex flex-wrap gap-2 text-xs">
          {['Physics', 'Chemistry', 'Biology'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggleSub(s)}
              className={`rounded-xl px-3 py-1.5 font-semibold ${
                mixSubjects.includes(s)
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => navigate('/ncert-practice?mode=sprint')}
          className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <Play className="h-3.5 w-3.5" />
          <span>Start 15-Min Mini Test ({mixSubjects.length} subjects)</span>
        </button>
      </div>

      {/* 5. Exam Day Centre Vault */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold">Exam Day Centre Vault</h3>
        </div>
        <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
          <input
            type="text"
            value={centre.name}
            onChange={(e) => setCentre((c) => ({ ...c, name: e.target.value }))}
            placeholder="Exam Centre Name & City"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none dark:border-slate-700 dark:bg-slate-900"
          />
          <input
            type="text"
            value={centre.time}
            onChange={(e) => setCentre((c) => ({ ...c, time: e.target.value }))}
            placeholder="Reporting Time (e.g. 01:30 PM)"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
      </div>
    </div>
  )
}
