import { useState } from 'react'
import { ArrowUpRight, Calendar, Send, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const BARS = [
  { label: 'Jul', val: 68 },
  { label: 'Aug', val: 52 },
  { label: 'Sep', val: 64, highlight: '+12%' },
  { label: 'Oct', val: 78 },
  { label: 'Nov', val: 45 },
  { label: 'Dec', val: 86 },
  { label: 'Jan', val: 38 },
  { label: 'Feb', val: 74 },
  { label: 'Mar', val: 62 },
  { label: 'Apr', val: 84 },
]

export function BentoOverviewGrid() {
  const navigate = useNavigate()
  const [range, setRange] = useState<'Weekly' | 'Monthly' | 'Yearly'>('Yearly')
  const [ask, setAsk] = useState('')

  return (
    <div className="mb-6 space-y-4 rounded-3xl bg-[#0c0c0e] p-4 text-zinc-100 sm:p-6">
      {/* Top Row: Bar Chart (2/3) + Calendar KPI (1/3) */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#141416] p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-zinc-400">Questions Solved</p>
              <div className="mt-1 flex items-center gap-2.5">
                <span className="text-3xl font-bold tracking-tight tabular-nums">
                  2,816
                </span>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                  ▲ 8.3%
                </span>
                <span className="text-xs text-zinc-500">vs last period</span>
              </div>
            </div>
            <div className="flex rounded-full bg-zinc-900 p-1 text-xs">
              {(['Weekly', 'Monthly', 'Yearly'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`rounded-full px-3 py-1 font-semibold transition ${
                    range === r
                      ? 'bg-white text-zinc-900'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex h-44 items-end justify-between gap-2">
            {BARS.map((b) => (
              <div key={b.label} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className={`relative w-full max-w-[38px] rounded-xl transition-all ${
                    b.highlight
                      ? 'bg-sky-400 text-zinc-950'
                      : 'border border-white/10 bg-zinc-800/80'
                  }`}
                  style={{ height: `${b.val}%` }}
                >
                  {b.highlight && (
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 rounded-full bg-sky-400/20 px-2 py-0.5 text-[10px] font-bold text-sky-300">
                      {b.highlight}
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-zinc-500">{b.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Calendar + Big KPI */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#141416] p-5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-zinc-300">
              <Calendar className="h-3.5 w-3.5 text-zinc-400" />
              <span>December, 2026</span>
            </span>
          </div>
          <div className="my-3 grid grid-cols-7 gap-1 text-center text-[11px] text-zinc-400">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
              <span key={i} className="font-semibold text-zinc-500">
                {d}
              </span>
            ))}
            {Array.from({ length: 28 }, (_, i) => (
              <span
                key={i}
                className={`rounded-lg py-1 ${
                  i + 1 === 24
                    ? 'bg-sky-400 font-bold text-zinc-950'
                    : 'bg-zinc-900/70 text-zinc-300'
                }`}
              >
                {i + 1}
              </span>
            ))}
          </div>
          <div className="flex items-baseline justify-between border-t border-white/10 pt-3">
            <span className="text-2xl font-bold tabular-nums">1,434 Qs</span>
            <span className="text-xs font-semibold text-emerald-400">▲ 12.4%</span>
          </div>
        </div>
      </div>

      {/* Bottom Row: 3 Cards */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* 1. AI Assistant */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#141416] p-5">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold">
              <Sparkles className="h-4 w-4 text-sky-400" />
              <span>How can I help you?</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Your Biology accuracy is 91%. Focus on Electrostatics &amp; Equilibrium today to boost your mock score by +25.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!ask.trim()) return
              navigate(`/ai-tutor?q=${encodeURIComponent(ask.trim())}`)
            }}
            className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-zinc-900 px-3 py-2"
          >
            <input
              type="text"
              value={ask}
              onChange={(e) => setAsk(e.target.value)}
              placeholder="Ask me anything..."
              className="flex-1 bg-transparent text-xs text-white outline-none placeholder:text-zinc-500"
            />
            <button type="submit" className="text-zinc-400 hover:text-white">
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        {/* 2. Subject Split */}
        <div className="rounded-2xl border border-white/10 bg-[#141416] p-5">
          <h3 className="text-sm font-bold">Subject Split</h3>
          <div className="mt-4 flex items-center gap-5">
            <div className="flex h-24 w-24 items-center justify-center rounded-full border-8 border-emerald-500 text-center">
              <div>
                <p className="text-sm font-bold">2,816</p>
                <p className="text-[10px] text-zinc-400">Total Qs</p>
              </div>
            </div>
            <ul className="space-y-1.5 text-xs text-zinc-300">
              <li><span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-400" />Biology · 52%</li>
              <li><span className="mr-2 inline-block h-2 w-2 rounded-full bg-amber-400" />Chemistry · 28%</li>
              <li><span className="mr-2 inline-block h-2 w-2 rounded-full bg-sky-400" />Physics · 20%</li>
            </ul>
          </div>
        </div>

        {/* 3. Recent Mock Tests */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#141416] p-5">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Mock Score Meter</h3>
              <span className="font-mono text-sm font-bold text-emerald-400">76%</span>
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between rounded-lg bg-zinc-900 px-3 py-2">
                <span>Grand Mock 08</span>
                <span className="font-mono font-bold text-emerald-400">615/720</span>
              </div>
              <div className="flex justify-between rounded-lg bg-zinc-900 px-3 py-2">
                <span>BioHack Sprint</span>
                <span className="font-mono font-bold text-sky-400">92%</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/mock-tests')}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-zinc-400 hover:text-white"
          >
            <span>View all mock tests</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
