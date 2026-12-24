import { Bell, Calendar } from 'lucide-react'
import { useState } from 'react'

export function ExamCountdownCard() {
  const [reminded, setReminded] = useState(false)
  const target = new Date('2027-05-02T14:00:00+05:30').getTime()
  const daysLeft = Math.max(0, Math.ceil((target - Date.now()) / 86400000))

  const requestReminder = async () => {
    if ('Notification' in window) {
      const perm = await Notification.requestPermission()
      if (perm === 'granted') {
        new Notification('Neetoraa Daily Study Reminder', {
          body: 'Time for your daily 30-question NEET sprint!',
        })
        setReminded(true)
      }
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-teal-200 bg-gradient-to-r from-teal-50 via-white to-indigo-50 px-5 py-4 shadow-sm dark:border-teal-900/50 dark:from-teal-950/30 dark:via-[#0d152a] dark:to-indigo-950/20">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-600 text-white">
          <Calendar className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
            NEET UG Countdown
          </p>
          <p className="text-lg font-extrabold text-slate-900 dark:text-white">
            {daysLeft} Days Left
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={requestReminder}
        className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-white px-3 py-1.5 text-xs font-bold text-teal-700 hover:bg-teal-50 dark:border-teal-800 dark:bg-[#19221E] dark:text-teal-300"
      >
        <Bell className="h-3.5 w-3.5" />
        {reminded ? 'Reminder Active âœ“' : 'Enable Study Reminder'}
      </button>
    </div>
  )
}
