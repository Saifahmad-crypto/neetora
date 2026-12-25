import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  isSoundEnabled,
  playMessageReceiveSound,
  playMessageSendSound,
  setSoundEnabled,
} from '../services/soundFx'
import {
  AlertCircle,
  Bot,
  ImagePlus,
  Languages,
  Layers,
  ListChecks,
  Loader2,
  Mic,
  MicOff,
  Send,
  Trash2,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { AiQuickPackModal } from '../components/ai/AiQuickPackModal'
import { MathMessage } from '../components/ai/MathMessage'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import { resolveOfflineNcertDoubt } from '../data/revisionMockData'
import {
  askAiTutorStream,
  clearAiMessages,
  fetchAiMessages,
  generateAiStudyPack,
  saveAiMessage,
  type AiGeneratedFlashcard,
  type AiGeneratedMcq,
} from '../services/studyService'
import type { AiChatMessage, NeetSubject } from '../types/database'

const GUEST_TRIAL_LIMIT = 3
const GUEST_TRIAL_STORAGE_KEY = 'neetora_guest_ai_count'

function getGuestTrialCount(): number {
  try {
    return Number(localStorage.getItem(GUEST_TRIAL_STORAGE_KEY) || '0') || 0
  } catch {
    return 0
  }
}

function incrementGuestTrialCount(): number {
  const next = getGuestTrialCount() + 1
  try {
    localStorage.setItem(GUEST_TRIAL_STORAGE_KEY, String(next))
  } catch {
    // Ignore storage errors
  }
  return next
}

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
  const [languageMode, setLanguageMode] = useState<'English' | 'Hinglish'>('English')
  const [attachedImage, setAttachedImage] = useState<{
    name: string
    base64: string
    mimeType: string
    previewUrl: string
  } | null>(null)
  const [messages, setMessages] = useState<AiChatMessage[]>([])
  const [input, setInput] = useState(() => searchParams.get('q') ?? '')
  const [loadingHistory, setLoadingHistory] = useState(() => Boolean(user))
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [listening, setListening] = useState(false)
  const [speakingId, setSpeakingId] = useState<string | null>(null)
  const [guestUsed, setGuestUsed] = useState(() => getGuestTrialCount())
  const [generatingPack, setGeneratingPack] = useState<'quiz' | 'flashcards' | null>(null)
  const [soundOn, setSoundOn] = useState<boolean>(() => isSoundEnabled())
  const animatedIdsRef = useRef<Set<string>>(new Set())
  const [quickPack, setQuickPack] = useState<{
    mode: 'quiz' | 'flashcards'
    subject: string
    topic: string
    items: AiGeneratedMcq[] | AiGeneratedFlashcard[]
  } | null>(null)
  const bottomRef = useRef<HTMLDivElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const recognitionRef = useRef<{ stop: () => void } | null>(null)
  const lastFailedRef = useRef<{
    text: string
    image: typeof attachedImage
  } | null>(null)

  useEffect(() => {
    if (!user) {
      setLoadingHistory(false)
      return
    }
    setLoadingHistory(true)
    let active = true
    fetchAiMessages(user.id)
      .then((rows) => {
        if (active) setMessages(rows)
      })
      .catch(() => {
        // Continue with an empty in-memory session if history table is unavailable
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

  const handleImagePick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 4 * 1024 * 1024) {
      setError('Please upload an image under 4 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : ''
      const [, base64 = ''] = result.split(',')
      if (!base64) return
      setAttachedImage({
        name: file.name,
        base64,
        mimeType: file.type || 'image/jpeg',
        previewUrl: result,
      })
      setError(null)
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleSend = async (e: FormEvent) => {
    e.preventDefault()
    const text = input.trim()
    if ((!text && !attachedImage) || sending) return

    const currentImage = attachedImage
    setError(null)
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      lastFailedRef.current = { text, image: currentImage }
      setError('You appear to be offline. Check your internet connection and tap Try again.')
      return
    }
    lastFailedRef.current = { text, image: currentImage }
    setInput('')
    setAttachedImage(null)

    const isAuthenticated = Boolean(user && session?.access_token)

    // Guest users get 3 free live Gemini text doubts; photo doubts or post-trial fall back cleanly
    if (!isAuthenticated && (currentImage || guestUsed >= GUEST_TRIAL_LIMIT)) {
      playMessageSendSound({
        hasImage: Boolean(currentImage),
        textLength: text.length,
      })
      const queryText = text || 'Uploaded question photo'
      const match = resolveOfflineNcertDoubt(queryText, subject)
      const now = new Date().toISOString()
      const userId = `u-${Date.now()}`
      const aiId = `a-${Date.now() + 1}`
      animatedIdsRef.current.add(userId)
      animatedIdsRef.current.add(aiId)
      const offlineAnswer = currentImage
        ? 'Snap & Solve photo analysis uses Gemini Vision — please sign in (100% free) to solve uploaded question images!'
        : `${
            languageMode === 'Hinglish'
              ? `[${match.ncertRef} · Offline NCERT Mode]\n\n${match.answer}`
              : `[${match.ncertRef} · Offline NCERT Mode]\n\n${match.answer}`
          }\n\nYou have used all ${GUEST_TRIAL_LIMIT} free live AI guest doubts. Sign in (100% free) for unlimited Gemini doubts & chat history!`
      setMessages((prev) => [
        ...prev,
        {
          id: userId,
          user_id: 'guest',
          role: 'user',
          subject,
          content: currentImage ? `[Image: ${currentImage.name}]\n${queryText}` : queryText,
          created_at: now,
        },
        {
          id: aiId,
          user_id: 'guest',
          role: 'assistant',
          subject,
          content: offlineAnswer,
          created_at: now,
        },
      ])
      window.setTimeout(() => playMessageReceiveSound(), 140)
      return
    }

    playMessageSendSound({
      hasImage: Boolean(currentImage),
      textLength: text.length,
    })
    setSending(true)

    const tempAiId = `streaming-${Date.now()}`
    animatedIdsRef.current.add(tempAiId)
    let playedReceive = false
    const promptForHistory = currentImage
      ? `[Image: ${currentImage.name}] ${text || 'Solve this NEET question from the image.'}`
      : text
    const activeUserId = user?.id ?? 'guest'

    try {
      let userMsg: AiChatMessage = {
        id: `u-${Date.now()}`,
        user_id: activeUserId,
        role: 'user',
        subject,
        content: promptForHistory,
        created_at: new Date().toISOString(),
      }
      if (isAuthenticated && user) {
        try {
          userMsg = await saveAiMessage(user.id, 'user', subject, promptForHistory)
        } catch {
          // Allow live Gemini chat even if history persistence fails
        }
      }

      animatedIdsRef.current.add(userMsg.id)
      setMessages((prev) => [
        ...prev,
        userMsg,
        {
          id: tempAiId,
          user_id: activeUserId,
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
        session?.access_token ?? null,
        text,
        subject,
        historyPayload,
        (delta) => {
          if (!playedReceive && delta.trim()) {
            playedReceive = true
            playMessageReceiveSound()
          }
          setMessages((prev) =>
            prev.map((m) =>
              m.id === tempAiId ? { ...m, content: m.content + delta } : m,
            ),
          )
        },
        {
          languageMode,
          imageBase64: currentImage?.base64,
          imageMimeType: currentImage?.mimeType,
        },
      )

      if (!isAuthenticated) {
        setGuestUsed(incrementGuestTrialCount())
      } else if (user) {
        try {
          const savedAi = await saveAiMessage(
            user.id,
            'assistant',
            subject,
            fullReply,
          )
          setMessages((prev) =>
            prev.map((m) => (m.id === tempAiId ? savedAi : m)),
          )
        } catch {
          // Keep streamed reply in state if history persistence fails
        }
      }
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== tempAiId))
      const rawMsg =
        err instanceof Error ? err.message : 'Failed to reach AI Tutor.'
      const friendlyMsg =
        typeof navigator !== 'undefined' && !navigator.onLine
          ? 'No internet connection. Check your network and tap Try again.'
          : rawMsg.toLowerCase().includes('fetch') || rawMsg.toLowerCase().includes('network')
            ? 'Could not connect to AI Tutor right now. Please tap Try again.'
            : rawMsg
      setError(friendlyMsg)
    } finally {
      setSending(false)
    }
  }

  const handleVoiceToggle = () => {
    if (listening) {
      recognitionRef.current?.stop()
      setListening(false)
      return
    }
    const SpeechRec =
      (window as unknown as {
        SpeechRecognition?: new () => {
          lang: string
          interimResults: boolean
          onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
          onerror: (() => void) | null
          onend: (() => void) | null
          start: () => void
          stop: () => void
        }
        webkitSpeechRecognition?: new () => {
          lang: string
          interimResults: boolean
          onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
          onerror: (() => void) | null
          onend: (() => void) | null
          start: () => void
          stop: () => void
        }
      }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => never }).webkitSpeechRecognition

    if (!SpeechRec) {
      setError('Voice input is supported in Chrome, Edge, and Android browsers.')
      return
    }

    setError(null)
    const recognition = new SpeechRec()
    recognition.lang = languageMode === 'Hinglish' ? 'hi-IN' : 'en-IN'
    recognition.interimResults = false
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? ''
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript))
      }
    }
    recognition.onerror = () => {
      setListening(false)
    }
    recognition.onend = () => {
      setListening(false)
    }
    recognitionRef.current = recognition
    setListening(true)
    recognition.start()
  }

  const handleSpeak = (id: string, content: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setError('Read-aloud is not supported in this browser.')
      return
    }
    if (speakingId === id) {
      window.speechSynthesis.cancel()
      setSpeakingId(null)
      return
    }
    window.speechSynthesis.cancel()
    const plain = content
      .replace(/\$\$[\s\S]+?\$\$/g, ' formula ')
      .replace(/\$[^$\n]+?\$/g, ' ')
      .replace(/[*_`#]/g, '')
    const utterance = new SpeechSynthesisUtterance(plain)
    utterance.lang = languageMode === 'Hinglish' ? 'hi-IN' : 'en-IN'
    utterance.rate = 1
    utterance.onend = () => setSpeakingId(null)
    utterance.onerror = () => setSpeakingId(null)
    setSpeakingId(id)
    window.speechSynthesis.speak(utterance)
  }

  const handleGeneratePack = async (mode: 'quiz' | 'flashcards') => {
    if (generatingPack) return
    setError(null)
    setGeneratingPack(mode)
    const topic =
      input.trim() ||
      (messages.length > 0
        ? messages[messages.length - 1].content.slice(0, 80)
        : `High-yield ${subject === 'General' ? 'NEET Biology' : subject} NCERT concepts`)
    try {
      const pack = await generateAiStudyPack(session?.access_token ?? null, {
        mode,
        subject,
        topic,
        languageMode,
      })
      setQuickPack({
        mode: pack.mode,
        subject,
        topic,
        items: pack.items,
      })
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not generate AI study pack.',
      )
    } finally {
      setGeneratingPack(null)
    }
  }

  const handleClear = async () => {
    setError(null)
    if (!user) {
      setMessages([])
      return
    }
    try {
      await clearAiMessages(user.id)
      setMessages([])
    } catch {
      setMessages([])
    }
  }

  return (
    <AppShell
      title="AI NEET Tutor"
      subtitle="NCERT-first doubt resolution powered securely by Gemini"
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !soundOn
              setSoundOn(next)
              setSoundEnabled(next)
              if (next) playMessageSendSound({ textLength: 20 })
            }}
            title={soundOn ? 'Mute chat sound effects' : 'Enable chat sound effects'}
            aria-label={soundOn ? 'Mute chat sound effects' : 'Enable chat sound effects'}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-[#222D27] dark:hover:text-[#F1F5F2]"
          >
            {soundOn ? (
              <Volume2 className="h-3.5 w-3.5 text-[#087F70] dark:text-emerald-400" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{soundOn ? 'SFX On' : 'SFX Off'}</span>
          </button>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-[#222D27] dark:hover:text-[#F1F5F2]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>
      }
    >
      <div className="flex min-h-[460px] flex-col overflow-hidden rounded-xl border border-[#E3E9E5] bg-white lg:h-[calc(100svh-11rem)] dark:border-slate-800 dark:bg-[#19221E]">
        {/* Top Bar: Subject Segmented Control + Secondary Study Tools */}
        <div className="flex flex-col gap-2.5 border-b border-[#E3E9E5] bg-[#F8FAF8] px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4 dark:border-slate-800 dark:bg-[#19221E]/60">
          <div
            role="group"
            aria-label="Subject focus"
            className="inline-flex w-full overflow-x-auto rounded-lg border border-[#E3E9E5] bg-white p-0.5 sm:w-auto dark:border-slate-700 dark:bg-[#19221E]"
          >
            {SUBJECTS.map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSubject(subj)}
                className={`flex-1 cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:flex-initial ${
                  subject === subj
                    ? 'bg-[#087F70] text-white'
                    : 'text-[#626B67] hover:text-[#171B1A] dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {subj}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!user && (
              <Link
                to="/login"
                className="rounded-lg border border-[#E3E9E5] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#087F70] hover:bg-[#D9F0E8]/60 dark:border-slate-700 dark:bg-[#19221E] dark:text-emerald-300"
              >
                Guest: {Math.max(0, GUEST_TRIAL_LIMIT - guestUsed)}/{GUEST_TRIAL_LIMIT} left · Sign in
              </Link>
            )}
            <button
              type="button"
              disabled={generatingPack !== null}
              onClick={() => handleGeneratePack('quiz')}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E3E9E5] bg-white px-2.5 py-1 text-xs font-semibold text-[#171B1A] hover:border-[#087F70] hover:bg-[#D9F0E8]/50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-200"
            >
              {generatingPack === 'quiz' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#087F70]" aria-hidden="true" />
              ) : (
                <ListChecks className="h-3.5 w-3.5 text-[#087F70]" aria-hidden="true" />
              )}
              <span>5 Quick MCQs</span>
            </button>
            <button
              type="button"
              disabled={generatingPack !== null}
              onClick={() => handleGeneratePack('flashcards')}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E3E9E5] bg-white px-2.5 py-1 text-xs font-semibold text-[#171B1A] hover:border-[#087F70] hover:bg-[#D9F0E8]/50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-200"
            >
              {generatingPack === 'flashcards' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#087F70]" aria-hidden="true" />
              ) : (
                <Layers className="h-3.5 w-3.5 text-[#F28C28]" aria-hidden="true" />
              )}
              <span>Flashcards</span>
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {loadingHistory ? (
            <div className="space-y-3 py-4">
              <div className="h-3 w-48 animate-pulse rounded bg-[#D9F0E8] dark:bg-slate-800" />
              <div className="h-16 w-3/4 animate-pulse rounded-xl bg-[#F8FAF8] dark:bg-[#19221E]" />
            </div>
          ) : messages.length === 0 ? (
            <div className="mx-auto flex max-w-xl flex-col py-4 sm:py-8">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D9F0E8] text-[#087F70] dark:bg-emerald-950/60 dark:text-emerald-300">
                  <Bot className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#171B1A] dark:text-white">
                    Ask any NEET Physics, Chemistry, or Biology doubt
                  </h2>
                  <p className="text-xs text-[#626B67] dark:text-slate-300">
                    NCERT-aligned explanations, formulas, and quick PYQ drills.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {[
                  "Explain Bohr's postulates and energy formula",
                  'Compare Mitosis and Meiosis I prophase',
                  'Why is SN1 faster in polar protic solvents?',
                  'High-yield NCERT points from Human Physiology',
                ].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setInput(prompt)}
                    className="cursor-pointer rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3.5 py-2.5 text-left text-xs font-medium text-[#171B1A] transition-colors hover:border-[#087F70] hover:bg-[#D9F0E8]/50 dark:border-slate-800 dark:bg-[#19221E]/60 dark:text-slate-200"
                  >
                    <span className="text-[#087F70] dark:text-emerald-400">↗ </span>
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user'
              const shouldAnimate = animatedIdsRef.current.has(msg.id)
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'} ${
                    shouldAnimate
                      ? isUser
                        ? 'chat-bubble-in-user'
                        : 'chat-bubble-in-ai'
                      : ''
                  }`}
                >
                  {!isUser && (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#D9F0E8] text-[#087F70] dark:bg-emerald-950/60 dark:text-emerald-300">
                      <Bot className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                      isUser
                        ? 'whitespace-pre-wrap bg-[#087F70] text-white'
                        : 'border border-[#E3E9E5] bg-[#F8FAF8] text-[#171B1A] dark:border-slate-800 dark:bg-[#19221E]/80 dark:text-slate-100'
                    }`}
                  >
                    {isUser ? msg.content : <MathMessage content={msg.content} />}
                    {!isUser && msg.content && (
                      <div className="mt-2 flex items-center justify-between gap-3 border-t border-[#E3E9E5] pt-1.5 text-[11px] text-[#626B67] dark:border-slate-700/70 dark:text-slate-400">
                        <span>Verify key facts with NCERT.</span>
                        <button
                          type="button"
                          onClick={() => handleSpeak(msg.id, msg.content)}
                          className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#087F70] hover:text-[#06695C] dark:text-emerald-400"
                        >
                          {speakingId === msg.id ? (
                            <>
                              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Stop</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Listen</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                  {isUser && (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#D9F0E8] text-[#087F70] dark:bg-emerald-950/60 dark:text-emerald-300">
                      <User className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                </div>
              )
            })
          )}
          {sending && (
            <div className="chat-bubble-in-ai max-w-md space-y-2 rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-3.5 dark:border-slate-800 dark:bg-[#19221E]/60">
              <div className="flex items-center gap-2.5 text-xs font-medium text-[#087F70] dark:text-emerald-400">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#D9F0E8] px-2 py-1 dark:bg-emerald-950/70">
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#087F70] dark:bg-emerald-300" style={{ animationDelay: '0ms' }} />
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#087F70] dark:bg-emerald-300" style={{ animationDelay: '160ms' }} />
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#087F70] dark:bg-emerald-300" style={{ animationDelay: '320ms' }} />
                </span>
                <span>Checking NCERT concepts &amp; PYQ references...</span>
              </div>
              <div className="space-y-1.5">
                <div className="h-2.5 w-5/6 animate-pulse rounded bg-[#D9F0E8] dark:bg-slate-800" />
                <div className="h-2.5 w-3/5 animate-pulse rounded bg-[#D9F0E8]/70 dark:bg-slate-800/70" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {error && (
          <div
            role="alert"
            className="mx-4 mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
            {lastFailedRef.current && !sending && (
              <button
                type="button"
                onClick={() => {
                  const last = lastFailedRef.current
                  if (!last) return
                  setInput(last.text)
                  if (last.image) setAttachedImage(last.image)
                  setError(null)
                }}
                className="cursor-pointer rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-500"
              >
                Try again
              </button>
            )}
          </div>
        )}

        {/* Input */}
        {attachedImage && (
          <div className="mx-4 mt-2 flex items-center justify-between gap-2 rounded-xl border border-teal-500/30 bg-teal-500/10 px-3 py-2 text-xs">
            <div className="flex items-center gap-2">
              <img
                src={attachedImage.previewUrl}
                alt="Attached question"
                loading="lazy"
                decoding="async"
                className="h-9 w-9 rounded-lg object-cover"
              />
              <span className="truncate font-medium text-teal-800 dark:text-teal-200">
                {attachedImage.name}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setAttachedImage(null)}
              aria-label="Remove attached image"
              className="cursor-pointer rounded-full p-1 text-slate-500 hover:bg-white/60 dark:hover:bg-[#222D27]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
        <form
          onSubmit={handleSend}
          className="flex flex-col gap-2 border-t border-[#E3E9E5] bg-[#F8FAF8] p-3 sm:p-4 dark:border-slate-800 dark:bg-[#19221E]/60"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImagePick}
            className="hidden"
          />
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask a ${subject} doubt (${languageMode})...`}
              className="min-w-0 flex-1 rounded-xl border border-[#E3E9E5] bg-white px-3.5 py-2.5 text-sm text-[#171B1A] placeholder:text-[#626B67] focus:border-[#087F70] focus:ring-2 focus:ring-[#D9F0E8] focus:outline-none dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-100 dark:placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={sending || (!input.trim() && !attachedImage)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#087F70] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#06695C] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Ask</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Snap & Solve: Upload question photo"
              aria-label="Upload question photo"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E3E9E5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#171B1A] hover:border-[#087F70] hover:bg-[#D9F0E8]/50 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-200"
            >
              <ImagePlus className="h-3.5 w-3.5 text-[#087F70]" aria-hidden="true" />
              <span>Photo</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setLanguageMode((m) => (m === 'English' ? 'Hinglish' : 'English'))
              }
              title="Toggle English / Hinglish explanation"
              className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                languageMode === 'Hinglish'
                  ? 'border-[#F28C28] bg-[#F28C28]/15 text-[#171B1A] dark:text-amber-300'
                  : 'border-[#E3E9E5] bg-white text-[#171B1A] dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-200'
              }`}
            >
              <Languages className="h-3.5 w-3.5 text-[#087F70]" aria-hidden="true" />
              <span>{languageMode}</span>
            </button>
            <button
              type="button"
              onClick={handleVoiceToggle}
              title={listening ? 'Stop voice input' : 'Speak your doubt'}
              aria-label={listening ? 'Stop voice input' : 'Speak your doubt'}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                listening
                  ? 'border-red-500 bg-red-500/15 text-red-700 dark:text-red-300'
                  : 'border-[#E3E9E5] bg-white text-[#171B1A] hover:border-[#087F70] hover:bg-[#D9F0E8]/50 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-200'
              }`}
            >
              {listening ? (
                <MicOff className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
              ) : (
                <Mic className="h-3.5 w-3.5 text-[#087F70]" aria-hidden="true" />
              )}
              <span>{listening ? 'Listening' : 'Voice'}</span>
            </button>
          </div>
        </form>
      </div>
      {quickPack && (
        <AiQuickPackModal
          mode={quickPack.mode}
          subject={quickPack.subject}
          topic={quickPack.topic}
          items={quickPack.items}
          onClose={() => setQuickPack(null)}
        />
      )}
    </AppShell>
  )
}
