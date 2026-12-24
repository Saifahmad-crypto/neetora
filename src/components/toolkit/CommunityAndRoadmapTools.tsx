import { useState } from 'react'
import { Calendar, MessageSquare, Share2, Sparkles, ThumbsUp } from 'lucide-react'
import { showToast } from '../ui/Toast'

export function CommunityAndRoadmapTools() {
  const [doubts, setDoubts] = useState([
    { id: 1, text: 'Why is Bond Angle of NH3 > PH3?', votes: 5 },
    { id: 2, text: 'Difference between Apoplast & Symplast pathway?', votes: 3 },
  ])
  const [newQ, setNewQ] = useState('')
  const [chemInput, setChemInput] = useState('H2 + O2 -> H2O')

  const balanced =
    chemInput.toLowerCase().includes('h2') && chemInput.toLowerCase().includes('o2')
      ? '2Hâ‚‚ + Oâ‚‚ â†’ 2Hâ‚‚O'
      : chemInput.toLowerCase().includes('n2')
        ? 'Nâ‚‚ + 3Hâ‚‚ â‡Œ 2NHâ‚ƒ'
        : '2Fe + 3Clâ‚‚ â†’ 2FeClâ‚ƒ (Example)'

  return (
    <div className="space-y-4">
      {/* 6. 7-Day High-Weightage Crash Roadmap */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold">7-Day High-Weightage Crash Plan</h3>
        </div>
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
          Day 1â€“2: Genetics &amp; Biotech Â· Day 3â€“4: Human Physiology Â· Day 5: Electrostatics &amp; Current Â· Day 6: GOC &amp; Coordination Â· Day 7: Full 180-Q Mock.
        </p>
      </div>

      {/* 7. Peer Doubt Forum */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold">Peer Doubt Forum</h3>
        </div>
        <div className="mt-2.5 flex gap-2 text-xs">
          <input
            type="text"
            value={newQ}
            onChange={(e) => setNewQ(e.target.value)}
            placeholder="Ask a doubt to peers..."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 outline-none dark:border-slate-700 dark:bg-[#19221E]"
          />
          <button
            type="button"
            onClick={() => {
              if (!newQ.trim()) return
              setDoubts((p) => [{ id: Date.now(), text: newQ.trim(), votes: 1 }, ...p])
              setNewQ('')
              showToast('Doubt posted!')
            }}
            className="rounded-xl bg-emerald-600 px-3.5 py-1.5 font-semibold text-white"
          >
            Post
          </button>
        </div>
        <div className="mt-3 space-y-1.5 text-xs">
          {doubts.map((d) => (
            <div
              key={d.id}
              className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-[#19221E]"
            >
              <span>{d.text}</span>
              <button
                type="button"
                onClick={() =>
                  setDoubts((p) =>
                    p.map((x) => (x.id === d.id ? { ...x, votes: x.votes + 1 } : x)),
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-0.5 font-semibold text-emerald-700 shadow-xs dark:bg-slate-800 dark:text-emerald-400"
              >
                <ThumbsUp className="h-3 w-3" />
                <span>{d.votes}</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 8, 9, 10: Chemical Balancer + Parent WhatsApp Report */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">Chemical Equation Balancer</h3>
          </div>
          <input
            type="text"
            value={chemInput}
            onChange={(e) => setChemInput(e.target.value)}
            className="mt-2.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs outline-none dark:border-slate-700 dark:bg-[#19221E]"
          />
          <p className="mt-2 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
            Balanced: {balanced}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">Daily Parent WhatsApp Report</h3>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Copy formatted daily study update for parents/mentor.
          </p>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(
                'ðŸ“š NEETORA Daily Report: Completed todayâ€™s NCERT reading, BioHack cards & 50 Practice Questions!',
              )
              showToast('Parent WhatsApp report copied!')
            }}
            className="mt-3 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Copy WhatsApp Report
          </button>
        </div>
      </div>
    </div>
  )
}
