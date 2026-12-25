const DAILY_ACTIVITY_KEY = 'neetora_daily_activity_v1'
const MAX_DAYS = 400

function todayKey(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function getDailyActivityLog(): Record<string, number> {
  try {
    const raw = localStorage.getItem(DAILY_ACTIVITY_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object') return {}
    const out: Record<string, number> = {}
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'number' && v > 0) {
        out[k] = v
      }
    }
    return out
  } catch {
    return {}
  }
}

export function recordDailyActivity(amount = 1, dateKey?: string): void {
  if (amount <= 0) return
  try {
    const map = getDailyActivityLog()
    const key = dateKey && /^\d{4}-\d{2}-\d{2}$/.test(dateKey) ? dateKey : todayKey()
    map[key] = (map[key] ?? 0) + Math.round(amount)

    // Keep storage compact (latest MAX_DAYS entries)
    const keys = Object.keys(map).sort()
    if (keys.length > MAX_DAYS) {
      for (const oldKey of keys.slice(0, keys.length - MAX_DAYS)) {
        delete map[oldKey]
      }
    }
    localStorage.setItem(DAILY_ACTIVITY_KEY, JSON.stringify(map))
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('neetora-daily-activity-updated'))
    }
  } catch {
    // ignore storage quota errors
  }
}
