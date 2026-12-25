import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { BarChart3, Download, Megaphone, Trash2, Trophy } from 'lucide-react'
import { NCERT_QUESTION_BANK } from '../../data/ncertQuestions'
import {
  createAnnouncementAdmin,
  deleteAnnouncementAdmin,
  fetchAnnouncements,
  toggleAnnouncementAdmin,
  type AnnouncementRow,
  type AnnouncementType,
} from '../../services/adminService'
import type { AdminAttemptRow } from '../../services/examService'
import type { Exam, NeetSubject } from '../../types/database'
import { showToast } from '../ui/Toast'

const ANNOUNCEMENT_KEY = 'neetora_global_announcement'

interface AdminInsightsPanelProps {
  exams: Exam[]
  attempts: AdminAttemptRow[]
}

export function AdminInsightsPanel({ exams, attempts }: AdminInsightsPanelProps) {
  const [selectedExamId, setSelectedExamId] = useState<string>(exams[0]?.id ?? '')
  const [liveAnnouncements, setLiveAnnouncements] = useState<AnnouncementRow[]>([])
  const [annTitle, setAnnTitle] = useState('')
  const [annMsg, setAnnMsg] = useState('')
  const [annType, setAnnType] = useState<AnnouncementType>('info')
  const [announcement, setAnnouncement] = useState<string>(() => {
    try {
      return localStorage.getItem(ANNOUNCEMENT_KEY) ?? ''
    } catch {
      return ''
    }
  })
  const [savedBanner, setSavedBanner] = useState(false)

  useEffect(() => {
    let active = true
    fetchAnnouncements(true)
      .then((rows) => {
        if (active) setLiveAnnouncements(rows)
      })
      .catch(() => {
        // Table may not exist before running announcements_and_status_v1.sql
      })
    return () => {
      active = false
    }
  }, [])

  const handlePublishAnnouncement = async (e: FormEvent) => {
    e.preventDefault()
    if (annTitle.trim().length < 2 || !annMsg.trim()) return
    try {
      const created = await createAnnouncementAdmin(null, {
        title: annTitle,
        message: annMsg,
        type: annType,
      })
      setLiveAnnouncements((prev) => [created, ...prev])
      setAnnTitle('')
      setAnnMsg('')
      showToast('Announcement published to student dashboards')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not publish announcement', 'error')
    }
  }

  const coverage = useMemo(() => {
    const counts: Record<NeetSubject, number> = {
      Physics: 0,
      Chemistry: 0,
      Biology: 0,
    }
    for (const q of NCERT_QUESTION_BANK) {
      counts[q.subject] = (counts[q.subject] ?? 0) + 1
    }
    return counts
  }, [])

  const leaderboard = useMemo(() => {
    const filtered = selectedExamId
      ? attempts.filter((a) => a.exam_id === selectedExamId)
      : attempts
    return [...filtered]
      .sort((a, b) => (b.raw_score ?? 0) - (a.raw_score ?? 0))
      .slice(0, 20)
  }, [attempts, selectedExamId])

  const saveAnnouncement = () => {
    try {
      if (announcement.trim()) {
        localStorage.setItem(ANNOUNCEMENT_KEY, announcement.trim())
      } else {
        localStorage.removeItem(ANNOUNCEMENT_KEY)
      }
      window.dispatchEvent(new Event('neetora-announcement-updated'))
      setSavedBanner(true)
      setTimeout(() => setSavedBanner(false), 2000)
    } catch {
      // ignore
    }
  }

  const exportLeaderboardCsv = () => {
    const header = 'Rank,User ID,Exam,Score,Status,Date'
    const rows = leaderboard.map((a, idx) =>
      [
        idx + 1,
        a.user_id,
        `"${(a.exams?.title ?? a.exam_id).replace(/"/g, '""')}"`,
        a.raw_score ?? 0,
        a.status,
        new Date(a.started_at).toISOString().slice(0, 10),
      ].join(','),
    )
    const blob = new Blob([[header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'neetora-leaderboard.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">
      {/* Global Announcement */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex items-center gap-2">
          <Megaphone className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold">Global Announcement Banner</h3>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Display a top announcement banner across the app (leave empty to hide).
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={announcement}
            onChange={(e) => setAnnouncement(e.target.value)}
            placeholder="e.g. NEET 2026 Grand Mock Test this Sunday at 2 PM!"
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-[#222D27]"
          />
          <button
            type="button"
            onClick={saveAnnouncement}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            {savedBanner ? 'Saved!' : 'Publish Banner'}
          </button>
        </div>
      </div>

      {/* Content Coverage Map */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold">Question Bank Coverage</h3>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3 text-center">
          {(['Physics', 'Chemistry', 'Biology'] as NeetSubject[]).map((sub) => (
            <div
              key={sub}
              className="rounded-xl bg-slate-50 p-3 dark:bg-[#222D27]"
            >
              <p className="text-xs text-slate-500">{sub}</p>
              <p className="mt-1 text-lg font-bold text-emerald-700 dark:text-emerald-400">
                {coverage[sub]}
              </p>
              <p className="text-[11px] text-slate-400">MCQs</p>
            </div>
          ))}
        </div>
      </div>

      {/* Exam Leaderboard */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-500" />
            <h3 className="text-sm font-bold">Exam Leaderboard</h3>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={selectedExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-[#222D27]"
            >
              <option value="">All Exams</option>
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={exportLeaderboardCsv}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-[#131d38]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>CSV</span>
            </button>
          </div>
        </div>

        <div className="mt-3 space-y-1.5 text-xs">
          {leaderboard.length === 0 ? (
            <p className="text-slate-500">No attempts recorded yet.</p>
          ) : (
            leaderboard.map((a, idx) => (
              <div
                key={a.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-800"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 font-mono text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                    #{idx + 1}
                  </span>
                  <div>
                    <p className="font-mono text-[11px] font-semibold">
                      User {a.user_id.slice(0, 8)}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {a.exams?.title ?? a.exam_id.slice(0, 6)} • {a.status}
                    </p>
                  </div>
                </div>
                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  {a.raw_score ?? 0} marks
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Live Supabase Announcements (Student Dashboard Banners) */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#19221E]">
        <div className="mb-3 flex items-center gap-2">
          <Megaphone className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Live Student Dashboard Announcements ({liveAnnouncements.length})
          </h3>
        </div>
        <form onSubmit={handlePublishAnnouncement} className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
          <input
            type="text"
            required
            value={annTitle}
            onChange={(e) => setAnnTitle(e.target.value)}
            placeholder="Title (e.g. Grand Mock Sunday)"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#111815]"
          />
          <input
            type="text"
            required
            value={annMsg}
            onChange={(e) => setAnnMsg(e.target.value)}
            placeholder="Short message for students…"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#111815] sm:col-span-2"
          />
          <div className="flex gap-2">
            <select
              value={annType}
              onChange={(e) => setAnnType(e.target.value as AnnouncementType)}
              aria-label="Announcement type"
              className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs dark:border-slate-700 dark:bg-[#111815]"
            >
              <option value="info">Info</option>
              <option value="exam">Exam</option>
              <option value="urgent">Urgent</option>
            </select>
            <button
              type="submit"
              className="flex-1 cursor-pointer rounded-xl bg-[#087F70] px-3 py-2 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
            >
              Publish
            </button>
          </div>
        </form>

        {liveAnnouncements.length > 0 && (
          <ul className="mt-3 divide-y divide-slate-200 text-xs dark:divide-slate-800">
            {liveAnnouncements.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {a.title} <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] uppercase dark:bg-slate-800">{a.type}</span>
                  </p>
                  <p className="text-[11px] text-slate-500">{a.message}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={async () => {
                      const next = !a.active
                      await toggleAnnouncementAdmin(a.id, next)
                      setLiveAnnouncements((prev) =>
                        prev.map((x) => (x.id === a.id ? { ...x, active: next } : x)),
                      )
                    }}
                    className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-semibold ${
                      a.active
                        ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                    }`}
                  >
                    {a.active ? 'Live' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${a.title}`}
                    onClick={async () => {
                      await deleteAnnouncementAdmin(a.id)
                      setLiveAnnouncements((prev) => prev.filter((x) => x.id !== a.id))
                    }}
                    className="cursor-pointer rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
