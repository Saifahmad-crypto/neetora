import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AlertCircle, Bot, Loader2, Send, Trash2, User } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import { resolveOfflineNcertDoubt } from '../data/revisionMockData'
import {
  askAiTutorStream,
  clearAiMessages,
  fetchAiMessages,
  saveAiMessage,
} from '../services/studyService'
import type { AiChatMessage, NeetSubject } from '../types/database'

const SUBJECTS: Array<NeetSubject | 'General'> = [
  'General',
  'Physics',
  'Chemistry',
  'Biology',
]

export function AiTutorPage() {
  const { user, session } = useAuth()
  const [searchParams] = useSearchParams()
  const initialSubject = ((): NeetSubject | 'General' => {
    const s = searchParams.get('subject')
    return s === 'Physics' || s === 'Chemistry' || s === 'Biology' ? s : 'General'
  })()
  const [subject, setSubject] = useState<NeetSubject | 'General'>(initialSubject)
  const [messages, setMessages] = useState<AiChatMessage[]>([])
  const [input, setInput] = useState(() => searchParams.get('q') ?? '')
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!user) {
      setLoadingHistory(false)
      return
    }
    let active = true
    setLoadingHistory(true)
    fetchAiMessages(user.id)
      .then((rows) => {
        if (active) setMessages(rows)
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Failed to load chat history.',
          )
        }
      })
      .finally(() => {
        if (active) setLoadingHistory(false)
      })
    return () => {
      active = false
    }
  }, [user])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (e: FormEvent) => {
    e.preventDefault()
    const text = input.trim()
    if (!text || sending) return

    setError(null)
    setInput('')

    // Offline / Unauthenticated NCERT-grounded mode
    if (!user || !session?.access_token) {
      const match = resolveOfflineNcertDoubt(text, subject)
      const now = new Date().toISOString()
      setMessages((prev) => [
        ...prev,
        {
          id: `u-${Date.now()}`,
          user_id: 'guest',
          role: 'user',
          subject,
          content: text,
          created_at: now,
        },
        {
          id: `a-${Date.now() + 1}`,
          user_id: 'guest',
          role: 'assistant',
          subject,
          content: `[${match.ncertRef}]\n\n${match.answer}`,
          created_at: now,
        },
      ])
      return
    }

    setSending(true)

    const tempAiId = `streaming-${Date.now()}`

    try {
      const userMsg = await saveAiMessage(user.id, 'user', subject, text)
      setMessages((prev) => [
        ...prev,
        userMsg,
        {
          id: tempAiId,
          user_id: user.id,
          role: 'assistant',
          subject,
          content: '',
          created_at: new Date().toISOString(),
        },
      ])

      const historyPayload = messages.slice(-8).map((m) => ({
        role: m.role,
        content: m.content,
      }))

      const fullReply = await askAiTutorStream(
        session.access_token,
        text,
        subject,
        historyPayload,
        (delta) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === tempAiId ? { ...m, content: m.content + delta } : m,
            ),
          )
        },
      )

      const savedAi = await saveAiMessage(
        user.id,
        'assistant',
        subject,
        fullReply,
      )
      setMessages((prev) =>
        prev.map((m) => (m.id === tempAiId ? savedAi : m)),
      )
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== tempAiId))
      setError(
        err instanceof Error ? err.message : 'Failed to reach AI Tutor.',
      )
    } finally {
      setSending(false)
    }
  }

  const handleClear = async () => {
    if (!user) return
    setError(null)
    try {
      await clearAiMessages(user.id)
      setMessages([])
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not clear chat history.',
      )
    }
  }

  return (
    <AppShell
      title="AI NEET Tutor"
      subtitle="NCERT-first doubt resolution powered securely by Gemini"
      actions={
        messages.length > 0 ? (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        ) : undefined
      }
    >
      <div className="flex h-[calc(100svh-11rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0d152a]">
        {/* Subject Selector */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Focus:
          </span>
          {SUBJECTS.map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => setSubject(subj)}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                subject === subj
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {loadingHistory ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              Loading conversation...
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
                <Bot className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-base font-semibold">
                Ask any NEET Physics, Chemistry, or Biology doubt
              </h2>
              <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                Try asking: &ldquo;Explain Bohr&apos;s postulates and energy
                formula&rdquo; or &ldquo;Compare Mitosis and Meiosis I
                prophase&rdquo;.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user'
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-300">
                      <Bot className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? 'bg-violet-600 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-[#131d38] dark:text-slate-100'
                    }`}
                  >
                    {msg.content}
                    {!isUser && msg.content && (
                      <p className="mt-2 border-t border-slate-200/70 pt-1.5 text-[11px] text-slate-500 dark:border-slate-700/70 dark:text-slate-400">
                        AI can make mistakes. Verify with NCERT.
                      </p>
                    )}
                  </div>
                  {isUser && (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300">
                      <User className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                </div>
              )
            })
          )}
          {sending && (
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-teal-500" aria-hidden="true" />
              <span>AI Tutor is thinking...</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {error && (
          <div
            role="alert"
            className="mx-4 mb-2 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {/* Input */}
        <form
          onSubmit={handleSend}
          className="flex items-center gap-2.5 border-t border-slate-200 p-3 sm:p-4 dark:border-slate-800"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask a ${subject} question...`}
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38] dark:text-slate-100"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </form>
      </div>
    </AppShell>
  )
}
