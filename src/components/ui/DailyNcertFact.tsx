import { Lightbulb } from 'lucide-react'

const FACTS = [
  'Ernst Mayr (1904–2004) is called the Darwin of the 20th century and pioneered the biological species concept.',
  'In C4 plants, RuBisCO is present in bundle sheath cells while PEPcase is in mesophyll cells.',
  'Mitosis is equational division; Meiosis I is reductional division where crossing over occurs in Pachytene.',
  'The only enzyme in the Krebs cycle located in the inner mitochondrial membrane is Succinate Dehydrogenase.',
  'In human kidneys, juxtaglomerular apparatus (JGA) regulates GFR via renin release.',
]

export function DailyNcertFact() {
  const dayIndex = new Date().getDate() % FACTS.length
  return (
    <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
      <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
        <Lightbulb className="h-4 w-4" />
        <span>Daily NCERT High-Yield Fact</span>
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
        {FACTS[dayIndex]}
      </p>
    </div>
  )
}
