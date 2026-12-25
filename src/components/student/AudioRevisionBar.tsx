import { useEffect, useRef, useState } from 'react'
import { Headphones, Pause, Play, SkipBack, SkipForward, Square } from 'lucide-react'

export interface AudioRevisionCard {
  id: string
  prompt: string
  answer: string
}

export function AudioRevisionBar({
  cards,
  currentIndex,
  onJumpToIndex,
}: {
  cards: AudioRevisionCard[]
  currentIndex: number
  onJumpToIndex: (idx: number) => void
}) {
  const [playing, setPlaying] = useState(false)
  const [stage, setStage] = useState<'idle' | 'question' | 'pause' | 'answer'>('idle')
  const [thinkSeconds, setThinkSeconds] = useState<3 | 5 | 8>(3)
  const [rate, setRate] = useState<0.9 | 1 | 1.2>(1)
  const [countdown, setCountdown] = useState(0)
  const indexRef = useRef(currentIndex)
  const playingRef = useRef(false)
  const timerRef = useRef<number | null>(null)
  const intervalRef = useRef<number | null>(null)

  indexRef.current = currentIndex

  const clearTimers = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current)
    if (intervalRef.current) window.clearInterval(intervalRef.current)
    timerRef.current = null
    intervalRef.current = null
  }

  const stopAll = () => {
    playingRef.current = false
    setPlaying(false)
    setStage('idle')
    setCountdown(0)
    clearTimers()
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
  }

  const speakText = (text: string, onDone: () => void) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      stopAll()
      return
    }
    window.speechSynthesis.cancel()
    const clean = text.replace(/___+/g, ' blank ').replace(/[*_`#]/g, '')
    const u = new SpeechSynthesisUtterance(clean)
    u.lang = 'en-IN'
    u.rate = rate
    u.onend = () => {
      if (playingRef.current) onDone()
    }
    u.onerror = () => {
      if (playingRef.current) stopAll()
    }
    window.speechSynthesis.speak(u)
  }

  const playCardAt = (idx: number) => {
    if (!playingRef.current || cards.length === 0) return
    const safeIdx = idx >= cards.length ? 0 : idx < 0 ? cards.length - 1 : idx
    const card = cards[safeIdx]
    indexRef.current = safeIdx
    onJumpToIndex(safeIdx)
    setStage('question')
    setCountdown(0)

    speakText(`Question ${safeIdx + 1}. ${card.prompt}`, () => {
      if (!playingRef.current) return
      setStage('pause')
      setCountdown(thinkSeconds)
      let left = thinkSeconds
      intervalRef.current = window.setInterval(() => {
        left -= 1
        setCountdown(Math.max(0, left))
      }, 1000)

      timerRef.current = window.setTimeout(() => {
        clearTimers()
        if (!playingRef.current) return
        setStage('answer')
        speakText(`Answer. ${card.answer}`, () => {
          if (!playingRef.current) return
          timerRef.current = window.setTimeout(() => {
            if (safeIdx + 1 < cards.length) {
              playCardAt(safeIdx + 1)
            } else {
              stopAll()
            }
          }, 900)
        })
      }, thinkSeconds * 1000)
    })
  }

  const handleTogglePlay = () => {
    if (playing) {
      stopAll()
      return
    }
    if (cards.length === 0) return
    playingRef.current = true
    setPlaying(true)
    playCardAt(currentIndex)
  }

  useEffect(() => {
    return () => {
      playingRef.current = false
      clearTimers()
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  if (cards.length === 0) return null

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#087F70]/30 bg-[#D9F0E8]/50 px-3.5 py-2.5 text-xs dark:border-emerald-800/70 dark:bg-emerald-950/30">
      <div className="flex items-center gap-2">
        <Headphones className="h-4 w-4 shrink-0 text-[#087F70] dark:text-emerald-300" aria-hidden="true" />
        <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          Hands-Free Audio
        </span>
        {playing && (
          <span className="rounded-full bg-[#087F70] px-2 py-0.5 text-[10px] font-bold text-white">
            {stage === 'question'
              ? 'Reading Q'
              : stage === 'pause'
                ? `Think ${countdown}s`
                : 'Reading A'}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <select
          aria-label="Think pause duration"
          value={thinkSeconds}
          onChange={(e) => setThinkSeconds(Number(e.target.value) as 3 | 5 | 8)}
          className="rounded-lg border border-[#E3E9E5] bg-white px-2 py-1 text-[11px] font-semibold text-[#171B1A] dark:border-slate-700 dark:bg-[#19221E] dark:text-[#F1F5F2]"
        >
          <option value={3}>3s pause</option>
          <option value={5}>5s pause</option>
          <option value={8}>8s pause</option>
        </select>
        <select
          aria-label="Speech speed"
          value={rate}
          onChange={(e) => setRate(Number(e.target.value) as 0.9 | 1 | 1.2)}
          className="rounded-lg border border-[#E3E9E5] bg-white px-2 py-1 text-[11px] font-semibold text-[#171B1A] dark:border-slate-700 dark:bg-[#19221E] dark:text-[#F1F5F2]"
        >
          <option value={0.9}>0.9×</option>
          <option value={1}>1.0×</option>
          <option value={1.2}>1.2×</option>
        </select>

        <button
          type="button"
          onClick={() => {
            const next = Math.max(0, currentIndex - 1)
            onJumpToIndex(next)
            if (playing) {
              clearTimers()
              playCardAt(next)
            }
          }}
          aria-label="Previous audio card"
          className="cursor-pointer rounded-lg border border-[#E3E9E5] bg-white p-1.5 text-[#171B1A] hover:border-[#087F70] dark:border-slate-700 dark:bg-[#19221E] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
        >
          <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleTogglePlay}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#087F70] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#06695C]"
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{playing ? 'Pause' : 'Play Deck'}</span>
        </button>

        {playing && (
          <button
            type="button"
            onClick={stopAll}
            aria-label="Stop audio revision"
            className="cursor-pointer rounded-lg border border-red-400/50 bg-red-500/10 p-1.5 text-red-700 dark:text-red-300"
          >
            <Square className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            const next = Math.min(cards.length - 1, currentIndex + 1)
            onJumpToIndex(next)
            if (playing) {
              clearTimers()
              playCardAt(next)
            }
          }}
          aria-label="Next audio card"
          className="cursor-pointer rounded-lg border border-[#E3E9E5] bg-white p-1.5 text-[#171B1A] hover:border-[#087F70] dark:border-slate-700 dark:bg-[#19221E] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
        >
          <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
