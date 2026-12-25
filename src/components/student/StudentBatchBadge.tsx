import { useEffect, useState } from 'react'
import { Layers } from 'lucide-react'
import { getSupabaseClient, isSupabaseConfigured } from '../../lib/supabase'

interface BatchInfo {
  id: string
  name: string
}

export function StudentBatchBadge({ userId }: { userId?: string }) {
  const [batches, setBatches] = useState<BatchInfo[]>([])

  useEffect(() => {
    if (!isSupabaseConfigured || !userId) return
    let active = true
    const load = async () => {
      try {
        const supabase = getSupabaseClient()
        const { data: memberships } = await supabase
          .from('study_batch_members')
          .select('batch_id')
          .eq('user_id', userId)
        const ids = ((memberships ?? []) as Array<{ batch_id: string }>).map((m) => m.batch_id)
        if (ids.length === 0) return
        const { data: rows } = await supabase
          .from('study_batches')
          .select('id, name')
          .in('id', ids)
        if (active && Array.isArray(rows)) setBatches(rows as BatchInfo[])
      } catch {
        // Silently ignore if batch tables aren't present
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [userId])

  if (batches.length === 0) return null

  return (
    <div className="mb-3 flex flex-wrap items-center gap-1.5">
      {batches.map((b) => (
        <span
          key={b.id}
          className="inline-flex items-center gap-1 rounded-full bg-[#D9F0E8] px-2.5 py-0.5 text-[11px] font-semibold text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]"
        >
          <Layers className="h-3 w-3" aria-hidden="true" />
          <span>{b.name}</span>
        </span>
      ))}
    </div>
  )
}
