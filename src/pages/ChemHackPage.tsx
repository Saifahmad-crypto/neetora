import { AppShell } from '../components/layout/AppShell'

export default function ChemHackPage() {
  return (
    <AppShell
      title="Chem Hack — NCERT Chemistry"
      subtitle="NCERT line-by-line Organic, Inorganic & Physical Chemistry active recall"
    >
      <div className="mx-auto max-w-3xl rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Chem Hack Coming Soon
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          NCERT Chemistry chapters &amp; reactions will be added here soon.
        </p>
      </div>
    </AppShell>
  )
}
