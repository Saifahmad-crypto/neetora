import { useEffect, useState } from 'react'
import { CalendarDays, CheckCircle2 } from 'lucide-react'
import { getSupabaseClient, isSupabaseConfigured } from '../../lib/supabase'
import type { NeetSubject } from '../../types/database'

interface AssignedTarget {
  id: string
  title: string
  cadence: 'daily' | 'weekly' | 'monthly'
  subject: NeetSubject | 'All'
  deadline: string
  done: boolean
  student_id: string | null
}

export function AssignedTargetsCard({ userId }: { userId?: string }) {
  const [targets, setTargets] = useState<AssignedTarget[]>([])

  useEffect(() => {
    if (!isSupabaseConfigured || !userId) return
    let active = true
    const supabase = getSupabaseClient()
    supabase
      .from('academic_targets')
      .select('id, title, cadence, subject, deadline, done, student_id')
      .or(`student_id.is.null,student_id.eq.${userId}`)
      .order('deadline', { ascending: true })
      .limit(20)
      .then(({ data }) => {
        if (active && Array.isArray(data)) {
          setTargets(data as AssignedTarget[])
        }
      })
    return () => {
      active = false
    }
  }, [userId])

  if (targets.length === 0) return null

  return (
    <section className="mb-6 rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]">
      <h2 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
        <CalendarDays className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
        <span>Assigned Academic Targets ({targets.length})</span>
      </h2>
      <ul className="mt-3 divide-y divide-[#E3E9E5] dark:divide-[#2A3630]">
        {targets.map((t) => (
          <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
            <div className="flex min-w-0 items-center gap-2">
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  t.done ? 'text-[#087F70] dark:text-[#20A889]' : 'text-slate-300 dark:text-slate-600'
                }`}
              />
              <div className="min-w-0">
                <p
                  className={`truncate font-semibold text-[#171B1A] dark:text-[#F1F5F2] ${
                    t.done ? 'line-through opacity-60' : ''
                  }`}
                >
                  {t.title}
                </p>
                <p className="text-[11px] capitalize text-[#626B67] dark:text-[#849188]">
                  {t.cadence} · {t.subject}
                  {t.student_id ? ' · Personal' : ' · Batch / Global'}
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-md bg-[#D9F0E8] px-2 py-0.5 text-[10px] font-semibold text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
              Due {t.deadline}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
