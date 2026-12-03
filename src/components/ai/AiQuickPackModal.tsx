import { useState } from 'react'
import { CheckCircle2, Layers, ListChecks, X, XCircle } from 'lucide-react'
import type {
  AiGeneratedFlashcard,
  AiGeneratedMcq,
} from '../../services/studyService'
import { MathMessage } from './MathMessage'

interface AiQuickPackModalProps {
  mode: 'quiz' | 'flashcards'
  subject: string
  topic: string
  items: AiGeneratedMcq[] | AiGeneratedFlashcard[]
  onClose: () => void
}

export function AiQuickPackModal({
  mode,
  subject,
  topic,
  items,
  onClose,
}: AiQuickPackModalProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [flipped, setFlipped] = useState<Record<number, boolean>>({})

  const mcqs = mode === 'quiz' ? (items as AiGeneratedMcq[]) : []
  const cards = mode === 'flashcards' ? (items as AiGeneratedFlashcard[]) : []

  const answeredCount = Object.keys(answers).length
  const correctCount = mcqs.reduce(
    (acc, q, idx) => (answers[idx] === q.correctIndex ? acc + 1 : acc),
    0,
  )

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'quiz' ? 'AI Quick Practice MCQs' : 'AI Formula Flashcards'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0d152a]">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            {mode === 'quiz' ? (
              <ListChecks className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            ) : (
              <Layers className="h-5 w-5 text-teal-600 dark:text-teal-400" />
            )}
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {mode === 'quiz' ? '5 AI Practice MCQs' : '5 High-Yield Flashcards'} · {subject}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Topic: {topic}
                {mode === 'quiz' && answeredCount > 0
                  ? ` · Score: ${correctCount}/${answeredCount}`
                  : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {mode === 'quiz' &&
            mcqs.map((q, qIdx) => {
              const selected = answers[qIdx]
              const isAnswered = selected !== undefined
              return (
                <div
                  key={qIdx}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#131d38]"
                >
                  <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <span>Question {qIdx + 1}</span>
                    <span>{q.ncertRef}</span>
                  </div>
                  <div className="mb-3 font-medium text-slate-900 dark:text-slate-100">
                    <MathMessage content={q.question} />
                  </div>
                  <div className="space-y-2">
                    {q.options.map((opt, oIdx) => {
                      const isThisSelected = selected === oIdx
                      const isCorrect = q.correctIndex === oIdx
                      let style =
                        'border-slate-200 bg-white text-slate-700 hover:border-violet-400 dark:border-slate-700 dark:bg-[#0d152a] dark:text-slate-200'
                      if (isAnswered) {
                        if (isCorrect) {
                          style =
                            'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                        } else if (isThisSelected) {
                          style =
                            'border-red-500 bg-red-50 text-red-900 dark:bg-red-950/40 dark:text-red-200'
                        }
                      }
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={isAnswered}
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                          }
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors disabled:cursor-default ${style}`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">
                              {String.fromCharCode(65 + oIdx)}.
                            </span>
                            <MathMessage content={opt} />
                          </div>
                          {isAnswered && isCorrect && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                          )}
                          {isAnswered && isThisSelected && !isCorrect && (
                            <XCircle className="h-4 w-4 shrink-0 text-red-600" />
                          )}
                        </button>
                      )
                    })}
                  </div>
                  {isAnswered && (
                    <div className="mt-3 rounded-lg border border-teal-500/20 bg-teal-500/10 p-3 text-xs text-slate-700 dark:text-slate-200">
                      <MathMessage content={q.explanation} />
                    </div>
                  )}
                </div>
              )
            })}

          {mode === 'flashcards' &&
            cards.map((card, idx) => {
              const isFlipped = !!flipped[idx]
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setFlipped((prev) => ({ ...prev, [idx]: !prev[idx] }))
                  }
                  className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left transition-colors hover:border-teal-500 dark:border-slate-800 dark:bg-[#131d38]"
                >
                  <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <span>
                      Card {idx + 1} · {isFlipped ? 'Answer / Trap' : 'Tap to reveal'}
                    </span>
                    <span>{card.ncertRef}</span>
                  </div>
                  <div className="font-medium text-slate-900 dark:text-slate-100">
                    <MathMessage content={isFlipped ? card.back : card.front} />
                  </div>
                </button>
              )
            })}
        </div>
      </div>
    </div>
  )
}
