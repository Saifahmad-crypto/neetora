import { useEffect, useState } from 'react'
import {
  AlertCircle,
  ArrowUpRight,
  Clock,
  Play,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { NtaMockRunner } from '../components/dashboard/NtaMockRunner'
import { AppShell } from '../components/layout/AppShell'
import { QuickRandomMockCard } from '../components/dashboard/QuickRandomMockCard'
import { CustomTestBuilderCard } from '../components/dashboard/CustomTestBuilderCard'
import { DigitalOmrCard } from '../components/dashboard/DigitalOmrCard'
import { SpeedDrillCard } from '../components/dashboard/SpeedDrillCard'
import { ExamChecklistCard } from '../components/dashboard/ExamChecklistCard'
import { DisabledHint, EmptyStateCard, SkeletonList } from '../components/ui/UiStates'
import { QuickReportButton } from '../components/student/QuickReportButton'
import { useAuth } from '../context/AuthContext'
import { SectionPaceCoachCard } from '../components/exam/SectionPaceCoachCard'
import { ExamStrategyTools } from '../components/exam/ExamStrategyTools'
import type { NcertMcq } from '../data/ncertQuestions'
import {
  CHAPTER_META_INDEX,
  generateCustomChapterTest,
  generatePyqMockSet,
} from '../data/pyqs/lazyCatalog'
import { fetchMyAttempts, fetchPublishedExams } from '../services/examService'
import type { Exam, ExamAttempt, NeetSubject } from '../types/database'

export function MockTestsPage() {
  const { user } = useAuth()
  const [exams, setExams] = useState<Exam[]>([])
  const [examAttempts, setExamAttempts] = useState<ExamAttempt[]>([])
  const [showNtaMock, setShowNtaMock] = useState(false)
  const [completedBanner, setCompletedBanner] = useState(false)
  const [loading, setLoading] = useState(() => Boolean(user))
  const [activeSection, setActiveSection] = useState<'mocks' | 'drills' | 'strategy'>('mocks')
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
      setLoading(false)
      return
    }
    setLoading(true)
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
          <QuickReportButton referenceId="mock-tests" label="Report Issue" />
          <button
            type="button"
            onClick={() => {
              setActiveSection('mocks')
              setShowNtaMock((s) => !s)
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#06695C]"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showNtaMock ? 'Hide NTA Mock' : 'Start NTA Mock'}</span>
          </button>
        </div>
      }
    >
      {/* Editorial Section Tabs */}
      <div className="mb-5 border-b border-[#E3E9E5] dark:border-slate-800">
        <div role="tablist" aria-label="Mock test sections" className="flex gap-6 overflow-x-auto">
          {(
            [
              { id: 'mocks', label: 'NTA & PYQ Mocks' },
              { id: 'drills', label: 'Quick Drills & Custom' },
              { id: 'strategy', label: 'OMR & Strategy' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeSection === tab.id}
              onClick={() => setActiveSection(tab.id)}
              className={`cursor-pointer border-b-2 pb-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeSection === tab.id
                  ? 'border-[#087F70] text-[#087F70] dark:border-emerald-400 dark:text-emerald-400'
                  : 'border-transparent text-[#626B67] hover:text-[#171B1A] dark:hover:text-[#F1F5F2] dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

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
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#087F70]/30 bg-[#D9F0E8]/60 p-4 text-sm text-[#171B1A] dark:bg-emerald-950/40 dark:text-slate-100">
          <span>
            Mock test saved! Check your weak chapters and time-per-question in
            Analytics.
          </span>
          <Link
            to="/analytics"
            className="rounded-lg bg-[#087F70] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#06695C]"
          >
            Open Analytics
          </Link>
        </div>
      )}

      {activeSection === 'mocks' && (
        <>
          <SectionPaceCoachCard />

          {/* Instant PYQ Mock Test Generator */}
          <div className="mb-6 rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#087F70] dark:text-emerald-400">
                  <Sparkles className="h-3.5 w-3.5 text-[#F28C28]" aria-hidden="true" />
                  <span>Instant PYQ Mock Generator</span>
                </div>
                <h2 className="mt-1 text-base font-semibold text-[#171B1A] dark:text-white">
                  Generate Full 720-Mark NEET Mock or 45-Q Subject Test
                </h2>
                <p className="mt-0.5 text-xs text-[#626B67] dark:text-slate-300">
                  Randomly sampled from Physics, Chemistry &amp; Biology NCERT PYQs with real NTA timer &amp; +4/-1 marking.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={generatingMock}
                  onClick={() => handleGenerateMock('full')}
                  className="cursor-pointer rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#06695C] disabled:opacity-50"
                >
                  {generatingMock ? 'Building...' : 'Full NEET 180 Qs (720 Marks)'}
                </button>
                {(['Biology', 'Physics', 'Chemistry'] as const).map((subj) => (
                  <button
                    key={subj}
                    type="button"
                    disabled={generatingMock}
                    onClick={() => handleGenerateMock(subj)}
                    className="cursor-pointer rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3.5 py-2 text-xs font-semibold text-[#171B1A] transition-colors hover:border-[#087F70] hover:bg-[#D9F0E8]/50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-200"
                  >
                    {subj} 45 Qs
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setBuilderOpen((b) => !b)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#087F70]/40 bg-[#D9F0E8]/60 px-3.5 py-2 text-xs font-semibold text-[#087F70] transition-colors hover:bg-[#D9F0E8] dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Custom Test Builder</span>
                </button>
              </div>
            </div>

            {builderOpen && (
              <div className="mt-4 space-y-3 border-t border-[#E3E9E5] pt-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {(['Biology', 'Physics', 'Chemistry'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setBuilderSubject(s)}
                        className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold ${
                          builderSubject === s
                            ? 'bg-[#087F70] text-white'
                            : 'bg-[#F8FAF8] text-[#626B67] hover:text-[#171B1A] dark:hover:text-[#F1F5F2] dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-[#626B67] dark:text-slate-400">Questions:</span>
                    {([20, 45, 90] as const).map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setCustomCount(cnt)}
                        className={`cursor-pointer rounded-lg px-2.5 py-1 font-semibold ${
                          customCount === cnt
                            ? 'bg-[#087F70] text-white'
                            : 'bg-[#F8FAF8] text-[#626B67] hover:text-[#171B1A] dark:hover:text-[#F1F5F2] dark:bg-slate-800 dark:text-slate-300'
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
                            ? 'border-[#087F70] bg-[#D9F0E8]/70 font-semibold text-[#087F70] dark:text-emerald-200'
                            : 'border-[#E3E9E5] bg-[#F8FAF8] text-[#171B1A] hover:border-[#087F70]/50 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-300'
                        }`}
                      >
                        {checked ? '✓ ' : ''}
                        {m.chapter} ({m.count})
                      </button>
                    )
                  })}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[#626B67] dark:text-slate-400">
                      {selectedChapters.length} chapter{selectedChapters.length === 1 ? '' : 's'} selected
                    </span>
                    <button
                      type="button"
                      disabled={selectedChapters.length === 0 || generatingMock}
                      onClick={handleLaunchCustomTest}
                      className="cursor-pointer rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06695C] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {generatingMock ? 'Building...' : `Launch ${customCount}-Q Custom Test`}
                    </button>
                  </div>
                  {selectedChapters.length === 0 && !generatingMock && (
                    <DisabledHint message="Select at least 1 chapter above to launch your custom test." />
                  )}
                </div>
              </div>
            )}
          </div>

          {showNtaMock && (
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
            <h2 className="text-base font-semibold text-[#171B1A] dark:text-white">
              Admin Custom Proctored Exams
            </h2>
            {loading ? (
              <div className="mt-3">
                <SkeletonList rows={2} columns={2} />
              </div>
            ) : exams.length === 0 ? (
              <div className="mt-3">
                <EmptyStateCard
                  icon={Clock}
                  title="No Admin custom exams published yet"
                  description="Take the built-in NTA OMR Mock Test above anytime — 100% free, no login needed."
                  actionLabel="Start NTA Mock Above"
                  onAction={() => {
                    setShowNtaMock(true)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                />
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                {exams.map((exam) => {
                  const myAttempt = examAttempts.find((a) => a.exam_id === exam.id)
                  const now = Date.now()
                  const startsMs = exam.starts_at ? new Date(exam.starts_at).getTime() : null
                  const endsMs = exam.ends_at ? new Date(exam.ends_at).getTime() : null
                  const isUpcoming = Boolean(startsMs && startsMs > now)
                  const isEnded = Boolean(endsMs && endsMs < now)
                  const waitMins = isUpcoming && startsMs ? Math.ceil((startsMs - now) / 60000) : 0
                  const waitLabel =
                    waitMins >= 1440
                      ? `${Math.floor(waitMins / 1440)}d ${Math.floor((waitMins % 1440) / 60)}h`
                      : waitMins >= 60
                        ? `${Math.floor(waitMins / 60)}h ${waitMins % 60}m`
                        : `${waitMins}m`
                  return (
                    <article
                      key={exam.id}
                      className="flex flex-col justify-between rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-semibold text-[#171B1A] dark:text-white">
                            {exam.title}
                          </h3>
                          {exam.is_surprise && (
                            <span className="rounded-full bg-[#F28C28]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#b45309] dark:text-[#F0A34A]">
                              Surprise Test
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs font-medium text-[#087F70] dark:text-emerald-400">
                          {exam.duration_minutes} mins · {exam.total_marks} marks
                        </p>
                        {isUpcoming && startsMs && (
                          <p className="mt-1 text-[11px] font-semibold text-[#b45309] dark:text-[#F0A34A]">
                            Starts in {waitLabel} ({new Date(startsMs).toLocaleString()})
                          </p>
                        )}
                        {isEnded && (
                          <p className="mt-1 text-[11px] font-semibold text-[#626B67] dark:text-[#849188]">
                            Test window ended
                          </p>
                        )}
                      </div>
                      <div className="mt-4">
                        {isUpcoming ? (
                          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F28C28]/15 px-4 py-2 text-xs font-semibold text-[#b45309] dark:text-[#F0A34A]">
                            Locked until start
                          </span>
                        ) : isEnded && (!myAttempt || myAttempt.status === 'in_progress') ? (
                          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F1F5F2] px-4 py-2 text-xs font-semibold text-[#626B67] dark:bg-[#222D27] dark:text-[#AAB7AE]">
                            Window Closed
                          </span>
                        ) : !myAttempt || myAttempt.status === 'in_progress' ? (
                          <Link
                            to={`/exam/${exam.id}`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06695C]"
                          >
                            <span>{myAttempt ? 'Resume Exam' : 'Start Exam'}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        ) : myAttempt.status === 'released' ? (
                          <span className="rounded-lg bg-[#D9F0E8] px-3 py-1.5 text-xs font-semibold text-[#087F70] dark:bg-emerald-950/60 dark:text-emerald-300">
                            Verified Score: {myAttempt.verified_score} /{' '}
                            {exam.total_marks}
                          </span>
                        ) : (
                          <span className="rounded-lg bg-[#F28C28]/15 px-3 py-1.5 text-xs font-semibold text-[#171B1A] dark:text-amber-300">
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
        </>
      )}

      {activeSection === 'drills' && (
        <div className="space-y-4">
          <QuickRandomMockCard />
          <CustomTestBuilderCard />
          <SpeedDrillCard />
        </div>
      )}

      {activeSection === 'strategy' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
            <h2 className="text-sm font-semibold text-[#171B1A] dark:text-white">
              Last 10 Years High-Weightage Chapters
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#626B67] dark:text-slate-300">
              <strong className="text-[#087F70]">Biology:</strong> Genetics &amp; Biotech (~18 Qs), Human Physiology (~16 Qs) ·{' '}
              <strong className="text-[#087F70]">Physics:</strong> Current Electricity &amp; Optics ·{' '}
              <strong className="text-[#087F70]">Chemistry:</strong> GOC &amp; Coordination Compounds.
            </p>
          </div>
          <DigitalOmrCard />
          <ExamChecklistCard />
          <ExamStrategyTools />
        </div>
      )}
    </AppShell>
  )
}
