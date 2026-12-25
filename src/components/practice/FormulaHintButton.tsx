import { Lightbulb } from 'lucide-react'
import { useState } from 'react'

const QUICK_FORMULAS = [
  { topic: 'Kinematics', eq: 'v = u + at · s = ut + ½at² · R = u²sin(2Î¸)/g' },
  { topic: 'Laws of Motion & WEP', eq: 'F = ma · f_max = Î¼N · W = Î”KE · P = F·v' },
  { topic: 'Fluids & Solids', eq: 'P = Pâ‚€ + Ïgh · Aâ‚vâ‚ = Aâ‚‚vâ‚‚ · v_efflux = √(2gh) · Î”P_soap = 4T/R' },
  { topic: 'Electrostatics & Cap', eq: 'E = kq/r² · V = kq/r · C = Îµâ‚€A/d · U = ½CV²' },
  { topic: 'Current Electricity', eq: 'V = IR · R = ÏL/A · P = I²R = V²/R · V_term = E - Ir' },
  { topic: 'Modern & Semi', eq: 'E = hÎ½ = hc/Î» · KE_max = hÎ½ - Ï† · Î» = h/mv · N = Nâ‚€(½)^(t/T)' },
]

export function FormulaHintButton() {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300"
      >
        <Lightbulb className="h-3.5 w-3.5" /> Formulas
      </button>
      {open && (
        <div className="mt-2 space-y-2 rounded-2xl border border-amber-200 bg-white p-3.5 shadow-lg dark:border-amber-900/60 dark:bg-[#19221E]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-700 dark:text-amber-300">Quick Physics Formula Sheet</span>
            <button type="button" onClick={() => setOpen(false)} className="text-xs font-semibold text-slate-500">Close</button>
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {QUICK_FORMULAS.map((f) => (
              <div key={f.topic} className="rounded-lg bg-slate-50 p-2 text-xs dark:bg-slate-800/70">
                <p className="font-bold text-slate-900 dark:text-slate-100">{f.topic}</p>
                <p className="font-mono text-[11px] text-slate-700 dark:text-slate-300">{f.eq}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
