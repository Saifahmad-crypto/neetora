import { useMemo, useState } from 'react'
import { Bookmark, Bot, Search, Sparkles } from 'lucide-react'
import { NCERT_QUESTION_BANK } from '../../data/ncertQuestions'
import { showToast } from '../ui/Toast'

export function AiStudyToolsWidget() {
  const [keyword, setKeyword] = useState('')
  const [topic, setTopic] = useState('Cell Cycle')
  const [cards, setCards] = useState<string[]>([])
  const [doubtTag, setDoubtTag] = useState<'Important' | 'Exam Tip'>('Important')

  const lineMatches = useMemo(() => {
    const q = keyword.trim().toLowerCase()
    if (!q) return []
    return NCERT_QUESTION_BANK.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.chapter.toLowerCase().includes(q) ||
        item.ncertRef.toLowerCase().includes(q),
    ).slice(0, 5)
  }, [keyword])

  const generateFlashcards = () => {
    const t = topic.trim() || 'NCERT Topic'
    setCards([
      `1. Define ${t} in one NCERT sentence.`,
      `2. Key exception or special case in ${t}?`,
      `3. Most repeated NEET PYQ concept from ${t}.`,
      `4. Important diagram / formula linked to ${t}.`,
      `5. Common silly mistake to avoid in ${t}.`,
    ])
    showToast(`5 flashcards ready for ${t}!`)
  }

  return (
    <div className="space-y-4">
      {/* NCERT Line Finder */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold">NCERT Line &amp; Chapter Finder</h3>
        </div>
        <input
          type="search"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Type keyword (e.g. RuBisCO, Gauss, Mitosis)..."
          className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-[#19221E]"
        />
        {lineMatches.length > 0 && (
          <div className="mt-3 space-y-1.5 text-xs">
            {lineMatches.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-slate-200 p-2.5 dark:border-slate-800"
              >
                <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {m.ncertRef}
                </p>
                <p className="mt-0.5 line-clamp-2 text-slate-600 dark:text-slate-300">
                  {m.question}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Flashcard Generator */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-amber-500" />
          <h3 className="text-sm font-bold">Quick Flashcard Generator</h3>
        </div>
        <div className="mt-3 flex gap-2 text-xs">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Enter topic..."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none dark:border-slate-700 dark:bg-[#19221E]"
          />
          <button
            type="button"
            onClick={generateFlashcards}
            className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700"
          >
            Generate 5
          </button>
        </div>
        {cards.length > 0 && (
          <ul className="mt-3 space-y-1 text-xs text-slate-700 dark:text-slate-200">
            {cards.map((c, i) => (
              <li key={i} className="rounded-lg bg-slate-50 px-3 py-1.5 dark:bg-[#19221E]">
                {c}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Study Buddy + Formula Hint + Doubt Tag */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">Hinglish Study Buddy &amp; Doubt Tag</h3>
          </div>
          <div className="flex gap-1.5">
            {(['Important', 'Exam Tip'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setDoubtTag(t)
                  showToast(`Tagged as ${t}`)
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold ${
                  doubtTag === t
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <Bookmark className="h-3 w-3" />
                <span>{t}</span>
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          <strong>Buddy:</strong> &ldquo;Aaj ka target poora karne ke liye bas 15 min BioHack aur 10 Physics numericals aur! Formula check: hamesha SI units (m, kg, s) mein convert karo.&rdquo;
        </p>
      </div>
    </div>
  )
}
