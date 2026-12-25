import { useEffect, useState, type FormEvent } from 'react'
import { Bot, Check, Loader2, RotateCcw } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import {
  fetchAiTutorSettingsAdmin,
  saveAiTutorSettingsAdmin,
} from '../../services/adminService'
import type { NeetSubject } from '../../types/database'
import { SquashToggle } from '../ui/MotionPrimitives'
import { showToast } from '../ui/Toast'

interface AiControlConfig {
  enabled: boolean
  guestDailyLimit: number
  studentDailyLimit: number
  instructions: Record<NeetSubject | 'General', string>
}

const STORAGE_KEY = 'neetora_admin_ai_config_v1'

const DEFAULT_CONFIG: AiControlConfig = {
  enabled: true,
  guestDailyLimit: 5,
  studentDailyLimit: 30,
  instructions: {
    General: 'Stay strictly focused on NEET UG NCERT syllabus. Keep answers concise and structured.',
    Physics: 'Show formula, SI units, given values, and step-by-step numerical calculation.',
    Chemistry: 'Highlight exceptions, NCERT named reactions, and periodic trends clearly.',
    Biology: 'Cite exact NCERT class/chapter facts and emphasize frequently asked lines.',
  },
}

function loadLocalConfig(): AiControlConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_CONFIG
    const parsed = JSON.parse(raw) as Partial<AiControlConfig>
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      instructions: {
        ...DEFAULT_CONFIG.instructions,
        ...(parsed.instructions ?? {}),
      },
    }
  } catch {
    return DEFAULT_CONFIG
  }
}

export function AdminAiControlPanel() {
  const { user } = useAuth()
  const [config, setConfig] = useState<AiControlConfig>(loadLocalConfig)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    fetchAiTutorSettingsAdmin()
      .then((row) => {
        if (!active || !row) return
        const next: AiControlConfig = {
          enabled: row.enabled,
          guestDailyLimit: row.guest_daily_limit,
          studentDailyLimit: row.student_daily_limit,
          instructions: {
            ...DEFAULT_CONFIG.instructions,
            ...(row.instructions ?? {}),
          },
        }
        setConfig(next)
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        } catch {
          // ignore
        }
      })
      .catch((err) => {
        if (active) showToast(err instanceof Error ? err.message : 'Could not load AI settings', 'error')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!saved) return
    const t = window.setTimeout(() => setSaved(false), 2000)
    return () => window.clearTimeout(t)
  }, [saved])

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await saveAiTutorSettingsAdmin(user?.id ?? null, {
        enabled: config.enabled,
        guest_daily_limit: config.guestDailyLimit,
        student_daily_limit: config.studentDailyLimit,
        instructions: config.instructions,
      })
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
        window.dispatchEvent(new Event('neetora-ai-config-updated'))
      } catch {
        // ignore
      }
      setSaved(true)
      showToast('AI Tutor settings synced to Supabase')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save AI config', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <section className="rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
              <Bot className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
                AI Tutor Availability &amp; Limits
              </h2>
              <p className="text-xs text-[#434D48] dark:text-[#AAB7AE]">
                Configure availability, daily request caps &amp; subject-specific guidance.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
              {config.enabled ? 'Online' : 'Paused'}
            </span>
            <SquashToggle
              checked={config.enabled}
              onChange={(next) => setConfig((c) => ({ ...c, enabled: next }))}
              label="Toggle AI Tutor availability"
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
              Guest Daily Question Limit
            </label>
            <input
              type="number"
              min={0}
              max={50}
              value={config.guestDailyLimit}
              onChange={(e) =>
                setConfig((c) => ({
                  ...c,
                  guestDailyLimit: Math.max(0, Math.min(50, Number(e.target.value) || 0)),
                }))
              }
              className="mt-1.5 w-full rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-sm text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
              Signed-in Student Daily Limit
            </label>
            <input
              type="number"
              min={1}
              max={200}
              value={config.studentDailyLimit}
              onChange={(e) =>
                setConfig((c) => ({
                  ...c,
                  studentDailyLimit: Math.max(1, Math.min(200, Number(e.target.value) || 1)),
                }))
              }
              className="mt-1.5 w-full rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-sm text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]">
        <h3 className="text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
          Subject-Specific System Instructions
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {(['General', 'Physics', 'Chemistry', 'Biology'] as const).map((sub) => (
            <div key={sub}>
              <label className="block text-xs font-semibold text-[#087F70] dark:text-[#20A889]">
                {sub}
              </label>
              <textarea
                rows={3}
                value={config.instructions[sub]}
                onChange={(e) =>
                  setConfig((c) => ({
                    ...c,
                    instructions: { ...c.instructions, [sub]: e.target.value },
                  }))
                }
                className="mt-1 w-full rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-xs text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
              />
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setConfig(DEFAULT_CONFIG)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D5DFD9] px-3.5 py-2 text-xs font-semibold text-[#434D48] hover:text-[#171B1A] dark:hover:text-[#F1F5F2] dark:border-[#344139] dark:text-[#AAB7AE]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
          </button>
          <button
            type="submit"
            disabled={saving || loading}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06695C] disabled:opacity-60 dark:bg-[#20A889] dark:text-[#111815]"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : saved ? (
              <Check className="h-3.5 w-3.5" />
            ) : null}
            <span>{saving ? 'Saving…' : saved ? 'Synced' : 'Save AI Settings'}</span>
          </button>
        </div>
      </section>
    </form>
  )
}
