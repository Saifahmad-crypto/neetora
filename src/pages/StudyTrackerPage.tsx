import { useEffect, useMemo, useState } from 'react'
import { CheckSquare, Download, Plus, Printer, Trash2, TrendingUp } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { PlannerHabitsWidget } from '../components/toolkit/PlannerHabitsWidget'
import { showToast } from '../components/ui/Toast'
import { NEET_SYLLABUS } from '../data/neetSyllabus'
import type { NeetSubject } from '../types/database'

const TRACKER_KEY = 'neetora_chapter_tracker_v1'
const SCORES_KEY = 'neetora_test_scores_v1'

type TrackCol = 'notes' | 'shortNotes' | 'ncert' | 'pyq' | 'jee' | 'revision'
type TrackerMap = Record<string, Partial<Record<TrackCol, boolean>>>

interface ScoreEntry {
  id: number
  name: string
  score: number
  date: string
}

export function StudyTrackerPage() {
  const [subject, setSubject] = useState<'All' | NeetSubject>('Physics')
  const [search, setSearch] = useState('')
  const [tracker, setTracker] = useState<TrackerMap>(() => {
    try {
      const raw = localStorage.getItem(TRACKER_KEY)
      return raw ? JSON.parse(raw) : {}
    } catch {
      return {}
    }
  })

  const [scores, setScores] = useState<ScoreEntry[]>(() => {
    try {
      const raw = localStorage.getItem(SCORES_KEY)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })
  const [testName, setTestName] = useState('')
  const [testScore, setTestScore] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(TRACKER_KEY, JSON.stringify(tracker))
    } catch {}
  }, [tracker])

  useEffect(() => {
    try {
      localStorage.setItem(SCORES_KEY, JSON.stringify(scores))
    } catch {}
  }, [scores])

  const chapters = useMemo(() => {
    const q = search.trim().toLowerCase()
    return NEET_SYLLABUS.filter((c) => {
      if (subject !== 'All' && c.subject !== subject) return false
      if (!q) return true
      return c.chapter.toLowerCase().includes(q)
    })
  }, [subject, search])

  const toggleCell = (chapterKey: string, col: TrackCol) => {
    setTracker((prev) => ({
      ...prev,
      [chapterKey]: {
        ...prev[chapterKey],
        [col]: !prev[chapterKey]?.[col],
      },
    }))
  }

  const totalTicks = useMemo(() => {
    let done = 0
    for (const c of NEET_SYLLABUS) {
      const row = tracker[c.chapter]
      if (!row) continue
      if (row.notes) done++
      if (row.shortNotes) done++
      if (row.ncert) done++
      if (row.pyq) done++
      if (row.jee) done++
      if (row.revision) done++
    }
    return { done, total: NEET_SYLLABUS.length * 6 }
  }, [tracker])

  const addScore = () => {
    const num = Number(testScore)
    if (!testName.trim() || Number.isNaN(num) || num < 0 || num > 720) {
      showToast('Enter valid test name and score (0-720)', 'info')
      return
    }
    setScores((p) => [
      {
        id: Date.now(),
        name: testName.trim(),
        score: num,
        date: new Date().toLocaleDateString(),
      },
      ...p,
    ])
    setTestName('')
    setTestScore('')
    showToast('Test score logged!')
  }

  return (
    <AppShell
      title="Study Tracker"
      subtitle="Chapter-wise Notes, NCERT, PYQ & JEE Main checklist"
    >
      <div className="mx-auto max-w-5xl space-y-5">
        {/* Chapter-wise Syllabus Chart */}
        <div className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-[#087F70]" />
              <h2 className="text-sm font-bold">
                Syllabus Chapter Tracker ({totalTicks.done}/{totalTicks.total} ticks)
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const header = 'Subject,Class,Chapter,Notes,Short Notes,NCERT,PYQ,JEE Main,Revision'
                  const rows = chapters.map((c) => {
                    const r = tracker[c.chapter] ?? {}
                    return [
                      c.subject,
                      c.classLevel,
                      `"${c.chapter.replace(/"/g, '""')}"`,
                      r.notes ? 'Yes' : 'No',
                      r.shortNotes ? 'Yes' : 'No',
                      r.ncert ? 'Yes' : 'No',
                      r.pyq ? 'Yes' : 'No',
                      r.jee ? 'Yes' : 'No',
                      r.revision ? 'Yes' : 'No',
                    ].join(',')
                  })
                  const blob = new Blob([[header, ...rows].join('\n')], {
                    type: 'text/csv;charset=utf-8;',
                  })
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement('a')
                  a.href = url
                  a.download = 'neetora-syllabus-tracker.csv'
                  a.click()
                  URL.revokeObjectURL(url)
                  showToast('Tracker CSV downloaded!')
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:hover:bg-[#222D27] dark:border-slate-700 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" />
                <span>CSV</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:hover:bg-[#222D27] dark:border-slate-700 dark:text-slate-200"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>PDF</span>
              </button>
              {(['All', 'Physics', 'Chemistry', 'Biology'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSubject(s)}
                  className={`rounded-xl px-3 py-1 text-xs font-semibold transition ${
                    subject === s
                      ? 'bg-[#087F70] text-white'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {s}
                </button>
              ))}
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search chapter..."
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1 text-xs outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-[#19221E]"
              />
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-3 text-xs">
            {(['Physics', 'Chemistry', 'Biology'] as NeetSubject[]).map((sub) => {
              const subChs = NEET_SYLLABUS.filter((c) => c.subject === sub)
              let done = 0
              for (const c of subChs) {
                const r = tracker[c.chapter]
                if (!r) continue
                if (r.notes) done++
                if (r.shortNotes) done++
                if (r.ncert) done++
                if (r.pyq) done++
                if (r.jee) done++
                if (r.revision) done++
              }
              const pct = subChs.length
                ? Math.round((done / (subChs.length * 6)) * 100)
                : 0
              return (
                <div key={sub} className="rounded-xl bg-slate-50 p-2.5 dark:bg-[#19221E]">
                  <div className="flex justify-between font-semibold">
                    <span>{sub}</span>
                    <span className="text-emerald-700 dark:text-emerald-400">{pct}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                  <th className="py-2 pr-3 font-semibold">Chapter Name</th>
                  <th className="px-3 py-2 text-center font-semibold">Notes</th>
                  <th className="px-3 py-2 text-center font-semibold">Short Notes</th>
                  <th className="px-3 py-2 text-center font-semibold">NCERT</th>
                  <th className="px-3 py-2 text-center font-semibold">PYQ</th>
                  <th className="px-3 py-2 text-center font-semibold">JEE Main</th>
                  <th className="px-3 py-2 text-center font-semibold">Revision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {chapters.map((c) => {
                  const row = tracker[c.chapter] ?? {}
                  return (
                    <tr key={`${c.subject}-${c.chapter}`} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {c.chapter}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {c.subject} · Class {c.classLevel}
                        </p>
                      </td>
                      {(['notes', 'shortNotes', 'ncert', 'pyq', 'jee', 'revision'] as TrackCol[]).map((col) => (
                        <td key={col} className="px-3 py-2.5 text-center">
                          <input
                            type="checkbox"
                            checked={Boolean(row[col])}
                            onChange={() => toggleCell(c.chapter, col)}
                            className="h-4 w-4 cursor-pointer accent-[#087F70]"
                          />
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mock Test Score Tracker */}
        <div className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#087F70]" />
            <h2 className="text-sm font-bold">Mock Test Score Tracker</h2>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <input
              type="text"
              value={testName}
              onChange={(e) => setTestName(e.target.value)}
              placeholder="Test name (e.g. Allen Minor 4)"
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none dark:border-slate-700 dark:bg-[#19221E]"
            />
            <input
              type="number"
              min={0}
              max={720}
              value={testScore}
              onChange={(e) => setTestScore(e.target.value)}
              placeholder="Score / 720"
              className="w-28 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none dark:border-slate-700 dark:bg-[#19221E]"
            />
            <button
              type="button"
              onClick={addScore}
              className="inline-flex items-center gap-1 rounded-xl bg-[#087F70] px-4 py-2 font-semibold text-white hover:bg-[#06695C]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>

          <div className="mt-4 space-y-2 text-xs">
            {scores.length === 0 ? (
              <p className="text-slate-500">No test scores logged yet.</p>
            ) : (
              scores.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-800"
                >
                  <div>
                    <p className="font-semibold">{s.name}</p>
                    <p className="text-[11px] text-slate-500">{s.date}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400">
                      {s.score}/720
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setScores((p) => p.filter((x) => x.id !== s.id))
                      }
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <PlannerHabitsWidget />
      </div>
    </AppShell>
  )
}
