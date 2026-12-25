import { useEffect, useState } from 'react'
import { Bell, BellOff, Pause, Play, RotateCcw, Timer } from 'lucide-react'
import { awardXp } from '../../services/localStore'
import { playCompleteSound } from '../../services/soundFx'

const REMINDER_KEY = 'neetora-daily-reminder'
const REMINDER_TIME_KEY = 'neetora-daily-reminder-time'
const REMINDER_FIRED_KEY = 'neetora-daily-reminder-fired'

export function PomodoroWidget() {
  const [presetMinutes, setPresetMinutes] = useState<25 | 50>(25)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [sessionsDone, setSessionsDone] = useState(0)
  const [reminderOn, setReminderOn] = useState(() => {
    if (typeof window === 'undefined') return false
    try {
      return window.localStorage.getItem(REMINDER_KEY) === '1'
    } catch {
      return false
    }
  })
  const [reminderTime, setReminderTime] = useState(() => {
    if (typeof window === 'undefined') return '20:00'
    try {
      return window.localStorage.getItem(REMINDER_TIME_KEY) || '20:00'
    } catch {
      return '20:00'
    }
  })

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id)
          setRunning(false)
          setSessionsDone((c) => c + 1)
          const earnedXp = presetMinutes === 50 ? 20 : 10
          awardXp(earnedXp)
          playCompleteSound()
          if (
            typeof Notification !== 'undefined' &&
            Notification.permission === 'granted'
          ) {
            new Notification('NEETORA Focus Session Complete!', {
              body: `${presetMinutes} min focus block done (+${earnedXp} XP). Take a 5 min break!`,
            })
          }
          return presetMinutes * 60
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [running, presetMinutes])

  // Check scheduled daily reminder while tab is open
  useEffect(() => {
    if (!reminderOn || typeof window === 'undefined') return
    const checkReminder = () => {
      if (
        typeof Notification === 'undefined' ||
        Notification.permission !== 'granted'
      ) {
        return
      }
      const now = new Date()
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      const today = now.toISOString().slice(0, 10)
      try {
        const lastFired = window.localStorage.getItem(REMINDER_FIRED_KEY)
        if (hhmm === reminderTime && lastFired !== today) {
          window.localStorage.setItem(REMINDER_FIRED_KEY, today)
          new Notification('NEETORA Daily Study Reminder', {
            body: 'Time for your 5-Min Daily PYQ Sprint! Keep your streak alive.',
          })
        }
      } catch {
        // ignore
      }
    }
    checkReminder()
    const id = window.setInterval(checkReminder, 30_000)
    return () => window.clearInterval(id)
  }, [reminderOn, reminderTime])

  const switchPreset = (mins: 25 | 50) => {
    setRunning(false)
    setPresetMinutes(mins)
    setSecondsLeft(mins * 60)
  }

  const toggleReminder = async () => {
    if (typeof window === 'undefined') return
    if (!reminderOn && typeof Notification !== 'undefined') {
      const perm = await Notification.requestPermission().catch(() => 'denied')
      if (perm !== 'granted') return
      new Notification('NEETORA Daily Reminder Enabled', {
        body: `We will remind you at ${reminderTime} when NEETORA is open!`,
      })
    }
    const next = !reminderOn
    setReminderOn(next)
    try {
      window.localStorage.setItem(REMINDER_KEY, next ? '1' : '0')
    } catch {
      // ignore
    }
  }

  const handleTimeChange = (val: string) => {
    setReminderTime(val)
    try {
      window.localStorage.setItem(REMINDER_TIME_KEY, val)
    } catch {
      // ignore
    }
  }

  const mins = Math.floor(secondsLeft / 60)
  const secs = secondsLeft % 60

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
          running
            ? 'border-teal-500 bg-teal-500/15 text-teal-700 dark:text-teal-300'
            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-200'
        }`}
        title="Pomodoro Focus Timer & Daily Reminder"
      >
        <Timer className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
        <span className="tabular-nums">
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </span>
      </button>

      {expanded && (
        <div className="absolute top-10 right-0 z-40 w-64 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-[#19221E]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              Focus Timer
            </span>
            <div className="flex gap-1">
              {([25, 50] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => switchPreset(m)}
                  className={`cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    presetMinutes === m
                      ? 'bg-[#111111] text-white dark:bg-violet-600'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <p className="mt-3 text-center font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </p>
          <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
            {sessionsDone} session{sessionsDone === 1 ? '' : 's'} done (+
            {presetMinutes === 50 ? 20 : 10} XP for {presetMinutes}m)
          </p>

          <div className="mt-3 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-teal-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-500"
            >
              {running ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Start</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => switchPreset(presetMinutes)}
              aria-label="Reset timer"
              className="cursor-pointer rounded-full border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 dark:hover:bg-[#222D27] dark:border-slate-700 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <button
              type="button"
              onClick={toggleReminder}
              className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-[#222D27] dark:text-slate-200"
            >
              <span>Daily Study Reminder</span>
              {reminderOn ? (
                <Bell className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
              ) : (
                <BellOff className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              )}
            </button>
            {reminderOn && (
              <div className="flex items-center justify-between gap-2 px-1 text-[11px] text-slate-600 dark:text-slate-300">
                <span>Remind at:</span>
                <input
                  type="time"
                  aria-label="Daily reminder time"
                  value={reminderTime}
                  onChange={(e) => handleTimeChange(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold dark:border-slate-700 dark:bg-[#222D27]"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
