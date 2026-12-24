import { useMemo } from 'react'
import { AlertTriangle, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PHYHACK_CHAPTERS } from '../../data/phyhack/phyhackData'
import { JEE_PRACTICE_CHAPTERS } from '../../data/jee/jeePracticeData'

interface WeakChapter {
  title: string
  route: string
  accuracy: number
  wrong: number
  attempted: number
}

function readAnswers(key: string): Record<string, number> {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as Record<string, number>) : {}
  } catch {
    return {}
  }
}

export function WeakChaptersCard() {
  const weakList = useMemo<WeakChapter[]>(() => {
    const phyAns = readAnswers('neetora_phyhack_answers')
    const jeeAns = readAnswers('neetora_jee_answers')
    const list: WeakChapter[] = []

    for (const ch of PHYHACK_CHAPTERS) {
      let attempted = 0
      let wrong = 0
      for (const item of ch.items) {
        if (phyAns[item.id] !== undefined) {
          attempted++
          if (phyAns[item.id] !== item.answerIndex) wrong++
        }
      }
      if (attempted > 0 && wrong > 0) {
        list.push({
          title: `Phy Hack: ${ch.title}`,
          route: '/phy-hack',
          accuracy: Math.round(((attempted - wrong) / attempted) * 100),
          wrong,
          attempted,
        })
      }
    }

    for (const ch of JEE_PRACTICE_CHAPTERS) {
      let attempted = 0
      let wrong = 0
      for (const item of ch.items) {
        if (jeeAns[item.id] !== undefined) {
          attempted++
          if (jeeAns[item.id] !== item.answerIndex) wrong++
        }
      }
      if (attempted > 0 && wrong > 0) {
        list.push({
          title: `JEE Main: ${ch.title}`,
          route: '/jee-practice',
          accuracy: Math.round(((attempted - wrong) / attempted) * 100),
          wrong,
          attempted,
        })
      }
    }

    return list.sort((a, b) => a.accuracy - b.accuracy).slice(0, 3)
  }, [])

  if (weakList.length === 0) return null

  return (
    <div className="rounded-[22px] border border-rose-200 bg-rose-50/70 p-5 shadow-sm dark:border-rose-900/50 dark:bg-rose-950/20">
      <div className="mb-3 flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-300">
        <AlertTriangle className="h-4 w-4" /> Weak Chapters Detected (Fix Now)
      </div>
      <div className="grid gap-2.5 sm:grid-cols-3">
        {weakList.map((w) => (
          <Link
            key={w.title}
            to={w.route}
            className="flex items-center justify-between rounded-xl border border-rose-200/80 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 hover:border-rose-400 dark:border-rose-900/50 dark:bg-[#19221E] dark:text-slate-100"
          >
            <div>
              <p className="line-clamp-1 text-xs font-bold">{w.title}</p>
              <p className="text-[11px] text-rose-600 dark:text-rose-400">
                {w.accuracy}% accuracy Â· {w.wrong} wrong
              </p>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" />
          </Link>
        ))}
      </div>
    </div>
  )
}
