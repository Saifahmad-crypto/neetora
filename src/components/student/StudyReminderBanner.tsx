import { useMemo, useState } from 'react'
import { Bell, Clock, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Exam } from '../../types/database'
import { showToast } from '../ui/Toast'

interface StudyReminderBannerProps {
  exams: Exam[]
  todayMinutes: number
  totalQsToday: number
}

const DISMISS_KEY = 'neetora_reminder_dismissed_day_v1'

export function StudyReminderBanner({
  exams,
  todayMinutes,
  totalQsToday,
}: StudyReminderBannerProps) {
  const todayKey = new Date().toISOString().slice(0, 10)
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DISMISS_KEY) === todayKey
    } catch {
      return false
    }
  })
  const [notifEnabled, setNotifEnabled] = useState<boolean>(
    () => typeof Notification !== 'undefined' && Notification.permission === 'granted',
  )

  const upcomingExam = useMemo(() => {
    const now = Date.now()
    const in24h = now + 24 * 3600 * 1000
    return exams
      .filter((e) => {
        if (!e.starts_at) return false
        const t = new Date(e.starts_at).getTime()
        return t > now && t <= in24h
      })
      .sort((a, b) => new Date(a.starts_at!).getTime() - new Date(b.starts_at!).getTime())[0]
  }, [exams])

  const needsDailyNudge = !upcomingExam && todayMinutes === 0 && totalQsToday === 0
  if (dismissed || (!upcomingExam && !needsDailyNudge)) return null

  const enableBrowserReminder = async () => {
    if (typeof Notification === 'undefined') {
      showToast('Browser notifications are not supported here', 'info')
      return
    }
    try {
      const perm = await Notification.requestPermission()
      setNotifEnabled(perm === 'granted')
      if (perm === 'granted') {
        showToast('Study reminders enabled!')
        new Notification('NEETORA Reminder', {
          body: upcomingExam
            ? `Upcoming test: ${upcomingExam.title}`
            : 'Start a quick 5-minute sprint to keep your streak alive!',
        })
      }
    } catch {
      // ignore
    }
  }

  const handleDismiss = () => {
    setDismissed(true)
    try {
      localStorage.setItem(DISMISS_KEY, todayKey)
    } catch {
      // ignore
    }
  }

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#F28C28]/35 bg-[#F28C28]/10 px-4 py-2.5 text-xs text-[#171B1A] dark:border-[#F0A34A]/35 dark:bg-[#F0A34A]/10 dark:text-[#F1F5F2]">
      <div className="flex min-w-0 items-center gap-2">
        {upcomingExam ? (
          <Clock className="h-4 w-4 shrink-0 text-[#F28C28]" />
        ) : (
          <Bell className="h-4 w-4 shrink-0 text-[#F28C28]" />
        )}
        <span className="truncate font-medium">
          {upcomingExam ? (
            <>
              Upcoming Exam: <strong>{upcomingExam.title}</strong> starts at{' '}
              {new Date(upcomingExam.starts_at!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </>
          ) : (
            <>Daily Goal Reminder: Solve a quick 5-minute sprint today to keep your heatmap green!</>
          )}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {upcomingExam ? (
          <Link
            to="/mock-tests"
            className="rounded-lg bg-[#F28C28] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#d97706]"
          >
            View Test
          </Link>
        ) : !notifEnabled ? (
          <button
            type="button"
            onClick={() => void enableBrowserReminder()}
            className="cursor-pointer rounded-lg border border-[#F28C28]/50 bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#b45309] hover:bg-white dark:hover:bg-[#222D27] dark:bg-[#19221E] dark:text-[#F0A34A]"
          >
            Enable Alerts
          </button>
        ) : null}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss reminder"
          className="cursor-pointer rounded p-1 opacity-70 hover:opacity-100"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
