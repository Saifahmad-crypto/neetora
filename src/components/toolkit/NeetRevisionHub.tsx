import { useState } from 'react'
import {
  BatteryCharging,
  Copy,
  Printer,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react'
import { showToast } from '../ui/Toast'
import { AiStudyToolsWidget } from './AiStudyToolsWidget'
import { PlannerHabitsWidget } from './PlannerHabitsWidget'

export function NeetRevisionHub() {
  const [currentScore, setCurrentScore] = useState(540)
  const [targetScore, setTargetScore] = useState(650)
  const [feedback, setFeedback] = useState('')
  const [batterySaver, setBatterySaver] = useState(false)
  const [compact, setCompact] = useState(false)
  const [speaking, setSpeaking] = useState(false)

  const gap = Math.max(0, targetScore - currentScore)

  const speakCard = (text: string) => {
    if (!('speechSynthesis' in window)) {
      showToast('Text-to-Speech not supported on this browser', 'info')
      return
    }
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.rate = 1
    utter.onend = () => setSpeaking(false)
    setSpeaking(true)
    window.speechSynthesis.speak(utter)
  }

  return (
    <div className={compact ? 'space-y-2.5 text-xs' : 'space-y-4 text-xs'}>
      {/* 1â€“5: Mnemonic Vault, Cheat Sheets, Comparator, Audio TTS, Rapid Fire */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
          <h4 className="text-sm font-bold">1. Mnemonic Vault</h4>
          <ul className="mt-2 space-y-1 text-slate-600 dark:text-slate-300">
            <li>â€¢ <strong>Taxonomic Hierarchy:</strong> Keep Pots Clean Or Family Gets Sick (Kingdom â†’ Species)</li>
            <li>â€¢ <strong>Essential Amino Acids:</strong> PVT TIM HALL</li>
            <li>â€¢ <strong>Cranial Nerves:</strong> On Old Olympus Towering Top...</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold">2 &amp; 4. 1-Page Cheat Sheet + Audio TTS</h4>
            <button
              type="button"
              onClick={() =>
                speakCard(
                  'C3 cycle occurs in mesophyll cells with RuBisCO. C4 cycle shows Kranz anatomy with PEPcase in mesophyll and RuBisCO in bundle sheath.',
                )
              }
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>{speaking ? 'Speaking...' : 'Listen'}</span>
            </button>
          </div>
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            <strong>3. Comparator (C3 vs C4):</strong> C3 = RuBisCO, Photorespiration present Â· C4 = PEPcase + Kranz anatomy, no photorespiration.
          </p>
        </div>
      </div>

      {/* 6â€“10: Target Score Gap & Analytics */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
        <h4 className="text-sm font-bold">6â€“10. Target Score Gap &amp; Balance Meter</h4>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="text-slate-500">Current Mock Score</span>
            <input
              type="number"
              value={currentScore}
              onChange={(e) => setCurrentScore(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-[#19221E]"
            />
          </label>
          <label className="block">
            <span className="text-slate-500">Dream Cutoff</span>
            <input
              type="number"
              value={targetScore}
              onChange={(e) => setTargetScore(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-[#19221E]"
            />
          </label>
          <div className="flex flex-col justify-center rounded-xl bg-emerald-50 px-3 py-2 dark:bg-emerald-950/30">
            <span className="text-slate-500">Marks Needed</span>
            <span className="text-base font-bold text-emerald-700 dark:text-emerald-400">
              {gap === 0 ? 'Target Reached!' : `+${gap} marks`}
            </span>
          </div>
        </div>
      </div>

      {/* 11â€“15: Topper Tip, Partner Invite, Feedback */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-1.5 font-bold text-sm">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <span>11 &amp; 12. Daily Tip &amp; Study Partner</span>
          </div>
          <p className="mt-2 italic text-slate-600 dark:text-slate-300">
            &ldquo;Read every NCERT diagram caption &amp; summary box â€” 15+ NEET Bio Qs come directly from there.&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.origin)
              showToast('Study Partner invite link copied!')
            }}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>Copy Partner Invite Link</span>
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
          <h4 className="text-sm font-bold">15. Feedback &amp; Feature Request</h4>
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Suggest a feature..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 outline-none dark:border-slate-700 dark:bg-[#19221E]"
            />
            <button
              type="button"
              onClick={() => {
                if (!feedback.trim()) return
                setFeedback('')
                showToast('Feedback saved! Thank you.')
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 font-semibold text-white"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send</span>
            </button>
          </div>
        </div>
      </div>

      {/* 16â€“20: Technical & Experience Toggles */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
        <button
          type="button"
          onClick={() => setCompact((c) => !c)}
          className="rounded-xl border border-slate-200 px-3 py-1.5 font-semibold dark:border-slate-700"
        >
          17. View: {compact ? 'Compact' : 'Comfortable'}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 font-semibold dark:border-slate-700"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>19. Print Notes (A4)</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setBatterySaver((b) => !b)
            showToast(batterySaver ? 'Battery Saver Off' : 'Battery Saver On')
          }}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-semibold ${
            batterySaver
              ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
              : 'border-slate-200 dark:border-slate-700'
          }`}
        >
          <BatteryCharging className="h-3.5 w-3.5" />
          <span>20. Battery Saver: {batterySaver ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      <AiStudyToolsWidget />
      <PlannerHabitsWidget />
    </div>
  )
}
