interface NegativeMarkingMeterProps {
  correctCount: number
  wrongCount: number
}

export function NegativeMarkingMeter({
  correctCount,
  wrongCount,
}: NegativeMarkingMeterProps) {
  const actualScore = correctCount * 4 - wrongCount
  const withoutNegatives = correctCount * 4
  const lostMarks = wrongCount

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d152a]">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          Negative Marking Impact
        </span>
        <span className="font-bold text-rose-600 dark:text-rose-400">
          -{lostMarks} marks lost
        </span>
      </div>
      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all"
          style={{
            width: `${
              withoutNegatives > 0
                ? Math.max(0, Math.round((actualScore / withoutNegatives) * 100))
                : 0
            }%`,
          }}
        />
      </div>
      <p className="mt-2 text-[11px] text-slate-500">
        Actual: <strong>{actualScore}</strong> · Without wrong guesses:{' '}
        <strong>{withoutNegatives}</strong>
      </p>
    </div>
  )
}
