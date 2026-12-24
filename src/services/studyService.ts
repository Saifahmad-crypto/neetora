import { getSupabaseClient } from '../lib/supabase'
import { fetchWithTimeout } from '../utils/fetchWithTimeout'
import type {
  AiChatMessage,
  BacklogItem,
  NeetSubject,
  NoteFormula,
  PracticeAttempt,
  RevisionItem,
  StudySession,
  StudyTask,
} from '../types/database'

// --- Study Tasks ---
export async function fetchStudyTasks(userId: string): Promise<StudyTask[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('study_tasks')
    .select('*')
    .eq('user_id', userId)
    .order('scheduled_date', { ascending: true })
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as StudyTask[]
}

export async function createStudyTask(
  userId: string,
  input: Omit<StudyTask, 'id' | 'user_id' | 'created_at'>,
): Promise<StudyTask> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('study_tasks')
    .insert({ ...input, user_id: userId })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as StudyTask
}

export async function updateStudyTaskStatus(
  taskId: string,
  status: StudyTask['status'],
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('study_tasks')
    .update({ status })
    .eq('id', taskId)

  if (error) throw new Error(error.message)
}

export async function deleteStudyTask(taskId: string): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('study_tasks').delete().eq('id', taskId)
  if (error) throw new Error(error.message)
}

// --- Study Sessions ---
export async function fetchStudySessions(
  userId: string,
): Promise<StudySession[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('study_sessions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) throw new Error(error.message)
  return (data ?? []) as StudySession[]
}

export async function logStudySession(
  userId: string,
  input: Omit<StudySession, 'id' | 'user_id' | 'created_at'>,
): Promise<StudySession> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('study_sessions')
    .insert({ ...input, user_id: userId })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as StudySession
}

// --- Practice Attempts ---
export async function fetchPracticeAttempts(
  userId: string,
): Promise<PracticeAttempt[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('practice_attempts')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as PracticeAttempt[]
}

export async function savePracticeAttempt(
  userId: string,
  input: Omit<PracticeAttempt, 'id' | 'user_id' | 'created_at'>,
): Promise<PracticeAttempt> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('practice_attempts')
    .insert({ ...input, user_id: userId })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as PracticeAttempt
}

// --- Revision Centre ---
export async function fetchRevisionItems(
  userId: string,
): Promise<RevisionItem[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('revision_items')
    .select('*')
    .eq('user_id', userId)
    .order('next_review_date', { ascending: true })

  if (error) throw new Error(error.message)
  return (data ?? []) as RevisionItem[]
}

export async function createRevisionItem(
  userId: string,
  subject: NeetSubject,
  topic: string,
): Promise<RevisionItem> {
  const supabase = getSupabaseClient()
  const today = new Date().toISOString().slice(0, 10)
  const { data, error } = await supabase
    .from('revision_items')
    .insert({
      user_id: userId,
      subject,
      topic: topic.trim(),
      mastery_level: 1,
      review_count: 0,
      next_review_date: today,
    })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as RevisionItem
}

export async function markRevisionReviewed(
  item: RevisionItem,
): Promise<RevisionItem> {
  const supabase = getSupabaseClient()
  const nextMastery = Math.min(5, item.mastery_level + 1)
  const intervalDays = [1, 3, 7, 14, 30][nextMastery - 1] ?? 7
  const nextDate = new Date()
  nextDate.setDate(nextDate.getDate() + intervalDays)

  const { data, error } = await supabase
    .from('revision_items')
    .update({
      mastery_level: nextMastery,
      review_count: item.review_count + 1,
      last_reviewed_at: new Date().toISOString(),
      next_review_date: nextDate.toISOString().slice(0, 10),
    })
    .eq('id', item.id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as RevisionItem
}

export async function deleteRevisionItem(id: string): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('revision_items').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

// --- Notes & Formula Bank ---
export async function fetchNotes(userId: string): Promise<NoteFormula[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('notes_formulas')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as NoteFormula[]
}

export async function createNote(
  userId: string,
  input: Omit<NoteFormula, 'id' | 'user_id' | 'created_at' | 'is_bookmarked'>,
): Promise<NoteFormula> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('notes_formulas')
    .insert({ ...input, user_id: userId, is_bookmarked: false })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as NoteFormula
}

export async function toggleNoteBookmark(
  id: string,
  current: boolean,
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('notes_formulas')
    .update({ is_bookmarked: !current })
    .eq('id', id)

  if (error) throw new Error(error.message)
}

export async function deleteNote(id: string): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('notes_formulas').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

// --- Backlog Manager ---
export async function fetchBacklogItems(
  userId: string,
): Promise<BacklogItem[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('backlog_items')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as BacklogItem[]
}

export async function createBacklogItem(
  userId: string,
  input: Omit<BacklogItem, 'id' | 'user_id' | 'created_at' | 'status'>,
): Promise<BacklogItem> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('backlog_items')
    .insert({ ...input, user_id: userId, status: 'open' })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as BacklogItem
}

export async function updateBacklogStatus(
  id: string,
  status: BacklogItem['status'],
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('backlog_items')
    .update({ status })
    .eq('id', id)

  if (error) throw new Error(error.message)
}

export async function deleteBacklogItem(id: string): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('backlog_items').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

// --- AI NEET Tutor ---
export async function fetchAiMessages(
  userId: string,
): Promise<AiChatMessage[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('ai_chat_messages')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
    .limit(60)

  if (error) throw new Error(error.message)
  return (data ?? []) as AiChatMessage[]
}

export async function saveAiMessage(
  userId: string,
  role: 'user' | 'assistant',
  subject: NeetSubject | 'General',
  content: string,
): Promise<AiChatMessage> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('ai_chat_messages')
    .insert({ user_id: userId, role, subject, content })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as AiChatMessage
}

export async function clearAiMessages(userId: string): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('ai_chat_messages')
    .delete()
    .eq('user_id', userId)
  if (error) throw new Error(error.message)
}

export interface AiGeneratedMcq {
  question: string
  options: string[]
  correctIndex: number
  explanation: string
  ncertRef: string
}

export interface AiGeneratedFlashcard {
  front: string
  back: string
  ncertRef: string
}

export async function generateAiStudyPack(
  accessToken: string | null,
  params: {
    mode: 'quiz' | 'flashcards'
    subject: NeetSubject | 'General'
    topic: string
    languageMode?: 'English' | 'Hinglish'
  },
): Promise<{
  mode: 'quiz' | 'flashcards'
  items: AiGeneratedMcq[] | AiGeneratedFlashcard[]
}> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`
  }

  const res = await fetchWithTimeout(
    '/api/ai-quiz',
    {
      method: 'POST',
      headers,
      body: JSON.stringify(params),
    },
    18_000,
  )

  const data = (await res.json().catch(() => ({}))) as {
    error?: string
    mode?: 'quiz' | 'flashcards'
    items?: AiGeneratedMcq[] | AiGeneratedFlashcard[]
  }

  if (!res.ok || !Array.isArray(data.items)) {
    throw new Error(data.error || 'Could not generate AI study pack.')
  }

  return {
    mode: data.mode ?? params.mode,
    items: data.items,
  }
}

export async function askAiTutorStream(
  accessToken: string | null,
  message: string,
  subject: NeetSubject | 'General',
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
  onChunk: (delta: string) => void,
  options?: {
    languageMode?: 'English' | 'Hinglish'
    imageBase64?: string
    imageMimeType?: string
  },
): Promise<string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`
  }

  const res = await fetchWithTimeout(
    '/api/ai-tutor',
    {
      method: 'POST',
      headers,
      body: JSON.stringify({
        message,
        subject,
        history,
        stream: true,
        languageMode: options?.languageMode ?? 'English',
        imageBase64: options?.imageBase64,
        imageMimeType: options?.imageMimeType,
      }),
    },
    25_000,
  )

  if (!res.ok || !res.body) {
    const body = (await res.json().catch(() => ({}))) as { error?: string }
    throw new Error(body.error || 'AI Tutor could not respond right now.')
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let fullText = ''

  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''

    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('data:')) continue
      const payload = trimmed.slice(5).trim()
      if (!payload || payload === '[DONE]') continue
      try {
        const parsed = JSON.parse(payload) as { delta?: string }
        if (parsed.delta) {
          fullText += parsed.delta
          onChunk(parsed.delta)
        }
      } catch {
        // Ignore partial frames
      }
    }
  }

  if (!fullText.trim()) {
    throw new Error('Empty response from AI Tutor.')
  }

  return fullText
}
