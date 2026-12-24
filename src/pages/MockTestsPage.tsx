import { useEffect, useState } from 'react'
import {
  AlertCircle,
  ArrowUpRight,
  Clock,
  Loader2,
  Play,
  SlidersHorizontal,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { NtaMockRunner } from '../components/dashboard/NtaMockRunner'
import { AppShell } from '../components/layout/AppShell'
import { RankPredictorCard } from '../components/dashboard/RankPredictorCard'
import { QuickRandomMockCard } from '../components/dashboard/QuickRandomMockCard'
import { CustomTestBuilderCard } from '../components/dashboard/CustomTestBuilderCard'
import { DigitalOmrCard } from '../components/dashboard/DigitalOmrCard'
import { SpeedDrillCard } from '../components/dashboard/SpeedDrillCard'
import { ExamChecklistCard } from '../components/dashboard/ExamChecklistCard'
import { useAuth } from '../context/AuthContext'
import { ExamStrategyTools } from '../components/exam/ExamStrategyTools'
import type { NcertMcq } from '../data/ncertQuestions'
import {
  CHAPTER_META_INDEX,
  generateCustomChapterTest,
  generatePyqMockSet,
} from '../data/pyqs/lazyCatalog'
import { fetchMyAttempts, fetchPublishedExams } from '../services/examService'
import { estimateNeetRank } from '../services/neetRank'
import type { Exam, ExamAttempt, NeetSubject } from '../types/database'

export function MockTestsPage() {
  const { user } = useAuth()
  const [exams, setExams] = useState<Exam[]>([])
  const [examAttempts, setExamAttempts] = useState<ExamAttempt[]>([])
  const [showNtaMock, setShowNtaMock] = useState(true)
  const [completedBanner, setCompletedBanner] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showTools, setShowTools] = useState(false)
  const [generatingMock, setGeneratingMock] = useState(false)
  const [generatedSet, setGeneratedSet] = useState<{
    title: string
    durationMinutes: number
    questions: NcertMcq[]
    key: number
  } | null>(() => {
    try {
      const raw = window.localStorage.getItem('neetora_mock_generated_v1')
      return raw ? (JSON.parse(raw) as {
        title: string
        durationMinutes: number
        questions: NcertMcq[]
        key: number
      }) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    try {
      if (generatedSet) {
        window.localStorage.setItem(
          'neetora_mock_generated_v1',
          JSON.stringify(generatedSet),
        )
      } else {
        window.localStorage.removeItem('neetora_mock_generated_v1')
      }
    } catch {
      // ignore
    }
  }, [generatedSet])
  const [builderOpen, setBuilderOpen] = useState(false)
  const [builderSubject, setBuilderSubject] = useState<NeetSubject>('Biology')
  const [selectedChapters, setSelectedChapters] = useState<
    Array<{ subject: NeetSubject; chapter: string }>
  >([])
  const [customCount, setCustomCount] = useState<20 | 45 | 90>(45)
  const [simScore, setSimScore] = useState(640)
  const [error, setError] = useState<string | null>(null)

  const toggleChapterSelection = (subject: NeetSubject, chapter: string) => {
    setSelectedChapters((prev) => {
      const exists = prev.some(
        (p) => p.subject === subject && p.chapter === chapter,
      )
      return exists
        ? prev.filter((p) => !(p.subject === subject && p.chapter === chapter))
        : [...prev, { subject, chapter }]
    })
  }

  const handleLaunchCustomTest = async () => {
    if (selectedChapters.length === 0) return
    setError(null)
    setGeneratingMock(true)
    try {
      const qs = await generateCustomChapterTest(selectedChapters, customCount)
      if (qs.length === 0) {
        setError('No questions found for selected chapters.')
        return
      }
      setGeneratedSet({
        title: `Custom Test (${selectedChapters.length} ch · ${qs.length} Qs)`,
        durationMinutes: qs.length,
        questions: qs,
        key: Date.now(),
      })
      setBuilderOpen(false)
      setShowNtaMock(true)
      setCompletedBanner(false)
    } catch {
      setError('Could not build custom test.')
    } finally {
      setGeneratingMock(false)
    }
  }

  const handleGenerateMock = async (mode: 'full' | NeetSubject) => {
    setError(null)
    setGeneratingMock(true)
    try {
      const qs = await generatePyqMockSet(mode)
      setGeneratedSet({
        title:
          mode === 'full'
            ? `Full NEET PYQ Mock (${qs.length} Qs · ${qs.length * 4} Marks)`
            : `${mode} PYQ Mock (${qs.length} Qs · ${qs.length * 4} Marks)`,
        durationMinutes: mode === 'full' ? 200 : 45,
        questions: qs,
        key: Date.now(),
      })
      setShowNtaMock(true)
      setCompletedBanner(false)
    } catch {
      setError('Could not generate mock test from PYQs. Please try again.')
    } finally {
      setGeneratingMock(false)
    }
  }

  useEffect(() => {
    if (!user) {
      return
    }
    let active = true
    Promise.all([fetchPublishedExams(), fetchMyAttempts(user.id)])
      .then(([ex, myEx]) => {
        if (!active) return
        setExams(ex)
        setExamAttempts(myEx)
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Could not load mock tests.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [user])

  return (
    <AppShell
      title="NTA-Style Mock Tests"
      subtitle="Live countdown timer, OMR question palette, +4 / -1 marking & proctored exams"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTools(false)}
            className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${
              !showTools
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-[#0d152a] dark:text-slate-200'
            }`}
          >
            Tests
          </button>
          <button
            type="button"
            onClick={() => setShowTools(true)}
            className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${
              showTools
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-[#0d152a] dark:text-slate-200'
            }`}
          >
            Strategy &amp; OMR
          </button>
          <Link
            to="/analytics"
            className="rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0d152a] dark:text-slate-200"
          >
            View Analytics
          </Link>
          <button
            type="button"
            onClick={() => setShowNtaMock((s) => !s)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showNtaMock ? 'Hide NTA Mock' : 'Start NTA Mock'}</span>
          </button>
        </div>
      }
    >
      <RankPredictorCard />
      <QuickRandomMockCard />
      <CustomTestBuilderCard />
      <DigitalOmrCard />
      <SpeedDrillCard />
      <ExamChecklistCard />
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {completedBanner && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-500/30 bg-teal-500/10 p-4 text-sm">
          <span>
            Mock test saved! Check your weak chapters and time-per-question in
            Analytics.
          </span>
          <Link
            to="/analytics"
            className="rounded-full bg-teal-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-teal-500"
          >
            Open Analytics
          </Link>
        </div>
      )}

      {/* Instant PYQ Mock Test Generator */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-600 dark:text-teal-400">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Instant PYQ Mock Generator</span>
            </div>
            <h2 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
              Generate Full 720-Mark NEET Mock or 45-Q Subject Test
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Randomly sampled from Physics, Chemistry &amp; Biology NCERT PYQs with real NTA timer &amp; +4/-1 marking.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={generatingMock}
              onClick={() => handleGenerateMock('full')}
              className="cursor-pointer rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white hover:bg-[#27272a] disabled:opacity-50 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              {generatingMock ? 'Building...' : 'Full NEET 180 Qs (720 Marks)'}
            </button>
            {(['Biology', 'Physics', 'Chemistry'] as const).map((subj) => (
              <button
                key={subj}
                type="button"
                disabled={generatingMock}
                onClick={() => handleGenerateMock(subj)}
                className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-[#131d38] dark:text-slate-200"
              >
                {subj} 45 Qs
              </button>
            ))}
            <button
              type="button"
              onClick={() => setBuilderOpen((b) => !b)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-violet-500/40 bg-violet-500/10 px-3.5 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-500/20 dark:text-violet-300"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Custom Test Builder</span>
            </button>
          </div>
        </div>

        {builderOpen && (
          <div className="mt-4 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(['Biology', 'Physics', 'Chemistry'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setBuilderSubject(s)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
                      builderSubject === s
                        ? 'bg-[#111111] text-white dark:bg-violet-600'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400">Questions:</span>
                {([20, 45, 90] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setCustomCount(cnt)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 font-semibold ${
                      customCount === cnt
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid max-h-48 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
              {CHAPTER_META_INDEX.filter(
                (m) => m.subject === builderSubject,
              ).map((m) => {
                const checked = selectedChapters.some(
                  (p) => p.subject === m.subject && p.chapter === m.chapter,
                )
                return (
                  <button
                    key={`${m.subject}-${m.chapter}`}
                    type="button"
                    onClick={() => toggleChapterSelection(m.subject, m.chapter)}
                    className={`cursor-pointer rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                      checked
                        ? 'border-teal-500 bg-teal-500/15 font-semibold text-teal-800 dark:text-teal-200'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#131d38] dark:text-slate-300'
                    }`}
                  >
                    {checked ? '✓ ' : ''}
                    {m.chapter} ({m.count})
                  </button>
                )
              })}
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {selectedChapters.length} chapter{selectedChapters.length === 1 ? '' : 's'} selected
              </span>
              <button
                type="button"
                disabled={selectedChapters.length === 0 || generatingMock}
                onClick={handleLaunchCustomTest}
                className="cursor-pointer rounded-full bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-500 disabled:opacity-50"
              >
                {generatingMock ? 'Building...' : `Launch ${customCount}-Q Custom Test`}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Interactive NEET Rank & College Predictor */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-[240px] flex-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>NEET Score → Expected AIR Predictor</span>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <input
                type="range"
                min={300}
                max={720}
                step={5}
                value={simScore}
                onChange={(e) => setSimScore(Number(e.target.value))}
                aria-label="Simulate NEET score out of 720"
                className="w-full accent-teal-600"
              />
              <span className="w-20 shrink-0 text-right text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                {simScore}/720
              </span>
            </div>
          </div>
          {(() => {
            const est = estimateNeetRank(simScore)
            return (
              <div className="rounded-xl bg-slate-50 px-4 py-2.5 text-xs dark:bg-[#131d38]">
                <p className="font-bold text-teal-600 dark:text-teal-400">
                  {est.rankBand} ({est.percentile})
                </p>
                <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                  {est.seatOutlook}
                </p>
              </div>
            )
          })()}
        </div>
      </div>

      {!showTools && showNtaMock && (
        <div className="mb-8">
          <NtaMockRunner
            key={generatedSet?.key ?? 'default-nta'}
            customQuestions={generatedSet?.questions}
            durationMinutes={generatedSet?.durationMinutes}
            mockTitle={generatedSet?.title}
            onComplete={() => setCompletedBanner(true)}
          />
        </div>
      )}

      <section>
        <h2 className="text-lg font-semibold">Admin Custom Proctored Exams</h2>
        {loading ? (
          <div className="flex items-center justify-center py-10 text-sm text-slate-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
            Loading custom exams...
          </div>
        ) : exams.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-[#0d152a]">
            <Clock
              className="mx-auto h-6 w-6 text-violet-500"
              aria-hidden="true"
            />
            <p className="mt-2 text-sm font-semibold">
              No Admin custom exams published yet
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Take the built-in NTA OMR Mock Test above anytime — 100% free, no
              login needed.
            </p>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
            {exams.map((exam) => {
              const myAttempt = examAttempts.find((a) => a.exam_id === exam.id)
              return (
                <article
                  key={exam.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]"
                >
                  <div>
                    <h3 className="text-base font-semibold">{exam.title}</h3>
                    <p className="mt-1 text-xs font-medium text-teal-600 dark:text-teal-400">
                      {exam.duration_minutes} mins · {exam.total_marks} marks
                    </p>
                  </div>
                  <div className="mt-4">
                    {!myAttempt || myAttempt.status === 'in_progress' ? (
                      <Link
                        to={`/exam/${exam.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
                      >
                        <span>{myAttempt ? 'Resume Exam' : 'Start Exam'}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : myAttempt.status === 'released' ? (
                      <span className="rounded-xl bg-teal-500/15 px-3 py-1.5 text-xs font-semibold text-teal-700 dark:text-teal-300">
                        Verified Score: {myAttempt.verified_score} /{' '}
                        {exam.total_marks}
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                        Submitted · Pending Verification
                      </span>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
      {showTools && (
        <div className="mt-2">
          <ExamStrategyTools />
        </div>
      )}
    </AppShell>
  )
}
