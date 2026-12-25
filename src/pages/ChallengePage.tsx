import { useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  Copy,
  RefreshCw,
  Share2,
  Swords,
  Trophy,
  XCircle,
} from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { DisabledHint, SkeletonList } from '../components/ui/UiStates'
import { useAuth } from '../context/AuthContext'
import {
  CHAPTER_META_INDEX,
  loadChapterQuestions,
} from '../data/pyqs/lazyCatalog'
import type { NcertMcq } from '../data/ncertQuestions'
import type { NeetSubject } from '../types/database'
import { recordDailyActivity } from '../services/dailyActivityLog'

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function seededPick(items: NcertMcq[], seed: number, count: number): NcertMcq[] {
  const rand = mulberry32(seed)
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy.slice(0, Math.min(count, copy.length))
}

function randomSeed(): number {
  return Math.floor(10000 + Math.random() * 89999)
}

export function ChallengePage() {
  const { profile } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  const paramSlug = searchParams.get('ch')
  const paramCount = Number(searchParams.get('n')) === 5 ? 5 : 10
  const paramSeed = Number(searchParams.get('seed')) || 0
  const friendScoreRaw = searchParams.get('score')
  const friendScore =
    friendScoreRaw !== null && friendScoreRaw !== '' ? Number(friendScoreRaw) : null
  const friendName = (searchParams.get('by') || 'Your Friend').slice(0, 24)

  const [subject, setSubject] = useState<NeetSubject>('Biology')
  const [selectedSlug, setSelectedSlug] = useState<string>(
    paramSlug || CHAPTER_META_INDEX[0]?.slug || '',
  )
  const [count, setCount] = useState<5 | 10>(paramCount)
  const [playerName, setPlayerName] = useState<string>(
    profile?.full_name?.split(' ')[0] || '',
  )

  const [phase, setPhase] = useState<'setup' | 'playing' | 'result'>('setup')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [questions, setQuestions] = useState<NcertMcq[]>([])
  const [seed, setSeed] = useState<number>(paramSeed || randomSeed())
  const [currentIdx, setCurrentIdx] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [copied, setCopied] = useState(false)

  const chapterList = useMemo(
    () => CHAPTER_META_INDEX.filter((c) => c.subject === subject),
    [subject],
  )

  const activeMeta = useMemo(
    () => CHAPTER_META_INDEX.find((c) => c.slug === (paramSlug || selectedSlug)),
    [paramSlug, selectedSlug],
  )

  const isIncomingChallenge = Boolean(paramSlug && paramSeed > 0 && friendScore !== null)

  const startBattle = async (opts?: {
    slug?: string
    qCount?: 5 | 10
    battleSeed?: number
  }) => {
    const slug = opts?.slug ?? selectedSlug
    const qCount = opts?.qCount ?? count
    const battleSeed = opts?.battleSeed ?? randomSeed()
    const meta = CHAPTER_META_INDEX.find((c) => c.slug === slug)
    if (!meta) return

    setLoading(true)
    setError(null)
    try {
      const raw = await loadChapterQuestions(meta.subject, meta.chapter)
      const ready = raw.filter(
        (q) => q.correctIndex !== null && (!q.needsImage || Boolean(q.imageUrl)),
      )
      if (ready.length < 3) {
        setError('Not enough graded PYQs in this chapter. Pick another chapter.')
        return
      }
      const picked = seededPick(ready, battleSeed, qCount)
      setSeed(battleSeed)
      setQuestions(picked)
      setCurrentIdx(0)
      setAnswers({})
      setCopied(false)
      setPhase('playing')
    } catch {
      setError('Could not load chapter questions. Check your connection and retry.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isIncomingChallenge && paramSlug && phase === 'setup') {
      setSelectedSlug(paramSlug)
      const meta = CHAPTER_META_INDEX.find((c) => c.slug === paramSlug)
      if (meta) setSubject(meta.subject)
    }
  }, [isIncomingChallenge, paramSlug, phase])

  const myScore = useMemo(() => {
    let score = 0
    questions.forEach((q, idx) => {
      const picked = answers[idx]
      if (picked === undefined) return
      score += picked === q.correctIndex ? 4 : -1
    })
    return score
  }, [questions, answers])

  const correctCount = useMemo(
    () =>
      questions.reduce(
        (acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0),
        0,
      ),
    [questions, answers],
  )

  const handleFinish = () => {
    setPhase('result')
    recordDailyActivity(Object.keys(answers).length)
  }

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined' || !activeMeta) return ''
    const url = new URL('/challenge', window.location.origin)
    url.searchParams.set('ch', activeMeta.slug)
    url.searchParams.set('n', String(questions.length || count))
    url.searchParams.set('seed', String(seed))
    url.searchParams.set('score', String(myScore))
    if (playerName.trim()) url.searchParams.set('by', playerName.trim().slice(0, 20))
    return url.toString()
  }, [activeMeta, questions.length, count, seed, myScore, playerName])

  const handleCopyLink = async () => {
    if (!shareUrl) return
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      // Fallback ignored
    }
  }

  const handleShareNative = async () => {
    if (!shareUrl) return
    const text = `I scored ${myScore}/${questions.length * 4} in ${activeMeta?.chapter ?? 'NEET PYQ'} Battle on NEETORA! Can you beat my score?`
    if (navigator.share) {
      try {
        await navigator.share({ title: 'NEETORA Friend Battle', text, url: shareUrl })
        return
      } catch {
        // cancelled or unsupported
      }
    }
    await handleCopyLink()
  }

  const q = questions[currentIdx]
  const picked = answers[currentIdx]

  return (
    <AppShell
      title="Friend Quiz Battle"
      subtitle="Challenge friends with the exact same seeded NEET PYQ set — zero login needed"
    >
      <div className="mx-auto max-w-3xl space-y-5">
        {phase === 'setup' && (
          <div className="rounded-2xl border border-[#E3E9E5] bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#19221E]">
            {isIncomingChallenge && activeMeta ? (
              <div className="mb-5 rounded-xl border border-[#F28C28]/40 bg-[#F28C28]/10 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
                  <Swords className="h-4 w-4 text-[#F28C28]" aria-hidden="true" />
                  <span>{friendName} challenged you!</span>
                </div>
                <p className="mt-1 text-xs text-[#626B67] dark:text-[#AAB7AE]">
                  Chapter: <strong className="text-[#171B1A] dark:text-white">{activeMeta.chapter}</strong> · {paramCount} Qs · Target to beat:{' '}
                  <strong className="text-[#087F70] dark:text-emerald-300">
                    {friendScore}/{paramCount * 4}
                  </strong>
                </p>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    void startBattle({
                      slug: activeMeta.slug,
                      qCount: paramCount,
                      battleSeed: paramSeed,
                    })
                  }
                  className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06695C] disabled:opacity-50"
                >
                  <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{loading ? 'Loading exact same questions...' : 'Accept Challenge'}</span>
                </button>
              </div>
            ) : null}

            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D9F0E8] text-[#087F70] dark:bg-emerald-950/60 dark:text-emerald-300">
                <Swords className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#171B1A] dark:text-[#F1F5F2]">
                  Create a Battle Link
                </h2>
                <p className="text-xs text-[#626B67] dark:text-[#AAB7AE]">
                  Play 5 or 10 PYQs, then send the link to your friend on WhatsApp.
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                  Subject
                </label>
                <div className="mt-1.5 flex gap-1.5">
                  {(['Biology', 'Chemistry', 'Physics'] as NeetSubject[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setSubject(s)
                        const first = CHAPTER_META_INDEX.find((c) => c.subject === s)
                        if (first) setSelectedSlug(first.slug)
                      }}
                      className={`flex-1 cursor-pointer rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                        subject === s
                          ? 'border-[#087F70] bg-[#087F70] text-white'
                          : 'border-[#E3E9E5] bg-[#F8FAF8] text-[#171B1A] dark:border-slate-700 dark:bg-[#111815] dark:text-[#F1F5F2]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                  Questions
                </label>
                <div className="mt-1.5 flex gap-1.5">
                  {([5, 10] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setCount(n)}
                      className={`flex-1 cursor-pointer rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                        count === n
                          ? 'border-[#087F70] bg-[#087F70] text-white'
                          : 'border-[#E3E9E5] bg-[#F8FAF8] text-[#171B1A] dark:border-slate-700 dark:bg-[#111815] dark:text-[#F1F5F2]'
                      }`}
                    >
                      {n} PYQs ({n * 4} marks)
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                  Chapter
                </label>
                <select
                  value={selectedSlug}
                  onChange={(e) => setSelectedSlug(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3 py-2.5 text-sm text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-slate-700 dark:bg-[#111815] dark:text-[#F1F5F2]"
                >
                  {chapterList.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.chapter} (Class {c.classLevel} · {c.count} Qs)
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                  Your First Name (shown to friend)
                </label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  maxLength={20}
                  placeholder="e.g. Saif"
                  className="mt-1.5 w-full rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3 py-2.5 text-sm text-[#171B1A] placeholder:text-[#626B67] focus:border-[#087F70] focus:outline-none dark:border-slate-700 dark:bg-[#111815] dark:text-[#F1F5F2] dark:placeholder:text-[#849188]"
                />
              </div>
            </div>

            {error && (
              <p className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            <button
              type="button"
              disabled={loading || !selectedSlug}
              onClick={() => void startBattle()}
              className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#087F70] px-4 py-3 text-sm font-semibold text-white hover:bg-[#06695C] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Swords className="h-4 w-4" aria-hidden="true" />
              <span>{loading ? 'Preparing battle...' : `Start ${count}-Q Battle`}</span>
            </button>
            {!selectedSlug && <DisabledHint message="Choose a chapter to start." />}

            {loading && (
              <div className="mt-4">
                <SkeletonList rows={1} />
              </div>
            )}
          </div>
        )}

        {phase === 'playing' && q && (
          <div className="rounded-2xl border border-[#E3E9E5] bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#19221E]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#087F70] dark:text-emerald-300">
                Q {currentIdx + 1} / {questions.length} · Seed #{seed}
              </span>
              <span className="rounded-full bg-[#D9F0E8] px-3 py-1 font-bold text-[#065F54] dark:bg-emerald-950/60 dark:text-emerald-200">
                Score: {myScore}
              </span>
            </div>

            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#E3E9E5] dark:bg-[#222D27]">
              <div
                className="h-full rounded-full bg-[#087F70] transition-all"
                style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
              />
            </div>

            <p className="mt-5 text-sm leading-relaxed font-medium text-[#171B1A] sm:text-base dark:text-[#F1F5F2]">
              {q.question}
            </p>

            <div className="mt-4 space-y-2.5">
              {q.options.map((opt, idx) => {
                const isPicked = picked === idx
                const isCorrect = idx === q.correctIndex
                const reveal = picked !== undefined
                let style =
                  'border-[#E3E9E5] bg-[#F8FAF8] text-[#171B1A] hover:border-[#087F70] dark:border-slate-700 dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]'
                if (reveal && isCorrect) {
                  style =
                    'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                } else if (reveal && isPicked && !isCorrect) {
                  style =
                    'border-red-500 bg-red-50 text-red-900 dark:bg-red-950/50 dark:text-red-200'
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={reveal}
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [currentIdx]: idx }))
                    }
                    className={`flex w-full cursor-pointer items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors disabled:cursor-default ${style}`}
                  >
                    <span className="font-bold">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="flex-1">{opt}</span>
                    {reveal && isCorrect && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    )}
                    {reveal && isPicked && !isCorrect && (
                      <XCircle className="h-4 w-4 shrink-0 text-red-600" />
                    )}
                  </button>
                )
              })}
            </div>

            {picked !== undefined && (
              <div className="mt-4 rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-3 text-xs text-[#626B67] dark:border-slate-700 dark:bg-[#111815] dark:text-[#AAB7AE]">
                <strong className="text-[#171B1A] dark:text-[#F1F5F2]">NCERT:</strong>{' '}
                {q.explanation || q.ncertRef}
              </div>
            )}

            <div className="mt-5 flex justify-end">
              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  disabled={picked === undefined}
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="cursor-pointer rounded-xl bg-[#087F70] px-5 py-2 text-xs font-semibold text-white hover:bg-[#06695C] disabled:opacity-40"
                >
                  Next Question →
                </button>
              ) : (
                <button
                  type="button"
                  disabled={picked === undefined}
                  onClick={handleFinish}
                  className="cursor-pointer rounded-xl bg-[#087F70] px-5 py-2 text-xs font-semibold text-white hover:bg-[#06695C] disabled:opacity-40"
                >
                  Finish Battle
                </button>
              )}
            </div>
          </div>
        )}

        {phase === 'result' && (
          <div className="rounded-2xl border border-[#E3E9E5] bg-white p-6 text-center dark:border-slate-800 dark:bg-[#19221E]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D9F0E8] text-[#087F70] dark:bg-emerald-950/60 dark:text-emerald-300">
              <Trophy className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-3 text-xl font-bold text-[#171B1A] dark:text-[#F1F5F2]">
              {isIncomingChallenge && friendScore !== null
                ? myScore > friendScore
                  ? `You beat ${friendName}!`
                  : myScore === friendScore
                    ? `It's a tie with ${friendName}!`
                    : `${friendName} wins by ${friendScore - myScore} marks`
                : 'Battle Complete!'}
            </h2>
            <p className="mt-1 text-sm text-[#626B67] dark:text-[#AAB7AE]">
              Your score:{' '}
              <strong className="text-[#087F70] dark:text-emerald-300">
                {myScore} / {questions.length * 4}
              </strong>{' '}
              ({correctCount}/{questions.length} correct)
              {isIncomingChallenge && friendScore !== null && (
                <span>
                  {' '}
                  · {friendName}: <strong>{friendScore}</strong>
                </span>
              )}
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleShareNative()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#087F70] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#06695C]"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Share Battle Link</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-4 py-2.5 text-xs font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-slate-700 dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copied ? 'Copied!' : 'Copy Link'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSearchParams({})
                  setPhase('setup')
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E3E9E5] px-4 py-2.5 text-xs font-semibold text-[#626B67] hover:text-[#171B1A] dark:border-slate-700 dark:text-[#AAB7AE] dark:hover:bg-[#222D27] dark:hover:text-[#F1F5F2]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New Rematch</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  )
}
